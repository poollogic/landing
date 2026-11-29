// The CPO guide's prices (landing/guides/cpoPrices.js): the page's pull quote, "Spread over five years, it costs
// less than two dollars a week", is worked out from the top typical price; this fails if a new price breaks it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CPO_PRICES, CPO_PER_WEEK, CPO_TYPICAL } from '../landing/guides/cpoPrices.js';

test('the pull quote holds: under $2 a week over five years', () => {
  assert.ok(CPO_PER_WEEK < 2, `$${CPO_PRICES.typical[1]} over 260 weeks is $${CPO_PER_WEEK.toFixed(2)} a week`);
});

test("the typical range takes in the table's first-time formats", () => {
  const [low, high] = CPO_PRICES.typical;
  for (const [a, b] of [CPO_PRICES.twoDay, CPO_PRICES.blended]) assert.ok(a >= low && b <= high, `${a} to ${b} is outside ${CPO_TYPICAL}`);
});
