import React, { useEffect, useRef } from 'react';
import DashboardPreview from '../preview/DashboardPreview.jsx';
import PhoneFrame from '../PhoneFrame.jsx';
import '../laptop.css';

// /claude's "What is Poolnautics" product shot (owner's brief, 2026-12-04): THE dashboard preview, the
// homepage hero's own component (preview/DashboardPreview.jsx: the rail, stat tiles, both charts and the
// technician route rows), in the light theme, with the tech app on the site's bezel phone (PhoneFrame.jsx)
// over its bottom-right corner. A picture: one labelled image, nothing in it focusable or clickable
// (inert). Sizes and the phone and tablet layouts: claude.css, "4. What is Poolnautics".
//
// The phone's screen is the tech app's route screen from the App Store screenshots (1 Route.png). Its
// progress card reads "2 / 9 stops complete, 22%"; until there's a screenshot of a 19-stop route, an
// overlay (round 2) covers that card with the same card reading 2 of 19 (StopsCard, claude.css).
// TODO(owner): a clean screenshot from a demo account (19 stops, 2 done, light theme, demo names and
// addresses only) at the same path; then delete StopsCard. The screen takes the image's shape.
export const STOPS_SHOT = { src: '/images/tech-app-stops.webp', width: 540, height: 1175 };

// The phone drifts as the picture crosses the window (round 2): from 44px down to 44px up. From 901px
// only, never with reduced motion; the dashboard stays put.
const DRIFT = 44;
const WIDE = '(min-width: 901px)';
const STILL = '(prefers-reduced-motion: reduce)';

function useDrift(boxRef, phoneRef) {
  useEffect(() => {
    const wide = window.matchMedia(WIDE);
    const still = window.matchMedia(STILL);
    let raf = 0;
    let on = false;
    const place = () => {
      raf = 0;
      const box = boxRef.current;
      const phone = phoneRef.current;
      if (!box || !phone) return;
      const r = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      phone.style.transform = `translate3d(0, ${((0.5 - p) * 2 * DRIFT).toFixed(2)}px, 0)`;
    };
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(place); };
    const stop = () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    };
    const update = () => {
      const next = wide.matches && !still.matches;
      if (next === on) return;
      on = next;
      if (on) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });
        onScroll();
      } else {
        stop();
        if (phoneRef.current) phoneRef.current.style.transform = '';
      }
    };
    wide.addEventListener('change', update);
    still.addEventListener('change', update);
    update();
    return () => {
      wide.removeEventListener('change', update);
      still.removeEventListener('change', update);
      stop();
    };
  }, [boxRef, phoneRef]);
}

/** The route's progress card, drawn over the screenshot's: 2 of 19 stops, 11%, the bar at 10.5%. */
function StopsCard() {
  return (
    <span className="claude-stops" aria-hidden="true">
      <span className="claude-stops-row">
        <b>2</b><span className="claude-stops-of"> / 19</span><span className="claude-stops-k"> stops complete</span>
      </span>
      <span className="claude-stops-pct">11%</span>
      <span className="claude-stops-bar"><i /></span>
    </span>
  );
}

export default function ProductShot() {
  const boxRef = useRef(null);
  const phoneRef = useRef(null);
  useDrift(boxRef, phoneRef);
  return (
    <div
      ref={boxRef}
      className="claude-shot"
      role="img"
      aria-label="The Poolnautics office dashboard, with revenue and visit charts and each technician's route progress, beside the technician app on a phone showing today's stops."
    >
      <div className="claude-shot-dash" inert="">
        <DashboardPreview theme="light" staticRail />
      </div>
      <div ref={phoneRef} className="claude-shot-phone" inert="">
        <PhoneFrame className="bz-phone--embedded">
          <img
            src={STOPS_SHOT.src}
            width={STOPS_SHOT.width}
            height={STOPS_SHOT.height}
            alt="Poolnautics tech app showing a technician's route with 2 of 19 stops complete"
            loading="lazy"
            decoding="async"
          />
          <StopsCard />
        </PhoneFrame>
      </div>
    </div>
  );
}
