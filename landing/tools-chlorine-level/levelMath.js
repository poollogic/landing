// The pool chlorine level tool's numbers (/tools/pool-chlorine-level), from the owner's brief of 2026-11-29. Its own
// module: the other tool pages have their own (the brief: no shared code between tool pages). Plain JS, so the page
// and its tests (scripts/chlorine-level.test.mjs) use the same numbers.
//
// Settled 2026-11-29 (owner: "make your decision"): the 2 ppm floor (the chlorine calculator now uses it too), the 40%
// shock level with a 10 ppm floor (the shock guide, landing/guides/shockMath.js, now has the same floor), the +2 ppm
// in-range band and the "let it come down before anyone swims" wording. Above 80 ppm of stabilizer the page shows
// "Replace water first" in place of a shock level, as the shock guide does.

/** The level to hold is this share of the stabilizer reading, up to the next 0.5 ppm. */
export const HOLD_SHARE = 0.075;
/** …and never below this (ppm). */
export const HOLD_FLOOR = 2;
/** The shock level is this share of the stabilizer reading, to a whole ppm. */
export const SHOCK_SHARE = 0.4;
/** …and never below this (ppm). */
export const SHOCK_FLOOR = 10;
/** A reading is in range from the level to hold up to this many ppm above it. */
export const IN_RANGE_BAND = 2;

/** Stabilizer ranges by pool type, in ppm. Above TOO_HIGH, the answer says to lower stabilizer instead. */
export const STAB_RANGE = { chlorine: [30, 50], salt: [60, 80] };
export const TOO_HIGH = 80;
/** Below this, the line under the level says chlorine burns off fast. */
export const LITTLE_STAB = 15;
/** What the pool type switch sets stabilizer to. */
export const TYPE_DEFAULT = { chlorine: 40, salt: 70 };
export const STAB_MAX_INPUT = 150;

/** The chart's rows: stabilizer 20 to 100 ppm. 90 and up are "too high". */
export const CHART = [20, 30, 40, 50, 60, 70, 80, 90, 100];

const toNumber = (v) => (v === '' || v == null ? null : Number(v));
/** A reading: zero or more, or null. */
export const reading = (v) => { const n = toNumber(v); return Number.isFinite(n) && n >= 0 ? n : null; };
/** ppm as text: "3", "5.5". */
export const ppm = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });

/** The free chlorine to hold for a stabilizer reading. The small offset keeps 40 × 0.075 (3.0000000000000004 in
    floating point) from rounding up a whole half. */
export const holdFor = (stab) => Math.max(HOLD_FLOOR, Math.ceil(stab * HOLD_SHARE * 2 - 1e-9) / 2);
/** The shock level for a stabilizer reading. */
export const shockFor = (stab) => Math.max(SHOCK_FLOOR, Math.round(stab * SHOCK_SHARE));

/** The chart row nearest a stabilizer reading (to the nearest 10, within 20 to 100), or null. */
export const nearestRow = (stab) => (stab == null ? null : Math.min(100, Math.max(20, Math.round(stab / 10) * 10)));

/**
 * The answer for { type ('chlorine' | 'salt'), stabilizer, now } (the fields' strings):
 *   { state: 'empty' }   no stabilizer reading
 *   otherwise { stab, hold, shock, range, stabTone ('ok' | 'low' | 'high'), tooHigh, verdict, gap }
 * verdict: null (no chlorine reading), 'low', 'ok', 'above' or 'shock'; gap: ppm short of the level when low.
 */
export function solve({ type, stabilizer, now }) {
  const stab = reading(stabilizer);
  if (stab == null) return { state: 'empty' };
  const hold = holdFor(stab);
  const shock = shockFor(stab);
  const range = STAB_RANGE[type];
  const stabTone = stab < range[0] ? 'low' : stab > range[1] ? 'high' : 'ok';
  const n = reading(now);
  let verdict = null;
  if (n != null) verdict = n < hold ? 'low' : n <= hold + IN_RANGE_BAND ? 'ok' : n < shock ? 'above' : 'shock';
  return { state: 'ready', stab, hold, shock, range, stabTone, tooHigh: stab > TOO_HIGH, now: n, verdict, gap: verdict === 'low' ? hold - n : 0 };
}
