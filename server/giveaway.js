// The giveaway's server (/giveaway, pages/giveaway.jsx; its browser side is landing/giveaway/api.js):
// the count toward the next winner, entering, and the two optional answers. Runs as a Cloudflare Pages
// Function (functions/api/giveaway/[[path]].js) beside the site's form handler (server/requestForm.js),
// whose pieces it reuses. Entries live in a Cloudflare D1 database (server/giveaway-schema.sql).
//
// All in Cloudflare (the owner, 2026-12-21): nothing here reads the app's accounts. So "a Poolnautics
// account more than 60 days old can't enter" is checked by hand when a winner is cross-referenced with
// the app, where the win is credited.
//
//   GET   /api/giveaway/status  → 200 { count, lastWinner: { company } | null, ended }
//         count: entries in the current batch, 0–99. ended: all MAX_ENTRIES (1,000) are in.
//   POST  /api/giveaway/entries  { email, company, ref, turnstileToken }
//         → 201 { entryId, token, number, referralUrl }   number: its place in its batch, 1–100
//           410 closed         the giveaway has all its entries (it ends with the 10th winner)
//           409 duplicate      that email has already entered
//           422 invalid        a field failed the checks below
//           403 check_failed   the Turnstile bot check failed
//           429 rate_limited   too many tries from this IP this hour
//   PATCH /api/giveaway/entries/{entryId}/answers  { token, pools?, software? } → 204 (404: wrong id or token)
//         Unused since the owner took the two optional questions out of the popup (2026-12-21); kept, with
//         its database columns, so they can come back.
//   Any of them: 503 unavailable when the database isn't bound or fails; 403 forbidden from another site.
//
// An entry counts the moment it's saved (the owner, 2026-12-21). It takes the next number in a single
// SQL statement, so two entries at the same moment can't share one, and a refused entry takes none. A
// company already entered under another email is flagged (company_seen), never refused. The entrant
// gets a receipt; the 100th entry of a batch also emails the owner that it's ready to draw. The draw is
// the owner's, by hand (out of scope here: ask first), from every entry so far that hasn't won (entries
// carry over, as the page and the rules say): its result goes in the winners table. Entries close at the
// 1,000th (the owner, 2026-12-21: ten winners).
//
// Environment (Cloudflare Pages → Settings → Bindings / Variables and Secrets):
//   GIVEAWAY_DB           D1 database binding (required), set up with server/giveaway-schema.sql
//   FORM_LIMITS           KV binding, the forms' own (required for entering): tries per IP
//   RESEND_API_KEY        the receipt and the owner's batch email (without it, entries still save)
//   NOTIFY_TO             gets the "batch is full" email
//   MAIL_FROM, TURNSTILE_SECRET_KEY, ALLOWED_ORIGINS, MAIL_DRY_RUN: as the forms use them (emails go from
//                         support@poolnautics.com, MAIL_FROM only while Resend refuses it: sendEmail)
//   GIVEAWAY_SEGMENT_ID   optional: a Resend segment each entrant is added to (the popup's fine print
//                         says they'll hear about the giveaway and Poolnautics)

import { BATCH_SIZE, GIVEAWAY_RULES_PATH, GIVEAWAY_URL, MAX_ENTRIES, MAX_WINNERS, ORIGIN, POOL_OPTIONS, PRIZE_MONTHS, SOFTWARE_OPTIONS } from '../landing/giveaway/giveawayMeta.js';
import { normalizeCompany, normalizeEmail } from '../landing/giveaway/logic.js';
import { DEFAULT_ORIGINS, EMAIL_RE, SUPPORT_EMAIL, bump, escapeHtml, resend, sendEmail, sha256, verifyTurnstile } from './requestForm.js';

export const GIVEAWAY_LIMITS = {
  maxBodyBytes: 4_000,
  entryTriesPerIpPerHour: 10, // an office shares one IP, so a little more than one person needs
  maxEmail: 254,
  maxCompany: 150,
};

const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const json = (status, data) => new Response(JSON.stringify(data), { status, headers: HEADERS });
const noContent = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
const notAllowed = (allow) => new Response(JSON.stringify({ error: 'method_not_allowed' }), { status: 405, headers: { ...HEADERS, allow } });
const unavailable = () => json(503, { error: 'unavailable' });

