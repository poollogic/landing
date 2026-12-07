import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import PhoneFrame from './PhoneFrame.jsx';
import { ctaHref, isReserving } from './onboarding.js';
import { usePreviewTheme } from './preview/previewTheme.js';
import './autopay.css';

// "Customers put themselves on autopay." (#autopay), after #billing-setup. The owner's brief
// (2026-12-05/06): a large phone on the left showing the invoice email in a mail app, running off the
// bottom of the section; the copy, the four ways a customer gets on autopay and the trial button on the
// right. The phone's screen is a picture (2026-12-07, the owner's brief): the invoice email in the Gmail app,
// from Beachside Pool Care, its autopay box ringed in a soft blue glow, rendered from HTML at 3× and saved
// as public/images/autopay-invoice-email.webp (1170 × 2610: the part the cropped phone shows, plus 40px).
// That HTML (the real email from the web app's builder, Snapshot.jsx, under a Gmail-style header) is in
// this file's git history before the change. The frame, status bar and island stay HTML; the image's alt
// text is what screen readers get. Styles: autopay.css.

const WAYS = [
  ['Invoice email', 'A Set up autopay button in every one.'],
  ['The invoice itself', 'The same option when they open it to pay.'],
  ['A link you send', 'Straight to their setup screen.'],
  ['From the office', 'You turn it on for them.'],
];

export default function AutopaySection() {
  const theme = usePreviewTheme();
  return (
    <section id="autopay" className="ap-section" aria-labelledby="autopay-heading">
      <div className="ap-inner">
        <div className="ap-visual">
          {/* The phone's top part: it's cut off where the section ends (autopay.css). */}
          <div className="ap-crop">
            <div className="ap-phone">
              <PhoneFrame className="bz-phone--embedded" statusBar="dark">
                <img
                  className="ap-mail-img"
                  src="/images/autopay-invoice-email.webp"
                  width="1170"
                  height="2610"
                  loading="lazy"
                  decoding="async"
                  alt="Pool service invoice email on a phone with a Set up autopay button below the Pay Invoice button"
                />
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
