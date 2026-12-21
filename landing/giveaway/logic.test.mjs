import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toGo, nextNumber, remainingAfter, entries, clampCount, normalizeEmail, normalizeCompany, shareLinks } from './logic.js';
import { PRIZE_VALUE, shareMessage } from './giveawayMeta.js';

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

test('the prize value is a year of Vision at the smallest size', () => {
  assert.equal(PRIZE_VALUE, 948);
});
