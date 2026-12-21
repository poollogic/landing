// The giveaway's data, behind one small interface: the count toward the next winner, the last winner,
// entering, and the two optional answers. Two implementations:
//   - the real one calls the site's own giveaway API, /api/giveaway (server/giveaway.js, a Cloudflare
//     Pages Function with a D1 database; its endpoints and setup are described there). VITE_GIVEAWAY_API
//     points it elsewhere;
//   - a mock for local work, used by the dev server (which runs no Functions) unless VITE_GIVEAWAY_API is
//     set, or by any build with VITE_GIVEAWAY_MOCK=1. It keeps its entries in this browser
//     (localStorage), refuses a repeat email, and draws a made-up winner at every 100th entry. ?mock=97
//     sets its count, to try the 100th entry.
//     Never deploy with VITE_GIVEAWAY_MOCK=1: the page would show made-up numbers as live.
//
// An entry counts the moment it's saved (the owner, 2026-12-21): no confirmation step; the receipt email
// goes out then. The draw is the owner's, by hand (out of scope here).

import { BATCH_SIZE, GIVEAWAY_URL, MAX_ENTRIES } from './giveawayMeta.js';
import { clampCount, nextNumber, normalizeCompany, normalizeEmail } from './logic.js';

/**
 * @typedef {object} GiveawayStatus
 * @property {number} count                    entries in the current batch, 0–99
 * @property {{ company: string } | null} lastWinner   null until the first draw
 * @property {boolean} ended                   all MAX_ENTRIES are in: no more entries
 */
/**
 * @typedef {object} EntryInput
 * @property {string} email
 * @property {string} company
 * @property {string | null} ref               the referral code the visitor arrived with (?ref=)
 * @property {string | null} turnstileToken    the site's bot check (landing/Turnstile.jsx)
 */
/**
 * @typedef {object} EntryResult
 * @property {string} entryId
 * @property {string} token                    lets this browser save the optional answers
 * @property {number} number                   the entry's place in its batch, 1–100
 * @property {string} referralUrl              the entrant's own link: the page with ?ref=<their code>
 */
/** @typedef {'duplicate' | 'invalid' | 'check_failed' | 'rate_limited' | 'closed' | 'unavailable'} EntryError */
/** @typedef {{ ok: true, entry: EntryResult } | { ok: false, error: EntryError }} EntryResponse */
/** @typedef {{ pools?: string, software?: string }} Answers */

const OTHER_API = import.meta.env.VITE_GIVEAWAY_API?.replace(/\/+$/, '') || '';
const API = OTHER_API || '/api/giveaway';
export const MOCK = import.meta.env.VITE_GIVEAWAY_MOCK === '1' || (import.meta.env.DEV && !OTHER_API);
/** The bot check runs only against the real API (the mock has nothing to verify it). */
export const USES_TURNSTILE = !MOCK;

// ── The real API ────────────────────────────────────────────────────────────
// The server names each refusal (server/giveaway.js); the status is the fallback.
const KNOWN_ERRORS = new Set(['duplicate', 'invalid', 'check_failed', 'rate_limited', 'closed']);
const BY_STATUS = { 409: 'duplicate', 410: 'closed', 422: 'invalid', 400: 'invalid', 429: 'rate_limited' };

async function refusal(res) {
  let named;
  try { named = (await res.json())?.error; } catch { /* not JSON: a 404 page or a proxy's error */ }
  return KNOWN_ERRORS.has(named) ? named : BY_STATUS[res.status] ?? 'unavailable';
}

const real = {
  /** @returns {Promise<GiveawayStatus>} */
  async getStatus() {
    const res = await fetch(`${API}/status`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const data = await res.json();
    return { count: clampCount(data.count), lastWinner: data.lastWinner?.company ? { company: String(data.lastWinner.company) } : null, ended: data.ended === true };
  },
  /** @param {EntryInput} input @returns {Promise<EntryResponse>} */
  async createEntry(input) {
    try {
      const res = await fetch(`${API}/entries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) return { ok: false, error: await refusal(res) };
      return { ok: true, entry: await res.json() };
    } catch {
      return { ok: false, error: 'unavailable' };
    }
  },
  /** @param {string} entryId @param {string} token @param {Answers} answers */
  async saveAnswers(entryId, token, answers) {
    const res = await fetch(`${API}/entries/${encodeURIComponent(entryId)}/answers`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, ...answers }),
    });
    if (!res.ok) throw new Error(`answers ${res.status}`);
  },
};

// ── The mock (local work only) ──────────────────────────────────────────────
const KEY = 'gw-mock-v1';
const MADE_UP_COMPANIES = ['Gulf Coast Pool Co', 'Blue Lagoon Pool Service', 'Crystal Clear Pools', 'Palm Shade Pool Care', 'Sunset Splash Pools'];
const fresh = () => ({ total: 37, entries: [], winners: [] }); // 37 in so far, no winner yet
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const code = () => Math.random().toString(36).slice(2, 8).toUpperCase();

function readMock() {
  let state;
  try { state = JSON.parse(localStorage.getItem(KEY)) ?? fresh(); } catch { state = fresh(); }
  // ?mock=97: start this page's count there (read once: load() keeps the state for the page).
  const set = new URLSearchParams(location.search).get('mock');
  if (set === 'ended') state.total = MAX_ENTRIES; // ?mock=ended: all the entries are in
  else if (set !== null) state.total = Math.floor(state.total / BATCH_SIZE) * BATCH_SIZE + clampCount(set);
  return state;
}
const writeMock = (state) => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private window: kept for this page only */ } };
let memory; // this page's state (also all there is when localStorage is unavailable)
const load = () => memory ?? (memory = readMock());
const save = (state) => { memory = state; writeMock(state); };

const mock = {
  async getStatus() {
    await wait(350);
    const s = load();
    return { count: s.total % BATCH_SIZE, lastWinner: s.winners.at(-1) ?? null, ended: s.total >= MAX_ENTRIES };
  },
  async createEntry(input) {
    await wait(700);
    const s = load();
    const email = normalizeEmail(input.email);
    if (s.total >= MAX_ENTRIES) return { ok: false, error: 'closed' };
    if (s.entries.some((e) => e.email === email)) return { ok: false, error: 'duplicate' };
    const number = nextNumber(s.total % BATCH_SIZE);
    const entry = { entryId: `mock-${s.total + 1}`, token: code(), number, referralUrl: `${GIVEAWAY_URL}?ref=${code()}` };
    s.entries.push({ ...entry, email, company: input.company.trim(), companyKey: normalizeCompany(input.company), ref: input.ref, answers: {} });
    s.total += 1;
    if (number === BATCH_SIZE) {
      // The draw: one of this batch's entries. The mock only knows this browser's, so mostly made-up ones.
      const batch = s.entries.slice(-BATCH_SIZE).filter((e) => e.number <= BATCH_SIZE);
      const pool = [...batch.map((e) => e.company), ...MADE_UP_COMPANIES];
      s.winners.push({ company: pool[Math.floor(Math.random() * pool.length)] });
    }
    save(s);
    return { ok: true, entry };
  },
  async saveAnswers(entryId, token, answers) {
    await wait(250);
    const s = load();
    const e = s.entries.find((x) => x.entryId === entryId && x.token === token);
    if (!e) throw new Error('answers 404');
    e.answers = { ...e.answers, ...answers };
    save(s);
  },
};

/** The giveaway API: the mock locally, /api/giveaway (or VITE_GIVEAWAY_API) everywhere else. */
export const giveawayApi = MOCK ? mock : real;
