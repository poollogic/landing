import { useEffect } from 'react';

// #billing-setup's laptop and phone (BillingSetupSection.jsx), from 768px: the scroll moves the viewer's
// eye height, nothing rotates (the owner's brief, 2026-12-07, from a prototype tuned on the live page;
// keep its numbers). The deck lies flat behind the hinge (rotateX(90deg), billing-setup.css), so moving
// the laptop's perspective-origin up or down shows more or less of it:
// - The deck shows about MAX px of keyboard while the laptop is low on screen and narrows, easing out, to
//   REST (50px) by the time the hinge reaches mid-screen, where it holds. The screen itself never moves.
// - The ticks and link under it keep their gap to the deck's front edge: CSS reserves the resting depth
//   as space, and this moves them down by only the depth beyond it (transform).
// - The phone drifts down about `travel` px across the whole pass through the screen, easing out.
// - Both trail the scroll a little (EASE per frame), so wheel steps don't show.
// - The phone's shadow on the screen and keys follows the phone; the reflection follows --deck-t.
//
// Phones (under 768px) get nothing: no listener at all, and no inline styles. Scroll and resize are
// listened to only while the devices are near the screen (IntersectionObserver), passively, the work done
// in requestAnimationFrame. Reduced motion: the resting view, still (one pass, on resize too, places the
// phone's shadow). Without scripts the CSS draws the resting view, without the phone's shadow.

const D = 440; // the deck's depth (px)
const P = 4000; // the laptop's perspective (px)
const M = P / (P - D) - 1; // how much nearer the deck's front edge is drawn: 0.1236
const REST = 50; // the deck on screen at rest (px)
const PHONE_REST = 31; // the phone's resting offset (px), billing-setup.css
const EASE = 0.16; // how much of the way to its target each frame goes
const HINGE = 13; // the hinge, above the laptop's foot (the base's height)

const easeOut = (s) => 1 - (1 - s) * (1 - s);
const clamp01 = (n) => Math.max(0, Math.min(1, n));

