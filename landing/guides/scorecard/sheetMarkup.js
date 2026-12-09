// The printable scorecard sheet as HTML, from scorecardData.js. One drawing for all four places: the PDF
// (scripts/scorecard-pdf.mjs prints this markup with sheet.css), the hero's preview, the viewer, and the
// page's print-out. A string, so the script needs no React; the page sets it with dangerouslySetInnerHTML,
// the same on the server and in the browser. Unbranded: no name, logo, address or footer (the brief).

import { SHEET_TITLE, SHEET_LINE, SCORE_KEY, VENDORS, STEPS, FACTS, DEALBREAKERS, SECTIONS, TAGS, MAX_TOTAL, DECIDE } from './scorecardData.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cells = (inner = '') => VENDORS.map(() => `<td class="scs-v">${inner}</td>`).join('');
const band = (text, note) => `<tr class="scs-band"><th colspan="4" scope="colgroup">${esc(text)}${note ? ` <span>${esc(note)}</span>` : ''}</th></tr>`;

export function sheetMarkup() {
  const rows = [
    band(STEPS.facts, 'Write in'),
    ...FACTS.map((r) => `<tr><th scope="row">${esc(r.text)}</th>${cells()}</tr>`),
    band(STEPS.deal, 'Circle one. One N and that vendor is out'),
    ...DEALBREAKERS.map((r) => `<tr><th scope="row">${esc(r.text)}</th>${cells('<span class="scs-yn">Y<i></i>N</span>')}</tr>`),
    band(STEPS.score, `Total out of ${MAX_TOTAL}`),
    ...SECTIONS.flatMap((s) => [
      `<tr class="scs-sec"><th colspan="4" scope="colgroup">${esc(s.name)}</th></tr>`,
      ...s.rows.map((r) => `<tr><th scope="row"><span class="scs-qrow"><span class="scs-q">${esc(r.text)}</span><span class="scs-tag">${esc(TAGS[r.tag].label)}</span></span></th>${cells()}</tr>`),
    ]),
    `<tr class="scs-total"><th scope="row">Total out of ${MAX_TOTAL}</th>${cells()}</tr>`,
  ];
  return `<div class="scs-head">
<p class="scs-title">${esc(SHEET_TITLE)}</p>
<p class="scs-line">${esc(SHEET_LINE)}</p>
<p class="scs-key">${SCORE_KEY.map(([n, w]) => `<span><b>${esc(n)}</b> ${esc(w)}</span>`).join('')}</p>
</div>
<div class="scs-names">${VENDORS.map((v) => `<span><b>${esc(v)}</b><i></i></span>`).join('')}</div>
<table class="scs-t">
<colgroup><col class="scs-c0"><col><col><col></colgroup>
<thead><tr><th scope="col"><span class="scs-sr">What to check</span></th>${VENDORS.map((v) => `<th scope="col">${esc(v.slice(-1))}</th>`).join('')}</tr></thead>
<tbody>${rows.join('')}</tbody>
</table>
<p class="scs-decide"><b>${esc(STEPS.decide)}.</b> ${esc(DECIDE)}</p>`;
}
