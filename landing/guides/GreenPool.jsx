import React, { useEffect, useRef } from 'react';
import { GREEN_POOL_SVG } from './greenPoolSvg.js';

// /guides/green-pool's hero illustration (guide.css .gpx): the owner's green pool SVG (./greenPoolSvg.js),
// decorative, with no controls. Motion, from the brief of 2026-11-29:
// - Ambient drift loops (CSS, guide.css): the light pattern, floating debris, specks, mats, twigs and leaves.
// - Leaf 1 falls in once, about 0.5s after the hero is on screen: a 3s tumble, a settle with ripples, then a
//   slow drift. Leaf 2 blows in from the deck once, 9s after leaf 1 lands, then drifts too.
// Everything is scheduled at once with delays (Web Animations), so pausing every animation in the SVG while the
// hero is off screen pauses the whole sequence. Under reduced motion nothing moves: CSS shows leaf 1 already
// floating where it lands, and leaf 2 stays on the deck. On low-end devices (4 or fewer cores, or 4GB or less
// of memory) the light pattern, an SVG turbulence filter, is drawn without moving.

const SVG = { __html: GREEN_POOL_SVG };

const LAND = [-168, 168]; // leaf 1's landing point, root coordinates
const t1 = (dx, dy, r, s = 1, f = 1) => `translate(${LAND[0] + dx}px, ${LAND[1] + dy}px) rotate(${r}deg) scale(${s}, ${s * f})`;
const sh = (dx, dy, s) => `translate(${LAND[0] + dx}px, ${LAND[1] + dy}px) scale(${s})`;
const t2 = (x, y, r, s = 1) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${0.72 * s})`; // leaf 2, pool coordinates

const FALL = 3000, SETTLE = 1500, BLOWN_AFTER = 9000, SKITTER = 2100, ROCK = 1300;
const RING_EASE = 'cubic-bezier(.15,.6,.3,1)';

function schedule(svg) {
  const $ = (id) => svg.querySelector(`#${id}`);
  const leaf = $('gpl-f-leaf'), shadow = $('gpl-f-sh'), dip = $('gpl-f-dip'), blown = $('gpl-blown');
  const fwd = { fill: 'forwards' };

  // Leaf 1: the fall (0 to 3s)
  leaf.animate([
    { offset: 0, transform: t1(170, -270, -80, 2.5, 1), opacity: 0, easing: 'ease-in-out' },
    { offset: 0.08, transform: t1(140, -232, -40, 2.4, 0.9), opacity: 1, easing: 'ease-in-out' },
    { offset: 0.24, transform: t1(74, -176, 30, 2.15, 0.35), opacity: 1, easing: 'ease-in-out' },
    { offset: 0.40, transform: t1(112, -122, -25, 1.9, 1), opacity: 1, easing: 'ease-in-out' },
    { offset: 0.56, transform: t1(38, -76, 48, 1.62, 0.4), opacity: 1, easing: 'ease-in-out' },
    { offset: 0.72, transform: t1(52, -38, 5, 1.36, 0.95), opacity: 1, easing: 'ease-in-out' },
    { offset: 0.86, transform: t1(10, -12, 44, 1.14, 0.7), opacity: 1, easing: 'ease-out' },
    { offset: 1, transform: t1(0, 0, 35), opacity: 1 },
  ], { duration: FALL, ...fwd });
  shadow.animate([
    { offset: 0, transform: sh(82, -96, 2.2), opacity: 0 },
    { offset: 0.3, transform: sh(58, -58, 1.8), opacity: 0.2 },
    { offset: 0.72, transform: sh(26, -16, 1.3), opacity: 0.5 },
    { offset: 1, transform: sh(1.5, 2, 1), opacity: 0.85 },
  ], { duration: FALL, easing: 'ease-in-out', ...fwd });

  // Touchdown (3s): the settle, the dimple and four rings
  leaf.animate([
    { offset: 0, transform: t1(0, 0, 35) },
    { offset: 0.2, transform: t1(0, 1.5, 29, 0.93) },
    { offset: 0.45, transform: t1(0, 0, 41, 1.03) },
    { offset: 0.65, transform: t1(0, 0, 32, 0.99) },
    { offset: 0.82, transform: t1(0, 0, 37) },
    { offset: 1, transform: t1(0, 0, 35) },
  ], { duration: SETTLE, delay: FALL, easing: 'ease-out', ...fwd });
  dip.animate([{ opacity: 0, transform: 'scale(1)' }, { opacity: 0.3, offset: 0.25 }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 900, delay: FALL });
  [30, 42, 54, 66].forEach((to, i) => {
    const ring = $(`gpl-f-r${i}`);
    ring.setAttribute('r', '5');
    ring.animate([{ opacity: [0.85, 0.6, 0.42, 0.28][i], transform: 'scale(1)' }, { opacity: 0, transform: `scale(${to / 5})` }],
      { duration: 1500 + 260 * i, delay: FALL + 230 * i, easing: RING_EASE });
  });

  // Then leaf 1 and its shadow drift, about 18s a loop
  const DRIFT1 = FALL + SETTLE;
  leaf.animate([{ transform: t1(0, 0, 35) }, { transform: t1(-8, 6, 52) }, { transform: t1(-3, 11, 44) }, { transform: t1(0, 0, 35) }],
    { duration: 18000, delay: DRIFT1, iterations: Infinity, easing: 'ease-in-out' });
  shadow.animate([{ transform: sh(1.5, 2, 1) }, { transform: sh(-6.5, 8, 1) }, { transform: sh(-1.5, 13, 1) }, { transform: sh(1.5, 2, 1) }],
    { duration: 18000, delay: DRIFT1, iterations: Infinity, easing: 'ease-in-out' });

  // Leaf 2: 9s after leaf 1 lands, skitters off the deck and tumbles in
  const B = FALL + BLOWN_AFTER;
  blown.animate([
    { offset: 0, transform: t2(40, -12, 25, 1) },
    { offset: 0.10, transform: t2(40.5, -11.5, 18, 1.02) },
    { offset: 0.20, transform: t2(41, -11, 34, 1.06) },
    { offset: 0.42, transform: t2(46, 2, 118, 1.28) },
    { offset: 0.58, transform: t2(50, 14, 170, 1.12) },
    { offset: 0.80, transform: t2(57, 36, 236, 1.22) },
    { offset: 1, transform: t2(62, 50, 268, 1) },
  ], { duration: SKITTER, delay: B, easing: 'ease-in-out', ...fwd });
  const L2 = B + SKITTER;
  blown.animate([{ transform: t2(62, 50, 268) }, { transform: t2(62, 50, 262) }, { transform: t2(62, 50, 273) }, { transform: t2(62, 50, 266) }, { transform: t2(62, 50, 268) }],
    { duration: ROCK, delay: L2, easing: 'ease-out', ...fwd });
  [24, 34, 44].forEach((to, i) => {
    const ring = $(`gpl-b-r${i}`);
    ring.setAttribute('r', '4');
    ring.animate([{ opacity: [0.8, 0.5, 0.3][i], transform: 'scale(1)' }, { opacity: 0, transform: `scale(${to / 4})` }],
      { duration: 1400 + 240 * i, delay: L2 + 210 * i, easing: RING_EASE });
  });
  blown.animate([{ transform: t2(62, 50, 268) }, { transform: t2(69, 56, 285) }, { transform: t2(65, 62, 276) }, { transform: t2(62, 50, 268) }],
    { duration: 20000, delay: L2 + ROCK, iterations: Infinity, easing: 'ease-in-out' });
}

export default function GreenPool() {
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current;
    const svg = box?.querySelector('svg');
    if (!svg || typeof svg.animate !== 'function') return undefined;
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4)) box.classList.add('is-lite');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let started = false, armed = 0;
    const all = () => svg.getAnimations({ subtree: true });
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        all().forEach((a) => a.play());
        if (!started && !armed) armed = setTimeout(() => { armed = 0; started = true; schedule(svg); }, 500);
      } else {
        clearTimeout(armed); armed = 0;
        all().forEach((a) => a.pause());
      }
    }, { threshold: 0.15 });
    io.observe(box);
    return () => { io.disconnect(); clearTimeout(armed); };
  }, []);

  return <div className="gpx" ref={ref} dangerouslySetInnerHTML={SVG} />;
}
