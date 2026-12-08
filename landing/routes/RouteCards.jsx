import React, { useEffect, useRef, useState } from 'react';
import useBrowserLayoutEffect from '../useBrowserLayoutEffect.js';
import './routes.css';

// The two route cards (the owner's brief, 2026-12-08, from a prototype on the live homepage; keep its
// coordinates and timings): drag and drop, and route optimization. On the homepage's #routes
// (RoutesSection.jsx); the optimization card also on /pool-route-software. Plain drawings in HTML, CSS and
// SVG, not the app's screens. Names are the homepage's mock cast; the chips are placeholders (a number and
// two grey bars), never real customers.
//
// Each plays once per page view, the first time it's 60% on screen: one chip is lifted from Michael's
// route and dropped into Gabriel's (their counts go 5 and 4 to 4 and 5); the dashed, tangled order gives
// way to a blue path drawn from the tech's home to the chosen last pool, the stops renumber, and the drive
// time is struck through and replaced. The served HTML (and the first render) is the finished picture,
// which is what no script and reduced motion keep. Once the page runs, a card that's off screen is set
// back to its start, before paint; one already on screen (the homepage's lower sections hydrate late)
// stays finished. Only transform and opacity animate (routes.css).
//
// Facts behind the copy (the web app, origin/main 5a7a89cc, 2026-12-08): Optimize starts from the
// technician's start address (home or the shop) or a stop, ends wherever is quickest, back at the start or
// at a chosen stop, shows the new order on the map until Apply or Discard, and is on every plan
// (planFeatures.ts gates only temporary route changes). Stops drag by mouse or touch.

const IN_VIEW = 0.6;

/** Before paint: whether to set this card back to its start (off screen, motion allowed, observers there). */
function shouldPlay(el) {
  if (!el || typeof IntersectionObserver === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return !onScreen(el);
}

/** Whether el is on screen. Its section is measured first: a homepage section off screen isn't drawn yet
 *  (content-visibility), and measuring inside it would make the browser lay it all out for nothing. */
export function onScreen(el) {
  const vh = window.innerHeight;
  const sec = el.closest('section');
  if (sec) {
    const s = sec.getBoundingClientRect();
    if (!(s.top < vh && s.bottom > 0)) return false;
  }
  const r = el.getBoundingClientRect();
  return r.top < vh && r.bottom > 0;
}

/** Calls play() once, the first time el is IN_VIEW on screen. */
function useOnceInView(ref, armed, play) {
  useEffect(() => {
    const el = ref.current;
    if (!armed || !el) return undefined;
    const timers = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      play((fn, ms) => timers.push(setTimeout(fn, ms)));
    }, { threshold: IN_VIEW });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [armed]); // eslint-disable-line react-hooks/exhaustive-deps
}

// ---------- Drag and drop ----------

// Michael, Gabriel, Justin: dot colour, stop count before, after.
const LANES = [
  ['Michael', '#22c55e', 5, 4],
  ['Gabriel', '#a855f7', 4, 5],
  ['Justin', '#3b82f6', 4, 4],
];
// Each chip's place (lane, row) before and after; the third is the one that moves.
const CHIPS = [
  [[0, 0], [0, 0]], [[0, 1], [0, 1]], [[0, 2], [1, 1]], [[0, 3], [0, 2]], [[0, 4], [0, 3]],
  [[1, 0], [1, 0]], [[1, 1], [1, 2]], [[1, 2], [1, 3]], [[1, 3], [1, 4]],
  [[2, 0], [2, 0]], [[2, 1], [2, 1]], [[2, 2], [2, 2]], [[2, 3], [2, 3]],
];
const MOVER = 2;

