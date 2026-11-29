import React, { useEffect, useRef } from 'react';
import { MUSTARD_SVG } from './mustardSvg.js';

// /guides/mustard-algae's hero illustration (guide.css .mpx): the owner's pool corner SVG (./mustardSvg.js),
// decorative, with no controls. Very subtle ambient motion only, all CSS (guide.css): two layers of faint light
// threads and the surface ripple drift. The animations pause while the hero is off screen; under reduced motion
// nothing moves; on low-end devices (4 or fewer cores, or 4GB or less of memory) the layers, all SVG turbulence
// filters, are drawn without moving.

const SVG = { __html: MUSTARD_SVG };

export default function MustardCorner() {
  const ref = useRef(null);

  useEffect(() => {
    const box = ref.current;
    const svg = box?.querySelector('svg');
    if (!svg || typeof svg.getAnimations !== 'function') return undefined;
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4)) box.classList.add('is-lite');
    const io = new IntersectionObserver(([e]) => {
      svg.getAnimations({ subtree: true }).forEach((a) => (e.isIntersecting ? a.play() : a.pause()));
    }, { threshold: 0.15 });
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return <div className="mpx" ref={ref} dangerouslySetInnerHTML={SVG} />;
}
