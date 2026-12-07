// The pool volume calculator's numbers (landing/tools/poolVolume.js), held to the owner's brief of 2026-11-29.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABOVE_GROUND_OVAL, ABOVE_GROUND_ROUND, IN_GROUND, compute, fromQuery, initialState, show, toQuery } from '../landing/tools/poolVolume.js';

test("the brief's check: a 32 × 16 rectangle, 3.5 to 6 ft deep", () => {
  const r = compute(initialState());
  assert.equal(show.gallons(r.total), '18,200');
  assert.equal(show.area(r.area), '512 sq ft');
  assert.equal(show.depth(r.avg), '4.75 ft');
  assert.equal(show.cuFt(r.cuFt), '2,432 cu ft');
  assert.equal(show.liters(r.liters), '68,900');
});

test('the default spa holds about 570 gallons', () => {
  const s = initialState();
  s.spaOn = true;
  assert.equal(show.spa(compute(s).spaGal), '570');
});

test('missing, zero and negative sizes show a dash; one depth is used on its own', () => {
  const s = initialState();
  s.sizes.rectangle.width = '0';
  assert.equal(show.gallons(compute(s).total), '—');
  s.sizes.rectangle.width = '-4';
  assert.equal(show.gallons(compute(s).total), '—');
  s.sizes.rectangle.width = '16';
  s.depth.shallow = '';
  assert.equal(show.depth(compute(s).avg), '6 ft');
});

test('under 1,000 gallons rounds to the nearest 10', () => {
  const s = initialState();
  Object.assign(s.sizes.rectangle, { length: '6', width: '5' });
  Object.assign(s.depth, { shallow: '3', deep: '3' }); // 90 cu ft, 673.2 gallons
  assert.equal(show.gallons(compute(s).total), '670');
});

test("the size tables are the brief's figures", () => {
  assert.deepEqual(IN_GROUND.map(([, g]) => g), ['7,500', '10,800', '14,700', '16,800', '19,100', '24,200', '29,900']);
  assert.deepEqual(ABOVE_GROUND_ROUND.map(([, g]) => g), ['3,400', '5,300', '7,600', '10,400', '13,500', '17,100', '21,100', '25,600']);
  assert.deepEqual(ABOVE_GROUND_OVAL.map(([, g]) => g), ['6,800', '10,600', '14,000']);
  assert.deepEqual(ABOVE_GROUND_ROUND.map(([s]) => s).slice(0, 1), ['12 ft']);
  assert.deepEqual(ABOVE_GROUND_OVAL.map(([s]) => s).slice(0, 1), ['12 × 24 ft']);
});

test('a result survives the query string', () => {
  const s = initialState();
  s.shape = 'l-shape';
  s.sizes['l-shape']['side-width'] = '9';
  s.spaOn = true;
  s.spa['spa-diameter'] = '8';
  const back = fromQuery(toQuery(s, 'utm_source=x'));
  assert.deepEqual(back, s);
  assert.match(toQuery(s, 'utm_source=x'), /utm_source=x/);
  assert.equal(fromQuery('utm_source=x'), null);
});

test('meters: the switch converts every field and the answer leads with liters', async () => {
  const { switchUnit } = await import('../landing/tools/poolVolume.js');
  const m = switchUnit(initialState(), 'm');
  assert.equal(m.unit, 'm');
  assert.deepEqual(m.sizes.rectangle, { length: '9.75', width: '4.88' });
  assert.deepEqual(m.depth, { shallow: '1.07', deep: '1.83' });
  const r = compute(m);
  assert.equal(show.gallons(r.total), '18,200');
  assert.equal(show.litersBig(r.total), '69,000');
  assert.equal(show.sqM(r.area), '47.6 m²');
  assert.equal(show.m(r.avg), '1.45 m');
  assert.equal(show.cuM(r.cuFt), '69 m³');
  const back = switchUnit(m, 'ft');
  assert.deepEqual(back.sizes.rectangle, { length: '32', width: '16' });
  assert.deepEqual(back.depth, { shallow: '3.5', deep: '6' });
  assert.equal(fromQuery(toQuery(m)).unit, 'm');
  assert.deepEqual(fromQuery(toQuery(m)), m);
});
