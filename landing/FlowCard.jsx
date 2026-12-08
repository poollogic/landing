import React, { useRef } from 'react';
import useBrowserLayoutEffect from './useBrowserLayoutEffect.js';
import './flow-card.css';

// The homepage's dot timeline (owner's brief, 2026-12-05/06): one white card, a column per step, each with
// its label, value and one line, under a line that runs through a dot per step. Each dot has its own
// colour and a soft halo of it; the line between two dots blends from one's colour to the next. Used by
// #billing (BillingSection.jsx) and #repairs (RepairsSection.jsx). Styles: flow-card.css. Below 1001px
// the steps stack as rows and the line runs down their left edge.
//
// The card is an ordered list, so a screen reader gets the steps in order; the dots and line are
// decoration.
//
// It draws itself once per page view (the owner's brief, 2026-12-07; useTimelineDraw below): wider than
// 1000px, when 60% of the card is on screen, the line draws left to right, each dot popping in as it's
// reached, its text fading up after it (about 2s); 1000px and narrower, each row on its own when half of
// it is on screen. Everything is in the served HTML and shown: only once the script has marked the card
// (.tl-on) are the steps still to come hidden, and a step already on screen when the code arrives (the
// homepage's lower sections hydrate late) stays shown as it is. Reduced motion: shown, still.
//
// A step: { label, value, line, dot, ink? }
//   dot  the dot's colour
//   ink  the label's colour (the slate label colour if left out)

export default function FlowCard({ steps, className = '' }) {
  const ref = useRef(null);
  useTimelineDraw(ref);
  return (
    // role="list": Safari drops a list's semantics once its markers are styled away.
    <ol ref={ref} className={`hf-card ${className}`} role="list">
      {steps.map((s, i) => (
        <li
          key={s.label}
          className="hf-col"
          style={{ '--dot': s.dot, '--dot-next': (steps[i + 1] ?? s).dot, ...(s.ink ? { '--ink': s.ink } : null) }}
        >
          <span className="hf-dot" aria-hidden="true" />
          <p className="hf-k">{s.label}</p>
          <p className="hf-v">{s.value}</p>
          <p className="hf-d">{s.line}</p>
        </li>
      ))}
    </ol>
  );
}

/** Marks the card (.tl-on) and each step as it's due (.tl-in); flow-card.css does the drawing. Once each. */
function useTimelineDraw(ref) {
  // Before paint, so a step hidden here is never seen shown first.
  useBrowserLayoutEffect(() => {
    const card = ref.current;
    if (!card || typeof IntersectionObserver === 'undefined') return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return undefined;
    const stacked = window.matchMedia('(max-width: 1000px)');
    const cols = [...card.children];
    const show = (col) => col.classList.add('tl-in');
    let io = null;

    function setup() {
      io?.disconnect();
      const rows = stacked.matches;
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target === card ? cols : [e.target]).forEach(show);
          io.unobserve(e.target); // once
        }
      }, { threshold: rows ? 0.5 : 0.6 });
      // Already on screen, or passed: shown as it is, never hidden after the fact. The section is measured
      // first: one below the screen isn't drawn yet (content-visibility), and measuring inside it would make
      // the browser lay it all out for nothing.
      const vh = window.innerHeight;
      const sec = card.closest('section')?.getBoundingClientRect();
      if (sec && sec.top >= vh) {
        // below the screen: everything still to come
      } else if (sec && sec.bottom <= 0) {
        cols.forEach(show); // passed
      } else if (rows) {
        cols.forEach((col) => { if (col.getBoundingClientRect().top < vh) show(col); });
      } else if (card.getBoundingClientRect().top < vh) {
        cols.forEach(show);
      }
      cols.forEach((col, i) => col.style.setProperty('--i', rows ? 0 : i));
      card.classList.add('tl-on');
      if (rows) cols.forEach((col) => { if (!col.classList.contains('tl-in')) io.observe(col); });
      else if (cols.some((col) => !col.classList.contains('tl-in'))) io.observe(card);
    }
    // Reduced motion turned on midway: everything shown, still.
    const onMotion = () => {
      if (!reduce.matches) return;
      io?.disconnect();
      card.classList.remove('tl-on');
      cols.forEach(show);
    };

    stacked.addEventListener('change', setup);
    reduce.addEventListener('change', onMotion);
    setup();
    return () => {
      io?.disconnect();
      stacked.removeEventListener('change', setup);
      reduce.removeEventListener('change', onMotion);
    };
  }, [ref]);
}
