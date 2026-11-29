// The pool stabilizer (CYA) calculator's numbers (/tools/pool-stabilizer-calculator), from the owner's brief of
// 2026-11-29. Its own module: the pool volume calculator has its own (the brief: no shared code). Plain JS, so the
// page and its tests (scripts/stab-calc.test.mjs) use the same numbers. Works in gallons; liters ÷ 3.78541.
//
// TODO(owner): confirm the "70 salt" target and its 60 to 80 green range, the 80 ppm cap, and the tablets figure
// against the stabilizer guide. (The guide's dose table uses a flat 13 oz per 10,000 gallons per 10 ppm; this uses
// the brief's 13.35, so the guide's +30 ppm amounts read 1 to 3 oz lower than this tool's.)

export const LITERS_PER_GALLON = 3.78541;
export const TARGET_CAP = 80;
export const PRESETS = [[30, '30'], [40, '40'], [50, '50'], [70, '70 salt']];

/** The green band on the level bar: 30 to 50 ppm, or 60 to 80 for a target of 60 or more (salt pools). */
export const greenBand = (target) => (target != null && target >= 60 ? [60, 80] : [30, 50]);

const toNumber = (v) => (v === '' || v == null ? null : Number(v));
/** A size or target: a number above zero, or null. */
export const positive = (v) => { const n = toNumber(v); return Number.isFinite(n) && n > 0 ? n : null; };
/** A reading: zero or more, or null. */
export const reading = (v) => { const n = toNumber(v); return Number.isFinite(n) && n >= 0 ? n : null; };

const commas = (n, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });
const ppm = (n) => commas(Math.round(n * 10) / 10, 1);
export const nearest100 = (n) => Math.round(n / 100) * 100;

/** Gallons ↔ liters for the unit switch: the entered value converted, to the nearest 100. */
export const convertSize = (v, to) => {
  const n = positive(v);
  if (n == null) return v;
  return String(nearest100(to === 'l' ? n * LITERS_PER_GALLON : n / LITERS_PER_GALLON));
};

/** Granular stabilizer, US: "N lb N oz" to the nearest ounce, as [number, unit] pairs. */
function poundsOunces(oz) {
  const total = Math.max(1, Math.round(oz));
  const lb = Math.floor(total / 16), rest = total % 16;
  return [lb ? [String(lb), 'lb'] : null, rest || !lb ? [String(rest), 'oz'] : null].filter(Boolean);
}
/** Metric: grams to the nearest 10 (nearest 5 under 100 g), or kilograms to two decimals from 1,000 g. */
function gramsKilos(g) {
  const r = g < 100 ? Math.max(5, Math.round(g / 5) * 5) : Math.round(g / 10) * 10;
  return r >= 1000 ? [[(g / 1000).toFixed(2), 'kg']] : [[commas(r), 'g']];
}

/**
 * The answer for { size, unit ('gal' | 'l'), now, target } (the fields' strings):
 *   { state: 'empty' }                                        a size, target or reading is missing
 *   { state: 'add', amount: [[n, unit]...], rise, ... }      now below target
 *   { state: 'high', percent, water, ... }                   now above target
 *   { state: 'on', ... }                                     within 0.5 ppm
 * Every state but 'empty' carries tablets (ppm one lb, or one kg, of chlorine tablets adds), sizeText and now/target.
 */
export function solve({ size, unit, now, target }) {
  const s = positive(size), t = positive(target), n = reading(now);
  if (s == null || t == null || n == null) return { state: 'empty' };
  const metric = unit === 'l';
  const gallons = metric ? s / LITERS_PER_GALLON : s;
  const liters = metric ? s : s * LITERS_PER_GALLON;
  const base = {
    now: n, target: t, metric,
    sizeText: `${commas(s, 1)} ${metric ? 'liters' : 'gallons'}`,
    tablets: `about ${(metric ? 54 / (liters / 10000) : 6.5 / (gallons / 10000)).toFixed(1)} ppm`,
    nowText: ppm(n), targetText: ppm(t),
  };
  if (Math.abs(t - n) <= 0.5) return { ...base, state: 'on' };
  if (n > t) {
    const fraction = (n - t) / n;
    return { ...base, state: 'high', percent: Math.round(fraction * 100), water: commas(nearest100(s * fraction)) };
  }
  const rise = t - n;
  const amount = metric ? gramsKilos((liters * rise) / 1000) : poundsOunces(13.35 * (gallons / 10000) * (rise / 10));
  return { ...base, state: 'add', amount, rise: `+${ppm(rise)} ppm` };
}

/** The lookup table under the calculator: granular stabilizer for +10, +20 and +30 ppm. */
export const RAISE_TABLE = [10000, 15000, 20000, 25000, 30000].map((g) => [
  `${commas(g)} gal`,
  ...[10, 20, 30].map((d) => poundsOunces(13.35 * (g / 10000) * (d / 10)).map(([v, u]) => `${v} ${u}`).join(' ')),
]);
