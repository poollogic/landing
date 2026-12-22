import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGo, nextNumber, remainingAfter, entries, clampCount, normalizeEmail, normalizeCompany, shareLinks } from './logic.js';
import { readFileSync } from 'node:fs';
import { GIVEAWAY_RULES_PATH, GIVEAWAY_URL, MAX_ENTRIES, PAGE_PATH, PAGE_URL, PRIZE_CAP_MONTHLY, PRIZE_MAX_VALUE, PRIZE_VALUE, TRIAL_URL, shareMessage } from './giveawayMeta.js';

test('the count toward the next winner', () => {
  assert.equal(toGo(0), 100);
  assert.equal(toGo(37), 63);
  assert.equal(toGo(99), 1);
  assert.equal(nextNumber(0), 1);
  assert.equal(nextNumber(99), 100);
});

test('after an entry: the 100th is the draw, so its entrant hears about the next one', () => {
  assert.equal(remainingAfter(1), 99);
  assert.equal(remainingAfter(99), 1);
  assert.equal(remainingAfter(100), 100);
  assert.equal(entries(1), 'entry');
  assert.equal(entries(2), 'entries');
});

test('a count from the server is kept to 0–99', () => {
  assert.equal(clampCount(-3), 0);
  assert.equal(clampCount(140), 99);
  assert.equal(clampCount('12'), 12);
  assert.equal(clampCount(undefined), 0);
  assert.equal(clampCount(41.8), 41);
});

test('emails and company names for duplicates', () => {
  assert.equal(normalizeEmail('  Jo@Example.COM '), 'jo@example.com');
  assert.equal(normalizeCompany('Beachside Pool Care, LLC'), 'beachside pool care');
  assert.equal(normalizeCompany('The Beachside Pool Care Inc.'), 'beachside pool care');
  assert.equal(normalizeCompany('Sun & Surf Pools'), 'sun and surf pools');
  assert.equal(normalizeCompany('Co Pools'), 'co pools'); // only a trailing company type is dropped
});

test('share links carry the pre-written message', () => {
  const url = 'https://getpoolnautics.com/giveaway?ref=ABC123';
  const links = shareLinks(url);
  assert.ok(decodeURIComponent(links.sms).endsWith(shareMessage(url)));
  assert.ok(links.email.startsWith('mailto:?subject=A%20free%20year%20of%20pool%20service%20software&body='));
  assert.equal(links.facebook, `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
});

// The official rules (pages/giveaway-rules.jsx) state these values: a Vision price change fails here,
// so the rules get a look before the new numbers reach them.
test('the prize values the rules state: $948 to $6,708 a winner, $559 a month at most, 1,000 entries', () => {
  assert.equal(PRIZE_VALUE, 948);
  assert.equal(PRIZE_CAP_MONTHLY, 559);
  assert.equal(PRIZE_MAX_VALUE, 6708);
  assert.equal(MAX_ENTRIES, 1000);
});

// The page moved to /free-pool-service-software (the owner's brief, 2026-12-22).
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('the page’s address, its share links and its trial link', () => {
  assert.equal(PAGE_PATH, '/free-pool-service-software');
  assert.equal(PAGE_URL, 'https://getpoolnautics.com/free-pool-service-software');
  assert.equal(GIVEAWAY_URL, 'https://getpoolnautics.com/giveaway'); // share links stay /giveaway?ref=CODE
  assert.equal(GIVEAWAY_RULES_PATH, '/giveaway/rules'); // the rules don't move
  assert.equal(TRIAL_URL, 'https://app.poolnautics.app/signup?offer=giveaway60');
});

test('/giveaway and /giveaway/ 301 to the page in one hop, and nothing else under /giveaway moves', () => {
  const rules = read('public/_redirects').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
  const under = rules.filter(([from]) => from === '/giveaway' || from.startsWith('/giveaway/'));
  assert.deepEqual(under, [['/giveaway', PAGE_PATH, '301'], ['/giveaway/', PAGE_PATH, '301']]);
  assert.ok(!rules.some(([from]) => from === PAGE_PATH || from === `${PAGE_PATH}/`), 'no rule may send the page anywhere (one hop)');
  assert.match(read('public/sitemap.xml'), /<loc>https:\/\/getpoolnautics\.com\/free-pool-service-software<\/loc>/);
  assert.doesNotMatch(read('public/sitemap.xml'), /<loc>https:\/\/getpoolnautics\.com\/giveaway<\/loc>/);
});

test('no 30-day or one-month trial wording on the page or in its popup; every trial link is the 60-day offer', () => {
  for (const file of ['pages/giveaway.jsx', 'landing/giveaway/EntryDialog.jsx', 'landing/giveaway/NextWinnerPanel.jsx', 'landing/giveaway/StickyBar.jsx']) {
    const src = read(file);
    assert.doesNotMatch(src, /30[\s\u00a0]*days|thirty days|free month|a month to try|for a month|one month|Start free trial/i, file);
    assert.doesNotMatch(src, /ctaHref\(|trialHref\(|\/signup\?theme/, `${file}: trial links go to TRIAL_URL`);
  }
  // The site's nav, with its trial button and its menu's line on the 60-day offer.
  const page = read('pages/giveaway.jsx');
  assert.match(page, /<Nav current=\{PAGE_PATH\} trialHref=\{TRIAL_URL\} trialTerms=\{`Free for 60\$\{NB\}days\. No credit card\.`\} \/>/);
  assert.match(page, /<Footer \/>/);
});
