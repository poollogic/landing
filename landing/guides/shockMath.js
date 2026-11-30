// Pool shock numbers: the ONE place for the shock levels by stabilizer and the product strengths, from the
// owner's brief of 2026-11-29 (/guides/how-to-shock-a-pool). The calculator (landing/guides/ShockCalculator.jsx),
// the guide's Step 1 and by-pool-size tables, its worked example and FAQ 1, and the share image all read from
// here, so changing a value here changes all of them together.
//
// TODO-SHOCK: the shock levels by stabilizer are unverified (10 ppm at 20 or less; otherwise 40% of stabilizer;
//   above 80, replace water first).
// TODO-STRENGTHS: the product strengths (12.5% liquid chlorine, 65% cal hypo, 7.5% bleach) are assumptions, as
//   are the "raises 10,000 gallons by about" figures in the guide's Step 2 table (PRODUCT_TABLE below).

/** Above this stabilizer level (ppm), no dose: replace water first. */
export const STAB_MAX = 80;

/** Shock level in ppm of free chlorine for a stabilizer level, or null above STAB_MAX. */
export function shockLevel(stab) {
  if (stab > STAB_MAX) return null;
  // Never below 10 ppm (2026-11-29): 40% of 21 to 24 ppm rounds to 8 or 9, below the 10 for 20 ppm.
  return Math.max(10, Math.round(stab * 0.4));
}

/** The calculator's products: ppm one unit adds to 10,000 gallons. */
export const PRODUCTS = {
  liquid: { name: 'Liquid', aria: 'Liquid chlorine', unit: 'gallon', liquid: true, ppm: 12.5, line: 'of liquid chlorine (12.5%)', icon: 'jug' },
  calhypo: { name: 'Cal hypo', aria: 'Cal hypo', unit: 'pound', liquid: false, ppm: 7.8, line: 'of cal hypo shock (65%)', icon: 'bag' },
  bleach: { name: 'Bleach', aria: 'Bleach', unit: 'gallon', liquid: true, ppm: 7.5, line: 'of plain household bleach (7.5%)', icon: 'jug' },
};

/** Dose in units (gallons or pounds), rounded to the nearest quarter, at least a quarter. Assumes chlorine near zero. */
export function dose(gallons, stab, product) {
  const level = shockLevel(stab);
  if (level == null) return null;
  const raw = (level * (gallons / 10000)) / PRODUCTS[product].ppm;
  return { level, amount: Math.max(0.25, Math.round(raw * 4) / 4) };
}

export const LITERS_PER_GALLON = 3.78541;
export const KG_PER_POUND = 0.453592;

/** The same dose in metric, for a pool size in liters: liquid chlorine in liters (nearest 0.5 L, at least 0.5) and
 *  cal hypo in kilograms (nearest 0.1 kg, at least 0.1). Used by the shock calculator widget (/embed/pool-shock-
 *  calculator) in liters mode. */
export function doseMetric(liters, stab, product) {
  const level = shockLevel(stab);
  if (level == null) return null;
  const raw = (level * (liters / LITERS_PER_GALLON / 10000)) / PRODUCTS[product].ppm; // gallons or pounds
  const amount = PRODUCTS[product].liquid ? Math.max(0.5, Math.round(raw * LITERS_PER_GALLON * 2) / 2) : Math.max(0.1, Math.round(raw * KG_PER_POUND * 10) / 10);
  return { level, amount, unit: PRODUCTS[product].liquid ? 'liters' : 'kg' };
}

