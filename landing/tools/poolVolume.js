// The pool volume calculator's numbers (/tools/pool-volume-calculator), from the owner's brief of 2026-11-29: the
// shapes and their fields with their starting values, the formulas, the rounding, the size tables and the query
// string a result is shared by. Plain JS, no React, so the page, its tests (scripts/pool-volume.test.mjs) and the
// share image read the same numbers. All measurements in feet.

export const GAL_PER_CU_FT = 7.48;
export const LITERS_PER_GAL = 3.785;
// Meters: every size and depth is entered in meters and worked in feet (× 3.28084); the answer leads with liters.
export const FT_PER_M = 3.28084;
const SQ_M_PER_SQ_FT = 0.09290304;
const CU_M_PER_CU_FT = 0.0283168466;

export const SHAPES = [
  { key: 'rectangle', label: 'Rectangle' },
  { key: 'round', label: 'Round' },
  { key: 'oval', label: 'Oval' },
  { key: 'l-shape', label: 'L-shape' },
  { key: 'kidney', label: 'Kidney' },
];

// Each shape's fields, in rows of up to two: [key (also its query-string name), label, starting value]. A row
// may start with a group label (the L-shape's "Main section" / "Side section").
export const SHAPE_ROWS = {
  rectangle: [{ fields: [['length', 'Length', '32'], ['width', 'Width', '16']] }],
  round: [{ fields: [['diameter', 'Diameter', '24']] }],
  oval: [{ fields: [['length', 'Length', '30'], ['width', 'Width', '15']] }],
  'l-shape': [
    { group: 'Main section', fields: [['length', 'Length', '32'], ['width', 'Width', '16']] },
    { group: 'Side section', fields: [['side-length', 'Length', '14'], ['side-width', 'Width', '12']] },
  ],
  kidney: [
    { fields: [['length', 'Length', '30']] },
    { fields: [['widest', 'Widest width', '16'], ['narrowest', 'Narrowest width', '12']] },
  ],
};
export const DEPTH_FIELDS = [['shallow', 'Shallow end depth', '3.5'], ['deep', 'Deep end depth', '6']];
export const SPA_ROWS = [
  [['spa-diameter', 'Spa diameter', '7'], ['seat-width', 'Seat width', '1.5']],
  [['seat-depth', 'Depth to the seat', '1.5'], ['floor-depth', 'Depth to the floor', '3']],
];

// "How do I measure?": the steps the tool's popups and the widget's show. [title, line]
export const MEASURE_POOL = [
  ['Length and width', 'Run a tape along the longest and widest points at the waterline.'],
  ['Shallow end depth', 'Measure from the water surface straight down to the floor.'],
  // TODO(owner): confirm the wording of the step 3 tip.
  ['Deep end depth', 'Do the same at the deepest point. A pole or the brush handle works if the tape floats.'],
];
export const MEASURE_SPA = [
  ['Spa diameter', 'Straight across the widest point at the waterline.'],
  ['Seat width', 'From the wall to the front edge of the seat.'],
  ['Depth to the seat', 'From the water surface down to the top of the seat.'],
  ['Depth to the floor', 'From the water surface down to the floor in the middle.'],
];

const fieldsOf = (rows) => rows.flatMap((r) => r.fields ?? r);
const startValues = (fields) => Object.fromEntries(fields.map(([k, , v]) => [k, v]));

/** Every field's starting value: { unit: 'ft', shape: 'rectangle', sizes: { [shape]: { key: '32', ... } }, depth, spaOn, spa }. */
export function initialState() {
  return {
    unit: 'ft',
    shape: 'rectangle',
    sizes: Object.fromEntries(SHAPES.map(({ key }) => [key, startValues(fieldsOf(SHAPE_ROWS[key]))])),
    depth: startValues(DEPTH_FIELDS),
    spaOn: false,
    spa: startValues(fieldsOf(SPA_ROWS)),
  };
}

