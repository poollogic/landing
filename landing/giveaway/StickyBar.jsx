import React, { useEffect, useState } from 'react';
import { useGiveaway } from './state.jsx';
import { BATCH_SIZE } from './giveawayMeta.js';

// The slim bar that appears once the hero has scrolled away: the count, a small bar and a compact
// "Enter to win". Phones (640px and below): at the bottom of the screen, the button alone. Hidden while
// the closing section or the footer is on screen, so two buttons never stack. Hidden in the pre-rendered
// page; the observers decide once the page is running.

export default function StickyBar() {
  const { count, ended, openEntry } = useGiveaway();
  const [heroOut, setHeroOut] = useState(false);
  const [endIn, setEndIn] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('gw-hero');
    const ends = ['gw-closing', 'gw-foot'].map((id) => document.getElementById(id)).filter(Boolean);
    if (!hero || typeof IntersectionObserver === 'undefined') return undefined;
    const seen = new Map();
    const heroObs = new IntersectionObserver(([e]) => setHeroOut(!e.isIntersecting));
    const endObs = new IntersectionObserver((list) => {
      for (const e of list) seen.set(e.target, e.isIntersecting);
      setEndIn([...seen.values()].some(Boolean));
    });
    heroObs.observe(hero);
    ends.forEach((el) => endObs.observe(el));
    return () => { heroObs.disconnect(); endObs.disconnect(); };
  }, []);

  const shown = heroOut && !endIn && !ended; // nothing to count toward once all the entries are in
  return (
    <div className={`gw-sticky${shown ? ' is-shown' : ''}`}>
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
