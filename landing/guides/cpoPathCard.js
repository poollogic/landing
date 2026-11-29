import { createElement as h } from 'react';
import { CPO_TYPICAL } from './cpoPrices.js';

// /guides/cpo-certification's hero card, "How you get certified" (landing/guides/cpoPathCard.css), from the owner's
// brief of 2026-11-29: the path as three steps and a result, not interactive. Plain JS (no JSX) so the share-image
// generator (scripts/share-images.mjs) can draw the same markup, still, in its finished state (`still`).
//
// The steps are an ordered list with the result as its last item, so it reads in order. The rail behind the
// circles is the list's ::before (the light track) and ::after (the navy fill): grid items placed over the three
// step rows, so they run from the first circle's centre to the top of the result band at every width, with no
// measured height. On load the fill grows down, then the check pops (CSS only, so it runs before scripts);
// under reduced motion, and in the share image, the finished state shows.

const STEPS = [
  ['Sign up for a class', 'In person or live online. No experience needed.', CPO_TYPICAL],
  ['Take the course', 'Two days, or online study plus one day.', '14 to 16 hours'],
  ['Pass the exam', 'Multiple choice, at the end of the class.', '50 questions'],
];
const RESULT = ['Certified Pool Operator', 'Recognized by health departments.', 'Valid 5 years'];

const check = h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' },
  h('path', { d: 'M5 12.5l4.5 4.5L19 7.5' }));

const row = ([title, detail, value], mark, cls) => h('li', { className: `cpo-step${cls ? ` ${cls}` : ''}`, key: title },
  h('span', { className: 'cpo-dot', 'aria-hidden': 'true' }, mark),
  h('span', { className: 'cpo-txt' }, h('b', null, title), h('small', null, detail)),
  h('span', { className: 'cpo-val' }, value));

export default function CpoPathCard({ still = false }) {
  return h('div', { className: `cpo-card${still ? ' is-still' : ''}` },
    h('p', { className: 'cpo-k', id: still ? undefined : 'cpo-card-k' }, 'How you get certified'),
    h('ol', { className: 'cpo-steps', 'aria-labelledby': still ? undefined : 'cpo-card-k' },
      ...STEPS.map((s, i) => row(s, String(i + 1))),
      row(RESULT, check, 'is-done')));
}
