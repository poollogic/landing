import React from 'react';

// The salt chlorine generator guide's hero card (/guides/how-to-adjust-a-salt-chlorine-generator), from the owner's
// brief of 2026-11-29: a white card showing an output setting of 40%, as ten segments of the pump's run time (four
// making chlorine, six resting), then what to do at each chlorine reading. Static: the segments fill in one after
// another with CSS alone (guide.css, "fifteenth guide"), so it is the same in the served HTML, before and after the
// scripts run, and still for anyone who asks for less motion. scripts/share-images.mjs draws the same card for the
// share image (its own markup, at that scale).

export const SALT_OUTPUT = 40;
export const SALT_ROWS = [
  ['low', 'Chlorine reads low', 'Nudge it up'],
  ['ok', 'Chlorine is in range', 'Leave it alone'],
  ['high', 'Chlorine reads high', 'Nudge it down'],
];

export default function SaltOutputCard() {
  const on = SALT_OUTPUT / 10;
  return (
    <div className="so-card">
      <p className="so-k">Output setting</p>
      <p className="so-v">
        <span className="so-n">{SALT_OUTPUT}<small>%</small></span>
        <span className="so-of">of the pump&apos;s<br />run time</span>
      </p>
      <span className="so-bar" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => <i key={i} className={i < on ? 'is-on' : undefined} style={i < on ? { '--i': i } : undefined} />)}
      </span>
      <p className="so-key"><span><i className="is-on" aria-hidden="true" />Making chlorine</span><span><i aria-hidden="true" />Resting</span></p>
      <ul className="so-rows">
        {SALT_ROWS.map(([tone, when, what]) => (
          <li key={tone} className={`is-${tone}`}><i aria-hidden="true" /><span>{when}</span><b>{what}</b></li>
        ))}
      </ul>
      <p className="so-foot">Small steps, checked weekly. Aim for 4 to 6 ppm.</p>
    </div>
  );
}
