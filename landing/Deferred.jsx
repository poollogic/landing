import React, { useEffect, useRef, useState } from 'react';

// A below-the-fold picture (a phone or dashboard mockup, the import demo) that isn't in the pre-rendered
// HTML: the page carries an empty box of the same size (its className, sized by CSS), and the picture
// mounts once its section comes within 600px of the window, or when BelowFold.jsx's measuring pass
// reaches that section (after the visitor's first scroll, one section per idle moment), whichever comes
// first. Headings and copy stay in the HTML; only the pictures wait. The server and the first render in
// the browser both draw the empty box, so hydration matches. Homepage performance pass, 2026-12-05: about
// 1,200 fewer elements to parse and hydrate on load.
//
// children: the picture, or a function returning it (so its code runs only once it mounts).

export const MOUNT_EVENT = 'pn-deferred-mount';

export default function Deferred({ className, style, children, margin = 600 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || on) return undefined;
    // Watch the section, not the box: a section not yet drawn (content-visibility: auto) has no
    // layout inside it, so the box itself wouldn't be seen as near.
    const target = el.closest('section') ?? el;
    const mount = () => setOn(true);
    target.addEventListener(MOUNT_EVENT, mount);
    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) mount();
      }, { rootMargin: `${margin}px 0px` });
      io.observe(target);
    } else mount();
    return () => {
      target.removeEventListener(MOUNT_EVENT, mount);
      io?.disconnect();
    };
  }, [on, margin]);

  return (
    <div ref={ref} className={className} style={style}>
      {on ? (typeof children === 'function' ? children() : children) : null}
    </div>
  );
}
