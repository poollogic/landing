import React from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import PhoneFrame from './PhoneFrame.jsx';
import { BrowserBar } from './preview/DashboardPreview.jsx';
import Snapshot from './Snapshot.jsx';
import { Tick } from './BillingSection.jsx';
import './billing-section.css'; // the tick row (.hb-points)
import './billing-setup.css';

// "What does automated billing mean?" (#billing-setup), after #billing. The owner's brief (2026-12-05/06):
// the invoice a customer opens, on a laptop and on a phone, centred on white; three ticks and a link
// under them. Both screens show the real invoice page (PublicBillingView in the web app), Beachside Pool
// Care billing Kim Wexler, INV-1042: the laptop's is drawn from the product's own code with demo data
// (Snapshot.jsx, scripts/product-snapshots.mjs); the phone's is a screenshot of the same invoice
// (public/images/invoice-beachside.webp, owner's, 2026-12-06). Styles: billing-setup.css. The laptop is
// hidden from screen readers, like the site's other mockups; the phone's screenshot has its own alt text.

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
            {/* The laptop: a generic one, drawn here. Its screen shows the browser and the invoice page,
                laid out 1400px wide and scaled to the screen. */}
            <div className="bsd-laptop" aria-hidden="true">
              <div className="bsd-lid">
                <span className="bsd-cam" />
                <div className="bsd-screen">
                  <div className="bsd-web light">
                    <BrowserBar url="portal.poolnautics.app" className="bsd-browserbar" />
                    <Snapshot name="invoice-desktop" width={1400} className="bsd-page" />
                  </div>
                </div>
              </div>
              <div className="bsd-base"><span className="bsd-notch" /></div>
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
                      alt="Poolnautics customer invoice on a phone: a $160.00 Weekly Pool Service invoice from Beachside Pool Care with a Pay now button and secure checkout by Stripe"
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
