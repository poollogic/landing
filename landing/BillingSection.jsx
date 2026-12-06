import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import FlowCard from './FlowCard.jsx';
import './billing-section.css';

// The billing timeline (#billing), after the feature panel (#platform). The owner's brief (2026-12-05/06):
// an invoice's life as a dot timeline (FlowCard.jsx, shared with #repairs), from the day it's sent to the
// day service is paused, and one line of fine print under it. Still: nothing here moves.

// Dots: the brand blue (--brand-blue), the hero browser bar's yellow and red, and the brand orange.
const BLUE = '#2e85ff';
const STEPS = [
  { label: 'Invoice sent', value: 'Dec 5', line: '$160 a month, starting on the date you pick.', dot: BLUE },
  { label: 'Due', value: 'Dec 20', line: '15 days to pay, or whatever terms you set.', dot: BLUE },
  { label: 'Overdue reminder', value: 'Dec 21', line: 'A polite email if it’s still unpaid.', dot: '#febc2e', ink: '#a16207' },
  { label: 'Late fee', value: 'Dec 27', line: '$15 added after 7 days.', dot: '#fb923c', ink: '#c2570c' },
  { label: 'Service paused', value: 'Jan 3', line: 'After 14 days, with 3 days’ warning.', dot: '#ff5f57', ink: '#d92d20' },
];

/** The checkmark in the homepage's tick rows (#billing-setup's .hb-points). */
export const Tick = () => (
  <svg className="hb-tick" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export default function BillingSection() {
  return (
    <section id="billing" className="hb-section" aria-labelledby="billing-heading">
      <div className="hb-inner">
        <SectionHeader
          id="billing-heading"
          title={<>Pool billing software that follows your rules, <br className="h-br" />from autopay to overdue invoices.</>}
          subtitle="Every step below happens automatically, built to protect your company’s time and money."
        />
        <FlowCard steps={STEPS} />
        <p className="hb-fine">You set these rules once for the whole company. Late fees and pauses are optional, and automatic pause is on the Vision plan.</p>
      </div>
    </section>
  );
}