const REF_RE = /^[A-Za-z0-9_-]{1,40}$/; // as landing/giveaway/state.jsx keeps it
const ID_RE = /^[0-9a-f-]{36}$/;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, for codes read aloud or retyped
const oneLine = (s, max) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, max);
const endSentence = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);

function randomCode(length = 8) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
}
function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const fromSite = (request, env) => {
  const allowed = env.ALLOWED_ORIGINS ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()) : DEFAULT_ORIGINS;
  return allowed.includes(request.headers.get('origin'));
};

/** The request's JSON body, or null when it's too big or not JSON. */
async function readBody(request) {
  if (Number(request.headers.get('content-length') || 0) > GIVEAWAY_LIMITS.maxBodyBytes) return null;
  const raw = await request.text();
  if (raw.length > GIVEAWAY_LIMITS.maxBodyBytes) return null;
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

/**
 * @param {Request} request
 * @param {object} env
 * @param {{ now?: number, waitUntil?: (p: Promise<unknown>) => void }} [options]
 */
export async function handleGiveaway(request, env, { now = Date.now(), waitUntil } = {}) {
  const path = new URL(request.url).pathname.replace(/^\/api\/giveaway/, '').replace(/\/+$/, '');
  if (!env.GIVEAWAY_DB) {
    console.error('Giveaway: the GIVEAWAY_DB database is not bound.');
    return unavailable();
  }
  if (path === '/status') return request.method === 'GET' ? getStatus(env.GIVEAWAY_DB) : notAllowed('GET');
  if (path === '/entries') return request.method === 'POST' ? createEntry(request, env, now, waitUntil) : notAllowed('POST');
  const answers = path.match(/^\/entries\/([^/]+)\/answers$/);
  if (answers) return request.method === 'PATCH' ? saveAnswers(request, env, answers[1]) : notAllowed('PATCH');
  return json(404, { error: 'not_found' });
}

// ── GET /status ──────────────────────────────────────────────────────────────
// Two index lookups (MAX on the unique seq, and the newest winner), however many entries there are.
async function getStatus(db) {
  try {
    const row = await db.prepare(`SELECT
        (SELECT MAX(seq) FROM entries) AS total,
        (SELECT e.company FROM winners w JOIN entries e ON e.id = w.entry_id ORDER BY w.batch DESC LIMIT 1) AS winner`).first();
    const total = Number(row?.total) || 0;
    return json(200, { count: total % BATCH_SIZE, lastWinner: row?.winner ? { company: row.winner } : null, ended: total >= MAX_ENTRIES });
  } catch (err) {
    console.error('Giveaway status:', err);
    return unavailable();
  }
}

// ── POST /entries ────────────────────────────────────────────────────────────
// The next seq, the cap on entries, the duplicate-company flag and the referrer check, all in the one
// insert. Past the cap it inserts nothing (and returns no row).
const INSERT_ENTRY = `INSERT INTO entries
    (id, seq, email, company, company_key, company_seen, token_hash, ref_code, referred_by, ip_hash, country, created_at)
  SELECT ?1, next, ?2, ?3, ?4,
    EXISTS (SELECT 1 FROM entries WHERE company_key = ?4 AND ?4 <> ''),
    ?5, ?6, (SELECT ref_code FROM entries WHERE ref_code = ?7), ?8, ?9, ?10
  FROM (SELECT COALESCE(MAX(seq), 0) + 1 AS next FROM entries)
  WHERE next <= ?11
  RETURNING seq`;

/** Checks the entry's fields: the clean values, or the names of the fields that failed. */
export function validateEntry(body) {
  const email = normalizeEmail(typeof body.email === 'string' ? body.email : '');
  const company = oneLine(typeof body.company === 'string' ? body.company : '', GIVEAWAY_LIMITS.maxCompany + 1);
  const fields = [];
  if (!email || email.length > GIVEAWAY_LIMITS.maxEmail || !EMAIL_RE.test(email)) fields.push('email');
  if (!company || company.length > GIVEAWAY_LIMITS.maxCompany) fields.push('company');
  const ref = typeof body.ref === 'string' && REF_RE.test(body.ref) ? body.ref.toUpperCase() : null;
  return fields.length ? { fields } : { values: { email, company, ref } };
}

async function createEntry(request, env, now, waitUntil) {
  if (!fromSite(request, env)) return json(403, { error: 'forbidden' });
  const kv = env.FORM_LIMITS;
  if (!kv) {
    console.error('Giveaway: the FORM_LIMITS KV namespace is not bound.');
    return unavailable();
  }

  // Tries per IP per hour: every try counts, good or not.
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const ipHash = await sha256(`ip:${ip}`);
  if ((await bump(kv, `gw-try:${ipHash}`, 3600)) > GIVEAWAY_LIMITS.entryTriesPerIpPerHour) return json(429, { error: 'rate_limited' });

  const body = await readBody(request);
  if (!body) return json(400, { error: 'invalid' });
  const checked = validateEntry(body);
  if (checked.fields) return json(422, { error: 'invalid', fields: checked.fields });
  const { email, company, ref } = checked.values;

  if (env.TURNSTILE_SECRET_KEY && !(await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip))) {
    return json(403, { error: 'check_failed' });
  }

  const id = crypto.randomUUID();
  const token = randomToken();
  const tokenHash = await sha256(token);
  const country = oneLine(request.headers.get('cf-ipcountry'), 8) || null;
  let refCode;
  let seq;
  // A new share code (or, in a race, the next seq) could already be taken: one more go with fresh ones.
  for (let attempt = 0; attempt < 3 && !seq; attempt++) {
    refCode = randomCode();
    try {
      const row = await env.GIVEAWAY_DB.prepare(INSERT_ENTRY)
        .bind(id, email, company, normalizeCompany(company), tokenHash, refCode, ref, ipHash, country, new Date(now).toISOString(), MAX_ENTRIES)
        .first();
      if (!row) return json(410, { error: 'closed' });
      seq = Number(row.seq) || null;
    } catch (err) {
      const message = String(err?.message ?? err);
      if (/UNIQUE constraint failed: entries\.email/.test(message)) return json(409, { error: 'duplicate' });
      if (!/UNIQUE constraint failed: entries\.(ref_code|seq)/.test(message)) {
        console.error('Giveaway entry:', err);
        return unavailable();
      }
    }
  }
  if (!seq) return unavailable();

  const number = ((seq - 1) % BATCH_SIZE) + 1;
  const batch = Math.floor((seq - 1) / BATCH_SIZE) + 1;
  const referralUrl = `${GIVEAWAY_URL}?ref=${refCode}`;

  // The entry is saved and counts already: the emails are best effort, and don't hold up the answer.
  const mail = sendEmails(env, { email, company, number, batch, seq, referralUrl, enteredAt: now }).catch((err) => console.error('Giveaway emails:', err));
  if (waitUntil) waitUntil(mail);
  else await mail;

  return json(201, { entryId: id, token, number, referralUrl });
}

