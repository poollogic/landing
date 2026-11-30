import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CHART, STAB_MAX_INPUT, TOO_HIGH, TYPE_DEFAULT, holdFor, nearestRow, ppm, shockFor, solve } from './levelMath.js';

// The pool chlorine level tool (/tools/pool-chlorine-level), from the owner's brief of 2026-11-29: the fields on the
// left (pool type, stabilizer with a slider, the chlorine reading), the answer on the right (the level to hold, a
// verdict on the reading, the stabilizer and shock tiles, a line and a button), and the chart under the card, whose
// highlighted row follows the stabilizer. Its own markup, classes (lvl-) and styles (./chlorine-level.css): it shares
// nothing with the other tool pages. The page holds the state (useLevel) so the card and the chart read the same
// values. Server and first render are the defaults (chlorine pool, 40 ppm: hold 3 ppm); ?stabilizer= and ?now= are
// read once the page has loaded. Under 701px a bar fixed to the bottom of the screen carries the answer while the
// number in the panel is off screen.

const STAB_GUIDE = '/guides/pool-stabilizer-cyanuric-acid';
const CHLORINE_TOOL = '/tools/pool-chlorine-calculator';
const STAB_TOOL = '/tools/pool-stabilizer-calculator';
const SHOCK_GUIDE = '/guides/how-to-shock-a-pool';
// Above 80 ppm of stabilizer there's no shock level: the shock guide says to replace water first.
const REPLACE = 'Replace water first';
const TYPES = [['chlorine', 'Chlorine pool'], ['salt', 'Salt pool']];
const TYPE_WORD = { chlorine: 'chlorine pool', salt: 'salt pool' };
const TYPE_RANGE = { chlorine: 'Chlorine pools: 30 to 50 ppm', salt: 'Salt pools: 60 to 80 ppm' };
const TYPE_HELP = { chlorine: 'Most outdoor pools run 30 to 50 ppm.', salt: 'Salt pools usually run 60 to 80 ppm.' };
const TONE_WORD = { ok: 'In range', low: 'Low', high: 'High' };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** The tool's state, held by the page: pool type, stabilizer and the chlorine reading (the fields' strings). */
export function useLevel() {
  const [type, setTypeState] = useState('chlorine');
  const [stabilizer, setStabilizerState] = useState(String(TYPE_DEFAULT.chlorine));
  const [now, setNow] = useState('');
  const setType = (t) => { setTypeState(t); setStabilizerState(String(TYPE_DEFAULT[t])); };
  const setStabilizer = (v) => setStabilizerState(v !== '' && Number(v) > STAB_MAX_INPUT ? String(STAB_MAX_INPUT) : v);
  // ?stabilizer= and ?now= from another page, once the page has loaded (the first render matches the server's).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const s = Number(q.get('stabilizer'));
    if (q.get('stabilizer') && Number.isFinite(s) && s >= 0) setStabilizerState(String(Math.min(STAB_MAX_INPUT, s)));
    const n = Number(q.get('now'));
    if (q.get('now') && Number.isFinite(n) && n >= 0 && n <= 50) setNow(String(n));
  }, []);
  return { type, setType, stabilizer, setStabilizer, now, setNow, r: solve({ type, stabilizer, now }) };
}

const VERDICT = {
  low: (r) => [`You are ${ppm(r.gap)} ppm low`, `At ${ppm(r.now)} ppm, this pool is below the level that keeps it clean.`],
  ok: (r) => ['You are in range', `${ppm(r.now)} ppm is right for ${ppm(r.stab)} ppm of stabilizer. Nothing to add.`],
  above: (r) => ['Above target', `${ppm(r.now)} ppm is more than this pool needs. It will drop on its own. Nothing to add.`],
  shock: (r) => ['At shock level', `${ppm(r.now)} ppm is at or above the shock level for this pool. Let it come down before anyone swims.`],
};

