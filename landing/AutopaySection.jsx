import React, { useId } from 'react';
import SectionHeader from './SectionHeader.jsx';
import PhoneFrame from './PhoneFrame.jsx';
import Snapshot from './Snapshot.jsx';
import BeachsideEmblem from './BeachsideEmblem.jsx';
import { ctaHref, isReserving } from './onboarding.js';
import { usePreviewTheme } from './preview/previewTheme.js';
import './autopay.css';

// "Customers put themselves on autopay." (#autopay), after #billing-setup. The owner's brief
// (2026-12-05/06): a large phone on the left showing the invoice email in a mail app, running off the
// bottom of the section; the copy, the four ways a customer gets on autopay and the trial button on the
// right. The email is the real one (the web app's builder, Snapshot.jsx), from Beachside Pool Care to Kim
// Wexler, its autopay box ringed in a soft blue glow; the mail app around it is drawn here. The phone is
// a picture: hidden from screen readers. Styles: autopay.css.

const WAYS = [
  ['Invoice email', 'A Set up autopay button in every one.'],
  ['The invoice itself', 'The same option when they open it to pay.'],
  ['A link you send', 'Straight to their setup screen.'],
  ['From the office', 'You turn it on for them.'],
];

// The subject the web app gives an unpaid invoice's email (routes/hono/cron.ts, invoiceEmailSubject).
const SUBJECT = 'Invoice INV-1042 — $160.00';

const Icon = ({ children }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

export default function AutopaySection() {
  const theme = usePreviewTheme();
  const uid = useId().replace(/:/g, '');
  return (
    <section id="autopay" className="ap-section" aria-labelledby="autopay-heading">
      <div className="ap-inner">
        <div className="ap-visual" aria-hidden="true">
          {/* The phone's top part: it's cut off where the section ends (autopay.css). */}
          <div className="ap-crop">
            <div className="ap-phone">
              <PhoneFrame className="bz-phone--embedded" statusBar="dark">
                <div className="ap-mail">
                  <div className="ap-mail-nav">
                    <span className="ap-mail-back">
                      <svg width="12" height="20" viewBox="0 0 12 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2 2 10l8 8" /></svg>
                      Inbox
                    </span>
                    <span className="ap-mail-tools">
                      <Icon><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M6 6l1 14h10l1-14" /></Icon>
                      <Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 5 5v5" /></Icon>
                    </span>
                  </div>
                  <p className="ap-mail-subject">{SUBJECT}</p>
                  <div className="ap-mail-from">
                    <span className="ap-mail-avatar"><BeachsideEmblem id={`ap${uid}`} size={40} /></span>
                    <span className="ap-mail-who">
                      <b>Beachside Pool Care</b>
                      <span>to Kim Wexler</span>
                    </span>
                    <span className="ap-mail-date">Dec 5</span>
                  </div>
                  <Snapshot name="invoice-email" width={390} className="ap-mail-body" />
                </div>
              </PhoneFrame>
            </div>
          </div>
        </div>

        <div className="ap-copy">
          <SectionHeader
            id="autopay-heading"
            align="left"
            title="Customers put themselves on autopay."
            subtitle="Most set it up on their own, straight from an invoice. For the ones who don’t, you can send a link or do it for them."
          />
          <dl className="ap-ways">
            {WAYS.map(([term, desc]) => (
              <div key={term} className="ap-way">
                <dt>{term}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
          <a href={ctaHref(theme)} className="hero-cta ap-cta">
            {isReserving ? 'Reserve your spot' : 'Start free trial'}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
          </a>
        </div>
      </div>
    </section>
  );
}
