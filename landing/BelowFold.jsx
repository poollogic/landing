import React, { useEffect } from 'react';
import OnePlatformSection from './OnePlatformSection.jsx';
import DaySection from './DaySection.jsx';
import AiAssistantSection from './AiAssistantSection.jsx';
import RepairsSection from './RepairsSection.jsx';
import TechniciansSection from './TechniciansSection.jsx';
import QuestionsSection from './QuestionsSection.jsx';
import FleetSection from './FleetSection.jsx';
import ReviewsSection from './reviews/ReviewsSection.jsx';
import { REVIEWS_ON } from './reviews/config.js';
import BillingSection from './BillingSection.jsx';
import BillingSetupSection from './BillingSetupSection.jsx';
import AutopaySection from './AutopaySection.jsx';
import ExploreSection from './ExploreSection.jsx';
import RoutesSection from './routes/RoutesSection.jsx';
import RevenueSection from './RevenueSection.jsx';
import FounderSection from './FounderSection.jsx';
import ImportSection from './ImportSection.jsx';
import FaqSection from './FaqSection.jsx';
import GetStartedSection from './GetStartedSection.jsx';
import { MOUNT_EVENT } from './Deferred.jsx';

// The homepage below the hero, in its own chunk so the hero paints without
// waiting for it. pages/landing.jsx starts loading it straight away.

// These sections are drawn only near the screen (content-visibility, home-roles.css); until then the
// browser guesses their height. Draws each one once, off screen, one per idle moment, so the browser
// keeps its real height: from then on a jump (a /#section link, End, the scrollbar) lands where it should
// and scrolling back up over a section never shifts the page. Each section is drawn for one frame
// (visible, then auto again two frames later), which is when the browser records its size.
function measureSections() {
  const idle = window.requestIdleCallback
    ? (fn) => window.requestIdleCallback(fn, { timeout: 1000 })
    : (fn) => setTimeout(fn, 50);
  const queue = [...document.querySelectorAll('.lp-home main > section:not(.hero)')];
  const next = () => {
    const el = queue.shift();
    if (!el) return;
    // Its deferred pictures (Deferred.jsx) mount first, so the height it keeps is the real one.
    el.dispatchEvent(new Event(MOUNT_EVENT));
    requestAnimationFrame(() => {
      el.style.contentVisibility = 'visible';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        el.style.contentVisibility = '';
        idle(next);
      }));
    });
  };
  idle(next);
}

