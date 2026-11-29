import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRESETS, TARGET_CAP, convertSize, greenBand, positive, reading, solve } from './stabCalc.js';

// The pool stabilizer (CYA) calculator (/tools/pool-stabilizer-calculator), from the owner's brief of 2026-11-29: a
// <form> on the left (pool size with a gal | liters switch, the reading now, the target, common targets), the answer
// on the right (an <output>, then a <dl> of facts), recalculated as the visitor types (./stabCalc.js has the
// numbers). Its own markup, classes (cy-) and styles (./stabilizer-calculator.css): it shares nothing with the pool
// volume calculator. Server and first render are the defaults (15,000 gallons, 20 to 30 ppm: 1 lb 4 oz); ?gallons=N
// (from the volume calculator) is read once the page has loaded. The level bar is also the target control: a real
// range input, invisible over the track, so dragging and the arrow keys work. Under 701px a bar fixed to the bottom
// of the screen carries the answer while the amount in the panel is off screen.

const GUIDE = '/guides/pool-stabilizer-cyanuric-acid';
const SIZE_HELP = '/tools/pool-volume-calculator';
const TIP = {
  gal: 'Based on granular stabilizer (cyanuric acid). About 13 oz raises 10,000 gallons by 10 ppm. Using liquid stabilizer? Follow the bottle.',
  l: 'Based on granular stabilizer (cyanuric acid). About 100 g raises 10,000 liters by 10 ppm. Using liquid stabilizer? Follow the bottle.',
};
const LABEL = { add: 'Add stabilizer', high: 'Too high: replace water', on: 'On target', empty: 'Add stabilizer' };
const RANGE_MIN = 20, RANGE_MAX = 80, RANGE_STEP = 5;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** The amount: numbers big, units smaller beside them ("1 lb 4 oz"). */
function Amount({ parts, small }) {
  return parts.map(([n, u], i) => (
    <span className="cy-part" key={i}><span className={small ? 'cy-n is-sm' : 'cy-n'}>{n}</span>{u && <span className="cy-u">{u}</span>}</span>
  ));
}

