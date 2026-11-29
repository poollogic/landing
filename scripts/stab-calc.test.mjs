// The pool stabilizer calculator's numbers (landing/tools-stabilizer/stabCalc.js), held to the owner's brief of
// 2026-11-29.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RAISE_TABLE, convertSize, solve } from '../landing/tools-stabilizer/stabCalc.js';

const say = (a) => a.map(([n, u]) => `${n} ${u}`).join(' ');

test("the brief's checks", () => {
  assert.equal(say(solve({ size: '15000', unit: 'gal', now: '20', target: '30' }).amount), '1 lb 4 oz');
  assert.equal(say(solve({ size: '15000', unit: 'gal', now: '20', target: '40' }).amount), '2 lb 8 oz');
  const high = solve({ size: '15000', unit: 'gal', now: '90', target: '30' });
  assert.equal(high.state, 'high');
  assert.equal(high.percent, 67);
  assert.equal(high.water, '10,000');
  assert.equal(say(solve({ size: '56800', unit: 'l', now: '20', target: '30' }).amount), '570 g');
});

test('the tablets row, rise and on-target band', () => {
  const r = solve({ size: '15000', unit: 'gal', now: '20', target: '30' });
  assert.equal(r.tablets, 'about 4.3 ppm');
  assert.equal(r.rise, '+10 ppm');
  assert.equal(solve({ size: '15000', unit: 'gal', now: '29.6', target: '30' }).state, 'on');
  assert.equal(solve({ size: '15000', unit: 'gal', now: '30', target: '30' }).state, 'on');
});

test('missing size or target gives no answer; a zero reading is fine', () => {
  assert.equal(solve({ size: '', unit: 'gal', now: '20', target: '30' }).state, 'empty');
  assert.equal(solve({ size: '15000', unit: 'gal', now: '20', target: '0' }).state, 'empty');
  assert.equal(solve({ size: '15000', unit: 'gal', now: '0', target: '30' }).state, 'add');
});

test('metric amounts: nearest 5 g under 100 g, kilograms from 1,000 g', () => {
  assert.equal(say(solve({ size: '5000', unit: 'l', now: '20', target: '30' }).amount), '50 g');
  assert.equal(say(solve({ size: '4300', unit: 'l', now: '20', target: '30' }).amount), '45 g');
  assert.equal(say(solve({ size: '56800', unit: 'l', now: '10', target: '40' }).amount), '1.70 kg');
});

test('the unit switch converts to the nearest 100', () => {
  assert.equal(convertSize('15000', 'l'), '56800');
  assert.equal(convertSize('56800', 'gal'), '15000');
});

test("the lookup table is the brief's", () => {
  assert.deepEqual(RAISE_TABLE, [
    ['10,000 gal', '13 oz', '1 lb 11 oz', '2 lb 8 oz'],
    ['15,000 gal', '1 lb 4 oz', '2 lb 8 oz', '3 lb 12 oz'],
    ['20,000 gal', '1 lb 11 oz', '3 lb 5 oz', '5 lb'],
    ['25,000 gal', '2 lb 1 oz', '4 lb 3 oz', '6 lb 4 oz'],
    ['30,000 gal', '2 lb 8 oz', '5 lb', '7 lb 8 oz'],
  ]);
});
