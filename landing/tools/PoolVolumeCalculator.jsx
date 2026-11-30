import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { DEPTH_FIELDS, SHAPES, SHAPE_ROWS, SPA_ROWS, compute, fromQuery, initialState, roundGallons, show, switchUnit, toQuery } from './poolVolume.js';
import { SHOCK_CALC_PATH } from './toolsMeta.js';

// The pool volume calculator (/tools/pool-volume-calculator), from the owner's brief of 2026-11-29: shape and sizes
// in on the left, gallons out on the right, recalculated on every keystroke (landing/tools/poolVolume.js has the
// numbers). Server and first render start from the defaults (a 32 × 16 rectangle, 18,200 gallons), so the pre-
// rendered page and the browser agree; a shared result in the query string is read back once the page has loaded,
// and every change after that is written back to it (history.replaceState). The canonical stays the bare URL.
// Two popups (<dialog>, modal: Escape closes, the page behind is inert, focus returns to the link) explain how to
// measure. Under 700px a bar fixed to the bottom of the screen carries the answer while the result panel's big
// number is off screen. Styles: landing/tools/tools.css.

const SHAPE_ICONS = {
  rectangle: <rect x="2" y="4" width="18" height="12" rx="2" />,
  round: <circle cx="11" cy="10" r="8" />,
  oval: <ellipse cx="11" cy="10" rx="9.6" ry="6.4" />,
  'l-shape': <path d="M3 3h8.5v7.5H19V17H3z" />,
  kidney: <path d="M7 3.2c2.6 0 3.6 1.9 5.6 1.9 1.6 0 2.6-1.2 4.3-.6 2.3.8 2.8 3.8 1.6 6.7-1.4 3.4-4.6 5.6-8.4 5.6-4.2 0-7.2-2.5-7.4-6.3C2.5 6.1 4.4 3.2 7 3.2z" />,
};
const ShapeIcon = ({ k }) => (
  <svg width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true" focusable="false">{SHAPE_ICONS[k]}</svg>
);

function Field({ id, label, value, unit, onChange }) {
  return (
    <div className="pv-field">
      <label htmlFor={id}>{label}<span className="pv-sr">{unit === 'm' ? ' in meters' : ' in feet'}</span></label>
      <div className="pv-inp">
        <input id={id} type="number" inputMode="decimal" min="0" step="any" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
        <span aria-hidden="true">{unit}</span>
      </div>
    </div>
  );
}

function Fields({ fields, values, prefix, unit, onChange }) {
  return (
    <div className="pv-row">
      {fields.map(([k, label]) => <Field key={k} id={`pv-${prefix}-${k}`} label={label} value={values[k]} unit={unit} onChange={(v) => onChange(k, v)} />)}
    </div>
  );
}

const UNITS = [['ft', 'ft'], ['m', 'm']];

/** A popup: a modal <dialog>. Closes on ×, "Got it", a click on the dimmed backdrop, or Escape. Tab and Shift+Tab
 *  go round its buttons and never leave it. */
