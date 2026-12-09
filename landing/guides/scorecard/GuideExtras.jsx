import React, { useState } from 'react';
import { SITUATIONS, DEFAULT_SITUATION, ANSWER_GROUPS } from './scorecardData.js';

// Two pieces of /guides/how-to-choose-pool-service-software from the owner's brief of 2026-12-08.

/** "Or start from your situation" (in Part 1): four chips, one picked at a time, and its panel. */
export function SituationPicker() {
  const [pick, setPick] = useState(DEFAULT_SITUATION);
  const cur = SITUATIONS.find((x) => x.id === pick);
  return (
    <div className="sp">
      <p className="sp-k" id="sp-k">Or start from your situation</p>
      <div className="sp-chips" role="group" aria-labelledby="sp-k">
        {SITUATIONS.map((x) => (
          <button key={x.id} type="button" aria-pressed={pick === x.id} aria-controls="sp-panel" className={pick === x.id ? 'is-on' : undefined} onClick={() => setPick(x.id)}>
            {x.chip}
          </button>
        ))}
      </div>
      <div className="sp-panel" id="sp-panel" aria-live="polite">
        <p className="sp-h">{cur.h}</p>
        <p className="sp-p">{cur.p}</p>
        <p className="sp-read">Read these first</p>
        <ul className="sp-links">
          {cur.links.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>
                {label}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** "How Poolnautics answers every row": a collapsible group per part of the scorecard, all in the page's
 *  HTML while closed (a <details> keeps its content in the markup). Deal-breakers open to start. */
export function Answers() {
  return (
    <div className="sa">
      {ANSWER_GROUPS.map(([name, rows], g) => (
        <details key={name} className="sa-group" open={g === 1}>
          <summary>
            <span className="sa-name">{name}</span>
            <span className="sa-n">{rows.length} {rows.length === 1 ? 'answer' : 'answers'}</span>
            <svg className="sa-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </summary>
          <dl className="sa-rows">
            {rows.map((r) => (
              <div key={r.id} className="sa-row">
                <dt>{r.text}</dt>
                <dd>{r.answer} <a className="sa-check" href={r.href} aria-label={`Check it: ${r.text}`}>Check it<span aria-hidden="true"> →</span></a></dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </div>
  );
}
