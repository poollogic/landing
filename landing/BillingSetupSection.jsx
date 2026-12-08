import React, { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import useLaptopDepth from './useLaptopDepth.js';
import SectionHeader from './SectionHeader.jsx';
import PhoneFrame from './PhoneFrame.jsx';
import { Tick } from './BillingSection.jsx';
import './billing-section.css'; // the tick row (.hb-points)
import './billing-setup.css';

// "What does automated billing mean?" (#billing-setup), after #billing. The owner's brief (2026-12-05/06):
// the invoice a customer opens, on a laptop and on a phone, centred on white; three ticks and a link
// under them. Both screens show the real invoice page (PublicBillingView in the web app), Beachside Pool
// Care billing Kim Wexler, INV-1042, each as a picture with its own alt text. The laptop's
// (public/images/invoice-beachside-laptop.webp, 1836 × 1224: the browser bar, the Stripe bar and the
// invoice down to Pay now, 3× the 612px screen) was rendered on 2026-12-07 from the HTML this section drew
// before (BrowserBar and the invoice-desktop snapshot, Snapshot.jsx; see this file's git history). The
// phone's is a screenshot (public/images/invoice-beachside.webp, owner's, 2026-12-06). The laptop's lid,
// camera and base stay HTML, hidden from screen readers. Styles: billing-setup.css.

//
// From 768px the laptop has a keyboard deck, seen from above: the eye height follows the scroll (deeper
// view low on screen, resting at mid-screen), the phone drifts down and the ticks and link follow the
// deck's front edge (useLaptopDepth.js; the owner's brief, 2026-12-07). Without scripts, or with reduced
// motion, it's the resting view, drawn by CSS alone.

const POINTS = ['Your logo, color, and details', 'Pay by card, bank (ACH) or check', 'Autopay setup from the Pay now button'];

const ones = (n) => Array(n).fill(1);
// The keys' widths (flex-grow), row by row; the last row ends with the arrow cluster.
const KEY_ROWS = [
  [1.5, ...ones(13)],
  [...ones(13), 1.5],
  [1.5, ...ones(13)],
  [1.75, ...ones(11), 1.75],
  [2.25, ...ones(10), 2.25],
  [1, 1, 1, 1.25, 5, 1.25, 1],
];

export default function BillingSetupSection() {
  const ref = useRef(null);
  useLaptopDepth(ref);
  return (
    <section id="billing-setup" ref={ref} className="bs-section" aria-labelledby="billing-setup-heading">
      <div className="bs-inner">
        <SectionHeader
          id="billing-setup-heading"
          title="What does automated billing mean?"
          subtitle="It means your customers get their monthly, quarterly or yearly invoice on time, every time, without you doing a thing. Set a customer up once and it’s paid too if they’re on autopay. And yes, it’s included in every plan."
        />

        <div className="bsd-fit">
          <div className="bsd-stage">
            {/* The laptop: a generic one, drawn here, its screen a picture of the browser and the invoice page. */}
            <div className="bsd-laptop">
              <div className="bsd-lid">
                <span className="bsd-cam" aria-hidden="true" />
                <div className="bsd-screen">
                  <img
                    src="/images/invoice-beachside-laptop.webp"
                    width="1836"
                    height="1224"
                    loading="lazy"
                    decoding="async"
                    alt="Pool service invoice on a laptop with Stripe checkout"
                  />
                </div>
                <div className="bsd-sheen bsd-sheen--lid" aria-hidden="true"><i /><b /></div>
                <div className="bsd-cast bsd-cast--lid" aria-hidden="true"><i /><b /></div>
              </div>
              <div className="bsd-base" aria-hidden="true"><span className="bsd-notch" /></div>
              {/* The keyboard deck, seen from above (768px and up; useLaptopDepth.js, billing-setup.css). */}
              <div className="bsd-deck" aria-hidden="true">
                <div className="bsd-hinge" />
                <div className="bsd-keys">
                  {KEY_ROWS.map((row, r) => (
                    <div key={r}>
                      {row.map((grow, k) => <i key={k} className="bsd-key" style={{ flexGrow: grow }} />)}
                      {r === KEY_ROWS.length - 1 && (
                        <span className="bsd-arrows">
                          <i className="bsd-key" />
                          <span className="bsd-ud"><i className="bsd-key" /><i className="bsd-key" /></span>
                          <i className="bsd-key" />
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="bsd-glow" />
                <div className="bsd-pad" />
                <div className="bsd-sheen bsd-sheen--deck"><i /></div>
                <div className="bsd-cast bsd-cast--deck"><i /></div>
                <div className="bsd-base bsd-base--front"><span className="bsd-notch" /></div>
              </div>
            </div>

            {/* The phone: a screenshot of the invoice page as a phone shows it, details open, under the
                frame's own status bar (the screenshot has none). */}
            <div className="bsd-phone">
              <PhoneFrame className="bz-phone--embedded" statusBar="dark">
                <div className="bsd-mweb">
                  <div className="bsd-mpage">
                    <img
                      src="/images/invoice-beachside.webp"
                      width="900"
                      height="1980"
                      loading="lazy"
                      decoding="async"
                      alt="Pool service invoice on a phone with a Pay now button"
                    />
                  </div>
                </div>
              </PhoneFrame>
            </div>
          </div>
        </div>

        <ul className="hb-points bs-points" role="list">
          {POINTS.map((p) => <li key={p}><Tick /><span>{p}</span></li>)}
        </ul>
        <a href="/pool-service-billing" className="home-link bs-link">
          See everything billing does
          <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
