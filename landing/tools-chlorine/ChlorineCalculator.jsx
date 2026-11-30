import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DAYS, PRODUCTS, PRODUCT_ORDER, TARGET_CEILING, USE_PER_DAY, convertSize, solve } from './chlorineMath.js';

// The pool chlorine calculator (/tools/pool-chlorine-calculator), from the owner's brief of 2026-11-29: the fields on
// the left (pool size with a gal | liters switch, chlorine and stabilizer now, the days to the next dose or a target
// of your own, the product), the answer on the right, worked out as the visitor types (./chlorineMath.js has the
// numbers). Its own markup, classes (clc-) and styles (./chlorine-calculator.css): it shares nothing with the other
// tool pages. Server and first render are the defaults (15,000 gallons, 1 ppm, stabilizer 40, 7 days, liquid: 1 gal);
// ?gallons=N is read once the page has loaded. Under 701px a bar fixed to the bottom of the screen carries the answer
// while the amount in the panel is off screen.

const SIZE_HELP = '/tools/pool-volume-calculator';
const SHOCK = '/guides/how-to-shock-a-pool#calculator';
const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

/**
 * A segmented control: role=radiogroup, one radio per option, arrow keys move and pick. With nothing picked (a custom
 * target is open) the first option takes the Tab stop.
 */
