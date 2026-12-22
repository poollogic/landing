// node --test server/  (npm test). The giveaway's server against its real SQL (server/d1-sqlite.mjs).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { handleGiveaway, GIVEAWAY_LIMITS, receiptEmail } from './giveaway.js';
import { sqliteD1 } from './d1-sqlite.mjs';

const kvStore = () => {
  const m = new Map();
  return { get: async (k) => (m.has(k) ? m.get(k) : null), put: async (k, v) => { m.set(k, v); } };
};

let sent;
let turnstileOk;
let resendStatus;
beforeEach(() => {
  sent = [];
  turnstileOk = true;
  resendStatus = 200;
  globalThis.fetch = async (url, init) => {
    if (String(url).includes('turnstile')) return new Response(JSON.stringify({ success: turnstileOk }));
    sent.push({ url: String(url), body: init.body ? JSON.parse(init.body) : null });
    return new Response('{}', { status: resendStatus });
  };
});

const SITE = 'https://getpoolnautics.com';
const env = (extra = {}) => ({ GIVEAWAY_DB: sqliteD1(), FORM_LIMITS: kvStore(), RESEND_API_KEY: 'k', NOTIFY_TO: 'owner@example.com', ...extra });
let ipSeq = 0;
const freshIp = () => `203.0.113.${(ipSeq++ % 250) + 1}-${ipSeq}`;
const request = (method, path, body, { origin = SITE, ip = freshIp() } = {}) => new Request(`${SITE}/api/giveaway${path}`, {
  method,
  headers: { ...(origin ? { origin } : {}), 'cf-connecting-ip': ip, 'cf-ipcountry': 'US', 'content-type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
});
const call = async (e, method, path, body, opts) => {
  const res = await handleGiveaway(request(method, path, body, opts), e);
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
};
const enter = (e, over = {}, opts) => call(e, 'POST', '/entries', { email: 'mike@bayside.com', company: 'Bayside Pool Co', ref: null, turnstileToken: 't', ...over }, opts);
const status = async (e) => (await call(e, 'GET', '/status')).data;
const rows = (e, sql) => e.GIVEAWAY_DB.raw.prepare(sql).all().map((r) => ({ ...r }));

test('an empty giveaway: count 0, no winner yet', async () => {
  assert.deepEqual(await status(env()), { count: 0, lastWinner: null, ended: false });
});

test('an entry counts the moment it saves: entry 1, its own link, a receipt', async () => {
  const e = env();
  const { status: code, data } = await enter(e, { email: '  Mike@Bayside.com ' });
  assert.equal(code, 201);
  assert.equal(data.number, 1);
  assert.match(data.entryId, /^[0-9a-f-]{36}$/);
  assert.match(data.referralUrl, /^https:\/\/getpoolnautics\.com\/giveaway\?ref=[A-Z2-9]{8}$/);
  assert.ok(data.token.length >= 30);
  assert.deepEqual(await status(e), { count: 1, lastWinner: null, ended: false });
  const [row] = rows(e, 'SELECT * FROM entries');
  assert.equal(row.email, 'mike@bayside.com');
  assert.equal(row.country, 'US');
  assert.notEqual(row.token_hash, data.token); // only its hash is kept
  const receipt = sent.find((s) => s.url.endsWith('/emails'));
  assert.deepEqual(receipt.body.to, ['mike@bayside.com']);
  assert.equal(receipt.body.subject, 'Your entry is confirmed');
  assert.match(receipt.body.text, /\nWhen entry 100 is in, /);
  assert.equal(receipt.body.from, 'Poolnautics <support@poolnautics.app>');
  assert.equal(receipt.body.reply_to, 'support@poolnautics.app');
  assert.ok(receipt.body.text.includes(data.referralUrl));
  assert.match(receipt.body.html, /<img src="https:\/\/getpoolnautics\.com\/email\/poolnautics-logo\.png"/);
  const unsubscribe = receipt.body.text.match(/\nUnsubscribe: (https:\/\/getpoolnautics\.com\/unsubscribe\?t=[0-9a-f]{36})$/)[1];
  assert.deepEqual(receipt.body.headers, { 'List-Unsubscribe': `<${unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' });
  assert.ok(receipt.body.html.includes(`href="${unsubscribe}"`));
  assert.deepEqual(rows(e, 'SELECT email, unsubscribed_at FROM email_prefs'), [{ email: 'mike@bayside.com', unsubscribed_at: null }]);
});

test('an address on the unsubscribe list gets the confirmation alone: no pitch, no link, not added to the segment', async () => {
  const e = env({ GIVEAWAY_SEGMENT_ID: 'seg' });
  e.GIVEAWAY_DB.raw.prepare("INSERT INTO email_prefs (email, unsubscribed_at, unsubscribed_via) VALUES ('mike@bayside.com', '2026-12-20T00:00:00Z', 'page')").run();
  assert.equal((await enter(e)).status, 201);
  const receipt = sent.find((s) => s.url.endsWith('/emails')).body;
  assert.match(receipt.text, /This confirms your entry/);
  assert.doesNotMatch(`${receipt.text} ${receipt.html}`, /Didn't get a chance|Didn&#39;t get a chance|free trial|signup|Unsubscribe|unsubscribe/);
  assert.equal(receipt.headers, undefined);
  assert.ok(!sent.some((s) => s.url.includes('/contacts')));
  // A subscribed address is added, as before.
  assert.equal((await enter(e, { email: 'ann@clearwater.com', company: 'Clearwater Pools' })).status, 201);
  assert.equal(sent.filter((s) => s.url.endsWith('/contacts')).length, 1);
});

test('when the unsubscribe list can’t be read, the entry still counts and its receipt has no pitch', async () => {
  const e = env();
  e.GIVEAWAY_DB.raw.exec('DROP TABLE email_prefs'); // as on the live database before the table is added
  const errors = [];
  const log = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    assert.equal((await enter(e)).status, 201);
  } finally {
    console.error = log;
  }
  const receipt = sent.find((s) => s.url.endsWith('/emails')).body;
  assert.match(receipt.text, /This confirms your entry/);
  assert.doesNotMatch(receipt.text, /Didn't get a chance|Unsubscribe/);
  assert.equal(receipt.headers, undefined);
  assert.match(errors.join('\n'), /Unsubscribe list: sending without marketing/);
});

test('the same email again is refused and takes no number', async () => {
  const e = env();
  await enter(e);
  const again = await enter(e, { email: 'MIKE@bayside.com', company: 'Other name' });
  assert.equal(again.status, 409);
  assert.equal(again.data.error, 'duplicate');
  const next = await enter(e, { email: 'ann@clearwater.com', company: 'Clearwater Pools' });
  assert.equal(next.data.number, 2);
});

test('bad fields are refused with their names', async () => {
  const e = env();
  const r = await enter(e, { email: 'not-an-email', company: '   ' });
  assert.equal(r.status, 422);
  assert.deepEqual(r.data.fields, ['email', 'company']);
  assert.equal((await enter(e, { company: 'x'.repeat(GIVEAWAY_LIMITS.maxCompany + 1) })).status, 422);
  assert.equal((await call(e, 'POST', '/entries', 'just a string')).status, 400);
  assert.equal((await status(e)).count, 0);
});

test('only the site itself can enter or save answers', async () => {
  const e = env();
  assert.equal((await enter(e, {}, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await enter(e, {}, { origin: null })).status, 403);
  assert.equal((await call(e, 'PATCH', '/entries/00000000-0000-0000-0000-000000000000/answers', { token: 'x', pools: 'Up to 50' }, { origin: 'https://evil.example' })).status, 403);
});

test('the bot check, when it is set up', async () => {
  const e = env({ TURNSTILE_SECRET_KEY: 's' });
  turnstileOk = false;
  const r = await enter(e);
  assert.equal(r.status, 403);
  assert.equal(r.data.error, 'check_failed');
  turnstileOk = true;
  assert.equal((await enter(e)).status, 201);
});

test('too many tries from one IP in an hour', async () => {
  const e = env();
  const ip = '198.51.100.9';
  for (let i = 0; i < GIVEAWAY_LIMITS.entryTriesPerIpPerHour; i++) await enter(e, { email: `a${i}@x.com`, company: `Co ${i}` }, { ip });
  const r = await enter(e, { email: 'late@x.com', company: 'Late Co' }, { ip });
  assert.equal(r.status, 429);
  assert.equal(r.data.error, 'rate_limited');
});

test('a real referral code is recorded, a made-up one is not', async () => {
  const e = env();
  const first = await enter(e);
  const code = first.data.referralUrl.split('ref=')[1];
  await enter(e, { email: 'ann@clearwater.com', company: 'Clearwater Pools', ref: code.toLowerCase() });
  await enter(e, { email: 'bo@gulf.com', company: 'Gulf Pools', ref: 'NOTACODE' });
  const r = rows(e, 'SELECT email, referred_by FROM entries ORDER BY seq');
  assert.equal(r[1].referred_by, code);
  assert.equal(r[2].referred_by, null);
  assert.equal(rows(e, 'SELECT referrals FROM batch_entries WHERE seq = 1')[0].referrals, 1);
});

test('the same company under another email is flagged, not refused', async () => {
  const e = env();
  await enter(e, { company: 'Beachside Pool Care, LLC' });
  const r = await enter(e, { email: 'other@gmail.com', company: 'beachside pool care' });
  assert.equal(r.status, 201);
  assert.deepEqual(rows(e, 'SELECT company_seen FROM entries ORDER BY seq').map((x) => x.company_seen), [0, 1]);
});

test('entry 100 fills the batch: count back to 0, the owner is told, 101 is entry 1 of the next', async () => {
  const e = env();
  let last;
  for (let i = 1; i <= 100; i++) last = await enter(e, { email: `owner${i}@pool${i}.com`, company: `Pool Co ${i}` });
  assert.equal(last.data.number, 100);
  assert.equal((await status(e)).count, 0);
  const owner = sent.filter((s) => s.body?.to?.[0] === 'owner@example.com');
  assert.equal(owner.length, 1);
  assert.match(owner[0].body.subject, /drawing 1 of 10 is due/);
  assert.match(sent.filter((s) => s.body?.to?.[0] === 'owner100@pool100.com')[0].body.text, /\nWhen entry 100 is in, /);
  const next = await enter(e, { email: 'next@pool.com', company: 'Next Pool Co' });
  assert.equal(next.data.number, 1);
  assert.match(sent.filter((s) => s.body?.to?.[0] === 'next@pool.com')[0].body.text, /\nWhen entry 200 is in, /); // its own drawing, not the one just held
  assert.deepEqual(rows(e, 'SELECT batch, number FROM batch_entries WHERE seq = 101')[0], { batch: 2, number: 1 });
});

test('the owner’s email lists every entry that hasn’t won, as its query finds them', async () => {
  const e = env();
  for (let i = 1; i <= 100; i++) await enter(e, { email: `a${i}@pool.com`, company: `A Co ${i}` });
  const first = rows(e, 'SELECT id FROM entries WHERE seq = 7')[0];
  e.GIVEAWAY_DB.raw.prepare('INSERT INTO winners (batch, entry_id) VALUES (1, ?)').run(first.id);
  for (let i = 1; i <= 100; i++) await enter(e, { email: `b${i}@pool.com`, company: `B Co ${i}` });
  const mail = sent.filter((s) => s.body?.to?.[0] === 'owner@example.com').at(-1).body;
  assert.match(mail.subject, /drawing 2 of 10/);
  const query = mail.text.match(/--command "(SELECT[^"]+)"/)[1];
  const pool = rows(e, query);
  assert.equal(pool.length, 199); // both rounds, less the first winner
  assert.ok(!pool.some((r) => r.seq === 7));
});

test('ten winners: entries close at 1,000', async () => {
  const e = env();
  // 998 entries straight into the table, then the last two through the API.
  const insert = e.GIVEAWAY_DB.raw.prepare(`INSERT INTO entries (id, seq, email, company, company_key, token_hash, ref_code, created_at)
    VALUES (?, ?, ?, 'Co', 'co', 'h', ?, '2026-12-21T00:00:00Z')`);
  for (let s = 1; s <= 998; s++) insert.run(`00000000-0000-0000-0000-${String(s).padStart(12, '0')}`, s, `seed${s}@x.com`, `R${s}`);
  assert.equal((await enter(e, { email: 'n999@x.com' })).data.number, 99);
  const last = await enter(e, { email: 'n1000@x.com' });
  assert.equal(last.status, 201);
  assert.equal(last.data.number, 100);
  assert.match(sent.filter((s) => s.body?.to?.[0] === 'n1000@x.com')[0].body.text, /\nWhen entry 1,000 is in, /);
  assert.match(sent.filter((s) => s.body?.to?.[0] === 'owner@example.com').at(-1).body.text, /last one: the giveaway now takes no more entries/);
  const late = await enter(e, { email: 'late@x.com' });
  assert.equal(late.status, 410);
  assert.equal(late.data.error, 'closed');
  assert.deepEqual(await status(e), { count: 0, lastWinner: null, ended: true });
  assert.equal(rows(e, 'SELECT COUNT(*) AS n FROM entries')[0].n, 1000);
});

test('entries at the same moment each get their own number', async () => {
  const e = env();
  const results = await Promise.all(Array.from({ length: 25 }, (_, i) => enter(e, { email: `p${i}@same.com`, company: `Same ${i}` })));
  const numbers = results.map((r) => r.data.number).sort((a, b) => a - b);
  assert.deepEqual(numbers, Array.from({ length: 25 }, (_, i) => i + 1));
});

test('a winner added by hand shows as the last winner', async () => {
  const e = env();
  const { data } = await enter(e, { company: 'Gulf Coast Pool Co' });
  e.GIVEAWAY_DB.raw.prepare('INSERT INTO winners (batch, entry_id) VALUES (1, ?)').run(data.entryId);
  assert.deepEqual((await status(e)).lastWinner, { company: 'Gulf Coast Pool Co' });
});

test('the optional answers: saved with the entry token, refused without it', async () => {
  const e = env();
  const { data } = await enter(e);
  const path = `/entries/${data.entryId}/answers`;
  assert.equal((await call(e, 'PATCH', path, { token: data.token, pools: '51 to 150' })).status, 204);
  assert.equal((await call(e, 'PATCH', path, { token: data.token, software: 'Skimmer' })).status, 204);
  assert.deepEqual(rows(e, 'SELECT pools, software FROM entries')[0], { pools: '51 to 150', software: 'Skimmer' });
  assert.equal((await call(e, 'PATCH', path, { token: 'wrong', pools: 'Up to 50' })).status, 404);
  assert.equal((await call(e, 'PATCH', path, { token: data.token, pools: 'A million' })).status, 422);
  assert.equal((await call(e, 'PATCH', path, { token: data.token })).status, 422);
  assert.equal((await call(e, 'PATCH', '/entries/nope/answers', { token: data.token, pools: 'Up to 50' })).status, 404);
});

test('an email failure never loses the entry', async () => {
  const e = env();
  resendStatus = 500;
  const r = await enter(e);
  assert.equal(r.status, 201);
  assert.equal((await status(e)).count, 1);
});

test('emails can wait until after the answer (waitUntil)', async () => {
  const e = env();
  const later = [];
  const res = await handleGiveaway(request('POST', '/entries', { email: 'w@x.com', company: 'W Co' }), e, { waitUntil: (p) => later.push(p) });
  assert.equal(res.status, 201);
  assert.equal(later.length, 1);
  await Promise.all(later);
  assert.ok(sent.some((s) => s.body?.to?.[0] === 'w@x.com'));
});

test('without a database, or for the wrong address or method', async () => {
  assert.equal((await call({}, 'GET', '/status')).status, 503);
  const e = env();
  assert.equal((await call(e, 'GET', '/nope')).status, 404);
  assert.equal((await call(e, 'POST', '/status', {})).status, 405);
  assert.equal((await call(e, 'GET', '/entries')).status, 405);
});

const SAMPLE = { company: 'Bayside Pool Co.', batch: 3, referralUrl: 'https://getpoolnautics.com/giveaway?ref=ABCD2345', unsubscribeUrl: 'https://getpoolnautics.com/unsubscribe?t=0123456789abcdef0123456789abcdef0123' };
const CONFIRMATION = `Hi,

This confirms your entry in the Poolnautics giveaway for Bayside Pool Co.

Entry date: December 21, 2026

When entry 300 is in, one company is drawn at random and gets 12 months of Poolnautics credited to its account.`;
const SIGN_OFF = `If you have a question, just reply to this email.

Jonathan Timms
Founder, Poolnautics

Your share link: https://getpoolnautics.com/giveaway?ref=ABCD2345
Official rules: https://getpoolnautics.com/giveaway/rules

Poolnautics LLC, 212 48th St N, St. Petersburg, FL 33713`;

test('the receipt: the owner’s copy word for word, no entry number or time, the date in ET', () => {
  const at = Date.UTC(2026, 11, 22, 3, 30); // 10:30 PM on December 21 in Florida, already the 22nd in UTC
  const r = receiptEmail({ ...SAMPLE, enteredAt: at });
  assert.equal(r.subject, 'Your entry is confirmed');
  assert.equal(r.text, `${CONFIRMATION}

Didn't get a chance to see what Poolnautics is?

Here's the quick version. It's all-in-one software for pool service companies, and it takes care of:

- Billing: recurring invoices sent automatically on schedule, with autopay
- Late payers: automatic reminders and late fees
- Quotes: give customers multiple options and let them approve with one tap
- Repairs: requests from the field and work orders
- Routes: drag-and-drop scheduling and route optimization
- Technicians: an iPhone app for photos, readings and service reports
- Customers: texting and email from your business

You don't have to wait for the drawing to try it. It's free for 30 days, with no credit card, and we'll import your customer list for free. Starting a trial doesn't change your odds.

Start your free trial: https://app.poolnautics.app/signup
See how it works: https://getpoolnautics.com

${SIGN_OFF}
Unsubscribe: ${SAMPLE.unsubscribeUrl}`);
  assert.doesNotMatch(r.text, /of 100|Entry:|Entered|PM|AM ET/);
  // A company name without its own full stop gets one.
  assert.match(receiptEmail({ ...SAMPLE, company: 'Bayside Pool Co' }).text, /giveaway for Bayside Pool Co\.\n/);
});

test('the receipt without an unsubscribe link is the confirmation alone, in both versions', () => {
  const r = receiptEmail({ ...SAMPLE, unsubscribeUrl: null, enteredAt: Date.UTC(2026, 11, 21, 17) });
  assert.equal(r.text, `${CONFIRMATION}\n\n${SIGN_OFF}`);
  assert.doesNotMatch(r.html, /Didn&#39;t get a chance|<ul|signup|nsubscribe/);
});

// The HTML's words, as a reader sees them: tags out, entities back, spaces collapsed.
const htmlWords = (html) => html.replace(/<title>[^<]*<\/title>/, '').replace(/<li[^>]*>/g, ' - ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

test('the HTML says what the text says: same words, a real list, the question in bold, every link clickable', () => {
  const r = receiptEmail({ ...SAMPLE, enteredAt: Date.UTC(2026, 11, 21, 17) });
  const words = htmlWords(r.html);
  // Every line of the text is in the HTML, but the unsubscribe line, whose link reads just "Unsubscribe".
  for (const line of r.text.split('\n').filter((l) => l && !l.startsWith('Unsubscribe: '))) assert.ok(words.includes(line.replace(/\s+/g, ' ')), line);
  assert.ok(words.endsWith('Poolnautics LLC, 212 48th St N, St. Petersburg, FL 33713 Unsubscribe'));
  assert.equal((r.html.match(/<li /g) || []).length, 7);
  assert.match(r.html, /<strong[^>]*>Didn&#39;t get a chance to see what Poolnautics is\?<\/strong>/);
  for (const url of ['https://app.poolnautics.app/signup', 'https://getpoolnautics.com', SAMPLE.referralUrl, 'https://getpoolnautics.com/giveaway/rules', SAMPLE.unsubscribeUrl]) {
    assert.ok(r.html.includes(`<a href="${url}"`), url);
  }
  assert.match(r.html, /<img src="https:\/\/getpoolnautics\.com\/email\/poolnautics-logo\.png" width="160" height="44" alt="Poolnautics"/);
});

test('the company name, which the entrant types, is escaped in the HTML', () => {
  const r = receiptEmail({ ...SAMPLE, company: '<a href="https://evil.example">Win</a> & Co' });
  assert.ok(!r.html.includes('<a href="https://evil.example">'));
  assert.ok(r.html.includes('&lt;a href=&quot;https://evil.example&quot;&gt;Win&lt;/a&gt; &amp; Co.'));
});