/** The button under the answer: its label and where it goes, by the verdict. */
function next(r) {
  if (r.state === 'empty') return ['Work out how much to add', CHLORINE_TOOL];
  const c = ppm(r.stab).replace(/,/g, '');
  if (r.verdict === 'low') return [`Add ${ppm(r.gap)} ppm of chlorine`, `${CHLORINE_TOOL}?stabilizer=${c}&now=${ppm(r.now)}&target=${ppm(r.hold)}`];
  if (r.verdict === 'ok') return ["Work out next week's dose", `${CHLORINE_TOOL}?stabilizer=${c}&now=${ppm(r.now)}`];
  if (r.verdict === 'shock') return ['Read the shock guide', SHOCK_GUIDE];
  return ['Work out how much to add', `${CHLORINE_TOOL}?stabilizer=${c}`];
}

/** The line that changes with stabilizer and pool type. */
function tip(r, type) {
  if (r.tooHigh) return <><b>Better fix:</b> lower the stabilizer by replacing some water. The <a href={STAB_TOOL}>stabilizer calculator</a> shows how much.</>;
  if (r.stabTone === 'low') return <><b>Stabilizer is on the low side</b> {`for a ${TYPE_WORD[type]}. Expect to lose chlorine to the sun faster.`}</>;
  if (r.stabTone === 'high') return <><b>Stabilizer is on the high side</b> {`for a ${TYPE_WORD[type]}. It works, but you will use more chlorine to hold this level.`}</>;
  if (type === 'salt') return <><b>On a salt pool:</b> many manuals list 1 to 3 ppm. We hold salt pools at 4 to 6 ppm to match their higher stabilizer.</>;
  return <><b>Test free chlorine,</b> not total chlorine, against this number.</>;
}

