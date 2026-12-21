import React from 'react';
import { Trophy } from 'lucide-react';
import { EnterButton, useCountUp, useGiveaway } from './state.jsx';
import { BATCH_SIZE, GIVEAWAY_RULES_PATH, MAX_ENTRIES, PRIZE_MONTHS, PRIZE_VALUE } from './giveawayMeta.js';
import { toGo } from './logic.js';

// The hero's "next winner" panel. The count rises from 0 to the real one, with the bar, over about 1.3s
// once it arrives (at once with reduced motion). Only transforms move: the bar fills by sliding, so
// nothing around it changes size. Once all the entries are in (ended), it stays full and says so.

export default function NextWinnerPanel() {
  const { count: live, lastWinner, ended, loaded, failed } = useGiveaway();
  const count = ended ? BATCH_SIZE : live;
  const shown = Math.round(useCountUp(loaded ? count : 0));
  return (
    <aside className="gw-panel" aria-labelledby="gw-panel-label">
      <div className="gw-panel-top">
        <p id="gw-panel-label" className="gw-panel-label">Entries toward the next winner</p>
        <p className={`gw-live${failed ? ' is-off' : ''}`}><span className="gw-live-dot" aria-hidden="true" />Live</p>
      </div>
      <div className="gw-count-row">
        <p className="gw-count">
          <span className="gw-count-n font-tnum" aria-hidden="true">{shown}</span>
          <span className="sr-only">{count}</span>
          <span className="gw-count-of"> of {BATCH_SIZE}</span>
        </p>
        <p className="gw-togo"><span className="font-tnum">{toGo(shown)}</span> to go</p>
      </div>
      <div
        className="gw-bar"
        role="progressbar"
        aria-labelledby="gw-panel-label"
        aria-valuemin={0}
        aria-valuemax={BATCH_SIZE}
        aria-valuenow={count}
      >
        <div className="gw-bar-glow" aria-hidden="true"><span style={{ transform: `translateX(${(shown / BATCH_SIZE) * 100 - 100}%)` }} /></div>
        <div className="gw-bar-track"><span className="gw-bar-fill" style={{ transform: `translateX(${(shown / BATCH_SIZE) * 100 - 100}%)` }} /></div>
      </div>
      <p className="gw-panel-caption">
        {ended
          ? `Entries are closed: all ${MAX_ENTRIES.toLocaleString('en-US')} are in, and the last winner is drawn from them.`
          : 'The winner is drawn the moment entry 100 comes in, then the count starts again.'}
      </p>
      <ul className="gw-stats">
        <li><strong>1 in {BATCH_SIZE}</strong><span>entries wins</span></li>
        <li><strong>{PRIZE_MONTHS} months</strong><span>of Vision</span></li>
        <li><strong>${PRIZE_VALUE}+</strong><span>per winner</span></li>
      </ul>
      <EnterButton full />
      <p className="gw-panel-fine">Free to enter. See the <a href={GIVEAWAY_RULES_PATH}>official rules</a>.</p>
      <p className="gw-panel-foot">
        <Trophy size={16} strokeWidth={1.9} aria-hidden="true" />
        <span>{lastWinner ? `Last winner: ${lastWinner.company}` : 'No winner drawn yet. Be in the first 100.'}</span>
      </p>
    </aside>
  );
}
