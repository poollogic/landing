import React, { useEffect, useId, useRef, useState } from 'react';
import { Milk, ShoppingBag } from 'lucide-react';
import './ShockCalculator.css';
import { PRODUCTS, STAB_MAX, dose, formatAmount, iconsHtml, stabTag } from './shockMath.js';

// The pool shock calculator, from the owner's brief of 2026-11-29: pool size and stabilizer in, dose out. Self-
// contained (its own stylesheet, ShockCalculator.css, and all its numbers in ./shockMath.js), so the guide's hero
// (/guides/how-to-shock-a-pool) uses it now and a tool page can reuse it later. Starts at 15,000 gallons, 40 ppm,
// liquid chlorine: "2 gallons", which is in the pre-rendered page. Above 80 ppm of stabilizer it shows no dose:
// "Replace water first". The answer is a polite live region; the amount eases in when it changes.

const LOWER_STAB = '/guides/pool-stabilizer-cyanuric-acid';
const ORDER = ['liquid', 'calhypo', 'bleach'];
const ICONS = { liquid: Milk, calhypo: ShoppingBag, bleach: Milk }; // jug, bag, jug
const pct = (v, min, max) => `${((v - min) / (max - min)) * 100}%`;

export default function ShockCalculator({ id = 'calculator' }) {
  const uid = useId().replace(/:/g, '');
  const [gallons, setGallons] = useState(15000);
  const [stab, setStab] = useState(40);
  const [product, setProduct] = useState('liquid');
  const [changed, setChanged] = useState(false);
  const btns = useRef([]);

  // ?gallons=N (from the pool volume calculator, /tools/pool-volume-calculator) sets the pool size, read once the
  // page has loaded so the first render matches the pre-rendered one. The exact figure is used for the dose and
  // shown; the slider's thumb stops at its ends for pools outside 5,000 to 40,000 gallons.
  useEffect(() => {
    const g = Math.round(Number(new URLSearchParams(window.location.search).get('gallons')));
    if (g >= 100 && g <= 1000000) setGallons(g);
  }, []);

  const d = dose(gallons, stab, product);
  const [tag, tone] = stabTag(stab);
  const amount = d ? formatAmount(d.amount, product) : null;
  const set = (fn) => (v) => { fn(v); setChanged(true); };
  const onKey = (e) => {
    const i = ORDER.indexOf(product);
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const j = (i + step + ORDER.length) % ORDER.length;
    set(setProduct)(ORDER[j]);
    btns.current[j]?.focus();
  };

  return (
    <div className="shk" id={id}>
      <div className={`shk-top${d ? '' : ' is-bad'}`}>
        <h2 className="shk-h">Pool shock calculator</h2>
        <div className="shk-ans" aria-live="polite">
          {d ? (
            <div className="shk-res">
              <div className="shk-txt">
                <p className="shk-add">Add</p>
                <p key={changed ? amount : 'first'} className={`shk-amt${changed ? ' is-in' : ''}`}>{amount}</p>
                <p className="shk-line">{`${PRODUCTS[product].line}, to reach ${d.level} ppm`}</p>
              </div>
              <div className="shk-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconsHtml(d.amount, product, `shk${uid}`) }} />
            </div>
          ) : (
            <div className="shk-txt">
              <p className="shk-add">Before you shock</p>
              <p className="shk-amt is-warn">Replace water first</p>
              <p className="shk-line">{`At ${stab} ppm of stabilizer, chlorine cannot do a shock's job. Bring it down first. `}<a href={LOWER_STAB}>How to lower stabilizer →</a></p>
            </div>
          )}
        </div>
      </div>
      <div className="shk-bot">
        <div className="shk-row">
          <span className="shk-lab">
            <label htmlFor={`${uid}-g`}>Pool size</label>
            <a className="shk-help" href="/tools/pool-volume-calculator">Don&apos;t know your gallons?</a>
          </span>
          <b>{gallons.toLocaleString('en-US')} gallons</b>
        </div>
        <input
          id={`${uid}-g`}
          className="shk-range"
          type="range"
          min="5000"
          max="40000"
          step="1000"
          value={gallons}
          aria-valuetext={`${gallons.toLocaleString('en-US')} gallons`}
          onChange={(e) => set(setGallons)(+e.target.value)}
          style={{ '--p': pct(gallons, 5000, 40000) }}
        />
        <div className="shk-row">
          <label htmlFor={`${uid}-s`}>Stabilizer level</label>
          <span className="shk-val"><i className={`shk-tag is-${tone}`}>{tag}</i><b>{stab} ppm</b></span>
        </div>
        <input
          id={`${uid}-s`}
          className={`shk-range${stab > STAB_MAX ? ' is-bad' : ''}`}
          type="range"
          min="0"
          max="100"
          step="10"
          value={stab}
          aria-valuetext={`${stab} ppm, ${tag}`}
          onChange={(e) => set(setStab)(+e.target.value)}
          style={{ '--p': pct(stab, 0, 100) }}
        />
        <div className="shk-prod" role="radiogroup" aria-label="Product" onKeyDown={onKey}>
          {ORDER.map((k, i) => {
            const Icon = ICONS[k];
            return (
              <button
                key={k}
                ref={(el) => { btns.current[i] = el; }}
                type="button"
                role="radio"
                aria-checked={product === k}
                aria-label={PRODUCTS[k].aria}
                tabIndex={product === k ? 0 : -1}
                className={product === k ? 'is-on' : undefined}
                onClick={() => set(setProduct)(k)}
              >
                <Icon size={14} strokeWidth={2} aria-hidden="true" />
                {PRODUCTS[k].name}
              </button>
            );
          })}
        </div>
        <p className="shk-topup">Just topping up? <a href="/tools/pool-chlorine-calculator">Use the chlorine calculator.</a></p>
        <p className="shk-topup shk-embed"><a href="/tools/pool-shock-calculator-widget">Add this calculator to your website</a></p>
      </div>
    </div>
  );
}
