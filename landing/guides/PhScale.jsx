import React, { useEffect, useRef, useState } from 'react';

// /guides/pool-ph's hero visual (guide.css .phx): a light test kit with six colour swatches, and a callout card
// beside it that follows the selected swatch. From the owner's brief of 2026-11-28. The scale is one focusable
// slider (role="slider"): click, tap or drag along the swatches, or Up/Down on the keyboard. It starts at 7.4,
// so the pre-rendered page shows 7.4, Ideal and its message; the card's place is pure CSS from the selected
// index (--i), so nothing moves when the scripts arrive. Once on load (not under reduced motion) it steps
// 7.4 > 8.0 > 7.0 > 7.4, one swatch every 520ms, then shows the "Tap a color" hint; any touch stops it.

// TODO-COLORS: the six swatch colours were sampled from a product photo and need checking against a real kit.
export const SWATCHES = [
  { v: '8.0', c: 'rgb(229,104,147)' },
  { v: '7.8', c: 'rgb(230,108,135)' },
  { v: '7.6', c: 'rgb(231,133,137)' },
  { v: '7.4', c: 'rgb(231,149,129)' },
  { v: '7.2', c: 'rgb(229,159,114)' },
  { v: '7.0', c: 'rgb(221,167,118)' },
];

const LEVEL = ['See the right level', '#level'];
const STATES = {
  '8.0': { tone: 'bad', pill: 'Too high', msg: 'Chlorine gets weaker, and scale and cloudy water follow.', fix: 'Fix: muriatic acid', link: ['How to lower pH', '#lower'] },
  '7.8': { tone: 'ok', pill: 'Acceptable', msg: 'In range, but on the high side. Keep an eye on it.', fix: 'No fix needed yet', link: LEVEL },
  '7.6': { tone: 'ok', pill: 'Ideal', msg: 'Comfortable for swimmers, and chlorine works well.', fix: 'No fix needed', link: LEVEL },
  '7.4': { tone: 'ok', pill: 'Ideal', msg: 'Comfortable for swimmers, and chlorine works well.', fix: 'No fix needed', link: LEVEL },
  '7.2': { tone: 'ok', pill: 'Acceptable', msg: 'In range, but on the low side. Keep an eye on it.', fix: 'No fix needed yet', link: LEVEL },
  '7.0': { tone: 'bad', pill: 'Too low', msg: 'Acidic water. It stings eyes and eats at metal and plaster.', fix: 'Fix: soda ash', link: ['How to raise pH', '#raise'] },
};

const START = 3; // 7.4
const INTRO = [2, 1, 0, 1, 2, 3, 4, 5, 4, 3]; // 7.6, 7.8, 8.0, back down to 7.0, back up to 7.4
const STEP_MS = 520;

export default function PhScale() {
  const [sel, setSel] = useState(START);
  const [changed, setChanged] = useState(false); // the card's text eases in only on a change, not at first paint
  const [hint, setHint] = useState('off'); // 'off' until the intro ends, 'on', then 'gone' after the first touch
  const scaleRef = useRef(null);
  const timer = useRef(0);
  const touched = useRef(false);

  const pick = (i) => { setSel(i); setChanged(true); };
  const interact = () => {
    if (touched.current) return;
    touched.current = true;
    clearTimeout(timer.current);
    setHint('gone');
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setHint('on'); return undefined; }
    let k = 0;
    const step = () => {
      if (touched.current) return;
      if (k < INTRO.length) { pick(INTRO[k]); k += 1; timer.current = setTimeout(step, STEP_MS); } else setHint('on');
    };
    timer.current = setTimeout(step, STEP_MS);
    return () => clearTimeout(timer.current);
  }, []);

  // The swatch nearest the pointer, top to bottom.
  const indexAt = (y) => {
    const kids = [...scaleRef.current.children];
    let best = 0, dist = Infinity;
    kids.forEach((el, i) => { const r = el.getBoundingClientRect(); const d = Math.abs(y - (r.top + r.height / 2)); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const onPointerDown = (e) => {
    interact();
    if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId);
    pick(indexAt(e.clientY));
  };
  const onPointerMove = (e) => {
    if (e.buttons !== 1 || !e.currentTarget.hasPointerCapture?.(e.pointerId)) return;
    const i = indexAt(e.clientY);
    if (i !== sel) pick(i);
  };
  const onKeyDown = (e) => {
    const up = e.key === 'ArrowUp' || e.key === 'ArrowRight';
    const down = e.key === 'ArrowDown' || e.key === 'ArrowLeft';
    if (!up && !down) return;
    e.preventDefault();
    interact();
    pick(Math.max(0, Math.min(SWATCHES.length - 1, sel + (up ? -1 : 1))));
  };

  const { v, c } = SWATCHES[sel];
  const s = STATES[v];
  return (
    <div className="phx">
      <div className="phx-in" style={{ '--i': sel, '--c': c }}>
        <div className="phx-kit">
          <span className="phx-lid" aria-hidden="true" />
          <div className="phx-case">
            <div className="phx-face">
              <p className="phx-ph" aria-hidden="true">pH</p>
              <div
                className="phx-scale"
                ref={scaleRef}
                role="slider"
                tabIndex={0}
                aria-label="pH"
                aria-orientation="vertical"
                aria-valuemin={7}
                aria-valuemax={8}
                aria-valuenow={Number(v)}
                aria-valuetext={`${v}, ${s.pill}`}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onKeyDown={onKeyDown}
              >
                {SWATCHES.map((w, i) => (
                  <span key={w.v} className={`phx-sw${i === sel ? ' is-on' : ''}`} style={{ background: w.c }}>{w.v}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="phx-side">
          <div className="phx-float">
            <div className="phx-card">
              <i className="phx-ptr" aria-hidden="true" />
              <span className={`phx-pill is-${s.tone}`}><i />{s.pill}</span>
              <div key={changed ? sel : 'first'} className={`phx-body${changed ? ' is-in' : ''}`}>
                <div className="phx-val"><i aria-hidden="true" /><b>{v}</b><span>pH</span></div>
                <p className="phx-msg">{s.msg}</p>
                <p className="phx-fix">{s.fix}</p>
                <a className="phx-link" href={s.link[1]}>{s.link[0]}</a>
              </div>
            </div>
            <p className={`phx-hint is-${hint}`} aria-hidden="true">← Tap a color</p>
          </div>
        </div>
      </div>
    </div>
  );
}
