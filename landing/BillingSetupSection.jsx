import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import './flow-card.css'; // the controls (.hf-ctl, .hf-switch)
import './billing-setup.css';

// "Recurring invoices" (#billing-setup), after #billing. The owner's brief (2026-12-05): a customer's
// billing setup (left) and the invoice it produces (right), with a circled chevron between them. Both
// cards are pictures of the app (demo data), not working inputs: the controls are hidden from screen
// readers, which hear each row's value as text. Styles: billing-setup.css.

const SETUP = [
  { label: 'Amount', control: { kind: 'text', text: '$160.00' } },
  { label: 'Frequency', control: { kind: 'select', text: 'Monthly' } },
  { label: 'First invoice', control: { kind: 'text', text: 'Dec 5' } },
  { label: 'Card fee', note: 'Your company rate, 3%', control: { kind: 'switch', text: 'On' } },
  { label: 'Autopay', note: 'Set by the customer or by you', control: { kind: 'status', text: 'On' } },
];

const LINES = [
  ['Monthly pool service', '$160.00'],
  ['Card fee, 3%', '$4.80'],
];
const SCHEDULED = ['Jan 5', 'Feb 5', 'Mar 5'];

function Control({ kind, text }) {
  if (kind === 'status') return <span className="bs-status">{text}</span>;
  return (
    <>
      {kind === 'switch'
        ? <span className="hf-switch" aria-hidden="true" />
        : <span className={`hf-ctl${kind === 'select' ? ' is-select' : ''}`} aria-hidden="true">{text}</span>}
      <span className="sr-only">{text}</span>
    </>
  );
}

export default function BillingSetupSection() {
  return (
    <section id="billing-setup" className="bs-section" aria-labelledby="billing-setup-heading">
      <div className="bs-inner">
        <SectionHeader
          id="billing-setup-heading"
          eyebrow="Recurring invoices"
          title={<>Set a customer up once. <br className="h-br" />Their invoices send themselves.</>}
          subtitle="Three fields start their billing. From then on, every invoice is made and sent without you, and paid too if they’re on autopay."
        />

        <div className="bs-pair">
          <div className="bs-card">
            <div className="bs-head">
              <span className="bs-who">
                <span className="bs-avatar" aria-hidden="true">KW</span>
                <span className="bs-name">Kim Wexler</span>
              </span>
              <span className="bs-eyebrow">Billing setup</span>
            </div>
            <dl className="bs-rows">
              {SETUP.map((r) => (
                <div key={r.label} className="bs-row">
                  <dt>
                    <span className="bs-label">{r.label}</span>
                    {r.note && <span className="bs-note">{r.note}</span>}
                  </dt>
                  <dd><Control {...r.control} /></dd>
                </div>
              ))}
            </dl>
          </div>

          <span className="bs-arrow" aria-hidden="true" />

          <div className="bs-card bs-invoice">
            <div className="bs-head">
              <span className="bs-name">Invoice INV-1042</span>
              <span className="bs-paid">Paid</span>
            </div>
            <p className="bs-meta">Sent Dec 5 to Kim Wexler</p>
            <dl className="bs-lines">
              {LINES.map(([what, amount]) => (
                <div key={what} className="bs-line"><dt>{what}</dt><dd>{amount}</dd></div>
              ))}
              <div className="bs-line bs-total"><dt>Total</dt><dd>$164.80</dd></div>
            </dl>
            <p className="bs-meta">Charged to the card on file by autopay.</p>
            <div className="bs-next">
              <span className="bs-next-k">Already scheduled</span>
              <span className="bs-pills">
                {SCHEDULED.map((d) => <span key={d} className="bs-pill">{d}</span>)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