export default function BelowFold() {
  // The sections' real heights, once the visitor moves (see measureSections): on a /#section link, or
  // the first scroll (this chunk itself may have been fetched by one). Not on load: a visitor who reads
  // the first screen and leaves never pays for laying out the rest of the page.
  useEffect(() => {
    if (window.location.hash || window.scrollY > 0) { measureSections(); return undefined; }
    const start = () => measureSections();
    window.addEventListener('scroll', start, { once: true, passive: true });
    return () => window.removeEventListener('scroll', start);
  }, []);

  // Arriving on /#billing etc.: the target didn't exist when the browser
  // looked for it, so scroll to it once it does. A hashchange first tells the
  // billing section's scroll gate this is navigation, as it does for in-page
  // links, so the jump isn't held at the billing section.
  // The jump is instant: on a fresh load there's nothing to see in a smooth scroll through the page.
  // Once fonts and sections have settled, it lines up again if anything above moved (unless the
  // visitor has scrolled by then).
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el) return undefined;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    el.scrollIntoView({ behavior: 'instant' });
    let moved = false;
    const onInput = () => { moved = true; };
    const opts = { passive: true, once: true };
    window.addEventListener('wheel', onInput, opts);
    window.addEventListener('touchstart', onInput, opts);
    window.addEventListener('keydown', onInput, { once: true });
    const t = setTimeout(() => {
      if (!moved && Math.abs(el.getBoundingClientRect().top) > 2) el.scrollIntoView({ behavior: 'instant' });
    }, 900);
    return () => {
      clearTimeout(t);
      window.removeEventListener('wheel', onInput);
      window.removeEventListener('touchstart', onInput);
      window.removeEventListener('keydown', onInput);
    };
  }, []);

  // A jump inside the page (#explore's links, the feature card's): the browser aims using the guessed
  // heights of the sections it hasn't drawn yet (until measureSections has been through them all, a
  // second or so after the first scroll), and the sections it passes are drawn as it goes, so it could
  // stop a screen or more off. Once the scroll has come to rest, line the section up again, up to four
  // times, unless the visitor scrolls by hand. Found 2026-12-08 (live too, on a click within a second).
  useEffect(() => {
    let stop = () => {};
    const onHash = () => {
      stop();
      const id = decodeURIComponent(window.location.hash.slice(1));
      const el = id && document.getElementById(id);
      if (!el || !el.closest('main')) return;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let moved = false;
      let tries = 0;
      let last = -1;
      let still = 0;
      let timer = 0;
      const onInput = () => { moved = true; };
      const opts = { passive: true };
      const done = () => {
        clearTimeout(timer);
        window.removeEventListener('wheel', onInput, opts);
        window.removeEventListener('touchstart', onInput, opts);
        window.removeEventListener('keydown', onInput);
      };
      const tick = () => {
        if (moved) { done(); return; }
        const y = window.scrollY;
        still = y === last ? still + 1 : 0;
        last = y;
        if (still < 2) { timer = setTimeout(tick, 100); return; } // still scrolling
        const off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
        if (Math.abs(off) <= 2 || tries >= 4) { done(); return; }
        tries += 1;
        still = 0;
        el.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
        timer = setTimeout(tick, 100);
      };
      window.addEventListener('wheel', onInput, opts);
      window.addEventListener('touchstart', onInput, opts);
      window.addEventListener('keydown', onInput);
      timer = setTimeout(tick, 100);
      stop = done;
    };
    window.addEventListener('hashchange', onHash);
    return () => { stop(); window.removeEventListener('hashchange', onHash); };
  }, []);

  // The order and backgrounds are the owner's briefs (2026-12-05, its section 1; reordered 2026-12-06; the
  // routes section added and the technician app moved up, #repairs grey, 2026-12-08). No two neighbours
  // share a background, except the seven questions and the founder's quote, which read as one band. The
  // pricing section (#reserve, ReserveSection.jsx: /reserve still has its card) and the old route
  // acquisition section (RouteSection.jsx: /pool-route-software uses its handover card) are off the
  // homepage; #routes is now the routes section (routes/RoutesSection.jsx).
  return (
    <>
      <OnePlatformSection />{/* white */}
      <BillingSection />{/* #f8fafc */}
      <BillingSetupSection />{/* white */}
      <AutopaySection />{/* #f8fafc */}
      <ExploreSection />{/* dark */}
      <RoutesSection />{/* white */}
      <TechniciansSection />{/* #f8fafc */}
      <ImportSection />{/* white */}
      <RepairsSection />{/* #f8fafc (white until 2026-12-08) */}
      <RevenueSection />{/* dark */}
      <FleetSection />{/* #f8fafc */}
      <QuestionsSection />{/* white */}
      <FounderSection />{/* white, joined to the questions */}
      {/* Off unless VITE_REVIEWS=1 (reviews/config.js); with it off, none of its code ships. Until it
          loads it's an empty, zero-height marker (ReviewsSection.jsx). */}
      {REVIEWS_ON && <ReviewsSection />}
      <DaySection />{/* dark */}
      <AiAssistantSection />{/* #f8fafc (the owner's brief, 2026-12-07) */}
      {/* White. Its FAQPage data is in the pre-rendered <head> (entry-server.jsx), not added by script. */}
      <FaqSection title="Pool service software questions." structuredData={false} headColors={false} background="#fff" />
      <GetStartedSection />{/* dark */}
    </>
  );
}
