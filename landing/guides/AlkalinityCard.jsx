import React, { useRef, useState } from 'react';

// /guides/pool-alkalinity's hero card (guide.css .akx): pick an alkalinity level and see how pH behaves over a
// week at that level. From the owner's brief of 2026-11-29. A white card: the level and its status, a sentence,
// a small chart (pH 7.0 to 8.2, Mon to Sun, the ideal 7.4 to 7.6 band), five level buttons (a radio group) and
// a link. The lines ILLUSTRATE behaviour; they are not measured readings (the card says so). The line is one red
// path with a navy copy on top clipped to 7.2 to 7.8, so it turns red wherever pH leaves that range. It starts at
// 100, so the pre-rendered page shows the flat line; on a change the line draws in over 900ms (not under reduced
// motion), then the end ring and any "acid added" marks appear. The pills are the pH guide's (.phx-pill).

const LEVELS = [40, 60, 100, 140, 200];
const START = 100;
const ROSE = 7.2, TOP = 7.8; // outside this, the line is red
const X0 = 34, X1 = 388, YT = 22, YB = 138; // plot box in the 400 x 170 viewBox
const x = (t) => X0 + (t / 6) * (X1 - X0); // t: days from Monday
const y = (p) => YB - ((p - 7.0) / 1.2) * (YB - YT);
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const r1 = (n) => Math.round(n * 10) / 10;

// Each level's week, as segments [from, to, f(u)] (u = days into the segment); a new segment starts with a
// straight drop, where acid went in.
const rise = (from, to, k) => (u) => from + (to - from) * (1 - Math.exp(-u / k));
const WEEKS = {
  40: { segs: [[0, 6, (u) => 7.52 + 0.33 * Math.sin(u * 2.3 + 0.5) + 0.13 * Math.sin(u * 5.1 + 1.2)]] },
  60: { segs: [[0, 6, (u) => 7.5 + 0.27 * Math.sin(u * 2.6 + 0.3) + 0.03 * Math.sin(u * 7)]] },
  100: { segs: [[0, 6, (u) => 7.5 + 0.02 * Math.sin(u * 2.1) + 0.012 * Math.sin(u * 5.3)]] },
  140: { segs: [[0, 3, (u) => 7.45 + 0.45 * (1 - Math.exp(-u / 1.4)) / (1 - Math.exp(-3 / 1.4))], [3, 6, (u) => 7.45 + 0.45 * (1 - Math.exp(-u / 1.4)) / (1 - Math.exp(-3 / 1.4))]], acid: [3] },
  200: { segs: [[0, 2, rise(7.5, 8.1, 0.32)], [2, 4, rise(7.45, 8.1, 0.32)], [4, 6, rise(7.45, 8.1, 0.32)]], acid: [2, 4] },
};
function week(level) {
  const { segs, acid = [] } = WEEKS[level];
  let d = '', last = 0;
  segs.forEach(([a, b, f], si) => {
    for (let t = a; t <= b + 1e-9; t += 0.05) {
      last = f(t - a);
      d += (si === 0 && t === a ? 'M' : ' L') + r1(x(t)) + ' ' + r1(y(last));
    }
  });
  return { d, end: last, acid };
}
const CHART = Object.fromEntries(LEVELS.map((l) => [l, week(l)]));

const STATES = {
  40: { tone: 'bad', pill: 'Too low', msg: 'pH bounces. Every dose and every rainstorm swings it.', link: ['How to raise alkalinity', '#raise'] },
  60: { tone: 'bad', pill: 'Low', msg: 'pH moves more than it should between visits.', link: ['How to raise alkalinity', '#raise'] },
  100: { tone: 'ok', pill: 'Ideal', msg: 'pH holds steady from one visit to the next.', link: ['See the right level', '#level'] },
  140: { tone: 'bad', pill: 'High', msg: 'pH keeps creeping up, and acid only fixes it for a few days.', link: ['How to lower alkalinity', '#lower'] },
  200: { tone: 'bad', pill: 'Too high', msg: 'pH climbs right back after every dose of acid. Scale and cloudy water follow.', link: ['How to lower alkalinity', '#lower'] },
};