const DEVICES = [
  ['Phone', <><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11 18.5h2" /></>],
  ['Tablet', <><rect x="4" y="3" width="16" height="18" rx="2.2" /><path d="M11 17.8h2" /></>],
  ['Desktop', <><rect x="2.5" y="4" width="19" height="12.5" rx="1.8" /><path d="M8.5 20h7M12 16.5V20" /></>],
];

export function DragCard() {
  const ref = useRef(null);
  // 'after' is the finished picture (served, no script, reduced motion); 'before' waits for the screen.
  const [s, setS] = useState({ at: 'after', still: false, lifted: false, armed: false });
  useBrowserLayoutEffect(() => {
    if (shouldPlay(ref.current)) setS({ at: 'before', still: true, lifted: false, armed: true });
  }, []);
  // Set back without a transition, then let the chips move again.
  useEffect(() => {
    if (!s.still) return;
    void ref.current.offsetWidth;
    setS((x) => ({ ...x, still: false }));
  }, [s.still]);
  useOnceInView(ref, s.armed, (later) => {
    later(() => setS((x) => ({ ...x, lifted: true })), 700);
    later(() => setS((x) => ({ ...x, at: 'after' })), 1150);
    later(() => setS((x) => ({ ...x, lifted: false })), 2100);
  });

  const after = s.at === 'after';
  return (
    <article className="rt-card">
      <div
        ref={ref}
        className={`rt-art rt-art--drag${s.still ? ' no-anim' : ''}`}
        role="img"
        aria-label="Illustration: a stop is dragged from one technician’s route and dropped into another’s"
      >
        <div className="rt-lanes" aria-hidden="true">
          {LANES.map(([name, dot, before, n], i) => (
            <div key={name} className="rt-lane" style={{ '--i': i }}>
              <b><i style={{ background: dot }} />{name}</b>
              <em>{after ? n : before}</em>
            </div>
          ))}
          {CHIPS.map(([from, to], i) => {
            const [lane, row] = after ? to : from;
            return (
              <div
                key={i}
                className={`rt-chip${i === MOVER && s.lifted ? ' is-lifted' : ''}`}
                data-lane={lane}
                style={{ '--lane': lane, '--row': row }}
              >
                <u>{row + 1}</u><s />
              </div>
            );
          })}
        </div>
        <div className="rt-devs" aria-hidden="true">
          {DEVICES.map(([label, icon]) => (
            <span key={label}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="rt-copy">
        <h3>Drag-and-drop route management on any screen</h3>
        <p>Drag a stop to a different tech or a different day and the route updates. It works the same on a phone, a tablet and a computer.</p>
      </div>
    </article>
  );
}

// ---------- Route optimization ----------

// Each stop: where it is on the map, its number in the tangled order, and in the optimized one.
const STOPS = [
  [66, 96, 5, 6], [150, 70, 3, 5], [232, 98, 8, 4], [330, 76, 1, 3], [392, 150, 6, 2],
  [306, 196, 4, 1], [196, 172, 7, 8], [104, 190, 2, 7], [168, 262, 9, 9],
];
const END = 8; // the chosen last pool

/** copy={false}: the drawing alone (/pool-route-software, where the section's heading says it). */
export function OptimizeCard({ copy = true }) {
  const ref = useRef(null);
  // state: the route shown ('before' the tangle, 'after' the optimized one); time: the drive time's.
  const [s, setS] = useState({ state: 'after', time: 'after', drawing: false, armed: false });
  useBrowserLayoutEffect(() => {
    if (shouldPlay(ref.current)) setS({ state: 'before', time: 'before', drawing: false, armed: true });
  }, []);
  useOnceInView(ref, s.armed, (later) => {
    later(() => setS((x) => ({ ...x, state: 'after', drawing: true })), 1300);
    later(() => setS((x) => ({ ...x, time: 'after' })), 2550);
  });

  const after = s.state === 'after';
  return (
    <article className="rt-card">
      <div ref={ref} className={`rt-art rt-art--map${s.drawing ? ' is-drawing' : ''}`} data-state={s.state} data-time={s.time}>
        <div className="rt-time" aria-hidden="true">Drive time <del>1h 14m</del><strong>47m</strong></div>
        <svg
          className="rt-mapv"
          viewBox="0 0 470 318"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Illustration: a tangled route is reordered into the shortest path from the tech’s home to a chosen final pool"
        >
          <g className="rt-roads" fill="none" strokeLinecap="round">
            <path d="M-10 150C120 130 300 170 480 140" />
            <path d="M250 -10C236 100 270 220 252 330" />
            <path d="M-10 86H480M-10 226H480M96 -10V330M392 -10V330" />
          </g>
          <path className="rt-old" pathLength="1" d="M372,256 L330,76 L104,190 L150,70 L306,196 L66,96 L392,150 L196,172 L232,98 L168,262" />
          <path
            className="rt-new"
            pathLength="1"
            d="M372,256 L306,196 L392,150 L330,76 L232,98 L150,70 L66,96 L104,190 L196,172 L168,262"
            onAnimationEnd={() => setS((x) => ({ ...x, drawing: false }))}
          />
          <g className="rt-home" transform="translate(372,256)">
            <circle r="13" />
            <path d="M-6 0L0-6L6 0M-4-1.5V5.5H4V-1.5" />
          </g>
          {STOPS.map(([x, y, before, n], i) => (
            <g key={i} className={`rt-stop${i === END ? ' rt-stop--end' : ''}`} transform={`translate(${x},${y})`}>
              <circle r="9" />
              <text>{after ? n : before}</text>
            </g>
          ))}
          <g className="rt-tags">
            <g transform="translate(372,281)"><rect x="-55.7" y="-8.5" width="111.4" height="17" rx="8.5" /><text>Start: tech’s home</text></g>
            <g transform="translate(168,286)"><rect x="-50.4" y="-8.5" width="100.8" height="17" rx="8.5" /><text>End: chosen pool</text></g>
          </g>
        </svg>
      </div>
      {copy && (
        <div className="rt-copy">
          <h3>Route optimization that starts and ends where you choose</h3>
          <p>Start from the tech’s home or any pool, finish at home or any pool, and get the most efficient order for everything in between.</p>
        </div>
      )}
    </article>
  );
}