// ── PATCH /entries/{id}/answers ──────────────────────────────────────────────
// No IP limit here: it needs the entry's own token, which nobody can guess.
async function saveAnswers(request, env, id) {
  if (!fromSite(request, env)) return json(403, { error: 'forbidden' });
  if (!ID_RE.test(id)) return json(404, { error: 'not_found' });
  const body = await readBody(request);
  if (!body || typeof body.token !== 'string' || body.token.length > 100) return json(400, { error: 'invalid' });
  const pick = (value, options) => (value === undefined || value === null ? null : options.includes(value) ? value : false);
  const pools = pick(body.pools, POOL_OPTIONS);
  const software = pick(body.software, SOFTWARE_OPTIONS);
  if (pools === false || software === false || (pools === null && software === null)) return json(422, { error: 'invalid' });
  try {
    const result = await env.GIVEAWAY_DB.prepare('UPDATE entries SET pools = COALESCE(?1, pools), software = COALESCE(?2, software) WHERE id = ?3 AND token_hash = ?4')
      .bind(pools, software, id, await sha256(body.token))
      .run();
    if (!result?.meta?.changes) return json(404, { error: 'not_found' });
    return noContent();
  } catch (err) {
    console.error('Giveaway answers:', err);
    return unavailable();
  }
}

