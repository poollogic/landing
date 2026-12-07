import React from 'react';
import { Check } from 'lucide-react';
import { PrimaryCta } from './shared.jsx';
import { TRIAL_DAYS } from '../../aiFacts.js';

// The trial band. Dark: "Not on Poolnautics yet?", the trial button and three ticks, closing
// /pool-service-mileage-tracking and /pool-service-fleet-management (landing/feature-page/FeaturePage.jsx).
// The page band (below): /ai-and-automations' own, after its ignored-invoices timeline
// (pages/ai-integrations.jsx). Styles: ai.css (.ai-trial-band*), so the page must be an .ai-page.

const TRIAL_TICKS = [`Free for ${TRIAL_DAYS} days`, 'No card needed', 'Export your data any time'];

/** page: /ai-and-automations' band (owner's briefs, 2026-12-05 and 12-06): dark with the page's soft blue
 *  glow, its own heading and paragraph, the trial button beside "See pricing", and one line of fine print
 *  in place of the ticks. */
export default function TrialBand({ theme, page = false, focus = '' }) {
  if (page) {
    return (
      <section className="ai-trial-band ai-trial-band--page" aria-labelledby="trial-band-heading">
        <div className="container">
          <h2 id="trial-band-heading" className="ai-trial-band-title">How much of last week went to chasing overdue invoices?</h2>
          <p className="ai-trial-band-sub">
            No more excuses, exceptions or awkward conversations. Poolnautics follows up on every late payer politely and
            by your rules, so you don’t have to.
          </p>
          <div className="ai-trial-band-cta">
            <PrimaryCta theme={theme} label="Start free trial" />
            <a href="/pricing" className={`ai-cta-ghost cta-secondary ${focus}`}>See pricing</a>
          </div>
          <p className="ai-trial-band-fine">Free for {TRIAL_DAYS} days. No card needed. Export your data any time.</p>
        </div>
      </section>
    );
  }
  return (
    <section className="ai-trial-band" aria-labelledby="trial-band-heading">
      <div className="container">
        <h2 id="trial-band-heading" className="ai-trial-band-title">Not on Poolnautics yet?</h2>
        <p className="ai-trial-band-ask">How much of last week went to chasing invoices?</p>
        <p className="ai-trial-band-sub">
          Poolnautics does that part for you. Try it free and see what your week looks like when the routine runs itself.
        </p>
        <div className="ai-trial-band-cta">
          <PrimaryCta theme={theme} label="Start your free trial" />
        </div>
        <ul className="ai-trial-band-ticks">
          {TRIAL_TICKS.map((t) => (
            <li key={t}><span className="ai-trial-band-tick" aria-hidden="true"><Check size={11} strokeWidth={3} /></span>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
