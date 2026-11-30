import React, { useRef } from 'react';

// The embeds' own pieces (classes emb-, embed/embed.css): a number field with its unit, a segmented choice and the
// result panel. Shared by the three embeds only; nothing here comes from the tool pages.

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

/** A number field: a short label above, the 48px box with its unit inside on the right. sr: words only a screen reader
 *  hears after the label (" depth in feet"). */
export function Field({ id, label, unit, value, onChange, sr, max }) {
  return (
    <div className="emb-field">
      <label htmlFor={id}>{label}{sr && <span className="emb-sr">{sr}</span>}</label>
      <div className="emb-inp">
        <input id={id} type="number" inputMode="decimal" min="0" max={max} step="any" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
        {unit && <span aria-hidden="true">{unit}</span>}
      </div>
    </div>
  );
}

/** A segmented choice: a radio group of buttons; the arrow keys move and pick. */
export function Seg({ label, options, value, onPick, className = '' }) {
  const btns = useRef([]);
  const at = options.findIndex(([v]) => v === value);
  const keys = (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = (at + step + options.length) % options.length;
    onPick(options[next][0]);
    btns.current[next]?.focus();
  };
  return (
    <div className={`emb-seg ${className}`} role="radiogroup" aria-label={label} onKeyDown={keys}>
      {options.map(([v, text, aria], i) => (
        <button key={v} ref={(el) => { btns.current[i] = el; }} type="button" role="radio" aria-checked={v === value} aria-label={aria}
          tabIndex={v === value ? 0 : -1} className={v === value ? 'is-on' : undefined} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  );
}

/** The tinted result panel. */
export const Result = ({ children }) => <div className="emb-out" aria-live="polite">{children}</div>;
