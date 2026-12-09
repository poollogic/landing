// The scorecard sheet as a standalone page (for scripts/scorecard-pdf.mjs) and its fingerprint (for the
// PDF and scripts/scorecard.test.mjs). The page: index.html's :root tokens, the site's Satoshi files,
// landing/guides/scorecard/sheet.css and sheetMarkup.js's markup, on a Letter page with no margins (the
// sheet carries its own).

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sheetMarkup } from '../landing/guides/scorecard/sheetMarkup.js';

const ROOT = new URL('..', import.meta.url).pathname;
const sheetCss = () => readFileSync(join(ROOT, 'landing/guides/scorecard/sheet.css'), 'utf8');

/** index.html's first :root { … } block: the site's tokens (colours used by sheet.css). */
function tokens() {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const m = html.match(/:root\s*\{[^}]*\}/);
  if (!m) throw new Error('scorecard: no :root block in index.html');
  return m[0];
}

/** What the PDF is drawn from: the markup, the sheet's style and the tokens it uses. */
export const sheetFingerprint = () => createHash('sha256').update(sheetMarkup()).update(sheetCss()).update(tokens()).digest('hex');

export function sheetDocument({ fontDir }) {
  const face = (file, weight) => `@font-face { font-family: Satoshi; src: url("${fontDir}${file}") format("woff2"); font-weight: ${weight}; font-style: normal; }`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Pool Software Scorecard</title><style>
${face('Satoshi-Regular.woff2', 400)}
${face('Satoshi-Medium.woff2', 500)}
${face('Satoshi-Bold.woff2', 700)}
${tokens()}
@page { size: 8.5in 11in; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; }
${sheetCss()}
</style></head><body><div class="scs">${sheetMarkup()}</div></body></html>`;
}