export default function AlkalinityCard() {
  const [level, setLevel] = useState(START);
  const [changed, setChanged] = useState(false); // the draw-in runs on a change, never at first paint
  const btns = useRef([]);
  const pick = (l) => { if (l !== level) { setLevel(l); setChanged(true); } };
  const onKeyDown = (e) => {
    const i = LEVELS.indexOf(level);
    const next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null;
    if (next == null) return;
    e.preventDefault();
    const j = (next + LEVELS.length) % LEVELS.length;
    pick(LEVELS[j]);
    btns.current[j]?.focus();
  };

  const s = STATES[level];
  const { d, end, acid } = CHART[level];
  const endTone = level === 100 ? 'is-ok' : end < ROSE || end > TOP ? 'is-bad' : 'is-mid';
  const anim = changed ? ' is-anim' : '';
  return (
    <div className="akx">
      <div className="akx-top">
        <span className="akx-k">Total alkalinity</span>
        <span className={`phx-pill is-${s.tone}`}><i />{s.pill}</span>
      </div>
      <div className="akx-num"><b>{level}</b><span>ppm</span></div>
      <p className="akx-msg">{s.msg}</p>
      <div className="akx-panel">
        <span className="akx-cap">Your pH over a week</span>
        <svg viewBox="0 0 400 170" aria-hidden="true">
          <defs><clipPath id="akxIn"><rect x="0" y={r1(y(TOP))} width="400" height={r1(y(ROSE) - y(TOP))} /></clipPath></defs>
          {[7.0, 7.5, 8.0].map((p) => (
            <g key={p}>
              <line className="akx-grid" x1={X0} x2={X1} y1={r1(y(p))} y2={r1(y(p))} />
              <text className="akx-yl" x={X0 - 6} y={r1(y(p) + 3.5)} textAnchor="end">{p.toFixed(1)}</text>
            </g>
          ))}
          <rect className="akx-band" x={X0} y={r1(y(7.6))} width={X1 - X0} height={r1(y(7.4) - y(7.6))} />
          <text className="akx-ideal" x={X0 + 6} y={r1(y(7.4) + 11)}>IDEAL pH</text>
          {DAYS.map((dname, i) => <text key={dname} className="akx-xl" x={r1(x(i))} y="160" textAnchor="middle">{dname}</text>)}
          <g key={`l${level}${changed}`} className={`akx-line${anim}`}>
            <path className="akx-red" d={d} pathLength="1" />
            <path className="akx-navy" d={d} pathLength="1" clipPath="url(#akxIn)" />
          </g>
          <g key={`e${level}${changed}`} className={`akx-late${anim}`}>
            {acid.map((t) => (
              <g key={t}>
                <line className="akx-acid" x1={r1(x(t))} x2={r1(x(t))} y1={YT - 2} y2={YB} />
                <text className="akx-acidl" x={r1(x(t))} y={YT - 7} textAnchor="middle">acid added</text>
              </g>
            ))}
            <circle className={`akx-end ${endTone}`} cx={r1(x(6))} cy={r1(y(end))} r="4.5" />
          </g>
        </svg>
      </div>
      <p className="akx-pick" id="akx-pick">Pick an alkalinity level</p>
      <div className="akx-levels" role="radiogroup" aria-labelledby="akx-pick" onKeyDown={onKeyDown}>
        {LEVELS.map((l, i) => (
          <button
            key={l}
            ref={(el) => { btns.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={l === level}
            aria-label={`${l} ppm`}
            tabIndex={l === level ? 0 : -1}
            className={l === level ? 'is-on' : undefined}
            onClick={() => pick(l)}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="akx-foot">
        <a className="akx-link" href={s.link[1]}>{s.link[0]}</a>
        <span>Illustration, not measured data</span>
      </div>
    </div>
  );
}