const FRAC = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
const ASCII = { 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' };

/** The calculator's amount: "3 quarts", "1 quart", "1 gallon", "1 ¼ gallons", "2 ½ pounds". */
export function formatAmount(amount, product) {
  const p = PRODUCTS[product];
  if (p.liquid && amount < 1) {
    const q = Math.round(amount * 4);
    return `${q} ${q === 1 ? 'quart' : 'quarts'}`;
  }
  const whole = Math.floor(amount), frac = amount - whole;
  const n = frac ? `${whole ? whole + ' ' : ''}${FRAC[frac]}` : String(whole);
  return `${n} ${amount === 1 ? p.unit : p.unit + 's'}`;
}

/** The guide's tables write fractions as 1/4, 1/2, 3/4: "1 1/4 gallons", "6 1/4 lb". */
const tableAmount = (amount, unit) => {
  const whole = Math.floor(amount), frac = amount - whole;
  return `${frac ? `${whole ? whole + ' ' : ''}${ASCII[frac]}` : whole} ${unit}`;
};

/** Step 1's table: stabilizer level and the free chlorine to raise it to. */
export const SHOCK_TABLE = [
  ['0 to 20 ppm', `${shockLevel(20)} ppm`],
  ...[30, 40, 50, 60, 70, 80].map((s) => [`${s} ppm`, `${shockLevel(s)} ppm`]),
  ['Above 80 ppm', 'Replace water first'],
];

/** Step 2's table (TODO-STRENGTHS): what one unit raises 10,000 gallons by, as the guide words it. */
export const PRODUCT_TABLE = [
  ['1 gallon of liquid chlorine (12.5%)', '12 ppm'],
  ['1 gallon of liquid chlorine (10%)', '10 ppm'],
  ['1 gallon of plain household bleach', '6 to 8 ppm'],
  ['1 pound of cal hypo (65%)', '8 ppm'],
  ['1 pound of dichlor (56%)', '7 ppm'],
];

/** The worked example and the by-pool-size table: 40 ppm of stabilizer, chlorine near zero. */
export const EXAMPLE_STAB = 40;
export const SIZE_TABLE = [10000, 15000, 20000, 30000].map((g) => {
  const gal = dose(g, EXAMPLE_STAB, 'liquid').amount;
  const lb = dose(g, EXAMPLE_STAB, 'calhypo').amount;
  return [`${g.toLocaleString('en-US')} gallons`, tableAmount(gal, gal === 1 ? 'gallon' : 'gallons'), tableAmount(lb, 'lb')];
});

/** "about 2 gallons", "about 3 pounds": the example's and FAQ 1's words. */
const words = (amount, unit) => `${tableAmount(amount, amount === 1 ? unit : unit + 's')}`;
export const EXAMPLE = {
  level: shockLevel(EXAMPLE_STAB),
  liquid: words(dose(15000, EXAMPLE_STAB, 'liquid').amount, 'gallon'),
  calhypo: words(dose(15000, EXAMPLE_STAB, 'calhypo').amount, 'pound'),
};

/** The stabilizer tag: Low under 30, Ideal 30 to 50, High 60 to 80, Too high above 80. */
export function stabTag(stab) {
  if (stab > STAB_MAX) return ['Too high', 'bad'];
  if (stab >= 60) return ['High', 'mute'];
  if (stab >= 30) return ['Ideal', 'ok'];
  return ['Low', 'mute'];
}

/** The amount as icons (decorative): one jug per gallon or one bag per pound, the last one partly filled for a
 *  fraction, at most 6 then "+N". Returns an HTML string, so the guide and the share image draw the same icons. */
export function iconsHtml(amount, product, uid = 'shk') {
  const kind = PRODUCTS[product].icon;
  const units = Math.max(1, Math.ceil(amount - 1e-9));
  const shown = Math.min(units, 6);
  let out = '';
  for (let i = 0; i < shown; i++) {
    const fill = i < Math.floor(amount) ? 1 : amount - Math.floor(amount) || 1;
    const id = `${uid}-c${i}`;
    if (kind === 'jug') {
      const body = 'M7 9.5 L9 7 H15 L17 9.5 V27.5 A2 2 0 0 1 15 29.5 H9 A2 2 0 0 1 7 27.5 Z';
      const h = 22.5 * fill;
      out += `<svg class="shk-i" viewBox="0 0 24 32" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>`
        + `<rect x="0" y="${(29.5 - h).toFixed(2)}" width="24" height="${h.toFixed(2)}" fill="#ffe27a" clip-path="url(#${id})"/>`
        + `<path d="${body}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5" stroke-linejoin="round"/>`
        + '<rect x="9.5" y="2.5" width="5" height="4" rx="1" fill="#5aa2ff"/>'
        + '<path d="M17 12 h2.5 a1.5 1.5 0 0 1 1.5 1.5 v5 a1.5 1.5 0 0 1 -1.5 1.5 H17" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.3"/></svg>';
    } else {
      const body = 'M5 8 H19 L20.5 27.5 A2 2 0 0 1 18.5 29.5 H5.5 A2 2 0 0 1 3.5 27.5 Z';
      const h = 21.5 * fill;
      out += `<svg class="shk-i" viewBox="0 0 24 32" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>`
        + `<rect x="0" y="${(29.5 - h).toFixed(2)}" width="24" height="${h.toFixed(2)}" fill="#f4f6fa" clip-path="url(#${id})"/>`
        + `<path d="${body}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5" stroke-linejoin="round"/>`
        + '<path d="M4.5 4 H19.5 L19 8 H5 Z" fill="#5aa2ff"/></svg>';
    }
  }
  if (units > 6) out += `<span class="shk-more">+${units - 6}</span>`;
  return out;
}
