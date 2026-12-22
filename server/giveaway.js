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
// gets a receipt (with Poolnautics' pitch and an unsubscribe link, unless they've unsubscribed); the 100th entry of a batch also emails the owner that it's ready to draw. The draw is
// the owner's, by hand (out of scope here: ask first), from every entry so far that hasn't won (entries
// carry over, as the page and the rules say): its result goes in the winners table. Entries close at the
// 1,000th (the owner, 2026-12-21: ten winners).
//
// Environment (Cloudflare Pages → Settings → Bindings / Variables and Secrets):
//   GIVEAWAY_DB           D1 database binding (required), set up with server/giveaway-schema.sql; it also
//                         holds the site's unsubscribe list (email_prefs, server/unsubscribe.js)
//   FORM_LIMITS           KV binding, the forms' own (required for entering): tries per IP
//   RESEND_API_KEY        the receipt and the owner's batch email (without it, entries still save)
//   NOTIFY_TO             gets the "batch is full" email
//   MAIL_FROM, TURNSTILE_SECRET_KEY, ALLOWED_ORIGINS, MAIL_DRY_RUN: as the forms use them (emails go from
//                         support@poolnautics.app, MAIL_FROM only while Resend refuses it: sendEmail)
//   GIVEAWAY_SEGMENT_ID   optional: a Resend segment each entrant is added to (the popup's fine print
//                         says they'll hear about the giveaway and Poolnautics). Resend doesn't see the
//                         site's unsubscribe list: exclude its addresses before sending to the segment.

import { BATCH_SIZE, GIVEAWAY_RULES_PATH, GIVEAWAY_URL, MAX_ENTRIES, MAX_WINNERS, ORIGIN, POOL_OPTIONS, PRIZE_MONTHS, SOFTWARE_OPTIONS } from '../landing/giveaway/giveawayMeta.js';
import { TRIAL_DAYS } from '../aiFacts.js';
import { normalizeCompany, normalizeEmail } from '../landing/giveaway/logic.js';
import { DEFAULT_ORIGINS, EMAIL_RE, SUPPORT_EMAIL, bump, escapeHtml, resend, sendEmail, sha256, verifyTurnstile } from './requestForm.js';
import { listUnsubscribeHeaders, marketingLink } from './unsubscribe.js';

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
const RULES_URL = `${ORIGIN}${GIVEAWAY_RULES_PATH}`;
const SIGNUP_URL = 'https://app.poolnautics.app/signup'; // the app's sign-up form (checked 2026-12-21)
const MAILING_ADDRESS = 'Poolnautics LLC, 212 48th St N, St. Petersburg, FL 33713'; // as in the rules and the Terms
const ENTRY_DATE = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'long' }); // December 21, 2026, in ET
const FEATURES = [
  'Billing: recurring invoices sent automatically on schedule, with autopay',
  'Late payers: automatic reminders and late fees',
  'Quotes: give customers multiple options and let them approve with one tap',
  'Repairs: requests from the field and work orders',
  'Routes: drag-and-drop scheduling and route optimization',
  'Technicians: an iPhone app for photos, readings and service reports',
  'Customers: texting and email from your business',
];

// The entrant's receipt, in the owner's words (2026-12-21), word for word. "When entry N is in" is the
// entry that draws this entry's batch: 100, 200 … 1,000. The entry's number and time are still saved
// (entries.seq, created_at) but no longer shown.
//
// The Poolnautics part (from "Didn't get a chance…" to the two links) goes only with an unsubscribe link,
// which the sender gets only for an address that hasn't unsubscribed (marketingLink, server/unsubscribe.js).
// Without one, the receipt is the confirmation alone.
//
// Plain text and HTML, made from the same blocks so they always say the same. The HTML is the app's
// welcome email's layout (web app, accountEmails.ts): white, 560px, the Poolnautics logo top left, the
// words as plain paragraphs. The owner tested that layout in Gmail (2026-12-20): the logo, a button and
// preview text kept it in Updates, and only round number badges moved it to Promotions.
const LOGO = { url: `${ORIGIN}/email/poolnautics-logo.png`, width: 160, height: 44 }; // the app's email logo, copied into public/email/
const LINE = '\n';
const link = (href, label) => ({ href, label }); // text: the address ("label: address" with a label); HTML: the label, else the address

function receiptBlocks({ company, batch, referralUrl, enteredAt = Date.now(), unsubscribeUrl = null }) {
  const drawnAt = (batch * BATCH_SIZE).toLocaleString('en-US');
  const body = [
    ['Hi,'],
    [`This confirms your entry in the Poolnautics giveaway for ${endSentence(company)}`],
    [`Entry date: ${ENTRY_DATE.format(new Date(enteredAt))}`],
    [`When entry ${drawnAt} is in, one company is drawn at random and gets ${PRIZE_MONTHS} months of Poolnautics credited to its account.`],
  ];
  if (unsubscribeUrl) {
    body.push(
      [{ strong: "Didn't get a chance to see what Poolnautics is?" }],
      ["Here's the quick version. It's all-in-one software for pool service companies, and it takes care of:"],
      { list: FEATURES },
      [`You don't have to wait for the drawing to try it. It's free for ${TRIAL_DAYS} days, with no credit card, and we'll import your customer list for free. Starting a trial doesn't change your odds.`],
      ['Start your free trial: ', link(SIGNUP_URL), LINE, 'See how it works: ', link(ORIGIN)],
    );
  }
  body.push(
    ['If you have a question, just reply to this email.'],
    ['Jonathan Timms', LINE, 'Founder, Poolnautics'],
    ['Your share link: ', link(referralUrl), LINE, 'Official rules: ', link(RULES_URL)],
  );
  const footer = unsubscribeUrl ? [MAILING_ADDRESS, LINE, link(unsubscribeUrl, 'Unsubscribe')] : [MAILING_ADDRESS];
  return { body, footer };
}

