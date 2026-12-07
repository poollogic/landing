// /ai-and-automations' hero visual (owner's brief, 2026-12-06): a stack of "done" toasts, a new one
// sliding up onto the front every 3.3s while the ones behind step back, shrink and darken, and the
// furthest fades out. Plain DOM, no React state: the server renders the stack's box and the first toast
// (HeroToasts.jsx, from toastHTML below); start() adds the rest. Styles: ai.css, "Hero toasts".
//
// Performance (the brief's section 4): toasts are absolutely placed in a box of fixed size, so nothing
// shifts; only transform and opacity change (each card's depth is its data-p, 0 = front, and CSS does
// the rest); one setTimeout at a time, none while paused (pointer over it, tab hidden, hero off screen);
// at most five toasts in the DOM: the one that faded out is removed before the next comes in. Reduced
// motion: a still stack of four, no timer.

// title|detail|time, in order; the first is the one in the HTML. Already HTML-safe (&amp;).
export const TOASTS = [
  'Truck check-in submitted|Michael · 70,612 mi · oil change due at 71,000|7:26 AM',
  '163 invoices emailed|$26,409 in the daily billing run|8:30 AM',
  'Autopay collected|Receipts emailed to every customer|8:30 AM',
  'Card update link sent|1 autopay failed on an expired card|8:31 AM',
  'Late fees applied|6 invoices past the 10-day grace period|8:31 AM',
  'Customer paused|30 days past due|8:31 AM',
  'Quote approved|Avery Collins · moved to Justin’s work orders|9:36 AM',
  'Invoice sent|Avery Collins · DE split &amp; clean, $175|1:12 PM',
  'Pool-shocked text sent|Kim Wexler · stay out until tomorrow morning|2:14 PM',
  'New lead texted back|90 seconds after the form came in|3:02 PM',
  'Review request sent|Kim Wexler · after her fourth visit|4:10 PM',
  'Invoice paid|Avery Collins · $175 by card|4:41 PM',
];

/** One toast's markup, at depth p. Its tick's stroke is styled in ai.css. */
export function toastHTML(i, p) {
  const [t, d, w] = TOASTS[i].split('|');
  return `<div class="ai-toast" data-p="${p}"><i><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><p><b>${t}</b><span>${d}</span></p><time>${w}</time></div>`;
}

/** Runs the stack in `box` (its first child holds the first toast). Returns a stop function. */
export function start(box) {
  const stack = box.firstElementChild;
  const add = (i, p) => stack.insertAdjacentHTML('beforeend', toastHTML(i, p));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let p = 1; p < 4; p++) add(p, p);
    return undefined;
  }
  let next = 1;
  let timer = 0;
  let hover = false;
  let seen = false;
  let first = true;

  const step = () => {
    for (const t of [...stack.children]) if (t.dataset.p > 3) t.remove(); // faded out last time
    add(next, -1);
    next = (next + 1) % TOASTS.length;
    void stack.offsetWidth; // the new one drawn where it enters, before everything moves
    for (const t of stack.children) t.dataset.p++;
    run();
  };
  const run = () => {
    clearTimeout(timer);
    if (hover || !seen || document.hidden) return;
    timer = setTimeout(step, first ? 350 : 3300);
    first = false;
  };

  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  io.observe(box);
  const ac = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: ac.signal });
  on(box, 'pointerenter', () => { hover = true; run(); });
  on(box, 'pointerleave', () => { hover = false; run(); });
  on(document, 'visibilitychange', run);
  return () => { clearTimeout(timer); io.disconnect(); ac.abort(); };
}
