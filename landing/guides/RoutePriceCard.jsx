import React, { useState } from 'react';

// /guides/buying-a-pool-route's hero card (guide.css .rx): a route's price range from its monthly service
// billing (a slider, $2,000 to $16,000 in $250 steps) and six switches, each moving the multiple one step inside
// the published 6 to 12 times range. The owner's brief of 2026-11-28 (route-guide-ide-prompt.md) gave its markup,
// CSS and script; this is that script as React state, starting where the brief's markup does ($7,000, three
// switches on, 9 times), so the pre-rendered page reads $63,000 / $42,000 / $84,000 before any script runs.
// Price = billing x (6 + switches on); the ends are billing x 6 and x 12.

const FACTORS = ['Pools in good shape', 'Long-time customers', 'Paid by autopay', 'Tight stops', 'Screened pools', 'Chemical mix known'];
const START_ON = [true, true, false, true, false, false];
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const TICKS = ['0%', '16.667%', '33.333%', '50%', '66.667%', '83.333%', '100%'];

export default function RoutePriceCard() {
  const [billing, setBilling] = useState(7000);
  const [on, setOn] = useState(START_ON);
  const count = on.filter(Boolean).length; // 0 to 6
  const multiple = 6 + count; // 6 to 12
  const toggle = (i) => setOn((prev) => prev.map((v, j) => (j === i ? !v : v)));

  return (
    <div className="rx" data-rx>
      <div className="rx-top"><span className="rx-k">Route price range</span><span className="rx-tag">Illustration</span></div>
      <p className="rx-price" aria-live="polite">{money(billing * multiple)}</p>
      <p className="rx-sub">About <b><span className="rx-m">{multiple}</span> times</b> monthly billing</p>
      <div className="rx-track" aria-hidden="true">
        {TICKS.map((l) => <i key={l} style={{ left: l }} />)}
        <span className="rx-dot" style={{ left: `${(count / 6) * 100}%` }} />
      </div>
      <div className="rx-ends">
        <span>6 times<b className="rx-lo">{money(billing * 6)}</b></span>
        <span>12 times<b className="rx-hi">{money(billing * 12)}</b></span>
      </div>
      <div className="rx-bill">
        <label className="rx-bill-h" htmlFor="rx-b"><span>Monthly service billing</span><b className="rx-bv">{money(billing)}</b></label>
        <input
          id="rx-b"
          type="range"
          min="2000"
          max="16000"
          step="250"
          value={billing}
          onChange={(e) => setBilling(+e.target.value)}
          style={{ '--p': `${((billing - 2000) / 14000) * 100}%` }}
        />
      </div>
      <p className="rx-fh">What does this route have?</p>
      <div className="rx-f">
        {FACTORS.map((f, i) => (
          <button key={f} type="button" className={on[i] ? 'is-on' : undefined} aria-pressed={on[i]} onClick={() => toggle(i)}>
            <s />{f}
          </button>
        ))}
      </div>
      <p className="rx-note">Illustration only. Each switch moves the estimate one step inside the published 6 to 12 times range. Real prices are negotiated.</p>
    </div>
  );
}
