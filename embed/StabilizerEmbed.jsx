import React, { useState } from 'react';
import { TARGET_CAP, convertSize, solve } from '../landing/tools-stabilizer/stabCalc.js';
import { Field, Result, Seg } from './parts.jsx';

// The pool stabilizer calculator widget (/embed/pool-stabilizer-calculator): the math is the tool's own module
// (landing/tools-stabilizer/stabCalc.js, the one /tools/pool-stabilizer-calculator runs); the markup and classes are
// the embed's. Pool size in gallons or liters, the reading now and a target up to 80 ppm; the answer in lb and oz, or
// grams and kilograms, or the water to replace when the reading is above the target. Starts like the tool: 15,000
// gallons, 20 ppm now, a target of 30.

const LABEL = { add: 'Add stabilizer', high: 'Too high: replace water', on: 'On target', empty: 'Add stabilizer' };

export default function StabilizerEmbed({ units }) {
  const startUnit = units === 'liters' ? 'l' : 'gal';
  const [unit, setUnit] = useState(startUnit);
  const [size, setSize] = useState(() => (startUnit === 'l' ? convertSize('15000', 'l') : '15000'));
  const [now, setNow] = useState('20');
  const [target, setTarget] = useState('30');
  const [capped, setCapped] = useState(false);
  const r = solve({ size, unit, now, target });
  const pickUnit = (to) => { if (to !== unit) { setSize((v) => convertSize(v, to)); setUnit(to); } };
  const typeTarget = (v) => {
    if (Number(v) > TARGET_CAP) { setTarget(String(TARGET_CAP)); setCapped(true); return; }
    setCapped(false);
    setTarget(v);
  };

  return (
    <main className="emb">
      <div className="emb-top">
        <h1 className="emb-title">Pool stabilizer calculator</h1>
        <Seg label="Pool size in" className="is-small" options={[['gal', 'gal', 'Gallons'], ['l', 'liters', 'Liters']]} value={unit} onPick={pickUnit} />
      </div>
      <div className="emb-row is-one">
        <Field id="emb-size" label="Pool size" unit={unit === 'l' ? 'liters' : 'gal'} sr={unit === 'l' ? ' in liters' : ' in gallons'} value={size} onChange={setSize} />
      </div>
      <div className="emb-row">
        <Field id="emb-now" label="Stabilizer now" unit="ppm" value={now} onChange={setNow} />
        <Field id="emb-target" label="Target" unit="ppm" max={TARGET_CAP} value={target} onChange={typeTarget} />
      </div>
      <p className={`emb-hint${capped ? ' is-warn' : ''}`} role={capped ? 'status' : undefined}>
        {capped ? '80 ppm is the highest target this calculator allows.' : 'Most outdoor pools run 30 to 50 ppm. Salt pools often run 60 to 80.'}
      </p>

      <Result>
        <p className="emb-k">{LABEL[r.state]}</p>
        <p className="emb-big">
          {r.state === 'add' && r.amount.map(([n, u]) => <React.Fragment key={u}><b>{n}</b><span>{u}</span></React.Fragment>)}
          {r.state === 'high' && <><b>{`${r.percent}%`}</b><span>of the water</span></>}
          {r.state === 'on' && <b className="is-sm">Nothing to add</b>}
          {r.state === 'empty' && <b>—</b>}
        </p>
        <p className="emb-sub">
          {r.state === 'empty' && 'Enter your pool size, reading and target to see the answer.'}
          {r.state === 'add' && `Raises stabilizer from ${r.nowText} to ${r.targetText} ppm in ${r.sizeText}.`}
          {r.state === 'high' && `Drain and refill about ${r.water} ${r.metric ? 'liters' : 'gallons'} to go from ${r.nowText} to ${r.targetText} ppm.`}
          {r.state === 'on' && `Stabilizer is at ${r.nowText} ppm, right at your target.`}
        </p>
        {r.state === 'high' && (
          <dl className="emb-rows">
            <div><dt>Water to replace</dt><dd>{`${r.water} ${r.metric ? 'L' : 'gal'}`}</dd></div>
          </dl>
        )}
        {r.state === 'add' && <dl className="emb-rows"><div><dt>Increase needed</dt><dd>{r.rise}</dd></div></dl>}
      </Result>
    </main>
  );
}