export default function useLaptopDepth(sectionRef) {
  useEffect(() => {
    const section = sectionRef.current;
    const stage = section?.querySelector('.bsd-stage');
    if (!stage || typeof IntersectionObserver === 'undefined') return undefined;
    const lap = stage.querySelector('.bsd-laptop');
    const lid = lap.querySelector('.bsd-lid');
    const phone = stage.querySelector('.bsd-phone');
    const device = phone.querySelector('.bz-phone') || phone;
    const lip = lap.querySelector('.bsd-base--front');
    const below = [...section.querySelectorAll('.bs-points, .bs-link')];
    const castSoft = lid.querySelector('.bsd-cast--lid i');
    const castTight = lid.querySelector('.bsd-cast--lid b');
    const castDeck = lap.querySelector('.bsd-cast--deck i');

    const wide = window.matchMedia('(min-width: 768px)');
    const desktop = window.matchMedia('(min-width: 1000px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    const cur = { deck: null, phone: null };
    let shown = PHONE_REST; // the phone's offset as last drawn (the CSS one before the first frame)
    let castSize = '';
    let raf = 0;
    let listening = false;

    function frame() {
      raf = 0;
      const still = reduce.matches;
      const MAX = desktop.matches ? 100 : 75;
      const travel = desktop.matches ? 40 : 20;
      const z = parseFloat(getComputedStyle(stage).zoom) || 1; // the stage is zoomed to fit on tablets
      const pz = parseFloat(getComputedStyle(phone).zoom) || 1; // and the phone within it
      // Everything measured first, before anything is written, so the frame forces no layout.
      const vh = window.innerHeight;
      const vw = document.documentElement.clientWidth;
      const sr = stage.getBoundingClientRect();
      const lr = lap.getBoundingClientRect();
      const p = device.getBoundingClientRect();
      const l = lid.getBoundingClientRect();
      const hinge = sr.bottom - HINGE * z; // where the screen meets the deck, on screen

      // The deck: deepest while the hinge is at deepAt, resting once it reaches mid-screen.
      const restAt = vh * 0.5;
      const deepAt = restAt + ((MAX - REST) * z) / M;
      const u = clamp01((deepAt - hinge) / (deepAt - restAt));
      const deckTarget = still ? REST : MAX - (MAX - REST) * easeOut(u);

      // The phone: one slow drift across the whole pass (0 entering at the foot, 1 leaving at the top),
      // crossing its resting offset at sMid.
      const span = vh + sr.height;
      const s = 1 - clamp01(sr.bottom / span);
      const sMid = 1 - clamp01((vh * 0.3 + 155) / span);
      const phoneTarget = still ? PHONE_REST : PHONE_REST + travel * (easeOut(s) - easeOut(sMid));

      if (cur.deck == null || still) { cur.deck = deckTarget; cur.phone = phoneTarget; }
      cur.deck += (deckTarget - cur.deck) * EASE;
      cur.phone += (phoneTarget - cur.phone) * EASE;
      const v = cur.deck;

      // The eye: across, the middle of the window; up, v / M above the hinge. In the stage's own px.
      lap.style.perspectiveOrigin = `${((vw / 2 - lr.left) / z).toFixed(1)}px ${((hinge - lr.top) / z - v / M).toFixed(1)}px`;

      // The ticks and link: the depth beyond rest (the rest is reserved in CSS).
      const extra = `translateY(${((v - REST) * z).toFixed(1)}px)`;
      for (const el of below) el.style.transform = extra;

      phone.style.transform = `translateY(${cur.phone.toFixed(1)}px)`;

      const t = Math.max(0, (v - REST) / 50); // 0 at rest, 1 at 100px
      lap.style.setProperty('--deck-t', t.toFixed(3));
      lip.style.boxShadow = `rgba(15,23,42,${(0.34 - 0.08 * t).toFixed(2)}) 0 ${(14 + 12 * t).toFixed(0)}px ${(22 + 20 * t).toFixed(0)}px -12px, `
        + `rgba(15,23,42,.10) 0 ${(30 + 16 * t).toFixed(0)}px ${(50 + 24 * t).toFixed(0)}px -20px`;

      // The phone's shadow on the screen and the keys, under the phone: where the phone was measured, plus
      // the move just written (in the phone's own px, so times its zoom). Moved with transforms; the size
      // only changes with the layout.
      const x = (p.left - l.left) / z;
      const y = (p.top - l.top) / z + (cur.phone - shown) * pz;
      shown = cur.phone;
      const size = `${(p.width / z).toFixed(1)}px ${(p.height / z).toFixed(1)}px`;
      if (size !== castSize) {
        castSize = size;
        const [w, h] = size.split(' ');
        for (const el of [castSoft, castTight]) Object.assign(el.style, { left: '0', top: '0', width: w, height: h });
        castDeck.style.left = '0';
      }
      castSoft.style.transform = `translate(${(x - 20).toFixed(1)}px, ${(y + 12).toFixed(1)}px)`;
      castTight.style.transform = `translate(${(x - 5).toFixed(1)}px, ${(y + 4).toFixed(1)}px)`;
      castDeck.style.transform = `translateX(${(x - 30).toFixed(1)}px)`;

      const settling = Math.abs(deckTarget - cur.deck) > 0.05 || Math.abs(phoneTarget - cur.phone) > 0.05;
      if (!still && settling && listening) raf = requestAnimationFrame(frame);
    }

    const onScroll = () => { if (!raf && wide.matches) raf = requestAnimationFrame(frame); };
    const onResize = () => { cur.deck = null; onScroll(); };

    function clearInline() {
      cancelAnimationFrame(raf);
      raf = 0;
      cur.deck = null;
      shown = PHONE_REST;
      lap.style.perspectiveOrigin = '';
      lap.style.removeProperty('--deck-t');
      lip.style.boxShadow = '';
      phone.style.transform = '';
      for (const el of below) el.style.transform = '';
    }
    function listen(on) {
      if (on === listening) return;
      listening = on;
      if (on) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        onResize();
      } else {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
      }
    }

    // Only near the screen, and never under 768px.
    const io = new IntersectionObserver(([e]) => listen(e.isIntersecting && wide.matches), { rootMargin: '200px 0px' });
    function sync() {
      io.disconnect();
      if (wide.matches) { io.observe(stage); onResize(); } else { listen(false); clearInline(); }
    }
    wide.addEventListener('change', sync);
    desktop.addEventListener('change', onResize);
    reduce.addEventListener('change', onResize);
    sync();

    return () => {
      io.disconnect();
      listen(false);
      cancelAnimationFrame(raf);
      wide.removeEventListener('change', sync);
      desktop.removeEventListener('change', onResize);
      reduce.removeEventListener('change', onResize);
    };
  }, [sectionRef]);
}
