import React from 'react';

// The free vs total chlorine guide's hero card (/guides/free-chlorine-vs-total-chlorine), from the owner's brief of
// 2026-11-29: the same total chlorine reading (3.0 ppm) in two pools, one with all of it free and one with almost
// none. Each pool's bar shows its free chlorine in green and the used-up part in red. Static: the bars grow in on
// load with CSS alone (free-total.css), so the card is the same in the served HTML, before and after the scripts
// run, and still for anyone who asks for less motion. The word "combined" is kept out of it (the brief).
// scripts/share-images.mjs draws the same card for the share image (its own markup, at that scale).

export const POOLS = [
  { name: 'Pool A', tone: 'ok', pill: 'Clean and safe', free: '3.0', total: '3.0', freeShare: 100, line: 'No gap. All of it is still free to work, and it barely smells.' },
  { name: 'Pool B', tone: 'bad', pill: 'Not sanitized', free: '0.5', total: '3.0', freeShare: 17, line: 'A gap of 2.5 ppm of used-up chlorine. This pool smells.' },
];

export default function TwoPoolsCard() {
  return (
    <div className="ft-card">
      <p className="ft-k">Same test result, two different pools</p>
      <p className="ft-same">Both read <span className="ft-chip">3.0 ppm</span> total chlorine</p>
      {POOLS.map((p) => (
        <div className={`ft-pool is-${p.tone}`} key={p.name}>
          <p className="ft-pool-top"><b>{p.name}</b><span className="ft-pill">{p.pill}</span></p>
          {/* All free: one green bar. Otherwise free and used-up side by side (17 to 83), 3px apart. */}
          <span className={`ft-bar${p.freeShare < 100 ? ' is-split' : ''}`} aria-hidden="true"
            style={p.freeShare < 100 ? { gridTemplateColumns: `${p.freeShare}fr ${100 - p.freeShare}fr` } : undefined}>
            <i className="is-free" />
            {p.freeShare < 100 && <i className="is-used" />}
          </span>
          <p className="ft-read">
            <span><i className="is-free" aria-hidden="true" />Free chlorine <b>{p.free}</b></span>
            <span><i className="is-total" aria-hidden="true" />Total chlorine <b>{p.total}</b></span>
          </p>
          <p className="ft-note">{p.line}</p>
        </div>
      ))}
      <p className="ft-foot">Total chlorine cannot tell them apart. Free chlorine can.</p>
    </div>
  );
}
