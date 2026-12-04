import React from 'react';
import DashboardPreview from '../preview/DashboardPreview.jsx';
import PhoneFrame from '../PhoneFrame.jsx';
import '../laptop.css';

// /claude's "What is Poolnautics" product shot (owner's brief, 2026-12-04): THE dashboard preview, the
// homepage hero's own component (preview/DashboardPreview.jsx: the rail, stat tiles, both charts and the
// technician route rows), in the light theme, with the tech app on the site's bezel phone (PhoneFrame.jsx)
// over its bottom-right corner. A picture: one labelled image, nothing in it focusable or clickable
// (inert). Sizes and the phone and tablet layouts: claude.css, "4. What is Poolnautics".
//
// The phone's screen is the tech app's route screen from the App Store screenshots (1 Route.png, 2 of 9
// stops). TODO(owner): a clean screenshot from a demo account with 19 stops, light theme, demo names and
// addresses only; same file name, any height (the screen takes the image's shape, claude.css).
export const STOPS_SHOT = { src: '/images/tech-app-stops.webp', width: 540, height: 1175 };

export default function ProductShot() {
  return (
    <div
      className="claude-shot"
      role="img"
      aria-label="The Poolnautics office dashboard, with revenue and visit charts and each technician's route progress, beside the technician app on a phone showing today's stops."
    >
      <div className="claude-shot-dash" inert="">
        <DashboardPreview theme="light" staticRail />
      </div>
      <div className="claude-shot-phone" inert="">
        <PhoneFrame className="bz-phone--embedded">
          <img src={STOPS_SHOT.src} width={STOPS_SHOT.width} height={STOPS_SHOT.height} alt="" loading="lazy" decoding="async" />
        </PhoneFrame>
      </div>
    </div>
  );
}
