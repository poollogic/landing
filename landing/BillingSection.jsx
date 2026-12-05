import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import FlowCard from './FlowCard.jsx';
import './billing-section.css';

// "Automated billing" (#billing), after "What you can cross off" (#platform). The owner's brief
// (2026-12-05): an invoice's life in the flow card (FlowCard.jsx, shared with #repairs), from the day
// it's sent to the day service is paused, with what is set per customer and what is set once for the
// company; three points and the fine print under it. Still: nothing here moves.
// (The section before this one, a three-column card, and the pinned laptop before that,
// BillingScrollMorph.jsx, are no longer on the page.)

const STEPS = [
  { label: 'Invoice sent', value: 'Dec 5', line: 'Starting on the first invoice date you pick.', caption: 'Set per customer', tone: 'customer', control: { kind: 'text', text: '$160 monthly' } },
  { label: 'Due', value: 'Dec 20', line: 'By your payment terms.', caption: 'Set once, company-wide', control: { kind: 'select', text: 'Net 15' } },
  { label: 'Reminder', value: 'Dec 21', line: 'A polite email if it’s still unpaid.', caption: 'Set once, company-wide', control: { kind: 'switch', text: 'On' } },
  { label: 'Late fee', value: 'Dec 27', line: 'Added to the invoice, and the customer is told.', caption: 'Set once, company-wide', control: { kind: 'text', text: '$15 after 7 days' } },
  { label: 'Service paused', value: 'Jan 3', line: 'They’re warned 3 days before it happens.', caption: 'Set once, company-wide', control: { kind: 'text', text: 'After 14 days' } },
];

const POINTS = ['Paid on autopay? It ends at step one', 'Late fees and pauses are optional', 'Card fees passed on through Stripe'];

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
          eyebrow="Automated billing"
          title={<>Pool billing software that follows your rules, <br className="h-br" />from the invoice to the late fee.</>}
          subtitle="Give each customer an amount, a billing frequency and a first invoice date. Everything after that follows rules you set once for the whole company."
        />
        <FlowCard steps={STEPS} />
        <ul className="hb-points" role="list">
          {POINTS.map((p) => <li key={p}><Tick /><span>{p}</span></li>)}
        </ul>
        <p className="hb-fine">Automatic pause is on the Vision plan. Card fees depend on your state’s rules. Everything else is in every plan.</p>
      </div>
    </section>
  );
}
