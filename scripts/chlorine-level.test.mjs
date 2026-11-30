// The pool chlorine level tool's numbers (landing/tools-chlorine-level/levelMath.js), held to the owner's brief of
// 2026-11-29.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHART, holdFor, nearestRow, shockFor, solve } from '../landing/tools-chlorine-level/levelMath.js';

test("the brief's checks", () => {
  assert.deepEqual([holdFor(40), shockFor(40)], [3, 16]);
  assert.deepEqual([holdFor(70), shockFor(70)], [5.5, 28]);
  assert.deepEqual([holdFor(20), shockFor(20)], [2, 10]);
});

test("the brief's chart", () => {
  assert.deepEqual(CHART.map((s) => [s, holdFor(s), shockFor(s)]), [
    [20, 2, 10], [30, 2.5, 12], [40, 3, 16], [50, 4, 20], [60, 4.5, 24], [70, 5.5, 28], [80, 6, 32], [90, 7, 36], [100, 7.5, 40],
  ]);
});

test('the verdicts', () => {
  const at = (now, type = 'chlorine', stabilizer = '40') => solve({ type, stabilizer, now });
  assert.equal(at('').verdict, null);
  assert.equal(at('1').verdict, 'low');
  assert.equal(at('1').gap, 2);
  assert.equal(at('3').verdict, 'ok');
  assert.equal(at('5').verdict, 'ok'); // the level + 2
  assert.equal(at('5.5').verdict, 'above');
  assert.equal(at('16').verdict, 'shock');
  assert.equal(solve({ type: 'chlorine', stabilizer: '', now: '3' }).state, 'empty');
});

test('stabilizer for the pool type', () => {
  assert.equal(solve({ type: 'chlorine', stabilizer: '40', now: '' }).stabTone, 'ok');
  assert.equal(solve({ type: 'chlorine', stabilizer: '20', now: '' }).stabTone, 'low');
  assert.equal(solve({ type: 'chlorine', stabilizer: '70', now: '' }).stabTone, 'high');
  assert.equal(solve({ type: 'salt', stabilizer: '70', now: '' }).stabTone, 'ok');
  assert.equal(solve({ type: 'salt', stabilizer: '40', now: '' }).stabTone, 'low');
  assert.equal(solve({ type: 'salt', stabilizer: '90', now: '' }).tooHigh, true);
  assert.deepEqual([nearestRow(43), nearestRow(5), nearestRow(140), nearestRow(null)], [40, 20, 100, null]);
});