export function LevelCard({ type, setType, stabilizer, setStabilizer, now, setNow, r }) {
  const [barAway, setBarAway] = useState(false);
  const numRef = useRef(null);
  // The phone bar slides away while the number is on screen.
  useEffect(() => {
    if (!numRef.current || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setBarAway(e.isIntersecting), { threshold: 0.6 });
    io.observe(numRef.current);
    return () => io.disconnect();
  }, []);

  const ready = r.state !== 'empty';
  const label = ready && r.tooHigh ? 'Stabilizer is too high' : 'Hold free chlorine at';
  const slider = clamp(Math.round((ready ? r.stab : TYPE_DEFAULT[type]) / 5) * 5, 0, 100);
  let line = 'Enter your stabilizer level to see the answer.';
  if (ready && r.tooHigh) line = `You would need to hold ${ppm(r.hold)} ppm of free chlorine at ${ppm(r.stab)} ppm of stabilizer. That is hard to keep up.`;
  else if (ready && r.stab < 15) line = 'With little or no stabilizer, chlorine works at full strength but burns off quickly in the sun.';
  else if (ready) line = `The level to keep a pool with ${ppm(r.stab)} ppm of stabilizer clean.`;
  const verdict = ready && r.verdict ? VERDICT[r.verdict](r) : null;
  const [go, href] = next(r);

  return (
    <>
      <div className="lvl-card">
        <form className="lvl-form" noValidate onSubmit={(e) => e.preventDefault()}>
          <div className="lvl-group">
            <p className="lvl-label" id="lvl-type-k">Pool type</p>
            <div className="lvl-switch" role="group" aria-labelledby="lvl-type-k">
              {TYPES.map(([k, name]) => (
                <button key={k} type="button" aria-pressed={type === k} className={type === k ? 'is-on' : undefined} onClick={() => setType(k)}>{name}</button>
              ))}
            </div>
          </div>

          <div className="lvl-group">
            <label className="lvl-label" htmlFor="lvl-stab">Stabilizer level</label>
            <div className="lvl-ppm">
              <input id="lvl-stab" type="number" inputMode="decimal" min="0" max={STAB_MAX_INPUT} step="any" autoComplete="off" value={stabilizer} onChange={(e) => setStabilizer(e.target.value)} />
              <span aria-hidden="true">ppm</span>
            </div>
            <input
              className="lvl-range"
              type="range"
              min="0"
              max="100"
              step="5"
              value={slider}
              aria-label="Stabilizer level"
              aria-valuetext={`${ready ? ppm(r.stab) : slider} ppm`}
              onChange={(e) => setStabilizer(e.target.value)}
              style={{ '--p': `${slider}%` }}
            />
            <div className="lvl-scale" aria-hidden="true"><span>0</span><span>50</span><span>100</span></div>
            <p className="lvl-help">{TYPE_HELP[type]} <a href={STAB_GUIDE}>About stabilizer</a></p>
          </div>

          <div className="lvl-group">
            <label className="lvl-label" htmlFor="lvl-now">Chlorine now <span className="lvl-opt">optional</span></label>
            <div className="lvl-ppm">
              <input id="lvl-now" type="number" inputMode="decimal" min="0" step="0.5" autoComplete="off" placeholder="Your free chlorine reading" value={now} onChange={(e) => setNow(e.target.value)} />
              <span aria-hidden="true">ppm</span>
            </div>
          </div>
        </form>

        <div className={`lvl-answer${ready && r.tooHigh ? ' is-high' : ''}`} id="lvl-answer" aria-live="polite">
          <p className="lvl-k">{label}</p>
          <p className="lvl-num" ref={numRef}>
            {ready ? <><b>{ppm(r.hold)}</b><small>ppm</small></> : <b>—</b>}
          </p>
          <p className="lvl-line">{line}</p>

          {verdict && (
            <div className={`lvl-verdict is-${r.verdict}`}>
              <i aria-hidden="true" />
              <p><b>{verdict[0]}</b><span>{verdict[1]}</span></p>
            </div>
          )}

          {ready && (
            <>
              <div className="lvl-tiles">
                <div>
                  <span className="lvl-tile-k">Your stabilizer</span>
                  <b className={`lvl-tile-v is-${r.stabTone}`}>{TONE_WORD[r.stabTone]}</b>
                  <span className="lvl-tile-s">{TYPE_RANGE[type]}</span>
                </div>
                <div>
                  <span className="lvl-tile-k">Shock level</span>
                  <b className="lvl-tile-v">{r.tooHigh ? REPLACE : `${ppm(r.shock)} ppm`}</b>
                  <span className="lvl-tile-s">To clear a green pool</span>
                </div>
              </div>
              <p className="lvl-tip">{tip(r, type)}</p>
            </>
          )}

          <a className="lvl-go" href={href}>{go}<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        </div>
      </div>

      {/* Phones (700px and under): the answer in a bar at the bottom of the screen until the number is in view. */}
      <div className={`lvl-bar${barAway ? ' is-away' : ''}${ready && r.tooHigh ? ' is-high' : ''}`} aria-hidden={barAway || undefined}>
        <div className="lvl-bar-txt">
          <span className="lvl-bar-k">{label}</span>
          <span className="lvl-bar-v">{ready ? <>{ppm(r.hold)}<small> ppm</small></> : '—'}</span>
        </div>
        <a href="#lvl-answer" tabIndex={barAway ? -1 : undefined}>See details ↓</a>
      </div>
    </>
  );
}

/** The chart: the level to hold and the shock level from 20 to 100 ppm of stabilizer; the row nearest the reading is
    highlighted. */
export function LevelChart({ r }) {
  const on = nearestRow(r.state === 'empty' ? null : r.stab);
  return (
    <table className="lvl-chart">
      <thead><tr><th scope="col">Stabilizer</th><th scope="col">Hold chlorine at</th><th scope="col">Shock level</th></tr></thead>
      <tbody>
        {CHART.map((s) => (
          <tr key={s} className={[s === on ? 'is-on' : '', s > TOO_HIGH ? 'is-over' : ''].filter(Boolean).join(' ') || undefined} aria-current={s === on ? 'true' : undefined}>
            <th scope="row">{`${s} ppm`}{s > TOO_HIGH && <em>too high</em>}</th>
            <td>{`${ppm(holdFor(s))} ppm`}</td>
            <td>{s > TOO_HIGH ? REPLACE : `${ppm(shockFor(s))} ppm`}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
