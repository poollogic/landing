import React from 'react';
import './flow-card.css';

// The homepage's dot timeline (owner's brief, 2026-12-05/06): one white card, a column per step, each with
// its label, value and one line, under a line that runs through a dot per step. Each dot has its own
// colour and a soft halo of it; the line between two dots blends from one's colour to the next. Used by
// #billing (BillingSection.jsx) and #repairs (RepairsSection.jsx). Styles: flow-card.css. Below 1001px
// the steps stack as rows and the line runs down their left edge.
//
// The card is an ordered list, so a screen reader gets the steps in order; the dots and line are
// decoration.
//
// A step: { label, value, line, dot, ink? }
//   dot  the dot's colour
//   ink  the label's colour (the slate label colour if left out)

export default function FlowCard({ steps, className = '' }) {
  return (
    // role="list": Safari drops a list's semantics once its markers are styled away.
    <ol className={`hf-card ${className}`} role="list">
      {steps.map((s, i) => (
        <li
          key={s.label}
          className="hf-col"
          style={{ '--dot': s.dot, '--dot-next': (steps[i + 1] ?? s).dot, ...(s.ink ? { '--ink': s.ink } : null) }}
        >
          <span className="hf-dot" aria-hidden="true" />
          <p className="hf-k">{s.label}</p>
          <p className="hf-v">{s.value}</p>
          <p className="hf-d">{s.line}</p>
        </li>
      ))}
    </ol>
  );
}