function Popup({ id, title, lead, steps, children, dialogRef, onClosed }) {
  const close = () => dialogRef.current?.close();
  const trap = (e) => {
    if (e.key !== 'Tab') return;
    const f = [...e.currentTarget.querySelectorAll('button, a[href]')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <dialog className="pv-pop" id={id} ref={dialogRef} aria-labelledby={`${id}-h`} onClose={onClosed} onKeyDown={trap} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="pv-pop-in">
        <button type="button" className="pv-pop-x" aria-label="Close" onClick={close}><X size={20} strokeWidth={2} aria-hidden="true" /></button>
        <h2 id={`${id}-h`}>{title}</h2>
        <p className="pv-pop-lead">{lead}</p>
        {children}
        <ol className="pv-steps">
          {steps.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
        </ol>
        <button type="button" className="pv-btn pv-pop-ok" onClick={close}>Got it</button>
      </div>
    </dialog>
  );
}

const POOL_STEPS = [
  ['Length and width', 'Run a tape along the longest and widest points at the waterline.'],
  ['Shallow end depth', 'Measure from the water surface straight down to the floor.'],
  // TODO(owner): confirm the wording of the step 3 tip.
  ['Deep end depth', 'Do the same at the deepest point. A pole or the brush handle works if the tape floats.'],
];
const SPA_STEPS = [
  ['Spa diameter', 'Straight across the widest point at the waterline.'],
  ['Seat width', 'From the wall to the front edge of the seat.'],
  ['Depth to the seat', 'From the water surface down to the top of the seat.'],
  ['Depth to the floor', 'From the water surface down to the floor in the middle.'],
];

/** The spa in side view (popup B): a bench seat each side, a deeper well in the middle, the water line, and the four
 *  measurements with numbered dots that match the steps. */
function SpaDiagram() {
  const dot = (n, x, y) => (
    <g key={n}><circle cx={x} cy={y} r="10" fill="#0b1220" /><text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{n}</text></g>
  );
  const arrow = (x1, y1, x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0b1220" strokeWidth="1.6" markerStart="url(#pvs-a)" markerEnd="url(#pvs-a)" />;
  return (
    <div className="pv-diagram">
      <svg viewBox="0 0 440 206" role="img" aria-label="A spa in side view: 1, the diameter across the top; 2, the seat width; 3, the depth from the water surface to the seat; 4, the depth from the water surface to the floor." focusable="false">
        <defs>
          <marker id="pvs-a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1.5 8.5 5 1 8.5" fill="none" stroke="#0b1220" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></marker>
        </defs>
        <path d="M70 58H350V112H280V170H140V112H70Z" fill="#dbeaf7" />
        <path d="M20 46H70V112H140V170H280V112H350V46H420" fill="none" stroke="#4a5470" strokeWidth="3" strokeLinejoin="round" />
        <line x1="70" y1="58" x2="350" y2="58" stroke="#3d7fc0" strokeWidth="1.5" strokeDasharray="5 4" />
        <text x="344" y="52" textAnchor="end" fontSize="13" fontWeight="600" fill="#3d7fc0">water surface</text>
        <text x="315" y="104" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4a5470">seat</text>
        <text x="210" y="192" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4a5470">floor</text>
        {arrow(72, 24, 348, 24)}
        {arrow(72, 132, 138, 132)}
        {arrow(100, 61, 100, 109)}
        {arrow(210, 61, 210, 167)}
        {dot(1, 210, 24)}
        {dot(2, 105, 132)}
        {dot(3, 100, 85)}
        {dot(4, 210, 114)}
      </svg>
    </div>
  );
}

// onGallons: told the rounded gallons (or null with no answer) whenever they change, for the page's links to the
// chlorine and stabilizer calculators.
export default function PoolVolumeCalculator({ onGallons }) {
  const [state, setState] = useState(initialState);
  const [barHidden, setBarHidden] = useState(false);
  const touched = useRef(false);
  const bigRef = useRef(null);
  const popPool = useRef(null);
  const popSpa = useRef(null);
  const opener = useRef(null);

  const r = compute(state);
  const metric = state.unit === 'm';
  const label = state.spaOn ? 'Pool + spa volume' : 'Pool volume';
  const gallons = show.gallons(r.total);
  // In meters the big number is liters, with gallons under it; the shock calculator always gets gallons.
  const big = metric ? show.litersBig(r.total) : gallons;
  const bigUnit = metric ? 'liters' : 'gallons';
  const shockHref = r.total != null ? `${SHOCK_CALC_PATH}?gallons=${roundGallons(r.total)}#calculator` : `${SHOCK_CALC_PATH}#calculator`;

  const update = (fn) => { touched.current = true; setState(fn); };
  const setSize = (k, v) => update((s) => ({ ...s, sizes: { ...s.sizes, [s.shape]: { ...s.sizes[s.shape], [k]: v } } }));
  const setDepth = (k, v) => update((s) => ({ ...s, depth: { ...s.depth, [k]: v } }));
  const setSpa = (k, v) => update((s) => ({ ...s, spa: { ...s.spa, [k]: v } }));
  const unitBtns = useRef([]);
  const pickUnit = (u) => update((s) => switchUnit(s, u));
  const unitKeys = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = metric ? 'ft' : 'm';
    pickUnit(next);
    unitBtns.current[next === 'ft' ? 0 : 1]?.focus();
  };
  const open = (ref) => (e) => { opener.current = e.currentTarget; ref.current?.showModal(); };
  const returnFocus = () => opener.current?.focus();

  const rounded = r.total != null ? roundGallons(r.total) : null;
  useEffect(() => { onGallons?.(rounded); }, [rounded, onGallons]);
  // A shared result: read it back once, after the first render (which matches the server's).
  useEffect(() => {
    const s = fromQuery(window.location.search);
    if (s) setState(s);
  }, []);
  // Every change the visitor makes goes into the address bar.
  useEffect(() => {
    if (!touched.current) return;
    const { pathname, search, hash } = window.location;
    window.history.replaceState(window.history.state, '', `${pathname}?${toQuery(state, search)}${hash}`);
  }, [state]);
  // The phone bar steps aside while the big number is on screen.
  useEffect(() => {
    if (!bigRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setBarHidden(e.isIntersecting), { threshold: 0.6 });
    io.observe(bigRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="pv-card">
        <div className="pv-in">
          <div className="pv-head">
            <p className="pv-label" id="pv-shape-k">Pool shape</p>
            <div className="pv-units" role="radiogroup" aria-label="Measurements in" onKeyDown={unitKeys}>
              {UNITS.map(([k, name], i) => (
                <button
                  key={k}
                  ref={(el) => { unitBtns.current[i] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={(state.unit ?? 'ft') === k}
                  aria-label={k === 'ft' ? 'Feet' : 'Meters'}
                  tabIndex={(state.unit ?? 'ft') === k ? 0 : -1}
                  className={(state.unit ?? 'ft') === k ? 'is-on' : undefined}
                  onClick={() => pickUnit(k)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="pv-seg" role="radiogroup" aria-labelledby="pv-shape-k">
            {SHAPES.map(({ key, label: name }) => (
              <label key={key} className="pv-opt">
                <input type="radio" name="pv-shape" value={key} checked={state.shape === key} onChange={() => update((s) => ({ ...s, shape: key }))} />
                <ShapeIcon k={key} />
                <span>{name}</span>
              </label>
            ))}
          </div>

          {SHAPE_ROWS[state.shape].map((row, i) => (
            <React.Fragment key={`${state.shape}-${i}`}>
              {row.group && <p className="pv-group">{row.group}</p>}
              <Fields fields={row.fields} values={state.sizes[state.shape]} prefix={state.shape} unit={state.unit} onChange={setSize} />
            </React.Fragment>
          ))}
          {state.shape === 'kidney' && <p className="pv-hint">Freeform pool? Use this one. It gets you close.</p>}

          <Fields fields={DEPTH_FIELDS} values={state.depth} prefix="depth" unit={state.unit} onChange={setDepth} />
          <p className="pv-hint">Same depth all over? Enter it in both boxes.</p>
          <button type="button" className="pv-link" onClick={open(popPool)}>How do I measure my pool?</button>

          <div className="pv-spa">
            <div className="pv-sw-row">
              <div>
                <p className="pv-sw-t" id="pv-spa-t">Add an attached spa</p>
                <p className="pv-sw-d" id="pv-spa-d">If it shares water with the pool</p>
              </div>
              <button
                type="button"
                role="switch"
                className="pv-switch"
                aria-checked={state.spaOn}
                aria-labelledby="pv-spa-t"
                aria-describedby="pv-spa-d"
                onClick={() => update((s) => ({ ...s, spaOn: !s.spaOn }))}
              >
                <span />
              </button>
            </div>
            {state.spaOn && (
              <>
                {SPA_ROWS.map((fields, i) => <Fields key={i} fields={fields} values={state.spa} prefix="spa" unit={state.unit} onChange={setSpa} />)}
                <p className="pv-hint">Measure both depths from the water surface.</p>
                <button type="button" className="pv-link" onClick={open(popSpa)}>How do I measure my spa?</button>
              </>
            )}
          </div>
        </div>

        <div className="pv-out" id="pv-result">
          <div className="pv-out-in" aria-live="polite">
            <p className="pv-k">{label}</p>
            <p className="pv-big" ref={bigRef}><span className="pv-num">{big}</span><span className="pv-unit">{bigUnit}</span></p>
            <p className="pv-liters">
              {r.total == null ? '—' : metric ? `About ${gallons} gallons` : `About ${show.liters(r.liters)} liters`}
            </p>
            <dl className="pv-rows">
              {state.spaOn ? (
                <>
                  <div><dt>Pool</dt><dd>{r.poolGal == null ? '—' : metric ? `${show.litersBig(r.poolGal)} L` : `${show.gallons(r.poolGal)} gal`}</dd></div>
                  <div><dt>Spa</dt><dd>{r.spaGal == null ? '—' : metric ? `${show.spaLiters(r.spaGal)} L` : `${show.spa(r.spaGal)} gal`}</dd></div>
                </>
              ) : metric ? (
                <>
                  <div><dt>Surface area</dt><dd>{show.sqM(r.area)}</dd></div>
                  <div><dt>Average depth</dt><dd>{show.m(r.avg)}</dd></div>
                  <div><dt>Cubic meters</dt><dd>{show.cuM(r.cuFt)}</dd></div>
                  <div><dt>Liters per cubic meter</dt><dd>1,000</dd></div>
                </>
              ) : (
                <>
                  <div><dt>Surface area</dt><dd>{show.area(r.area)}</dd></div>
                  <div><dt>Average depth</dt><dd>{show.depth(r.avg)}</dd></div>
                  <div><dt>Cubic feet</dt><dd>{show.cuFt(r.cuFt)}</dd></div>
                  <div><dt>Gallons per cubic foot</dt><dd>7.48</dd></div>
                </>
              )}
            </dl>
            <a className="pv-btn" href={shockHref}>Use this in the shock calculator<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
            <p className="pv-note">This is an estimate. Steps, benches and sloped floors change the real number a little.</p>
          </div>
        </div>
      </div>

      {/* Phones (under 700px): the answer in a bar at the bottom of the screen, until the big number is in view. */}
      <div className={`pv-bar${barHidden ? ' is-hidden' : ''}`} aria-hidden={barHidden || undefined}>
        <div>
          <p className="pv-bar-k">{label}</p>
          <p className="pv-bar-n">{`${big} ${bigUnit}`}</p>
        </div>
        <a href="#pv-result" tabIndex={barHidden ? -1 : undefined}>See details ↓</a>
      </div>

      <Popup id="pv-pop-pool" title="How to measure your pool" lead="Measure the water, not the deck." steps={POOL_STEPS} dialogRef={popPool} onClosed={returnFocus} />
      <Popup id="pv-pop-spa" title="How to measure your spa" lead="A side view of the spa. Measure from the water, not the tile." steps={SPA_STEPS} dialogRef={popSpa} onClosed={returnFocus}>
        <SpaDiagram />
      </Popup>
    </>
  );
}
