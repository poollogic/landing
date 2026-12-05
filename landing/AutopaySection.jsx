import React from 'react';
import './autopay.css';

// "Autopay" (#autopay), after #billing-setup. The owner's brief (2026-12-05): two columns, the copy and
// the four ways a customer gets on autopay (left), and the real invoice email redrawn (right), its
// autopay banner ringed so the eye lands on it. The email is a picture: nothing in it is a link or a
// button. Styles: autopay.css.

const WAYS = [
  ['Invoice email', 'A Set up autopay button in every one.'],
  ['The invoice itself', 'The same option when they open it to pay.'],
  ['A link you send', 'Straight to their setup screen.'],
  ['From the office', 'You turn it on for them.'],
];

export default function AutopaySection() {
  return (
    <section id="autopay" className="ap-section" aria-labelledby="autopay-heading">
      <div className="ap-inner">
        <div className="ap-copy">
          <div className="section-head section-head--left">
            <p className="section-eyebrow">Autopay</p>
            <h2 id="autopay-heading" className="section-title">Customers put themselves on autopay.</h2>
            <p className="section-sub">Most set it up on their own, straight from an invoice. For the ones who don’t, you can send a link or do it for them.</p>
          </div>
          <dl className="ap-ways">
            {WAYS.map(([term, desc]) => (
              <div key={term} className="ap-way">
                <dt>{term}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="ap-email" aria-label="The invoice email a customer gets: $160.00 due by December 20, 2026, with a Review & Pay Invoice button and, under it, a banner offering to set up autopay.">
          <div className="ap-email-top">
            <span><b>Your pool company</b> to Kim Wexler</span>
            <span>Dec 5</span>
          </div>
          <div className="ap-email-body">
            <p className="ap-due-soon">Your payment is due soon</p>
            <p className="ap-k">Amount due</p>
            <p className="ap-amount">$160.00</p>
            <p className="ap-by">Due by <b>December 20, 2026</b></p>
            <span className="ap-pay" aria-hidden="true">Review &amp; Pay Invoice</span>
            <div className="ap-banner">
              <span className="ap-banner-copy">
                <b>Save time, set up autopay</b>
                <span>We’ll charge your card automatically each month so you never miss a payment.</span>
              </span>
              <span className="ap-setup" aria-hidden="true">Set up</span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