/** A typed value as a number, or null when it's empty, zero, negative or not a number ("missing"). */
export function num(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Surface area in square feet, or null if a size is missing. */
export function surfaceArea(shape, s) {
  const v = (k) => num(s[k]);
  const all = (...xs) => (xs.every((x) => x != null) ? xs : null);
  let x;
  switch (shape) {
    case 'rectangle': return (x = all(v('length'), v('width'))) && x[0] * x[1];
    case 'round': return (x = all(v('diameter'))) && (Math.PI * x[0] ** 2) / 4;
    case 'oval': return (x = all(v('length'), v('width'))) && (Math.PI * x[0] * x[1]) / 4;
    case 'l-shape': return (x = all(v('length'), v('width'), v('side-length'), v('side-width'))) && x[0] * x[1] + x[2] * x[3];
    case 'kidney': return (x = all(v('length'), v('widest'), v('narrowest'))) && (x[1] + x[2]) * x[0] * 0.45;
    default: return null;
  }
}

/** Average depth: the mean of the two ends, or the one that's entered. */
export function averageDepth(d) {
  const a = num(d.shallow), b = num(d.deep);
  if (a != null && b != null) return (a + b) / 2;
  return a ?? b ?? null;
}

/** A round spa with a bench seat all the way round: the ring down to the seat, then the well below it. The seat is
 *  kept narrower than the radius (a hair under it, 0.01 ft), and the floor no shallower than the seat. */
export function spaCubicFeet(s) {
  const D = num(s['spa-diameter']), seat = num(s['seat-width']), ds = num(s['seat-depth']), df0 = num(s['floor-depth']);
  if (D == null || seat == null || ds == null || df0 == null) return null;
  const r = D / 2;
  const w = Math.min(seat, r - 0.01);
  const df = Math.max(df0, ds);
  return Math.PI * r ** 2 * ds + Math.PI * Math.max(r - w, 0) ** 2 * (df - ds);
}

/** A group of fields' values in feet: as typed, or converted from meters. */
const inFeet = (values, unit) => (unit === 'm' ? Object.fromEntries(Object.entries(values).map(([k, v]) => [k, num(v) == null ? null : num(v) * FT_PER_M])) : values);

/** Everything the result panel shows, unrounded (null where something is missing), worked in feet and gallons. */
export function compute(state) {
  const unit = state.unit ?? 'ft';
  const area = surfaceArea(state.shape, inFeet(state.sizes[state.shape], unit));
  const avg = averageDepth(inFeet(state.depth, unit));
  const cuFt = area != null && avg != null ? area * avg : null;
  const poolGal = cuFt != null ? cuFt * GAL_PER_CU_FT : null;
  const spaCu = state.spaOn ? spaCubicFeet(inFeet(state.spa, unit)) : null;
  const spaGal = spaCu != null ? spaCu * GAL_PER_CU_FT : null;
  const total = state.spaOn ? (poolGal != null && spaGal != null ? poolGal + spaGal : null) : poolGal;
  return { area, avg, cuFt, poolGal, spaGal, total, liters: total != null ? total * LITERS_PER_GAL : null };
}

const fmt = (n) => n.toLocaleString('en-US');
/** Pool and total gallons: to the nearest 100 (nearest 10 under 1,000). */
export const roundGallons = (n) => (n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100);
/** Spa gallons: to the nearest 10. */
export const roundSpa = (n) => Math.round(n / 10) * 10;
export const DASH = '—';
export const show = {
  gallons: (n) => (n == null ? DASH : fmt(roundGallons(n))),
  spa: (n) => (n == null ? DASH : fmt(roundSpa(n))),
  liters: (n) => (n == null ? DASH : fmt(Math.round(n / 100) * 100)),
  area: (n) => (n == null ? DASH : `${fmt(Math.round(n))} sq ft`),
  depth: (n) => (n == null ? DASH : `${Math.round(n * 100) / 100} ft`),
  cuFt: (n) => (n == null ? DASH : `${fmt(Math.round(n))} cu ft`),
  // Meters: liters lead (rounded like gallons), and the rows in m², m and m³ (n in feet, square feet, cubic feet).
  litersBig: (gal) => (gal == null ? DASH : fmt(roundGallons(gal * LITERS_PER_GAL))),
  spaLiters: (gal) => (gal == null ? DASH : fmt(roundSpa(gal * LITERS_PER_GAL))),
  sqM: (n) => (n == null ? DASH : `${fmt(Math.round(n * SQ_M_PER_SQ_FT * 10) / 10)} m²`),
  m: (n) => (n == null ? DASH : `${Math.round((n / FT_PER_M) * 100) / 100} m`),
  cuM: (n) => (n == null ? DASH : `${fmt(Math.round(n * CU_M_PER_CU_FT * 10) / 10)} m³`),
};

/** The ft | m switch: every entered size and depth converted, meters to two decimals and feet to one, so a round
 *  trip lands back on the same figures (32 ft → 9.75 m → 32 ft). */
export function switchUnit(state, to) {
  if ((state.unit ?? 'ft') === to) return state;
  const conv = (v) => {
    const n = num(v);
    if (n == null) return v;
    return String(to === 'm' ? Math.round((n / FT_PER_M) * 100) / 100 : Math.round(n * FT_PER_M * 10) / 10);
  };
  const all = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, conv(v)]));
  return { ...state, unit: to, sizes: Object.fromEntries(Object.entries(state.sizes).map(([k, o]) => [k, all(o)])), depth: all(state.depth), spa: all(state.spa) };
}

