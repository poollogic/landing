import React, { useEffect, useRef } from 'react';
import { CLOUDY_POOL_SVG } from './cloudyPoolSvg.js';

// /guides/cloudy-pool-water's hero illustration (guide.css .cpx): the owner's cloudy pool SVG (./cloudyPoolSvg.js),
// decorative, with no controls. Ambient motion only, all CSS (guide.css): the haze, the fine grain and the light
// pattern drift, and the alligator float wanders and turns a little. The animations pause while the hero is off
// screen. Under reduced motion nothing moves. On low-end devices (4 or fewer cores, or 4GB or less of memory)
// the three layers drawn with SVG turbulence filters (haze, grain, light pattern) are drawn without moving.

const SVG = { __html: CLOUDY_POOL_SVG };

export default function CloudyPool() {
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

  return <div className="cpx" ref={ref} dangerouslySetInnerHTML={SVG} />;
}
