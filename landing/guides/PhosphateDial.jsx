import React, { useEffect, useRef } from 'react';

// /guides/phosphates-in-pool's hero panel (guide.css .px): a phosphate reading on a half-circle dial from 0 to
// 2,000 ppb, with a knob the visitor drags (an invisible range input over the dial) and readouts that follow it.
// The owner's brief of 2026-11-28 (phosphates-guide-ide-prompt.md) gave its markup, CSS and script; this is that
// script as a component. One change, as on the stabilizer guide's chart: the dial's SVG is built here from the
// same code and pre-rendered at 350 ppb, so the page shows the whole dial before any script runs (the brief's
// script drew it in the browser). The readouts are in the markup too (350, Normal and its sentence).
//
// The scale is a reading scale, deliberately square-root so the low thresholds have room: 125 a quarter of the
// way round, 500 at the top, 1,000 about seven tenths of the way.

const CX = 160, CY = 158, R = 118, LEN = Math.PI * R; // half circle, centre and radius in the 320 x 184 viewBox
const START = 350;
/** f = 0..1 along the arc, left to right. */
const pt = (f, r) => {
  const a = Math.PI * (1 - f);
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
};
const frac = (v) => Math.sqrt(Math.min(v, 2000) / 2000); // square-root scale
const dash = (f) => (LEN * f).toFixed(1) + ' ' + (LEN + 20);
const knobAt = (f) => { const p = pt(f, R); return 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'; };
const rangeAt = (f) => Math.round((1 - Math.cos(Math.PI * f)) / 2 * 1000); // keeps the hidden range thumb under the knob
const fmt = (n) => n.toLocaleString('en-US');

function dialSvg() {
  let ticks = '';
  for (let k = 0; k <= 40; k++) {
    const a = pt(k / 40, 132), b = pt(k / 40, 136);
    ticks += '<line class="px-minor" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>';
  }
  let majors = '';
  [[0, '0'], [125, '125'], [500, '500'], [1000, '1,000'], [2000, '2,000']].forEach((m) => {
    const f = Math.sqrt(m[0] / 2000);
    const p1 = pt(f, 130), p2 = pt(f, 141), p3 = pt(f, 153);
    majors += '<line class="px-major" x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '"/>';
    if (m[0] === 0) majors += '<text class="px-tl" x="42" y="178" text-anchor="middle">0</text>';
    else if (m[0] === 2000) majors += '<text class="px-tl" x="278" y="178" text-anchor="middle">2,000</text>';
    else majors += '<text class="px-tl" x="' + p3[0].toFixed(1) + '" y="' + (p3[1] + 3.5).toFixed(1) + '" text-anchor="' + (f < 0.4 ? 'end' : f > 0.6 ? 'start' : 'middle') + '">' + m[1] + '</text>';
  });
  const arc = 'M' + (CX - R) + ' ' + CY + ' A' + R + ' ' + R + ' 0 0 1 ' + (CX + R) + ' ' + CY;
  const f = frac(START);
  return '<defs><linearGradient id="pxGrad" gradientUnits="userSpaceOnUse" x1="' + (CX - R) + '" y1="0" x2="' + (CX + R) + '" y2="0">' +
      '<stop offset="0" stop-color="#2dd4bf"/><stop offset=".42" stop-color="#34d399"/><stop offset=".58" stop-color="#f4b740"/>' +
      '<stop offset=".82" stop-color="#fb7185"/><stop offset="1" stop-color="#f43f5e"/></linearGradient></defs>' +
    ticks + majors +
    '<path class="px-track" d="' + arc + '"/>' +
    '<path class="px-glow" d="' + arc + '" style="stroke-dasharray:' + dash(f) + '"/>' +
    '<path class="px-val" d="' + arc + '" style="stroke-dasharray:' + dash(f) + '"/>' +
    '<g class="px-knobg" style="transform:' + knobAt(f) + '"><circle class="px-knob" cx="0" cy="0" r="8.5"/></g>';
}
const SVG = { __html: dialSvg() };

function state(v) {
  if (v < 125) return ['#2dd4bf', 'Very low', 'Nothing to do. This is where a treated pool lands.'];
  if (v < 500) return ['#34d399', 'Normal', 'No treatment needed. Keep your chlorine right.'];
  if (v <= 1000) return ['#f4b740', 'Elevated', 'Worth treating, especially if the pool keeps fighting algae.'];
  return ['#fb7185', 'High', 'Treat it, then find where it is coming from.'];
}
const snap = (v) => (v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 25) * 25);