// ── The emails ───────────────────────────────────────────────────────────────
// (Wording: Claude's, 2026-12-21, for the owner to review.)
const SIGNATURE = ['Jonathan Timms', 'Founder, Poolnautics', 'getpoolnautics.com'];
const RULES_URL = `${ORIGIN}${GIVEAWAY_RULES_PATH}`;
const ENTERED_AT = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'long', timeStyle: 'short' });

// The receipt is a confirmation, written and sent like one so Gmail files it with confirmations, not in
// Promotions (the first live receipt landed there, 2026-12-21; the owner wants confirmations kept out of
// it): plain text only, no HTML; the entry's details as facts; no sales lines or "giveaway" in the
// subject. Gmail still decides the tab; this is what moves it.
export function receiptEmail({ company, number, referralUrl, enteredAt = Date.now() }) {
  const next = number === BATCH_SIZE
    ? `Yours is entry ${BATCH_SIZE}, so a winner is drawn now from the entries in. If it isn’t you, your entry stays in for the next drawing.`
    : `When entry ${BATCH_SIZE} is in, one company is drawn at random and gets ${PRIZE_MONTHS} months of Poolnautics credited to its account. If it isn’t you, your entry stays in for the next drawing.`;
  const lines = [
    'Hi,',
    `This confirms your entry in the Poolnautics giveaway for ${endSentence(company)}`,
    [`Entry: ${number} of ${BATCH_SIZE}`, `Entered: ${ENTERED_AT.format(new Date(enteredAt))} ET`].join('\n'),
    next,
    `Your share link: ${referralUrl}\nOfficial rules: ${RULES_URL}`,
    'If you have a question, just reply to this email.',
  ];
  return {
    subject: `Your entry is confirmed (${number} of ${BATCH_SIZE})`,
    text: `${lines.join('\n\n')}\n\n${SIGNATURE.join('\n')}`,
  };
}

export function batchFullEmail({ batch, seq }) {
  const last = batch >= MAX_WINNERS;
  const text = [
    `Entry ${seq} just came in, so drawing ${batch} of ${MAX_WINNERS} is due.${last ? ' It’s the last one: the giveaway now takes no more entries.' : ''}`,
    `It’s drawn from every entry so far that hasn’t won (entries carry over, as the page and the official rules say). They are listed by this command (or run the SELECT in the database’s Console in the Cloudflare dashboard):`,
    `  npx wrangler d1 execute poolnautics-giveaway --remote --command "SELECT * FROM batch_entries WHERE seq <= ${seq} AND id NOT IN (SELECT entry_id FROM winners) ORDER BY seq"`,
    'Once the winner is drawn and checked against the app (an account more than 60 days old on the day they entered can’t win; the rules give them 7 days to reply), record it, and the page shows the company as Last winner:',
    `  npx wrangler d1 execute poolnautics-giveaway --remote --command "INSERT INTO winners (batch, entry_id) VALUES (${batch}, '<entry id>')"`,
  ].join('\n\n');
  return { subject: `Giveaway: drawing ${batch} of ${MAX_WINNERS} is due`, text, html: `<pre style="font:13px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap">${escapeHtml(text)}</pre>` };
}

// From the support address, like every email the site sends (sendEmail, server/requestForm.js).
async function sendEmails(env, entry) {
  if (!env.RESEND_API_KEY && env.MAIL_DRY_RUN !== '1') return;
  await sendEmail(env, { to: [entry.email], reply_to: SUPPORT_EMAIL, ...receiptEmail(entry) });
  if (entry.number === BATCH_SIZE && env.NOTIFY_TO) await sendEmail(env, { to: [env.NOTIFY_TO], ...batchFullEmail(entry) });
  if (env.GIVEAWAY_SEGMENT_ID) {
    const segment = env.GIVEAWAY_SEGMENT_ID;
    const created = await resend(env, '/contacts', { email: entry.email, unsubscribed: false, segments: [{ id: segment }] }, { quiet: true });
    if (!created.ok) await resend(env, `/contacts/${encodeURIComponent(entry.email)}/segments/${segment}`);
  }
}
