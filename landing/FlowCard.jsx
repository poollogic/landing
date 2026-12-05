import React from 'react';
import './flow-card.css';

// The homepage's flow card (owner's brief, 2026-12-05): one white card, a column per step, each with its
// label, value and one line, and a settings strip at its foot showing where that step is set. Used by
// #billing (BillingSection.jsx) and #repairs (RepairsSection.jsx). Styles: flow-card.css.
//
// The strip's controls are pictures of the app's settings, not working inputs: hidden from screen
// readers, which hear the caption and the control's value as text instead. The card is an ordered list,
// so a screen reader gets the steps in order.
//
// A step: { label, value, line, caption?, tone?, control? }
//   tone     'customer' (blue caption) or omitted (grey)
//   control  { kind: 'text' | 'select' | 'switch' | 'bold', text }

function Control({ kind, text }) {
  if (kind === 'bold') return <span className="hf-bold">{text}</span>;
  if (kind === 'switch') {
    return (
      <span className="hf-switch-row" aria-hidden="true">
        <span className="hf-switch" />
        <span className="hf-switch-text">{text}</span>
      </span>
    );
  }
  return <span className={`hf-ctl${kind === 'select' ? ' is-select' : ''}`} aria-hidden="true">{text}</span>;
}

export default function FlowCard({ steps, className = '' }) {
  return (
    // role="list": Safari drops a list's semantics once its markers are styled away.
    <ol className={`hf-card ${className}`} role="list">
      {steps.map((s) => (
        <li key={s.label} className="hf-col">
          <p className="hf-k">{s.label}</p>
          <p className="hf-v">{s.value}</p>
          <p className="hf-d">{s.line}</p>
          <div className={`hf-set${s.caption ? '' : ' is-bare'}`}>
            {s.caption && <span className={`hf-cap${s.tone === 'customer' ? ' is-customer' : ''}`}>{s.caption}</span>}
            {s.control && <Control {...s.control} />}
            {/* What the hidden control shows, for screen readers. A bold line is already text. */}
            {s.control && s.control.kind !== 'bold' && <span className="sr-only">{`${s.caption ? ': ' : 'Setting: '}${s.control.text}.`}</span>}
          </div>
        </li>
      ))}
    </ol>
  );
}
