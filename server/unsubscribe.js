// The site's email unsubscribe list, and its page at /unsubscribe (a Pages Function: functions/unsubscribe.js).
// The owner's choice (2026-12-21): one list for every email the site sends, kept in the giveaway's D1
// database (GIVEAWAY_DB, table email_prefs in server/giveaway-schema.sql) rather than in Resend's contacts,
// so the site's Resend key stays sending-only. So far only the giveaway receipt uses it (server/giveaway.js).
//
// Each address sent a marketing email gets a row with a random code, which its unsubscribe link carries, so
// nobody can unsubscribe an address without its link. A sender calls marketingLink() first: it returns the
// address's unsubscribe link, or null when the address has unsubscribed or the list can't be read. Then the
// sender sends no marketing to it.
//
//   GET  /unsubscribe?t=CODE   a page with one Unsubscribe button. Opening the link changes nothing, because
//                              mail scanners (Outlook's Safe Links and others) open links on their own.
//   POST /unsubscribe?t=CODE   unsubscribes: the page's button, or Gmail's own Unsubscribe next to the sender
//                              (RFC 8058 one-click: the List-Unsubscribe headers, body "List-Unsubscribe=One-Click").
//                              With action=resubscribe in the body, subscribes again (the page's undo).
// A wrong or missing code gets a 404 page, and no database a 503 page. The pages are noindex and send no referrer.
// To unsubscribe someone by hand, see the INSERT in server/giveaway-schema.sql.

import { escapeHtml } from './requestForm.js';

const SITE = 'https://getpoolnautics.com';
export const UNSUBSCRIBE_PATH = '/unsubscribe';
const HELP_EMAIL = 'privacy@getpoolnautics.com'; // the Privacy Policy's address for unsubscribing
const TOKEN_RE = /^[0-9a-f]{32,64}$/; // the table's default: lower(hex(randomblob(18)))
const MAX_BODY = 2_000;

/** The address's row, made on first use: its code never changes. */
const PREFS = `INSERT INTO email_prefs (email) VALUES (?1)
  ON CONFLICT (email) DO UPDATE SET token = token
  RETURNING token, unsubscribed_at`;

/**
 * The address's unsubscribe link, or null: it has unsubscribed, or the list can't be read (no database,
 * no table yet). Either way, null means send it no marketing.
 */
export async function marketingLink(db, email) {
  try {
    if (!db) throw new Error('the GIVEAWAY_DB database is not bound');
    const row = await db.prepare(PREFS).bind(String(email ?? '').trim().toLowerCase()).first();
    if (!row?.token) throw new Error('no row returned');
    return row.unsubscribed_at ? null : `${SITE}${UNSUBSCRIBE_PATH}?t=${row.token}`;
  } catch (err) {
    console.error('Unsubscribe list: sending without marketing:', err);
    return null;
  }
}

/**
 * The headers that give Gmail (and Apple Mail, Yahoo, Outlook) their own Unsubscribe next to the sender. For
 * newsletters, not confirmations: Gmail reads them as bulk mail, and the giveaway receipt landed in Promotions
 * with them (2026-12-22), so it leaves them out.
 */
