import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import SectionHeader from './SectionHeader.jsx';
import DashboardPreview from './preview/DashboardPreview.jsx';
import { RevenuePhone } from './RevenueMobileStory.jsx';
import Deferred from './Deferred.jsx';
import './revenue.css';

// "Financial watchdog" (#collections), dark. Desktop (≥ 1024px): THE dashboard preview, the hero's own
// component (preview/DashboardPreview.jsx), without the browser toolbar, always dark, scaled as one
// piece to the stage's width and cropped at its foot; its billing banner opens as you scroll down to it.
// Below 1024px: the app's phone dashboard in the shared iPhone frame, still. All figures are mock data.
// The owner's brief (2026-12-05): one view only, the dashboard with its warning banner. The two steps
// ("Nothing slips through the cracks", "Late fees and pauses on your terms"), the settings view they
// switched to and the auto-play are gone, and so is the phone scroll story below 1024px (one still phone
// instead, RevenuePhone in RevenueMobileStory.jsx). Its pause line was wrong: a paused customer never
// restarts by itself; the company is told when they pay and resumes them.

// The banner opens once its top edge is above 72% of the window's height, and closes once it's back
// below 74.5% (the gap keeps it from flickering at the line).
const OPEN_AT = 0.72;
const CLOSE_AT = 0.745;

// Desktop from 1024px up; below that, the phone.
const WIDE = '(min-width: 1024px)';
const useMedia = (query, server) => useSyncExternalStore(
  (cb) => { const mq = window.matchMedia(query); mq.addEventListener('change', cb); return () => mq.removeEventListener('change', cb); },
  () => window.matchMedia(query).matches,
  () => server,
);

/** The stage and the dashboard in it; its banner opens and closes with the scroll. */
function Stage() {
  const stageRef = useRef(null);
  const [bannerOpen, setBannerOpen] = useState(false);

  // The banner opens and closes with the page's scroll (OPEN_AT, CLOSE_AT).
  useEffect(() => {
    const banner = stageRef.current?.querySelector('.pl-alert');
    if (!banner) return undefined;
    let open = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      const top = banner.getBoundingClientRect().top;
      const h = window.innerHeight;
      if (!open && top < h * OPEN_AT) { open = true; setBannerOpen(true); }
      else if (open && top > h * CLOSE_AT) { open = false; setBannerOpen(false); }
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stageRef} className="rv-stage">
      <DashboardPreview stage browserBar={false} theme="dark" staticRail banner={{ open: bannerOpen }} />
    </div>
  );
}

/* The stage keeps its size (and the dashboard its scale); .rv-crop hides its foot. The crop is in the
   pre-rendered HTML, sized by its aspect ratio; the dashboard mounts as the section comes near. */
const Dashboard = () => <div className="rv-crop"><Deferred>{() => <Stage />}</Deferred></div>;

export default function RevenueSection() {
  const wide = useMedia(WIDE, true);
  return (
    <section id="collections" className="rv" aria-labelledby="revenue-heading">
      <div className="rv-inner container">
        <SectionHeader
          id="revenue-heading"
          eyebrow="Financial watchdog"
          title="When something needs you, the dashboard tells you."
          subtitle="One warning banner collects whatever needs a person, like a failed card or a past-due invoice. Everything else stays out of your way. It was built to save your time and protect your money."
        />

        {wide ? <Dashboard /> : <RevenuePhone />}
      </div>
    </section>
  );
}
