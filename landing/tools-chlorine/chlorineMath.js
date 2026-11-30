// The pool chlorine calculator's numbers (/tools/pool-chlorine-calculator), from the owner's brief of 2026-11-29.
// Its own module: the other tool pages have their own (the brief: no shared code between tool pages). Plain JS, so
// the page and its tests (scripts/chlorine-calc.test.mjs) use the same numbers. Works in gallons; liters ÷ 3.78541.

// Settled 2026-11-29 (owner: "make your decision"): 1 ppm a day is the stated assumption on the page; cal hypo adds
// 0.7 ppm of calcium hardness per ppm of chlorine (100 / 141.8, CaCO3 per Cl2) and 1 lb of 56% dichlor adds 6.7 ppm to
// 10,000 gallons (453.6 g × 0.56 / 37,854 L), which the shock guide rounds to 7.
/** ppm of free chlorine a pool uses up each day (a placeholder; it drives every multi-day answer). */
export const USE_PER_DAY = 1;
/** The highest target the days can set, in ppm. A custom target is not capped. */
export const TARGET_CEILING = 10;
/** ppm of calcium hardness cal hypo adds per 1 ppm of chlorine. */
export const CAL_HYPO_CALCIUM = 0.7;
/** ppm of chlorine 1 lb of dichlor adds to 10,000 gallons. The shock guide (landing/guides/shockMath.js) uses 7: the
    two need to agree. */
export const DICHLOR_PPM_PER_LB = 6.7;

/** ppm of stabilizer dichlor adds per 1 ppm of chlorine. */
export const DICHLOR_STABILIZER = 0.9;
/** The chlorine floor is this share of the stabilizer reading. */
export const FLOOR_SHARE = 0.075;
/** …and never below this (ppm): the chlorine level page's floor, so the two agree (2026-11-29; it was 1). */
export const FLOOR_MIN = 2;
export const LITERS_PER_GALLON = 3.78541;
const ML_PER_FL_OZ = 29.5735;
const G_PER_OZ = 28.3495;

/** The days the next dose can be: [days, button label]. */
export const DAYS = [[1, 'Tomorrow'], [3, '3 days'], [7, '7 days']];

/**
 * The products. ppm is what one unit (a gallon, or a pound) adds to 10,000 gallons; the dose for 1 ppm per 10,000
 * gallons follows from it: liquid 128 ÷ 12.5 = 10.24 fl oz, bleach 128 ÷ 7.5 = 17.07, cal hypo 16 ÷ 7.8 = 2.05 oz,
 * dichlor 16 ÷ 6.7 = 2.39.
 */
export const PRODUCTS = {
  liquid: { name: 'Liquid', full: 'Liquid chlorine 12.5%', label: 'Add liquid chlorine 12.5%', ppm: 12.5, liquid: true },
  bleach: { name: 'Bleach', full: 'Bleach 7.5%', label: 'Add bleach 7.5%', ppm: 7.5, liquid: true },
  calhypo: { name: 'Cal hypo', full: 'Cal hypo 65%', label: 'Add cal hypo 65%', ppm: 7.8, liquid: false },
  dichlor: { name: 'Dichlor', full: 'Dichlor 56%', label: 'Add dichlor 56%', ppm: DICHLOR_PPM_PER_LB, liquid: false },
};
export const PRODUCT_ORDER = ['liquid', 'bleach', 'calhypo', 'dichlor'];
/** fl oz (liquids) or oz (powders) for 1 ppm in 10,000 gallons. */
export const dosePerPpm = (key) => (PRODUCTS[key].liquid ? 128 : 16) / PRODUCTS[key].ppm;

const toNumber = (v) => (v === '' || v == null ? null : Number(v));
/** A size or target: a number above zero, or null. */
export const positive = (v) => { const n = toNumber(v); return Number.isFinite(n) && n > 0 ? n : null; };
/** A reading: zero or more, or null. */
export const reading = (v) => { const n = toNumber(v); return Number.isFinite(n) && n >= 0 ? n : null; };

const commas = (n, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });
/** ppm as text: "9", "9.5", "2.3". */
export const ppmText = (n) => commas(Math.round(n * 10) / 10, 1);
const half = (n) => Math.round(n * 2) / 2;
const nearest100 = (n) => Math.round(n / 100) * 100;

/** Gallons ↔ liters for the unit switch: the entered value converted, to the nearest 100. */
export const convertSize = (v, to) => {
  const n = positive(v);
  if (n == null) return v;
  return String(nearest100(to === 'l' ? n * LITERS_PER_GALLON : n / LITERS_PER_GALLON));
};

/** The chlorine floor for a stabilizer reading: 7.5% of it, up to the next 0.5, never below 1; 2 with no reading. */
export function minimumFor(stabilizer) {
  const s = reading(stabilizer);
  if (s == null) return 2;
  // The small offset keeps float error (40 × 0.075 = 3.0000000000000004) from rounding up a whole half.
  return Math.max(FLOOR_MIN, Math.ceil(s * FLOOR_SHARE * 2 - 1e-9) / 2);
}

