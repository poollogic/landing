import React, { useState } from 'react';
import { BRACKETS } from '../../pricingPlans.js';

// /claude's "What it costs" card (owner's brief, 2026-12-04; dark from round 2): how many active
// customers, and the Vision plan's price for them, billed yearly and month to month, and per customer. The prices are /pricing's own list
// (pricingPlans.js) and its yearly rule (a year costs 9 months' price, shown per month), so the two pages
// can't disagree. Eight stops: each bracket's top, then more than 2,500 (priced for the route).

const STOPS = [50, 150, 250, 500, 1000, 1500, 2500];
const CUSTOM = STOPS.length; // the last stop: more than 2,500
const START = 1; // up to 150
const num = (n) => n.toLocaleString('en-US');
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
/** Vision's price a month, billed yearly (as pages/pricing.jsx works it out) or month to month. */
const vision = (stop, yearly) => {
  const monthly = BRACKETS[stop][2];
  return yearly ? Math.round(monthly * 75) / 100 : monthly;
};
/** Vision billed yearly, per customer a month at the stop's top: in cents (whole, rounded), so 59.25 / 50
 *  is 118.5¢ → $1.19, not a float's $1.18. Under $1 it's whole cents ("80¢"), else dollars ("$1.19"). */
export const perCustomer = (stop) => {
  const cents = Math.round((BRACKETS[stop][2] * 75) / STOPS[stop]);
  return cents < 100 ? `${cents}¢` : `$${(cents / 100).toFixed(2)}`;
};
/** The lowest price with the Claude connection: Vision, up to 50 customers, billed yearly ($59.25). */
export const VISION_FROM = usd(vision(0, true));

const label = (stop) => (stop === CUSTOM ? 'More than 2,500 active customers' : `Up to ${num(STOPS[stop])} active customers`);
const TICKS = [...STOPS.map(num), '2,500+'];

export default function PlanSlider({ trialHref, trialLabel, focus }) {
  const [stop, setStop] = useState(START);
  const custom = stop === CUSTOM;
  return (
    <div className="claude-plan">
      <label htmlFor="claude-plan-range" className="claude-plan-q">How many active customers do you have?</label>
      <p className="claude-plan-readout" aria-hidden="true">
        {custom ? <>More than <b>2,500</b> active customers</> : <>Up to <b>{num(STOPS[stop])}</b> active customers</>}
      </p>
      <input
        id="claude-plan-range"
        className="claude-plan-range"
        type="range"
        min={0}
        max={CUSTOM}
        step={1}
        value={stop}
        aria-valuetext={label(stop)}
        style={{ '--f': stop / CUSTOM }}
        onChange={(e) => setStop(Number(e.target.value))}
      />
      <div className="claude-plan-ticks" aria-hidden="true">
        {TICKS.map((t, i) => <span key={t} className={i === CUSTOM || (i % 2 === 0 && i < CUSTOM - 1) ? undefined : 'is-phone-hidden'}>{t}</span>)}
      </div>
      <div className="claude-plan-out" aria-live="polite">
        <p className="claude-plan-k">Vision, with the Claude connection</p>
        {custom ? (
          <>
            <p className="claude-plan-price"><b>Talk to us</b></p>
            <p className="claude-plan-alt">We’ll price it for your route.</p>
          </>
        ) : (
          <>
            <p className="claude-plan-price"><b>{usd(vision(stop, true))}</b><span>/mo billed yearly</span></p>
            <p className="claude-plan-alt">or {usd(vision(stop, false))} month to month</p>
            <p className="claude-plan-per">As low as <b>{perCustomer(stop)}</b> per customer a month.</p>
          </>
        )}
      </div>
      <a href={trialHref} className={`hero-cta ai-cta claude-plan-cta ${focus}`}>
        <span className="hero-cta-label">{trialLabel}</span>
      </a>
    </div>
  );
}
