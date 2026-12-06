import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import { ArrowRight } from 'lucide-react';
import AppStoreBadge from './AppStoreBadge.jsx';
import PN_ICONS from './technicians/pn-icons.html?raw';
import './technicians/pn-phone.css';
import './technicians.css';

// "Technicians on autopilot": between the day timeline (#day) and the Financial Watchdog (#collections). A
// phone beside three points. The phone is the approved frame (technicians/pn-phone.css: its frame, Dynamic
// Island and status bar, whose icons come from the pn-icons sprite) with a real screenshot of the tech app
// on its screen: today's route (owner, 2026-12-06; public/images/tech-app-route.webp, the iOS status bar
// cropped off, 738 × 1492). It replaced the hand-built service report, which /pool-route-software still
// shows (technicians/pn-phone-readings.html and pnPhone.js stay for it). The image fills the screen under
// the status bar, sized by CSS before it loads, so nothing moves when it arrives.

/** The phone: the frame, the island and the status bar, then the screenshot. */
function PnPhone() {
  return (
    <>
      {/* The icons the status bar draws with: a 0 × 0 sprite, as in the design file. */}
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: PN_ICONS }} />
      <div className="pn-phone ta-pn-front">
        <div className="pn-screen">
          <div className="pn-island" />
          <div className="pn-status">
            <span>9:41</span>
            <span className="pn-status__right">
              <svg width="19" height="12"><use href="#pn-signal" /></svg>
              <svg width="17" height="12"><use href="#pn-wifi" /></svg>
              <svg width="27" height="13"><use href="#pn-battery" /></svg>
            </span>
          </div>
          <img
            className="ta-pn-shot"
            src="/images/tech-app-route.webp"
            width="738"
            height="1492"
            loading="lazy"
            decoding="async"
            alt="Poolnautics technician app showing today's route: 2 of 9 stops complete, a Map This Route button, and a list of customer stops with addresses"
          />
        </div>
      </div>
    </>
  );
}

export default function TechniciansSection() {
  return (
    <section id="technicians" className="ta-section" aria-labelledby="technicians-heading">
      <div className="ta-inner">
        <SectionHeader
          id="technicians-heading"
          eyebrow="Technicians on autopilot"
          title="A pool service app with reports you never have to babysit."
          subtitle="Your techs get one simple app. You get proof every pool was serviced, the readings you require, and every mile logged."
          titleClassName="text-slate-900"
        />

        <div className="ta-grid">
          <div className="ta-phone-col"><PnPhone /></div>

          <div className="ta-copy">
            <ul className="ta-list">
              <li>
                <h3>Reports they can’t fake</h3>
                <p>Every report is stamped with the phone’s GPS location the moment it’s sent. Photos come from the in-app camera only, and at least one is required, so your customer always sees the pool their tech just left.</p>
              </li>
              <li>
                <h3>The readings you require</h3>
                <p>Pick which readings your techs have to test, and set your own ideal range for each. Anything outside it is flagged on the spot, and a skipped reading has to be explained before the report will send.</p>
              </li>
              <li>
                <h3>Mileage that logs itself</h3>
                <p>The phone’s GPS tracks every drive. Your dashboard gets a stop-by-stop breakdown with the miles between each one, ready for taxes and bookkeeping.</p>
              </li>
            </ul>
            {/* The app on the App Store, for the techs: they sign in with an invite from the office. */}
            <div className="ta-get">
              <AppStoreBadge />
              <p>
                Free on iPhone. Android coming soon. Your techs sign in with an invite from your office.
                <a className="ta-link" href="/tech-app">See the tech app<ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" /></a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
