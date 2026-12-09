// The guide's scorecard (landing/guides/scorecard/): its rows, the PDF drawn from them, the AI prompt and
// our own answers stay in step. Run `npm run scorecard` after changing a row or the sheet's style.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { sheetFingerprint } from './scorecard-sheet.mjs';
import { FACTS, DEALBREAKERS, SECTIONS, SCORED, MAX_TOTAL, ANSWERS, aiPrompt } from '../landing/guides/scorecard/scorecardData.js';
import { clampScore } from '../landing/guides/scorecard/clamp.js';

const ROOT = new URL('..', import.meta.url).pathname;

test('the scorecard has 3 facts, 5 deal-breakers and 25 scored rows out of 250', () => {
  assert.equal(FACTS.length, 3);
  assert.equal(DEALBREAKERS.length, 5);
  assert.equal(SCORED.length, 25);
  assert.equal(MAX_TOTAL, 250);
  const ids = [...FACTS, ...DEALBREAKERS, ...SCORED].map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, 'row ids are unique');
});

test('the PDF in public/ is drawn from the current rows (npm run scorecard)', () => {
  assert.ok(existsSync(`${ROOT}public/pool-software-scorecard.pdf`), 'public/pool-software-scorecard.pdf is missing');
  assert.equal(readFileSync(`${ROOT}scripts/scorecard-pdf.hash`, 'utf8').trim(), sheetFingerprint(), 'the scorecard changed: run npm run scorecard');
});

test('the AI prompt lists every row with its tag', () => {
  const p = aiPrompt();
  for (const r of [...FACTS, ...DEALBREAKERS]) assert.ok(p.includes(`- ${r.text}`), r.text);
  for (const s of SECTIONS) {
    assert.ok(p.includes(`\n${s.name}\n`), s.name);
    for (const r of s.rows) assert.match(p, new RegExp(`- \\[(LOOK UP|ASK|TRY)\\] ${r.text.replace(/[?()]/g, '\\$&')}`));
  }
});

test('every row has an answer entry, and no answer is placeholder text', () => {
  for (const r of [...FACTS, ...DEALBREAKERS, ...SCORED]) {
    assert.ok(r.id in ANSWERS, `no ANSWERS entry for ${r.id}`);
    const a = ANSWERS[r.id];
    if (a) {
      assert.doesNotMatch(a[0], /TODO|\[|\]/, r.id);
      assert.match(a[1], /^\//, `${r.id}: links within the site`);
    }
  }
});

test('scores are whole numbers from 1 to 10', () => {
  assert.equal(clampScore('15'), '10');
  assert.equal(clampScore('0'), '1');
  assert.equal(clampScore('7.4'), '7');
  assert.equal(clampScore(''), '');
  assert.equal(clampScore('abc'), '');
});