export const listUnsubscribeHeaders = (url) => ({
  'List-Unsubscribe': `<${url}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
});

/**
 * @param {Request} request
 * @param {object} env
 * @param {{ now?: number }} [options]
 */
export async function handleUnsubscribe(request, env, { now = Date.now() } = {}) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { allow: 'GET, POST', 'cache-control': 'no-store' } });
  }
  const db = env.GIVEAWAY_DB;
  if (!db) {
    console.error('Unsubscribe: the GIVEAWAY_DB database is not bound.');
    return page(503, UNAVAILABLE);
  }
  const token = new URL(request.url).searchParams.get('t') ?? '';
  if (!TOKEN_RE.test(token)) return page(404, BAD_LINK);
  try {
    if (request.method === 'GET') {
      const row = await db.prepare('SELECT email, unsubscribed_at FROM email_prefs WHERE token = ?1').bind(token).first();
      if (!row) return page(404, BAD_LINK);
      return page(200, row.unsubscribed_at ? unsubscribed(row.email, token) : confirm(row.email, token));
    }
    const form = await readForm(request);
    if (form.get('action') === 'resubscribe') {
      const row = await db.prepare('UPDATE email_prefs SET unsubscribed_at = NULL, unsubscribed_via = NULL WHERE token = ?1 RETURNING email')
        .bind(token).first();
      return row ? page(200, subscribedAgain(row.email, token)) : page(404, BAD_LINK);
    }
    // Unsubscribing twice keeps the first time and how.
    const via = form.get('List-Unsubscribe') === 'One-Click' ? 'one-click' : 'page';
    const row = await db.prepare(`UPDATE email_prefs SET unsubscribed_at = COALESCE(unsubscribed_at, ?2), unsubscribed_via = COALESCE(unsubscribed_via, ?3)
      WHERE token = ?1 RETURNING email`).bind(token, new Date(now).toISOString(), via).first();
    return row ? page(200, unsubscribed(row.email, token)) : page(404, BAD_LINK);
  } catch (err) {
    console.error('Unsubscribe:', err);
    return page(503, UNAVAILABLE);
  }
}

/** The POST body's fields (urlencoded, as the page sends; or multipart, as some one-click senders do). */
async function readForm(request) {
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return new URLSearchParams();
  try {
    return await request.formData();
  } catch {
    return new URLSearchParams();
  }
}

// ── The page ─────────────────────────────────────────────────────────────────
// In the layout of the emails: white, 560px, the logo top left (public/email/poolnautics-logo.png).
// (Wording: Claude's, 2026-12-21, for the owner to review.)
const action = (token) => `${UNSUBSCRIBE_PATH}?t=${encodeURIComponent(token)}`;
const button = (token, label, { resubscribe = false, secondary = false } = {}) => `
    <form method="post" action="${escapeHtml(action(token))}">
      ${resubscribe ? '<input type="hidden" name="action" value="resubscribe">' : ''}
      <button type="submit"${secondary ? ' class="secondary"' : ''}>${label}</button>
    </form>`;
const helpLink = `<a href="mailto:${HELP_EMAIL}">${HELP_EMAIL}</a>`;

const confirm = (email, token) => ({
  title: 'Unsubscribe',
  heading: 'Unsubscribe from Poolnautics emails?',
  body: `<p>We’ll stop sending marketing emails to <strong>${escapeHtml(email)}</strong>.</p>
    <p class="note">You’ll still get the emails you need, like your account’s emails, or a message if your company wins the giveaway.</p>
    ${button(token, 'Unsubscribe')}`,
});
const unsubscribed = (email, token) => ({
  title: 'Unsubscribed',
  heading: 'You’re unsubscribed',
  body: `<p><strong>${escapeHtml(email)}</strong> won’t get marketing emails from Poolnautics anymore.</p>
    <p class="note">Unsubscribed by mistake?</p>
    ${button(token, 'Subscribe again', { resubscribe: true, secondary: true })}`,
});
const subscribedAgain = (email, token) => ({
  title: 'Subscribed again',
  heading: 'You’re subscribed again',
  body: `<p><strong>${escapeHtml(email)}</strong> will get Poolnautics emails again.</p>
    ${button(token, 'Unsubscribe', { secondary: true })}`,
});
const BAD_LINK = {
  title: 'Link not found',
  heading: 'This link doesn’t work',
  body: `<p>Part of it may be missing, for example if it was copied from an email. Open it from the email itself, or email ${helpLink} and we’ll unsubscribe you.</p>`,
};
const UNAVAILABLE = {
  title: 'Something went wrong',
  heading: 'Something went wrong',
  body: `<p>We couldn’t update your email settings just now. Try again in a minute, or email ${helpLink} and we’ll do it for you.</p>`,
};

const PAGE_HEADERS = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'referrer-policy': 'no-referrer', // the code is in the address: don't hand it to another site
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const CSS = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #ffffff; color: #1c1917; font-family: ${FONT}; -webkit-text-size-adjust: 100%; }
  main { max-width: 608px; margin: 0 auto; padding: 40px 24px 48px; }
  .logo { display: block; width: 160px; height: 44px; }
  h1 { margin: 40px 0 0; font-size: 30px; line-height: 1.2; letter-spacing: -0.6px; font-weight: 700; }
  p { margin: 16px 0 0; font-size: 17px; line-height: 1.6; color: #44403c; }
  p.note { font-size: 15px; color: #78716c; }
  strong { color: #1c1917; font-weight: 600; overflow-wrap: anywhere; }
  a { color: #1d65f4; }
  form { margin: 28px 0 0; }
  p.note + form { margin-top: 16px; }
  button { appearance: none; border: 0; border-radius: 8px; background: #1d65f4; color: #ffffff; font-family: inherit; font-size: 16px; font-weight: 600; line-height: 1; padding: 15px 28px; cursor: pointer; }
  button:hover { background: #1554d6; }
  button:focus-visible { outline: 3px solid #93c5fd; outline-offset: 2px; }
  button.secondary { background: #ffffff; color: #1c1917; border: 1px solid #d6d3d1; }
  button.secondary:hover { background: #fafaf9; }
  footer { margin: 48px 0 0; padding: 24px 0 0; border-top: 1px solid #e7e5e4; }
  footer p { margin: 0; font-size: 13px; line-height: 1.5; color: #78716c; }
  footer a { color: #78716c; }
  @media (max-width: 480px) { main { padding: 32px 16px 40px; } h1 { font-size: 26px; } }`;

function page(status, { title, heading, body }) {
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${escapeHtml(title)} · Poolnautics</title>
  <style>${CSS}</style>
</head>
<body>
  <main>
    <a href="${SITE}"><img class="logo" src="/email/poolnautics-logo.png" width="160" height="44" alt="Poolnautics"></a>
    <h1>${escapeHtml(heading)}</h1>
    ${body}
    <footer>
      <p>Poolnautics LLC · 212 48th St N, St. Petersburg, FL 33713 · <a href="${SITE}">getpoolnautics.com</a></p>
    </footer>
  </main>
</body>
</html>`;
  return new Response(html, { status, headers: PAGE_HEADERS });
}
