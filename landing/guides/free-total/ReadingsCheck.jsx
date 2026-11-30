import React, { useState } from 'react';
import { checkReadings } from './readings.js';

// "Check your own readings" (/guides/free-chlorine-vs-total-chlorine, Part 3), from the owner's brief of 2026-11-29:
// free and total chlorine in, combined chlorine and what it means out, as the visitor types (./readings.js). The
// server and the first render show the defaults (1.5 and 2.3: 0.8 ppm, needs attention). Its own markup, classes
// (ft-) and styles (free-total.css): it shares nothing with the other guides or the tool pages.

export default function ReadingsCheck() {
  const [free, setFree] = useState('1.5');
  const [total, setTotal] = useState('2.3');
  const r = checkReadings(free, total);

  return (
    <div className="ft-check" id="check">
      <div className="ft-fields">
        <div className="ft-field">
          <label htmlFor="ft-free">Free chlorine</label>
          <div className="ft-inp">
            <input id="ft-free" type="number" inputMode="decimal" min="0" step="0.1" autoComplete="off" value={free} onChange={(e) => setFree(e.target.value)} />
            <span aria-hidden="true">ppm</span>
          </div>
        </div>
        <div className="ft-field">
          <label htmlFor="ft-total">Total chlorine</label>
          <div className="ft-inp">
            <input id="ft-total" type="number" inputMode="decimal" min="0" step="0.1" autoComplete="off" value={total} onChange={(e) => setTotal(e.target.value)} />
            <span aria-hidden="true">ppm</span>
          </div>
        </div>
      </div>
      <div className={`ft-out is-${r.state}`} aria-live="polite">
        <p className="ft-res">
          <span className="ft-res-k">Combined chlorine</span>
          <span className="ft-res-n">{r.text}{r.combined != null && <small> ppm</small>}</span>
        </p>
        <p className="ft-say">
          {r.verdict && <b>{r.verdict}</b>}
          <span>{r.line}</span>
        </p>
      </div>
    </div>
  );
}