/** The target for a stabilizer reading and the days to the next dose: { target, capped }. */
export function targetFor(stabilizer, days) {
  const raw = minimumFor(stabilizer) + USE_PER_DAY * (days - 1);
  return raw > TARGET_CEILING ? { target: TARGET_CEILING, capped: true } : { target: raw, capped: false };
}

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

/**
 * One product's dose for `need` ppm in a pool of `gallons`: the amount to show (parts of { n, f, u }: number,
 * fraction, unit), its plain text, the exact dose and the ppm the shown amount adds.
 */
export function doseFor(key, need, gallons, metric) {
  const k = gallons / 10000;
  const per = dosePerPpm(key) * k; // fl oz or oz for 1 ppm in this pool
  const exact = per * need;
  let parts, shown, exactText;
  if (PRODUCTS[key].liquid) {
    if (metric) {
      const l = Math.max(0.25, Math.round((exact * ML_PER_FL_OZ) / 250) / 4);
      parts = [{ n: commas(l, 2), f: '', u: 'L' }];
      shown = (l * 1000) / ML_PER_FL_OZ;
      exactText = `${commas(Math.round(exact * ML_PER_FL_OZ))} mL`;
    } else {
      const gal = Math.max(0.25, Math.round((exact / 128) * 4) / 4);
      const whole = Math.floor(gal), rest = gal - whole;
      parts = [{ n: whole ? commas(whole) : '', f: FRACTIONS[rest] || '', u: 'gal' }];
      shown = gal * 128;
      exactText = `${commas(Math.round(exact))} fl oz`;
    }
  } else if (metric) {
    const g = Math.max(10, Math.round((exact * G_PER_OZ) / 10) * 10);
    parts = g >= 1000 ? [{ n: (g / 1000).toFixed(2), f: '', u: 'kg' }] : [{ n: commas(g), f: '', u: 'g' }];
    shown = g / G_PER_OZ;
    exactText = `${commas(Math.round(exact * G_PER_OZ))} g`;
  } else {
    const oz = Math.max(1, Math.round(exact));
    const lb = Math.floor(oz / 16), rest = oz % 16;
    parts = [lb ? { n: String(lb), f: '', u: 'lb' } : null, rest || !lb ? { n: String(rest), f: '', u: 'oz' } : null].filter(Boolean);
    shown = oz;
    exactText = `${commas(Math.round(exact * 10) / 10, 1)} oz`;
  }
  return { key, parts, text: parts.map((p) => `${p.n}${p.f} ${p.u}`).join(' '), exactText, adds: shown / per };
}

/**
 * The answer for the fields' strings: { size, unit ('gal' | 'l'), now, stabilizer, days, custom (null, or the
 * custom target's string), product }.
 *   { state: 'empty' }          no pool size
 *   { state: 'notarget' }       a custom target is open but empty
 *   { state: 'enough', ... }    chlorine now is at or above the target
 *   { state: 'add', ... }       the dose, in the chosen product and the other three
 * A chlorine reading left empty counts as 0.
 */
export function solve({ size, unit, now, stabilizer, days, custom, product }) {
  const s = positive(size);
  if (s == null) return { state: 'empty' };
  const own = custom != null;
  const t = own ? positive(custom) : null;
  if (own && t == null) return { state: 'notarget' };
  const { target, capped } = own ? { target: t, capped: false } : targetFor(stabilizer, days);
  const n = reading(now) ?? 0;
  const metric = unit === 'l';
  const base = { target, capped, own, days, metric, nowText: ppmText(n), targetText: ppmText(target), sizeText: `${commas(s, 1)} ${metric ? 'liters' : 'gallons'}` };
  if (n >= target) return { ...base, state: 'enough' };
  const gallons = metric ? s / LITERS_PER_GALLON : s;
  const need = target - n;
  const dose = doseFor(product, need, gallons, metric);
  const others = PRODUCT_ORDER.filter((key) => key !== product).map((key) => doseFor(key, need, gallons, metric));
  const leaves = ppmText(half(n + dose.adds));
  return {
    ...base,
    state: 'add',
    need,
    dose,
    others,
    leaves,
    calcium: ppmText(dose.adds * CAL_HYPO_CALCIUM),
    stabilizerAdded: ppmText(dose.adds * DICHLOR_STABILIZER),
  };
}

/** "How much one gallon of chlorine raises a pool": ppm per gallon (liquids) or pound (powders), by pool size. */
export const RAISE_TABLE = [10000, 15000, 20000, 25000, 30000].map((g) => [
  `${commas(g)} gal`,
  ...PRODUCT_ORDER.map((key) => (PRODUCTS[key].ppm * (10000 / g)).toFixed(1)),
]);

/** "What should my chlorine level be?": the floor for stabilizer 30 to 80 ppm. */
export const FLOOR_TABLE = [30, 40, 50, 60, 70, 80].map((s) => [s, ppmText(minimumFor(s))]);
