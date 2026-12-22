import React, { useEffect, useState } from 'react';
import { useGiveaway } from './state.jsx';
import { BATCH_SIZE } from './giveawayMeta.js';

// The slim bar with the count, a small bar and a compact "Enter to win". It shows only while none of the
// page's own "Enter to win" buttons (the hero panel's, the year's and the close's) is on screen, so there's
// always one to press and never two (the owner's brief, 2026-12-22). Phones (640px and below): at the
// bottom of the screen, the button alone, clear of the home indicator. Hidden in the pre-rendered page
// until the observer decides, and inert while hidden, so it can't be tabbed to.

export default function StickyBar() {
  const { count, ended, openEntry } = useGiveaway();
  const [buttonOnScreen, setButtonOnScreen] = useState(true);

  useEffect(() => {
    const buttons = [...document.querySelectorAll('.gw-page main .gw-cta')];
    if (!buttons.length || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Map();
    const obs = new IntersectionObserver((list) => {
      for (const e of list) seen.set(e.target, e.isIntersecting);
      setButtonOnScreen([...seen.values()].some(Boolean));
    });
    buttons.forEach((b) => obs.observe(b));
    return () => obs.disconnect();
  }, []);

  const shown = !buttonOnScreen && !ended; // nothing to count toward once all the entries are in
  return (
    <div className={`gw-sticky${shown ? ' is-shown' : ''}`} inert={shown ? undefined : ''}>
      <div className="container gw-sticky-in">
        <p className="gw-sticky-text"><strong className="font-tnum">{count}</strong> of {BATCH_SIZE} entries toward the next winner</p>
        <div className="gw-sticky-bar" aria-hidden="true">
          <span style={{ transform: `translateX(${(count / BATCH_SIZE) * 100 - 100}%)` }} />
        </div>
        <button type="button" className="gw-sticky-cta" aria-haspopup="dialog" onClick={openEntry}>Enter to win</button>
      </div>
    </div>
  );
}
