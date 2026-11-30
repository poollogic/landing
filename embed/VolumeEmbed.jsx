import React, { useRef, useState } from 'react';
import { MEASURE_POOL, MEASURE_SPA, SHAPES, SPA_ROWS, compute, initialState, show, switchUnit } from '../landing/tools/poolVolume.js';
import { Field, Result, Seg } from './parts.jsx';

// The pool volume calculator widget (/embed/pool-volume-calculator): the math is the tool's own module
// (landing/tools/poolVolume.js, the same one /tools/pool-volume-calculator runs); the markup and classes are the
// embed's. Five shapes, an attached spa, feet or meters (liters lead in meters), and the measuring help in a popup
// inside the frame.

// Each shape's fields as the widget lays them out: short labels, side by side at every width from 320px (the frame
// stays about the same height on a phone and a wide page). [key, the box it fills, short label, what a screen reader
// adds]. The fields and their values are the tool's (poolVolume.js); only the layout and the labels are the widget's.
const D = [['shallow', 'depth', 'Shallow end', ' depth'], ['deep', 'depth', 'Deep end', ' depth']];
const L = (key, label) => [key, 'sizes', label, ''];
const LAYOUT = {
  rectangle: [{ cells: [L('length', 'Length'), L('width', 'Width')] }, { cells: D }],
  round: [{ cells: [L('diameter', 'Diameter'), ...D] }],
  oval: [{ cells: [L('length', 'Length'), L('width', 'Width')] }, { cells: D }],
  'l-shape': [
    { group: 'Main section', cells: [L('length', 'Length'), L('width', 'Width')] },
    { group: 'Side section', cells: [L('side-length', 'Length'), L('side-width', 'Width')] },
    { cells: D },
  ],
  kidney: [{ cells: [L('length', 'Length'), L('widest', 'Widest'), L('narrowest', 'Narrowest')] }, { cells: D }],
};

// The shape buttons' small drawings (the embed's own).
const ICON = {
  rectangle: <rect x="3" y="5" width="16" height="11" rx="1.5" />,
  round: <circle cx="11" cy="10.5" r="6.5" />,
  oval: <ellipse cx="11" cy="10.5" rx="8" ry="5.5" />,
  'l-shape': <path d="M3.5 4.5h7v6h8v5h-15z" />,
  kidney: <path d="M6.5 4c2.4 0 3.3 1.7 5.2 1.7 1.5 0 2.4-1.1 4-.5 2.1.7 2.6 3.5 1.5 6.2-1.3 3.1-4.3 5.1-7.8 5.1-3.9 0-6.7-2.3-6.9-5.8C2.3 6.7 4.1 4 6.5 4z" />,
};

function Help({ dialog, title, lead, steps }) {
  const close = () => dialog.current?.close();
  return (
    <dialog className="emb-pop" ref={dialog} aria-label={title} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="emb-pop-in">
        <div className="emb-pop-head">
          <h2>{title}</h2>
          <button type="button" className="emb-x" aria-label="Close" onClick={close}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <p className="emb-pop-lead">{lead}</p>
        <ol className="emb-pop-steps">{steps.map(([t, d]) => <li key={t}><b>{t}</b> {d}</li>)}</ol>
        <button type="button" className="emb-pop-ok" onClick={close}>Got it</button>
      </div>
    </dialog>
  );
}

