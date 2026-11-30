// The pool chlorine calculator's numbers (landing/tools-chlorine/chlorineMath.js), held to the owner's brief of
// 2026-11-29.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FLOOR_TABLE, RAISE_TABLE, convertSize, dosePerPpm, minimumFor, solve, targetFor } from '../landing/tools-chlorine/chlorineMath.js';

const DEFAULTS = { size: '15000', unit: 'gal', now: '1', stabilizer: '40', days: 7, custom: null, product: 'liquid' };

test("the brief's check: 15,000 gal, 1 ppm, stabilizer 40, 7 days, liquid", () => {
  const r = solve(DEFAULTS);
  assert.equal(r.state, 'add');
  assert.equal(r.target, 9);
  assert.equal(r.dose.exactText, '123 fl oz');
  assert.equal(r.dose.text, '1 gal');
  assert.equal(r.leaves, '9.5');
  assert.deepEqual(r.others.map((d) => d.text), ['1½ gal', '1 lb 9 oz', '1 lb 13 oz']);
});

test('the doses per 1 ppm per 10,000 gallons', () => {
  assert.deepEqual(['liquid', 'bleach', 'calhypo', 'dichlor'].map((k) => dosePerPpm(k).toFixed(2)), ['10.24', '17.07', '2.05', '2.39']);
});

test('the chlorine floor and the target', () => {
  assert.equal(minimumFor('40'), 3); // not 3.5: 40 × 0.075 is 3.0000000000000004 in floating point
  assert.equal(minimumFor(''), 2);
  assert.equal(minimumFor('0'), 2); // the 2 ppm floor, as on the chlorine level page
  assert.equal(minimumFor('30'), 2.5);
  assert.deepEqual(targetFor('40', 1), { target: 3, capped: false });
  assert.deepEqual(targetFor('40', 3), { target: 5, capped: false });
  assert.deepEqual(targetFor('80', 7), { target: 10, capped: true });
  const own = solve({ ...DEFAULTS, custom: '3' });
  assert.equal(own.target, 3);
  assert.equal(solve({ ...DEFAULTS, custom: '14' }).target, 14); // a custom target is not capped
  assert.equal(solve({ ...DEFAULTS, custom: '' }).state, 'notarget');
});

test('enough chlorine, and no pool size', () => {
  const r = solve({ ...DEFAULTS, now: '9' });
  assert.equal(r.state, 'enough');
  assert.equal(r.targetText, '9');
  assert.equal(solve({ ...DEFAULTS, size: '' }).state, 'empty');
});

test('rounding: quarter gallons, ounces, liters and grams', () => {
  assert.equal(solve({ ...DEFAULTS, now: '8.5' }).dose.text, '¼ gal'); // 7.7 fl oz, at least a quarter gallon
  assert.equal(solve({ ...DEFAULTS, product: 'bleach' }).dose.parts[0].f, '½');
  assert.equal(solve({ ...DEFAULTS, product: 'calhypo', now: '8' }).dose.text, '3 oz');
  const m = solve({ ...DEFAULTS, size: '56800', unit: 'l' });
  assert.equal(m.dose.text, '3.75 L');
  assert.equal(m.others.find((d) => d.key === 'calhypo').text, '700 g');
  const big = solve({ ...DEFAULTS, size: '113600', unit: 'l', product: 'calhypo' });
  assert.equal(big.dose.text, '1.40 kg');
});

test('side effects: calcium from cal hypo, stabilizer from dichlor', () => {
  assert.equal(solve({ ...DEFAULTS, product: 'calhypo' }).calcium, '5.7');
  assert.equal(solve({ ...DEFAULTS, product: 'dichlor' }).stabilizerAdded, '7.3');
});

test("the brief's tables", () => {
  assert.deepEqual(RAISE_TABLE, [
    ['10,000 gal', '12.5', '7.5', '7.8', '6.7'],
    ['15,000 gal', '8.3', '5.0', '5.2', '4.5'],
    ['20,000 gal', '6.3', '3.8', '3.9', '3.4'],
    ['25,000 gal', '5.0', '3.0', '3.1', '2.7'],
    ['30,000 gal', '4.2', '2.5', '2.6', '2.2'],
  ]);
  assert.deepEqual(FLOOR_TABLE, [[30, '2.5'], [40, '3'], [50, '4'], [60, '4.5'], [70, '5.5'], [80, '6']]);
  assert.equal(convertSize('15000', 'l'), '56800');
  assert.equal(convertSize('56800', 'gal'), '15000');
});