export default function StabilizerCalculator() {
  const [size, setSize] = useState('15000');
  const [unit, setUnit] = useState('gal');
  const [now, setNow] = useState('20');
  const [target, setTarget] = useState('30');
  const [capped, setCapped] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const [barAway, setBarAway] = useState(false);
  const amountRef = useRef(null);
  const tipRef = useRef(null);
  const levelRef = useRef(null);
  const unitBtns = useRef([]);

  const r = solve({ size, unit, now, target });
  const t = positive(target);
  const n = reading(now);
  const [g0, g1] = greenBand(t);
  const rangeValue = clamp(Math.round((t ?? 30) / RANGE_STEP) * RANGE_STEP, RANGE_MIN, RANGE_MAX);

  const typeTarget = (v) => {
    if (v !== '' && Number(v) > TARGET_CAP) { setTarget(String(TARGET_CAP)); setCapped(true); return; }
    setTarget(v);
    setCapped(false);
  };
  const pickTarget = (v) => { setTarget(String(v)); setCapped(false); };
  const pickUnit = (u) => {
    if (u === unit) return;
    setSize((s) => convertSize(s, u));
    setUnit(u);
  };
  const unitKeys = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = unit === 'gal' ? 'l' : 'gal';
    pickUnit(next);
    unitBtns.current[next === 'gal' ? 0 : 1]?.focus();
  };
  // A click on the track outside the range input's span (below 20 or above 80 ppm) moves the target to the end.
  const trackPress = (e) => {
    if (e.target.classList.contains('cy-range')) return;
    const box = levelRef.current.querySelector('.cy-track').getBoundingClientRect();
    const v = ((e.clientX - box.left) / box.width) * 100;
    pickTarget(clamp(Math.round(v / RANGE_STEP) * RANGE_STEP, RANGE_MIN, RANGE_MAX));
  };

  // ?gallons=N from the pool volume calculator, once the page has loaded (the first render matches the server's).
  useEffect(() => {
    const g = Math.round(Number(new URLSearchParams(window.location.search).get('gallons')));
    if (g > 0 && g <= 1000000) { setSize(String(g)); setUnit('gal'); }
  }, []);
  // The "i" bubble closes on a click outside it or on Escape.
  useEffect(() => {
    if (!tipOpen) return undefined;
    const away = (e) => { if (!tipRef.current?.contains(e.target)) setTipOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setTipOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [tipOpen]);
  // The phone bar slides away while the amount is on screen.
  useEffect(() => {
    if (!amountRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setBarAway(e.isIntersecting), { threshold: 0.6 });
    io.observe(amountRef.current);
    return () => io.disconnect();
  }, []);

  const amountParts = r.state === 'add' ? r.amount : r.state === 'high' ? [[`${r.percent}%`, null]] : null;
  const unitShort = unit === 'l' ? 'L' : 'gal';
  const inBand = n != null && n >= g0 && n <= g1;
  const pos = (v) => `${clamp(v, 0, 100)}%`;

  return (
    <>
      <div className="cy-card">
        <form className="cy-form" id="cy-form" noValidate onSubmit={(e) => e.preventDefault()}>
          <div className="cy-group">
            <div className="cy-label-row">
              <label htmlFor="cy-size">Pool size</label>
              <a href={SIZE_HELP}>Don&apos;t know your pool size?</a>
            </div>
            <div className="cy-size">
              <input id="cy-size" type="number" inputMode="decimal" min="0" step="any" autoComplete="off" value={size} onChange={(e) => setSize(e.target.value)} />
              <div className="cy-unit" role="radiogroup" aria-label="Pool size in" onKeyDown={unitKeys}>
                {[['gal', 'gal'], ['l', 'liters']].map(([k, label], i) => (
                  <button
                    key={k}
                    ref={(el) => { unitBtns.current[i] = el; }}
                    type="button"
                    role="radio"
                    aria-checked={unit === k}
                    tabIndex={unit === k ? 0 : -1}
                    className={unit === k ? 'is-on' : undefined}
                    onClick={() => pickUnit(k)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cy-group">
            <div className="cy-pair">
              <div>
                <label className="cy-label" htmlFor="cy-now">Stabilizer now</label>
                <div className="cy-ppm">
                  <input id="cy-now" type="number" inputMode="decimal" min="0" step="any" autoComplete="off" value={now} onChange={(e) => setNow(e.target.value)} />
                  <span aria-hidden="true">ppm</span>
                </div>
              </div>
              <div>
                <label className="cy-label" htmlFor="cy-target">Target</label>
                <div className="cy-ppm">
                  <input id="cy-target" type="number" inputMode="decimal" min="0" max={TARGET_CAP} step="any" autoComplete="off" value={target} aria-describedby={capped ? 'cy-cap' : undefined} onChange={(e) => typeTarget(e.target.value)} />
                  <span aria-hidden="true">ppm</span>
                </div>
              </div>
            </div>
            {capped && <p className="cy-cap" id="cy-cap" role="status">80 ppm is the highest target this tool allows.</p>}
          </div>

          <div className="cy-group">
            <p className="cy-label" id="cy-presets">Common targets</p>
            <div className="cy-pills" role="group" aria-labelledby="cy-presets">
              {PRESETS.map(([v, label]) => (
                <button key={v} type="button" aria-pressed={t === v} className={t === v ? 'is-on' : undefined} onClick={() => pickTarget(v)}>{label}</button>
              ))}
            </div>
            <p className="cy-help">Most outdoor pools run 30 to 50 ppm. <a href={`${GUIDE}#level`}>What level should mine be?</a></p>
          </div>
        </form>

        <div className={`cy-answer is-${r.state}`} id="cy-answer" aria-live="polite">
          <div className="cy-state">
            {(r.state === 'high' || r.state === 'on') && <i className="cy-dot" aria-hidden="true" />}
            <span>{LABEL[r.state]}</span>
            {r.state === 'add' && (
              <span className="cy-info" ref={tipRef}>
                <button
                  type="button"
                  className="cy-i"
                  aria-label="How this amount is worked out"
                  aria-describedby="cy-tip"
                  aria-expanded={tipOpen}
                  onClick={() => setTipOpen(true)}
                  onMouseEnter={() => setTipOpen(true)}
                  onMouseLeave={() => setTipOpen(false)}
                  onFocus={() => setTipOpen(true)}
                  onBlur={() => setTipOpen(false)}
                >
                  i
                </button>
                <span className={`cy-bubble${tipOpen ? ' is-open' : ''}`} id="cy-tip" role="tooltip">{TIP[unit]}</span>
              </span>
            )}
          </div>

          <output className="cy-out" htmlFor="cy-size cy-now cy-target" form="cy-form">
            <span className="cy-amount" ref={amountRef}>
              {r.state === 'empty' && <span className="cy-n">—</span>}
              {r.state === 'on' && <span className="cy-n is-sm">Nothing to add</span>}
              {amountParts && <Amount parts={amountParts} />}
              {r.state === 'high' && <span className="cy-of">of the water</span>}
            </span>
            <span className="cy-say">
              {r.state === 'empty' && 'Enter your pool size and target to see the answer.'}
              {r.state === 'add' && `Raises stabilizer from ${r.nowText} to ${r.targetText} ppm in ${r.sizeText}.`}
              {r.state === 'high' && `Drain and refill about ${r.water} ${r.metric ? 'liters' : 'gallons'} to go from ${r.nowText} to ${r.targetText} ppm.`}
              {r.state === 'on' && `Stabilizer is at ${r.nowText} ppm, right at your target.`}
            </span>
          </output>

          {/* The level bar: 0 to 100 ppm, the green band, where the reading is now, and the target, which can be
              dragged (the range input covers 20 to 80 ppm of the track; a click either side moves it to that end). */}
          <div className="cy-level" ref={levelRef} onPointerDown={trackPress}>
            <div className="cy-track"><span className="cy-band" style={{ left: `${g0}%`, width: `${g1 - g0}%` }} /></div>
            {n != null && (
              <span className={`cy-now${inBand ? ' is-ok' : ' is-out'}`} style={{ left: pos(n) }} aria-hidden="true"><i /><em>Now</em></span>
            )}
            <span className="cy-handle" style={{ left: pos(t ?? rangeValue) }} aria-hidden="true"><em>Target</em><i /></span>
            <input
              className="cy-range"
              type="range"
              form="cy-form"
              min={RANGE_MIN}
              max={RANGE_MAX}
              step={RANGE_STEP}
              value={rangeValue}
              aria-label="Target stabilizer level"
              aria-valuetext={`${t ?? rangeValue} ppm`}
              onChange={(e) => pickTarget(Number(e.target.value))}
            />
            <div className="cy-ticks" aria-hidden="true">
              <span style={{ left: '0%' }}>0</span>
              <span style={{ left: `${g0}%` }}>{g0}</span>
              <span style={{ left: `${g1}%` }}>{g1}</span>
              <span style={{ left: '100%' }}>100+ ppm</span>
            </div>
          </div>

          {r.state !== 'empty' && (
            <dl className="cy-facts">
              {r.state === 'add' && <div><dt>Increase needed</dt><dd>{r.rise}</dd></div>}
              {r.state === 'high' && <div><dt>Water to replace</dt><dd>{`${r.water} ${unitShort}`}</dd></div>}
              <div><dt>{r.metric ? '1 kg of chlorine tablets adds' : '1 lb of chlorine tablets adds'}</dt><dd>{r.tablets}</dd></div>
            </dl>
          )}
          {r.state === 'add' && <p className="cy-tipline"><b>How we add it:</b> put it in a sock or pantyhose tied to the skimmer lid so it hangs in the basket without filling it.</p>}
          {r.state === 'high' && <p className="cy-tipline"><b>Why drain?</b> Stabilizer does not burn off or filter out. Replacing water is the only way to bring it down.</p>}
          {r.state === 'on' && <p className="cy-tipline"><b>Using tablets?</b> They add stabilizer every week, so retest it regularly.</p>}

          <a className="cy-go" href={GUIDE}>Read the stabilizer guide<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        </div>
      </div>

      {/* Phones (700px and under): the answer in a bar at the bottom of the screen until the amount is in view. */}
      <div className={`cy-bar${barAway ? ' is-away' : ''}`} aria-hidden={barAway || undefined}>
        <div className="cy-bar-txt">
          <span className="cy-bar-k">{LABEL[r.state]}</span>
          <span className="cy-bar-v">
            {r.state === 'empty' && '—'}
            {r.state === 'on' && 'Nothing to add'}
            {amountParts && amountParts.map(([v, u], i) => <React.Fragment key={i}>{i > 0 && ' '}{v}{u && <small>{` ${u}`}</small>}</React.Fragment>)}
          </span>
        </div>
        <a href="#cy-answer" tabIndex={barAway ? -1 : undefined}>See details ↓</a>
      </div>
    </>
  );
}