export default function VolumeEmbed({ units }) {
  const [state, setState] = useState(() => (units === 'liters' ? switchUnit(initialState(), 'm') : initialState()));
  const poolHelp = useRef(null);
  const spaHelp = useRef(null);
  const r = compute(state);
  const metric = state.unit === 'm';
  const u = metric ? 'm' : 'ft';
  const unitWord = metric ? 'meters' : 'feet';
  const setIn = (group) => (k, v) => setState((s) => (group === 'sizes'
    ? { ...s, sizes: { ...s.sizes, [s.shape]: { ...s.sizes[s.shape], [k]: v } } }
    : { ...s, [group]: { ...s[group], [k]: v } }));
  const row = (fields, values, set, prefix) => (
    <div className="emb-row">
      {fields.map(([k, label]) => <Field key={k} id={`emb-${prefix}-${k}`} label={label} unit={u} sr={` in ${unitWord}`} value={values[k]} onChange={(v) => set(k, v)} />)}
    </div>
  );
  const cells = (cs) => (
    <div className={`emb-row${cs.length === 3 ? ' is-3' : ''}`}>
      {cs.map(([k, box, label, more]) => {
        const values = box === 'sizes' ? state.sizes[state.shape] : state.depth;
        return <Field key={k} id={`emb-${box}-${k}`} label={label} unit={u} sr={`${more} in ${unitWord}`} value={values[k]} onChange={(v) => setIn(box)(k, v)} />;
      })}
    </div>
  );
  const big = metric ? show.litersBig(r.total) : show.gallons(r.total);

  return (
    <main className="emb">
      <div className="emb-top">
        <h1 className="emb-title">Pool volume calculator</h1>
        <Seg label="Measurements in" className="is-small" options={[['ft', 'ft', 'Feet'], ['m', 'm', 'Meters']]} value={state.unit} onPick={(to) => setState((s) => switchUnit(s, to))} />
      </div>
      <button type="button" className="emb-link is-top" onClick={() => poolHelp.current?.showModal()}>How do I measure my pool?</button>
      <Seg label="Pool shape" className="emb-shapes" value={state.shape} onPick={(key) => setState((s) => ({ ...s, shape: key }))}
        options={SHAPES.map(({ key, label }) => [key, <><svg width="22" height="21" viewBox="0 0 22 21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">{ICON[key]}</svg><span>{label}</span></>])} />
      {LAYOUT[state.shape].map((rw, i) => (
        <React.Fragment key={`${state.shape}-${i}`}>
          {rw.group && <p className="emb-group">{rw.group}</p>}
          {cells(rw.cells)}
        </React.Fragment>
      ))}

      <div className="emb-spa">
        <div className="emb-sw-row">
          <span className="emb-sw-t" id="emb-spa-t">Add an attached spa</span>
          <button type="button" role="switch" className="emb-switch" aria-checked={state.spaOn} aria-labelledby="emb-spa-t" onClick={() => setState((s) => ({ ...s, spaOn: !s.spaOn }))}><span /></button>
        </div>
        {state.spaOn && (
          <>
            {SPA_ROWS.map((fields, i) => <React.Fragment key={i}>{row(fields, state.spa, setIn('spa'), 'spa')}</React.Fragment>)}
            <button type="button" className="emb-link" onClick={() => spaHelp.current?.showModal()}>How do I measure my spa?</button>
          </>
        )}
      </div>

      <Result>
        <p className="emb-k">{state.spaOn ? 'Pool + spa volume' : 'Pool volume'}</p>
        <p className="emb-big"><b>{big}</b>{r.total != null && <span>{metric ? 'liters' : 'gallons'}</span>}</p>
        <p className="emb-sub">{r.total == null ? 'Enter every measurement to see the answer.' : metric ? `About ${show.gallons(r.total)} gallons` : `About ${show.liters(r.liters)} liters`}</p>
        {r.total != null && (
          <dl className="emb-rows">
            {state.spaOn ? (
              <>
                <div><dt>Pool</dt><dd>{metric ? `${show.litersBig(r.poolGal)} L` : `${show.gallons(r.poolGal)} gal`}</dd></div>
                <div><dt>Spa</dt><dd>{metric ? `${show.spaLiters(r.spaGal)} L` : `${show.spa(r.spaGal)} gal`}</dd></div>
              </>
            ) : (
              <>
                <div><dt>Surface area</dt><dd>{metric ? show.sqM(r.area) : show.area(r.area)}</dd></div>
                <div><dt>Average depth</dt><dd>{metric ? show.m(r.avg) : show.depth(r.avg)}</dd></div>
              </>
            )}
          </dl>
        )}
      </Result>
      <Help dialog={poolHelp} title="How to measure your pool" lead="Measure the water, not the deck." steps={MEASURE_POOL} />
      <Help dialog={spaHelp} title="How to measure your spa" lead="Measure from the water, not the tile." steps={MEASURE_SPA} />
    </main>
  );
}
