// `npm run scorecard`: draws public/pool-software-scorecard.pdf, the guide's free scorecard
// (/guides/how-to-choose-pool-service-software), in headless Chrome (share-images.mjs's openChrome) from
// the same markup and stylesheet the page shows (landing/guides/scorecard/sheetMarkup.js, sheet.css), with
// index.html's tokens and the site's Satoshi files. One US Letter page; it stops if anything spills off it
// or a font doesn't load. It also writes scripts/scorecard-pdf.hash, the fingerprint of what it drew:
// scripts/scorecard.test.mjs fails when the rows or the sheet's style change and the PDF isn't redrawn.

import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { openChrome } from './share-images.mjs';
import { sheetFingerprint, sheetDocument } from './scorecard-sheet.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'public/pool-software-scorecard.pdf');
const HASH = join(ROOT, 'scripts/scorecard-pdf.hash');

const CHECK = `(async () => {
  await document.fonts.ready;
  const problems = [];
  for (const w of ['400', '500', '700']) if (!document.fonts.check(w + ' 12px Satoshi')) problems.push('Satoshi ' + w + ' did not load');
  const s = document.querySelector('.scs');
  if (s.scrollHeight > s.clientHeight + 1) problems.push('the sheet is ' + (s.scrollHeight - s.clientHeight) + 'px too tall for one page');
  // At least 0.4in (38.4px) clear under the last line (the owner's brief, 2026-12-09).
  const end = s.querySelector('.scs-decide').getBoundingClientRect().bottom - s.getBoundingClientRect().top;
  if (end > 1056 - 38.4) problems.push('only ' + Math.round(1056 - end) + 'px clear at the bottom, 38.4px (0.4in) needed');
  console.log('bottom clearance ' + (1056 - end).toFixed(1) + 'px');
  for (const q of s.querySelectorAll('.scs-q')) if (q.scrollWidth > q.clientWidth + 1) problems.push('cut off: ' + q.textContent);
  return problems;
})()`;

async function main() {
  const dir = mkdtempSync(join(tmpdir(), 'scorecard-'));
  const chrome = await openChrome();
  try {
    const file = join(dir, 'sheet.html');
    writeFileSync(file, sheetDocument({ fontDir: pathToFileURL(join(ROOT, 'public/fonts/')).href }));
    await chrome.load(pathToFileURL(file).href);
    const problems = await chrome.evaluate(CHECK);
    if (problems.length) throw new Error(`scorecard: not drawn:\n  ${problems.join('\n  ')}`);
    const { data } = await chrome.send('Page.printToPDF', { paperWidth: 8.5, paperHeight: 11, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, printBackground: true, preferCSSPageSize: true });
    const pdf = Buffer.from(data, 'base64');
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    if (pages !== 1) throw new Error(`scorecard: the PDF has ${pages} pages, not 1`);
    writeFileSync(OUT, pdf);
    writeFileSync(HASH, `${sheetFingerprint()}\n`);
    console.log(`drew public/pool-software-scorecard.pdf (${Math.round(pdf.length / 1024)} KB, 1 page)`);
  } finally {
    chrome.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

await main();
