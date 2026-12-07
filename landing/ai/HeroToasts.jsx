import React, { useEffect, useRef } from 'react';
import { start, toastHTML } from './toastStack.js';

// /ai-and-automations' hero visual: the toast stack (toastStack.js). The box and the first toast are in the
// pre-rendered HTML at their final size; the stack's contents are the script's, not React's
// (dangerouslySetInnerHTML), so React never touches the toasts it adds and removes. A picture: hidden from
// screen readers, nothing in it focusable.
const FIRST = { __html: toastHTML(0, 0) };

export default function HeroToasts() {
  const ref = useRef(null);
  useEffect(() => start(ref.current), []);
  return (
    <div ref={ref} className="ai-toasts" aria-hidden="true">
      <div className="ai-toasts-stack" dangerouslySetInnerHTML={FIRST} />
    </div>
  );
}