function Segmented({ id, labelId, options, value, onPick, className }) {
  const btns = useRef([]);
  const at = options.findIndex(([v]) => v === value);
  const keys = (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = at < 0 ? (step > 0 ? 0 : options.length - 1) : (at + step + options.length) % options.length;
    onPick(options[next][0]);
    btns.current[next]?.focus();
  };
  return (
    <div className={`clc-seg${className ? ` ${className}` : ''}`} id={id} role="radiogroup" aria-labelledby={labelId} onKeyDown={keys}>
      {options.map(([v, label], i) => (
        <button
          key={v}
          ref={(el) => { btns.current[i] = el; }}
          type="button"
          role="radio"
          aria-checked={v === value}
          tabIndex={v === value || (at < 0 && i === 0) ? 0 : -1}
          className={v === value ? 'is-on' : undefined}
          onClick={() => onPick(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** The amount: numbers big, units smaller beside them; a fraction after a whole number a size down ("1¼ gal"). */
function Amount({ parts }) {
  return parts.map((p, i) => (
    <span className="clc-part" key={i}>
      <span className="clc-n">{p.n}{p.f && <span className={p.n ? 'clc-frac' : undefined}>{p.f}</span>}</span>
      <span className="clc-u">{p.u}</span>
    </span>
  ));
}

const PRODUCT_LINE = {
  liquid: () => <><b>How to add it:</b> pour it slowly in front of a return jet with the pump running.</>,
  bleach: () => <><b>Check the label:</b> use plain, unscented bleach. Strength varies by brand.</>,
  calhypo: (r) => <><b>Heads up:</b> {`this dose also adds about ${r.calcium} ppm of calcium hardness. Pre-dissolve it in a bucket of water first.`}</>,
  dichlor: (r) => <><b>Heads up:</b> {`this dose of dichlor also adds about ${r.stabilizerAdded} ppm of stabilizer.`}</>,
};

export default function ChlorineCalculator() {
  const [size, setSize] = useState('15000');
  const [unit, setUnit] = useState('gal');
  const [now, setNow] = useState('1');
  const [stabilizer, setStabilizer] = useState('40');
  const [days, setDays] = useState(7);
  const [custom, setCustom] = useState(null); // null, or the custom target's string while it is open
  const [product, setProduct] = useState('liquid');
  const [barAway, setBarAway] = useState(false);
  const amountRef = useRef(null);
  const customRef = useRef(null);
  const openedCustom = useRef(false);

  const r = solve({ size, unit, now, stabilizer, days, custom, product });
  const label = r.state === 'enough' ? 'Enough chlorine' : PRODUCTS[product].label;

  const pickUnit = (u) => {
    if (u === unit) return;
    setSize((s) => convertSize(s, u));
    setUnit(u);
  };
  const pickDays = (d) => { setDays(d); setCustom(null); };
  const openCustom = () => { openedCustom.current = true; setCustom('3'); };

  // The custom target's field takes focus when it opens (it replaces the button that had it).
  useEffect(() => {
    if (custom != null && openedCustom.current) { openedCustom.current = false; customRef.current?.focus(); customRef.current?.select(); }
  }, [custom]);
  // ?gallons=, ?stabilizer=, ?now= and ?target= from another page (the chlorine level tool sends the last three),
  // once the page has loaded (the first render matches the server's). A target opens "Set my own target" with it.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (k, max) => { const v = q.get(k); const n = Number(v); return v !== null && v !== '' && Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
    const g = Math.round(num('gallons', 1000000) ?? 0);
    if (g > 0) { setSize(String(g)); setUnit('gal'); }
    const s = num('stabilizer', 300);
    if (s != null) setStabilizer(String(s));
    const n = num('now', 50);
    if (n != null) setNow(String(n));
    const t = num('target', 50);
    if (t != null && t > 0) setCustom(String(t));
  }, []);
  // The phone bar slides away while the amount is on screen.
  useEffect(() => {
    if (!amountRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setBarAway(e.isIntersecting), { threshold: 0.6 });
    io.observe(amountRef.current);
    return () => io.disconnect();
  }, []);

  let say = '';
  if (r.state === 'empty') say = 'Enter your pool size to see the answer.';
  else if (r.state === 'notarget') say = 'Enter your target to see the answer.';
  else if (r.state === 'enough') say = `Free chlorine is at ${r.nowText} ppm. You need about ${r.targetText} ppm to last until the next dose.`;
  else if (r.own) say = `Leaves ${r.sizeText} at about ${r.leaves} ppm.`;
  else say = `Leaves ${r.sizeText} at about ${r.leaves} ppm, ${r.days === 1 ? 'enough to hold until tomorrow.' : `enough to last about ${r.days} days.`}`;
  const exact = r.state !== 'add' ? ''
    : r.own ? `Exact dose for ${r.targetText} ppm: ${r.dose.exactText}.`
      : `Exact dose: ${r.dose.exactText}. Assumes about ${USE_PER_DAY} ppm of chlorine is used up each day${r.capped ? `, capped at ${TARGET_CEILING} ppm.` : '.'}`;

  return (
    <>
      <div className="clc-card">
        <form className="clc-form" noValidate onSubmit={(e) => e.preventDefault()}>
          <div className="clc-group">
            <div className="clc-label-row">
              <label htmlFor="clc-size">Pool size</label>
              <a href={SIZE_HELP}>Don&apos;t know your pool size?</a>
            </div>
            <div className="clc-size">
              <input id="clc-size" type="number" inputMode="decimal" min="0" step="any" autoComplete="off" value={size} onChange={(e) => setSize(e.target.value)} />
              <Segmented className="clc-unit" labelId="clc-unit-k" options={[['gal', 'gal'], ['l', 'liters']]} value={unit} onPick={pickUnit} />
              <span className="clc-sr" id="clc-unit-k">Pool size in</span>
            </div>
          </div>

          <div className="clc-group clc-pair">
            <div>
              <label className="clc-label" htmlFor="clc-now">Chlorine now</label>
              <div className="clc-ppm">
                <input id="clc-now" type="number" inputMode="decimal" min="0" step="0.5" autoComplete="off" value={now} onChange={(e) => setNow(e.target.value)} />
                <span aria-hidden="true">ppm</span>
              </div>
            </div>
            <div>
              <label className="clc-label" htmlFor="clc-stab">Stabilizer</label>
              <div className="clc-ppm">
                <input id="clc-stab" type="number" inputMode="decimal" min="0" step="any" autoComplete="off" value={stabilizer} onChange={(e) => setStabilizer(e.target.value)} />
                <span aria-hidden="true">ppm</span>
              </div>
            </div>
          </div>

          <div className="clc-group">
            <p className="clc-label" id="clc-days-k">Next dose in</p>
            <Segmented labelId="clc-days-k" options={DAYS} value={custom == null ? days : null} onPick={pickDays} />
            {custom == null ? (
              <button type="button" className="clc-own" onClick={openCustom}>Set my own target</button>
            ) : (
              <div className="clc-target">
                <label htmlFor="clc-target">Target</label>
                <input id="clc-target" ref={customRef} type="number" inputMode="decimal" min="0" step="0.5" autoComplete="off" value={custom} onChange={(e) => setCustom(e.target.value)} />
                <span>ppm</span>
              </div>
            )}
          </div>

          <div className="clc-group">
            <p className="clc-label" id="clc-product-k">Product</p>
            <Segmented labelId="clc-product-k" options={PRODUCT_ORDER.map((k) => [k, PRODUCTS[k].name])} value={product} onPick={setProduct} />
          </div>
        </form>

        <div className={`clc-answer is-${r.state}`} id="clc-answer" aria-live="polite">
          <p className="clc-k">{label}</p>
          <p className="clc-amount" ref={amountRef}>
            {r.state === 'add' && <Amount parts={r.dose.parts} />}
            {r.state === 'enough' && <span className="clc-n is-sm">Nothing to add</span>}
            {(r.state === 'empty' || r.state === 'notarget') && <span className="clc-n">—</span>}
          </p>
          <p className="clc-say">{say}</p>
          {exact && <p className="clc-exact">{exact}</p>}

          {r.state === 'add' && (
            <>
              <table className="clc-or">
                <caption>Or use</caption>
                <tbody>
                  {r.others.map((d) => (
                    <tr key={d.key}><th scope="row">{PRODUCTS[d.key].full}</th><td>{d.text}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="clc-line">{PRODUCT_LINE[product](r)}</p>
            </>
          )}

          <a className="clc-go" href={SHOCK}>Need to shock instead?<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        </div>
      </div>

      {/* Phones (700px and under): the answer in a bar at the bottom of the screen until the amount is in view. */}
      <div className={`clc-bar${barAway ? ' is-away' : ''}`} aria-hidden={barAway || undefined}>
        <div className="clc-bar-txt">
          <span className="clc-bar-k">{label}</span>
          <span className="clc-bar-v">
            {r.state === 'add' && r.dose.parts.map((p, i) => <React.Fragment key={i}>{i > 0 && ' '}{p.n}{p.f}<small>{` ${p.u}`}</small></React.Fragment>)}
            {r.state === 'enough' && 'Nothing to add'}
            {(r.state === 'empty' || r.state === 'notarget') && '—'}
          </span>
        </div>
        <a href="#clc-answer" tabIndex={barAway ? -1 : undefined}>See details ↓</a>
      </div>
    </>
  );
}
