// The embeds' query parameters (/embed/*?color=RRGGBB&units=liters&theme=dark), read strictly: a color is exactly
// six hex digits or the site blue; units and theme take one exact value or their default. Nothing from the address
// is ever written into the page or a style as given: the colors below are rebuilt from the parsed digits.
import { DEFAULT_COLOR } from '../landing/widget-code/embedCode.js';

export function readParams(search) {
  const q = new URLSearchParams(search);
  const c = q.get('color');
  return {
    color: c && /^[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : DEFAULT_COLOR,
    units: q.get('units') === 'liters' ? 'liters' : 'gallons',
    theme: q.get('theme') === 'dark' ? 'dark' : 'light',
  };
}

const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, t) => a.map((v, i) => v * t + b[i] * (1 - t));
const lum = (c) => { const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

/** The accent's derived colors, as CSS values built from numbers only: the accent, text on it, the focus ring and
 *  the result panel's tint (over white, or over #121e33 when dark). */
export function accentVars(hex, theme) {
  const a = rgb(hex);
  const base = theme === 'dark' ? rgb('121e33') : [255, 255, 255];
  // Text on the accent: white unless the accent is light, then navy (whichever contrasts more).
  const onWhite = (1.05) / (lum(a) + 0.05), onNavy = (lum(a) + 0.05) / (lum(rgb('0e1322')) + 0.05);
  return {
    '--emb-accent': toHex(a),
    '--emb-on-accent': onWhite >= onNavy ? '#ffffff' : '#0e1322',
    '--emb-ring': `rgba(${a.join(', ')}, .32)`,
    '--emb-panel': toHex(mix(a, base, theme === 'dark' ? 0.16 : 0.08)),
    '--emb-panel-line': toHex(mix(a, base, theme === 'dark' ? 0.34 : 0.22)),
  };
}