export default function PhosphateDial() {
  const ref = useRef(null);

  useEffect(() => {
    const px = ref.current;
    if (!px) return undefined;
    const rng = px.querySelector('.px-range');
    const num = px.querySelector('[data-px-num]');
    const status = px.querySelector('[data-px-status]');
    const say = px.querySelector('[data-px-say]');
    const val = px.querySelector('.px-val');
    const glow = px.querySelector('.px-glow');
    const knob = px.querySelector('.px-knobg');
    let shown = START, raf = 0, timer = 0;

    const tween = (to) => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now();
      const step = (t) => {
        const k = Math.min((t - t0) / 800, 1);
        shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        num.textContent = fmt(k < 1 ? shown : to);
        if (k < 1) raf = requestAnimationFrame(step); else shown = to;
      };
      step(t0);
    };
    const set = (v, instant) => {
      const f = frac(v);
      rng.value = rangeAt(f);
      const s = state(v);
      px.style.setProperty('--acc', s[0]);
      status.textContent = s[1];
      say.textContent = s[2];
      val.style.strokeDasharray = dash(f);
      glow.style.strokeDasharray = dash(f);
      knob.style.transform = knobAt(f);
      if (instant) { cancelAnimationFrame(raf); shown = v; num.textContent = fmt(v); } else tween(v);
    };

    // Plays through the levels by itself until the visitor touches it.
    let auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seq = [350, 90, 350, 800, 1600];
    let i = 0;
    const stop = () => { if (!auto) return; auto = false; clearInterval(timer); px.classList.add('is-drag'); };
    const onInput = () => {
      stop();
      const t = +rng.value / 1000; // pointer position, left to right
      const f = Math.acos(1 - 2 * t) / Math.PI; // so the knob stays directly under the pointer
      set(snap(f * f * 2000), true);
    };
    const starts = ['pointerdown', 'keydown', 'touchstart'];
    starts.forEach((ev) => rng.addEventListener(ev, stop, { passive: true }));
    rng.addEventListener('input', onInput);
    set(START, true);
    if (auto) timer = setInterval(() => { i = (i + 1) % seq.length; set(seq[i]); }, 3400);

    return () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      starts.forEach((ev) => rng.removeEventListener(ev, stop));
      rng.removeEventListener('input', onInput);
    };
  }, []);

  const [, label, sentence] = state(START);
  return (
    <div className="px" data-px ref={ref}>
      <div className="px-top">
        <span className="px-k">Phosphate reading</span>
        <span className="px-status"><i /><span data-px-status>{label}</span></span>
      </div>
      <div className="px-dial">
        <input type="range" className="px-range" min="0" max="1000" step="1" defaultValue={rangeAt(frac(START))} aria-label="Phosphate level" />
        <svg viewBox="0 0 320 184" aria-hidden="true" data-px-svg dangerouslySetInnerHTML={SVG} />
        <div className="px-read"><b data-px-num>{fmt(START)}</b><span>ppb</span></div>
      </div>
      <p className="px-say" data-px-say>{sentence}</p>
      <div className="px-legend">
        <span>Parts per billion · 1,000 ppb = 1 ppm</span>
        <em>Drag to explore</em>
      </div>
    </div>
  );
}
