// A partner's referral on the marketing site (landing/partners/partnerRef.js): remembered 90 days,
// carried on every link into the app, never over a link's own ref, never onto the app's API.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeFor, isPartnerLinkPath, readRef, withRef } from './partnerRef.js';

const NOW = Date.parse('2027-03-15T12:00:00Z');
const day = 86_400_000;

test('a remembered visit lasts 90 days from the click', () => {
  assert.deepEqual(readRef(JSON.stringify({ code: 'poolguy', at: NOW - 89 * day }), NOW), { code: 'poolguy', at: NOW - 89 * day });
  assert.equal(readRef(JSON.stringify({ code: 'poolguy', at: NOW - 90 * day }), NOW), null);
  assert.equal(readRef(JSON.stringify({ code: 'poolguy', at: NOW + day }), NOW), null);
  assert.equal(readRef(JSON.stringify({ code: 'NOT ok', at: NOW }), NOW), null);
  assert.equal(readRef('not json', NOW), null);
});

test('links into the app carry it; other links, the API and a link with its own ref don\'t', () => {
  const ref = { code: 'poolguy', at: NOW };
  assert.equal(withRef('https://app.poolnautics.app/signup?theme=dark', ref), `https://app.poolnautics.app/signup?theme=dark&ref=poolguy&rt=${NOW}`);
  assert.equal(withRef('https://app.poolnautics.app/', ref), `https://app.poolnautics.app/?ref=poolguy&rt=${NOW}`);
  assert.equal(withRef('/pricing', ref), '/pricing');
  assert.equal(withRef('https://app.poolnautics.app/api/mcp', ref), 'https://app.poolnautics.app/api/mcp');
  assert.equal(withRef('https://app.poolnautics.app/docs/api', ref), 'https://app.poolnautics.app/docs/api');
  assert.equal(withRef('https://app.poolnautics.app/signup?ref=other', ref), 'https://app.poolnautics.app/signup?ref=other');
  assert.equal(withRef('https://app.poolnautics.app/signup', null), 'https://app.poolnautics.app/signup');
});

test('a partner\'s link opens the homepage, keeping its utm tags but not the code it recorded', () => {
  assert.equal(homeFor(''), '/');
  assert.equal(homeFor('?code=chlorine'), '/');
  assert.equal(homeFor('?utm_source=youtube&code=chlorine&utm_campaign=jan'), '/?utm_source=youtube&utm_campaign=jan');
  assert.equal(homeFor(undefined), '/');
});

test('a partner\'s link is /with/<handle>, nothing deeper or emptier', () => {
  assert.equal(isPartnerLinkPath('/with/jonathantimms'), true);
  assert.equal(isPartnerLinkPath('/with/route-coach-1/'), true);
  assert.equal(isPartnerLinkPath('/with/'), false);
  assert.equal(isPartnerLinkPath('/with/a/b'), false);
  assert.equal(isPartnerLinkPath('/partners'), false);
});
