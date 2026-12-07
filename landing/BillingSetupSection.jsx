import React from 'react';
import { ArrowRight } from 'lucide-react';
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

const POINTS = ['Your logo, color, and details', 'Pay by card, bank (ACH) or check', 'Autopay setup from the Pay now button'];

export default function BillingSetupSection() {
  return (
    <section id="billing-setup" className="bs-section" aria-labelledby="billing-setup-heading">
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
              </div>
              <div className="bsd-base" aria-hidden="true"><span className="bsd-notch" /></div>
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
