import React from 'react';
import { ctaHref, isReserving } from './onboarding.js';
import { usePreviewTheme } from './preview/previewTheme.js';
import { Tick } from './BillingSection.jsx';
import { TRIAL_DAYS } from '../aiFacts.js';
import './explore.css'; // the dark ground, its glow and the heading colours (.ex-section)
import './billing-section.css'; // the tick row (.hb-points)
import './get-started.css';

// The homepage's closing section (#get-started), after the FAQ, before the footer. The owner's brief
// (2026-12-06): dark like #explore (its .ex-section ground and heading styles), a heading, a line, the
// trial button (#autopay's) and a pricing button, then three ticks. Styles: get-started.css.

const TICKS = [`Free for ${TRIAL_DAYS} days`, 'We don’t even ask for your credit card', 'Free done-for-you setup'];

export default function GetStartedSection() {
  const theme = usePreviewTheme();
  return (
    <section id="get-started" className="ex-section gs-section" aria-labelledby="get-started-heading">
      <div className="ex-inner">
        <div className="section-head section-head--center">
          <h2 id="get-started-heading" className="section-title">Ready to see what your week could look like?</h2>
          <p className="section-sub">Bring your customers over in 5 minutes, or we can do it for you. Then the billing, the reminders and the reports take care of themselves.</p>
        </div>
        <div className="gs-actions">
          <a href={ctaHref(theme)} className="hero-cta gs-cta">
            {isReserving ? 'Reserve your spot' : 'Start free trial'}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
          </a>
          <a href="/pricing" className="cta-secondary home-btn-dark gs-pricing">See pricing</a>
        </div>
        <ul className="hb-points gs-points" role="list">
          {TICKS.map((t) => <li key={t}><Tick /><span>{t}</span></li>)}
        </ul>
      </div>
    </section>
  );
}
