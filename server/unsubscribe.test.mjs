// node --test server/  (npm test). The unsubscribe list and page against their real SQL (server/d1-sqlite.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleUnsubscribe, listUnsubscribeHeaders, marketingLink } from './unsubscribe.js';
import { sqliteD1 } from './d1-sqlite.mjs';

const SITE = 'https://getpoolnautics.com';
const NOW = Date.UTC(2026, 11, 21, 20);
const env = () => ({ GIVEAWAY_DB: sqliteD1() });
const tokenOf = (url) => new URL(url).searchParams.get('t');
const prefs = (e) => e.GIVEAWAY_DB.raw.prepare('SELECT email, unsubscribed_at, unsubscribed_via FROM email_prefs').all().map((r) => ({ ...r }));

const open = (e, token, method = 'GET', body) => handleUnsubscribe(new Request(`${SITE}/unsubscribe${token === undefined ? '' : `?t=${token}`}`, {
  method,
  ...(body === undefined ? {} : { body: new URLSearchParams(body), headers: { 'content-type': 'application/x-www-form-urlencoded' } }),
}), e, { now: NOW });
const read = async (res) => ({ status: res.status, html: await res.text(), headers: res.headers });

// console.error, kept out of the test output and returned.
async function quietly(fn) {
  const errors = [];
  const log = console.error;
  console.error = (...args) => errors.push(args.join(' '));
  try {
    return { result: await fn(), errors };
  } finally {
    console.error = log;
  }
}

test('each address gets one link, the same every time, with a 36-character random code', async () => {
  const e = env();
  const first = await marketingLink(e.GIVEAWAY_DB, ' Mike@Bayside.com ');
  assert.match(first, /^https:\/\/getpoolnautics\.com\/unsubscribe\?t=[0-9a-f]{36}$/);
  assert.equal(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'), first);
  assert.notEqual(await marketingLink(e.GIVEAWAY_DB, 'ann@clearwater.com'), first);
  assert.deepEqual(prefs(e).map((r) => r.email), ['mike@bayside.com', 'ann@clearwater.com']);
});

test('opening the link only asks: nothing changes until the button', async () => {
  const e = env();
  const token = tokenOf(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'));
  const { status, html, headers } = await read(await open(e, token));
  assert.equal(status, 200);
  assert.match(html, /Unsubscribe from Poolnautics emails\?/);
  assert.match(html, /<strong>mike@bayside\.com<\/strong>/);
  assert.ok(html.includes(`<form method="post" action="/unsubscribe?t=${token}">`));
  assert.equal(prefs(e)[0].unsubscribed_at, null);
  assert.equal(headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal(headers.get('referrer-policy'), 'no-referrer');
  assert.equal(headers.get('cache-control'), 'no-store');
  assert.match(headers.get('content-security-policy'), /default-src 'none'.*form-action 'self'/);
});

test('the button unsubscribes; then the link says so, and the sender gets no link', async () => {
  const e = env();
  const token = tokenOf(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'));
  const done = await read(await open(e, token, 'POST', {}));
  assert.equal(done.status, 200);
  assert.match(done.html, /You’re unsubscribed/);
  assert.match(done.html, /name="action" value="resubscribe"/);
  assert.deepEqual(prefs(e), [{ email: 'mike@bayside.com', unsubscribed_at: new Date(NOW).toISOString(), unsubscribed_via: 'page' }]);
  assert.match((await read(await open(e, token))).html, /You’re unsubscribed/);
  assert.equal(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'), null);
});

test('Gmail’s one-click Unsubscribe (RFC 8058) works, and a second unsubscribe keeps the first', async () => {
  const e = env();
  const token = tokenOf(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'));
  assert.equal((await open(e, token, 'POST', { 'List-Unsubscribe': 'One-Click' })).status, 200);
  assert.equal(prefs(e)[0].unsubscribed_via, 'one-click');
  await handleUnsubscribe(new Request(`${SITE}/unsubscribe?t=${token}`, { method: 'POST' }), e, { now: NOW + 60_000 });
  assert.deepEqual(prefs(e)[0], { email: 'mike@bayside.com', unsubscribed_at: new Date(NOW).toISOString(), unsubscribed_via: 'one-click' });
});

test('Subscribe again undoes it, with the same link', async () => {
  const e = env();
  const link = await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com');
  const token = tokenOf(link);
  await open(e, token, 'POST', {});
  const again = await read(await open(e, token, 'POST', { action: 'resubscribe' }));
  assert.match(again.html, /You’re subscribed again/);
  assert.equal(prefs(e)[0].unsubscribed_at, null);
  assert.equal(await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'), link);
});

test('a missing, malformed or unknown code: a 404 page that changes nothing', async () => {
  const e = env();
  await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com');
  for (const token of [undefined, '', 'nope', '<script>', 'f'.repeat(36)]) {
    for (const method of ['GET', 'POST']) {
      const { status, html } = await read(await open(e, token, method, method === 'POST' ? {} : undefined));
      assert.equal(status, 404, `${method} ${token}`);
      assert.match(html, /This link doesn’t work/);
    }
  }
  assert.equal(prefs(e)[0].unsubscribed_at, null);
});

test('an address with HTML in it is escaped on the page', async () => {
  const e = env();
  const token = tokenOf(await marketingLink(e.GIVEAWAY_DB, '"><img src=x onerror=alert(1)>@x.com'));
  const { html } = await read(await open(e, token));
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&quot;&gt;&lt;img src=x onerror=alert(1)&gt;@x.com'));
});

test('without the database or its table: no link for senders, a 503 page for people', async () => {
  const { result, errors } = await quietly(async () => [
    await marketingLink(undefined, 'mike@bayside.com'),
    (await open({}, 'a'.repeat(36))).status,
  ]);
  assert.deepEqual(result, [null, 503]);
  assert.equal(errors.length, 2);
  const e = env();
  e.GIVEAWAY_DB.raw.exec('DROP TABLE email_prefs');
  const noTable = await quietly(async () => [await marketingLink(e.GIVEAWAY_DB, 'mike@bayside.com'), (await open(e, 'a'.repeat(36))).status]);
  assert.deepEqual(noTable.result, [null, 503]);
});

test('other methods are refused; the headers give the one-click link', async () => {
  assert.equal((await handleUnsubscribe(new Request(`${SITE}/unsubscribe?t=x`, { method: 'PUT' }), env())).status, 405);
  assert.deepEqual(listUnsubscribeHeaders(`${SITE}/unsubscribe?t=abc`), {
    'List-Unsubscribe': `<${SITE}/unsubscribe?t=abc>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  });
});