/* ---------- The size tables (in-ground at 5 ft average depth, above ground at 4 ft of water), worked out with the
   calculator's own formulas and rounding. scripts/pool-volume.test.mjs holds them to the brief's figures. ---------- */
const tableGal = (shape, sizes, depth) => fmt(roundGallons(surfaceArea(shape, sizes) * depth * GAL_PER_CU_FT));
export const IN_GROUND = [[10, 20], [12, 24], [14, 28], [15, 30], [16, 32], [18, 36], [20, 40]]
  .map(([w, l]) => [`${w} × ${l} ft`, tableGal('rectangle', { length: l, width: w }, 5)]);
// Above ground, in two tables (owner's brief, 2026-12-07): the table's heading names the shape, so the rows don't.
export const ABOVE_GROUND_ROUND = [12, 15, 18, 21, 24, 27, 30, 33].map((d) => [`${d} ft`, tableGal('round', { diameter: d }, 4)]);
export const ABOVE_GROUND_OVAL = [[12, 24], [15, 30], [18, 33]].map(([w, l]) => [`${w} × ${l} ft`, tableGal('oval', { length: l, width: w }, 4)]);

/* ---------- The shareable result: the shape and its measurements in the query string. ---------- */
const OWN_KEYS = ['unit', 'shape', 'spa', ...new Set([...Object.values(SHAPE_ROWS).flatMap(fieldsOf), ...DEPTH_FIELDS, ...fieldsOf(SPA_ROWS)].map(([k]) => k))];

/** The state as query parameters (the page keeps any others it was given). */
export function toQuery(state, search = '') {
  const q = new URLSearchParams(search);
  OWN_KEYS.forEach((k) => q.delete(k));
  if (state.unit === 'm') q.set('unit', 'm');
  q.set('shape', state.shape);
  for (const [k, v] of Object.entries(state.sizes[state.shape])) q.set(k, v);
  for (const [k, v] of Object.entries(state.depth)) q.set(k, v);
  if (state.spaOn) { q.set('spa', '1'); for (const [k, v] of Object.entries(state.spa)) q.set(k, v); }
  return q.toString();
}

/** A state read back from a query string, starting from the defaults; null if it carries none of ours. */
export function fromQuery(search) {
  const q = new URLSearchParams(search);
  if (!OWN_KEYS.some((k) => q.has(k))) return null;
  const s = initialState();
  if (q.get('unit') === 'm') Object.assign(s, switchUnit(s, 'm'));
  if (SHAPES.some(({ key }) => key === q.get('shape'))) s.shape = q.get('shape');
  const take = (obj) => { for (const k of Object.keys(obj)) if (q.has(k)) obj[k] = q.get(k).slice(0, 12); };
  take(s.sizes[s.shape]);
  take(s.depth);
  if (q.get('spa') === '1') { s.spaOn = true; take(s.spa); }
  return s;
}
