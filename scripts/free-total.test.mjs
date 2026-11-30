// The free vs total chlorine guide's readings checker (landing/guides/free-total/readings.js), held to the owner's
// brief of 2026-11-29.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReadings } from '../landing/guides/free-total/readings.js';

const at = (f, t) => { const r = checkReadings(f, t); return [r.state, r.text, r.verdict, r.line]; };

test('the defaults: free 1.5, total 2.3', () => {
  assert.deepEqual(at('1.5', '2.3'), ['act', '0.8', 'Needs attention', 'Add about 8 ppm of free chlorine to break it down.']);
});

test('empty boxes and a testing error', () => {
  assert.deepEqual(at('', '2.3'), ['empty', '—', '', 'Enter both readings.']);
  assert.deepEqual(at('1.5', ''), ['empty', '—', '', 'Enter both readings.']);
  assert.deepEqual(at('3', '2.5'), ['error', '—', 'Testing error', 'Total cannot be lower than free. Rinse the tube and retest.']);
});

test('the bands', () => {
  assert.equal(checkReadings('3', '3').state, 'good');
  assert.equal(checkReadings('3', '3.2').state, 'good');
  assert.equal(checkReadings('3', '3.3').state, 'watch');
  assert.equal(checkReadings('3', '3.4').state, 'watch');
  assert.equal(checkReadings('3', '3.5').state, 'watch');
  assert.equal(checkReadings('3', '3.6').state, 'act');
  assert.equal(checkReadings('0.5', '3').line, 'Add about 25 ppm of free chlorine to break it down.');
  assert.equal(checkReadings('0', '0').state, 'good');
});