const pieceText = (piece) => (typeof piece === 'string' ? piece : piece.strong ?? (piece.label ? `${piece.label}: ${piece.href}` : piece.href));
const blockText = (block) => (block.list ? block.list.map((item) => `- ${item}`).join('\n') : block.map(pieceText).join(''));

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const INK = '#1c1917';
const BODY = '#44403c';
const MUTED = '#78716c';
const RULE = '#e7e5e4';
const LINK_BLUE = '#1d65f4'; // the site's link blue (--brand-blue-deep): 5:1 on white
const type = (size, color, extra = '') => `font-size:${size}px;color:${color};font-family:${FONT};${extra}`;
const pieceHtml = (piece, linkColor) => {
  if (piece === LINE) return '<br>';
  if (typeof piece === 'string') return escapeHtml(piece);
  if (piece.strong) return `<strong style="font-weight:600;color:${INK};">${escapeHtml(piece.strong)}</strong>`;
  return `<a href="${escapeHtml(piece.href)}" target="_blank" rel="noopener noreferrer" style="color:${linkColor};text-decoration:underline;word-break:break-word;">${escapeHtml(piece.label ?? piece.href)}</a>`;
};
const blockHtml = (block, i) => (block.list
  ? `<ul style="margin:12px 0 0 0;padding:0 0 0 22px;">${block.list.map((item) => `<li style="margin:6px 0 0 0;${type(16, BODY, 'line-height:1.5;')}">${escapeHtml(item)}</li>`).join('')}</ul>`
  : `<p style="margin:${i === 0 ? 0 : 16}px 0 0 0;${type(16, BODY, 'line-height:1.6;')}">${block.map((piece) => pieceHtml(piece, LINK_BLUE)).join('')}</p>`);

function receiptHtml(subject, { body, footer }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:${FONT};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ffffff;">
    <tr>
      <td align="center" style="padding:40px 24px 48px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;">
          <tr>
            <td style="padding:0;">
              <img src="${LOGO.url}" width="${LOGO.width}" height="${LOGO.height}" alt="Poolnautics" style="display:block;border:0;outline:none;text-decoration:none;${type(20, INK, 'font-weight:700;')}">
            </td>
          </tr>
          <tr>
            <td style="padding:32px 0 0 0;">
              ${body.map(blockHtml).join('\n              ')}
            </td>
          </tr>
          <tr>
            <td style="padding:40px 0 0 0;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="border-top:1px solid ${RULE};font-size:0;line-height:0;">&nbsp;</td></tr></table>
              <p style="margin:24px 0 0 0;${type(13, MUTED, 'line-height:1.5;')}">${footer.map((piece) => pieceHtml(piece, MUTED)).join('')}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function receiptEmail(entry) {
  const blocks = receiptBlocks(entry);
  const subject = 'Your entry is confirmed';
  return {
    subject,
    text: [...blocks.body.map(blockText), blocks.footer.map(pieceText).join('')].join('\n\n'),
    html: receiptHtml(subject, blocks),
  };
}

// (Wording: Claude's, 2026-12-21, for the owner to review.)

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

// From the support address, like every email the site sends (sendEmail, server/requestForm.js). The
// receipt's Poolnautics part, its unsubscribe link and Gmail's one-click Unsubscribe only for an address
// that hasn't unsubscribed (server/unsubscribe.js); an unsubscribed address isn't added to the segment either.
async function sendEmails(env, entry) {
  if (!env.RESEND_API_KEY && env.MAIL_DRY_RUN !== '1') return;
  const unsubscribeUrl = await marketingLink(env.GIVEAWAY_DB, entry.email);
  await sendEmail(env, {
    to: [entry.email],
    reply_to: SUPPORT_EMAIL,
    ...receiptEmail({ ...entry, unsubscribeUrl }),
    ...(unsubscribeUrl ? { headers: listUnsubscribeHeaders(unsubscribeUrl) } : {}),
  });
  if (entry.number === BATCH_SIZE && env.NOTIFY_TO) await sendEmail(env, { to: [env.NOTIFY_TO], ...batchFullEmail(entry) });
  if (env.GIVEAWAY_SEGMENT_ID && unsubscribeUrl) {
    const segment = env.GIVEAWAY_SEGMENT_ID;
    const created = await resend(env, '/contacts', { email: entry.email, unsubscribed: false, segments: [{ id: segment }] }, { quiet: true });
    if (!created.ok) await resend(env, `/contacts/${encodeURIComponent(entry.email)}/segments/${segment}`);
  }
}
