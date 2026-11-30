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

const contrast = (x, y) => { const [l1, l2] = [lum(x), lum(y)].sort((m, n) => n - m); return (l1 + 0.05) / (l2 + 0.05); };

/** The accent's derived colors, as CSS values built from numbers only: the accent, text on it, the focus ring, the
 *  result panel's tint (over white, or over #121e33 when dark) and the selected shape tab (owner, 2026-11-30): a tint of
 *  the accent (12% over white, 28% over #121e33) with a 1.5px accent border, navy or white text, and the icon in the
 *  accent (white when dark). Where the accent wouldn't show against them (a navy accent on a dark site, a yellow one on a
 *  light site), the border, icon and focus ring fall back to a color that does; the text never uses the accent. */
export function accentVars(hex, theme) {
  const a = rgb(hex);
  const dark = theme === 'dark';
  const base = dark ? rgb('121e33') : [255, 255, 255];
  const sel = mix(a, base, dark ? 0.28 : 0.12);
  const strong = dark ? [255, 255, 255] : rgb('0b1220');
  // Text on the accent: white unless the accent is light, then navy (whichever contrasts more).
  const onWhite = (1.05) / (lum(a) + 0.05), onNavy = (lum(a) + 0.05) / (lum(rgb('0e1322')) + 0.05);
  return {
    '--emb-accent': toHex(a),
    '--emb-on-accent': onWhite >= onNavy ? '#ffffff' : '#0e1322',
    '--emb-ring': `rgba(${a.join(', ')}, .32)`,
    '--emb-panel': toHex(mix(a, base, theme === 'dark' ? 0.16 : 0.08)),
    '--emb-panel-line': toHex(mix(a, base, theme === 'dark' ? 0.34 : 0.22)),
    '--emb-sel': toHex(sel),
    '--emb-sel-line': contrast(a, sel) >= 1.4 && contrast(a, base) >= 1.4 ? toHex(a) : (dark ? '#a9b6cc' : '#0b1220'),
    '--emb-sel-icon': dark ? '#ffffff' : (contrast(a, sel) >= 3 ? toHex(a) : '#0b1220'),
    '--emb-focus': contrast(a, base) >= 2 ? toHex(a) : toHex(strong),
  };
}
