import React, { useState } from 'react';
import { LITERS_PER_GALLON, STAB_MAX, dose, doseMetric, formatAmount, shockLevel } from '../landing/guides/shockMath.js';
import { Field, Result, Seg } from './parts.jsx';

// The pool shock calculator widget (/embed/pool-shock-calculator): the math is the shock guide's own module
// (landing/guides/shockMath.js, the one the calculator at the top of /guides/how-to-shock-a-pool runs); the markup
// and classes are the embed's. Pool size and stabilizer in; the shock level and the dose in liquid chlorine (12.5%)
// and cal hypo (65%) out. Above 80 ppm of stabilizer: replace water first. Starts like the guide's: 15,000 gallons,
// 40 ppm.

const positive = (v) => { const n = v === '' || v == null ? NaN : Number(v); return Number.isFinite(n) && n > 0 ? n : null; };
const reading = (v) => { const n = v === '' || v == null ? NaN : Number(v); return Number.isFinite(n) && n >= 0 ? n : null; };
const nearest100 = (n) => String(Math.round(n / 100) * 100);
const metricText = (d) => `${d.amount.toLocaleString('en-US', { maximumFractionDigits: 1 })} ${d.unit}`;

export default function ShockEmbed({ units }) {
  const startUnit = units === 'liters' ? 'l' : 'gal';
  const [unit, setUnit] = useState(startUnit);
  const [size, setSize] = useState(() => (startUnit === 'l' ? nearest100(15000 * LITERS_PER_GALLON) : '15000'));
  const [stab, setStab] = useState('40');
  const pickUnit = (to) => {
    if (to === unit) return;
    const n = positive(size);
    if (n != null) setSize(nearest100(to === 'l' ? n * LITERS_PER_GALLON : n / LITERS_PER_GALLON));
    setUnit(to);
  };
  const s = positive(size), c = reading(stab);
  const ready = s != null && c != null;
  const tooHigh = ready && c > STAB_MAX;
  const level = ready && !tooHigh ? shockLevel(c) : null;
  const amounts = level == null ? null : unit === 'l'
    ? [metricText(doseMetric(s, c, 'liquid')), metricText(doseMetric(s, c, 'calhypo'))]
    : [formatAmount(dose(s, c, 'liquid').amount, 'liquid'), formatAmount(dose(s, c, 'calhypo').amount, 'calhypo')];

  return (
    <main className="emb">
      <div className="emb-top">
        <h1 className="emb-title">Pool shock calculator</h1>
        <Seg label="Pool size in" className="is-small" options={[['gal', 'gal', 'Gallons'], ['l', 'liters', 'Liters']]} value={unit} onPick={pickUnit} />
      </div>
      <div className="emb-row">
        <Field id="emb-size" label="Pool size" unit={unit === 'l' ? 'L' : 'gal'} sr={unit === 'l' ? ' in liters' : ' in gallons'} value={size} onChange={setSize} />
        <Field id="emb-stab" label="Stabilizer" unit="ppm" sr=" level" value={stab} onChange={setStab} />
      </div>
      <p className="emb-hint">Stabilizer is also called CYA or conditioner. Test it before you shock.</p>

      <Result>
        <p className="emb-k">{tooHigh ? 'Stabilizer is too high' : 'Shock level'}</p>
        <p className="emb-big">
          {tooHigh ? <b className="is-sm">Replace water first</b> : level != null ? <><b>{level}</b><span>ppm</span></> : <b>—</b>}
        </p>
        <p className="emb-sub">
          {!ready && 'Enter your pool size and stabilizer level to see the answer.'}
          {tooHigh && `Above ${STAB_MAX} ppm of stabilizer, the shock level is too high to be practical. Replace some water to bring stabilizer down first, then shock.`}
          {level != null && 'The free chlorine level to raise the pool to. The dose assumes chlorine is near zero.'}
        </p>
        {amounts && (
          <dl className="emb-rows">
            <div><dt>Liquid chlorine (12.5%)</dt><dd>{amounts[0]}</dd></div>
            <div><dt>Cal hypo (65%)</dt><dd>{amounts[1]}</dd></div>
          </dl>
        )}
      </Result>
    </main>
  );
}
