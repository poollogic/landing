import { useEffect, useRef, useState } from 'react';
import { keyDelay, rnd } from './typing.js';

// Plays the homepage's AI assistant chat (AiAssistantSection.jsx) once per page load: its conversations in
// order, then it stays on the last one, finished. Each question is typed into the composer letter by letter
// and sent; the activity line appears working (about 1.3s), then done; the reply's paragraphs fade in about
// 0.9s apart. Between conversations it holds about 5s and fades the finished one out.
//
// The frame starts as the last conversation, finished: what the server renders, the first render in the
// browser, and what reduced motion keeps (no Replay there). Once the page runs (motion allowed) it empties,
// and playback starts the first time the chat is about half on screen. Off screen or in a hidden tab it
// pauses where it is (the wait under way is banked and its timer cleared, so no timer runs) and carries on
// from that point when it's back; it never starts over by itself. Finished, it offers Replay (frame.canReplay),
// which plays the whole sequence again from the start. Only opacity and transform animate
// (ai-assistant.css), and every step is laid out from the start (hidden ones at opacity 0), so the window
// is the same height empty, playing and finished. Nothing is stored: a reload plays it again.
//
// convos: [{ steps: [{ type: 'user', text } | { type: 'act', ... } | { type: 'para', ... }] }], a
// module-level constant. Returns [ref for the window, frame, replay].

const IN_VIEW = 0.5;
const ACT_MS = 1300; // the activity line working
const PARA_MS = 900; // between a reply's paragraphs
const HOLD_MS = 5000; // a finished conversation, before the next
const FADE_MS = 400; // the conversation fading out (ai-assistant.css)

/** Waits that can be paused (each keeps what's left of it) and resumed, or cancelled. */
function pausableClock() {
  const waits = new Set();
  let running = false;
  const arm = (w) => {
    w.from = performance.now();
    w.timer = setTimeout(() => { waits.delete(w); w.resolve(); }, Math.max(0, w.left));
  };
  return {
    sleep: (ms) => new Promise((resolve, reject) => {
      const w = { left: ms, resolve, reject, timer: 0, from: 0 };
      waits.add(w);
      if (running) arm(w);
    }),
    pause() {
      if (!running) return;
      running = false;
      for (const w of waits) { clearTimeout(w.timer); w.left -= performance.now() - w.from; }
    },
    resume() {
      if (running) return;
      running = true;
      for (const w of waits) arm(w);
    },
    cancel() {
      running = false;
      for (const w of waits) { clearTimeout(w.timer); w.reject(new Error('cancelled')); }
      waits.clear();
    },
  };
}

export default function useChatPlayer(convos) {
  const ref = useRef(null);
  const replayRef = useRef(() => {});
  const [frame, setFrame] = useState(() => finished(convos, false));

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let phase = 'idle'; // then 'playing', then 'done'; Replay plays again
    let clock = null;
    let inView = false;
    let dirty = false; // something of a conversation is on show

    const set = (patch) => setFrame((f) => ({ ...f, ...patch }));
    const blank = (c) => ({ conv: c, shown: 0, working: -1, typed: null, press: false, out: false, live: true, canReplay: false });

    const play = async (sleep) => {
      for (const [c, { steps }] of convos.entries()) {
        if (c > 0) await sleep(HOLD_MS);
        // A conversation on show fades out first.
        if (dirty) { set({ out: true }); await sleep(FADE_MS); }
        setFrame(blank(c));
        dirty = false;
        await sleep(700);
        for (const [i, step] of steps.entries()) {
          dirty = true;
          if (step.type === 'user') {
            if (i > 0) await sleep(1100);
            for (let n = 1; n <= step.text.length; n++) {
              set({ typed: step.text.slice(0, n) });
              if (n < step.text.length) await sleep(keyDelay(step.text[n - 1], step.text[n]));
            }
            await sleep(rnd(450, 650));
            set({ press: true });
            await sleep(380);
            set({ press: false, typed: null, shown: i + 1 });
            await sleep(650);
          } else if (step.type === 'act') {
            set({ shown: i + 1, working: i });
            await sleep(ACT_MS);
            set({ working: -1 });
            await sleep(450);
          } else {
            set({ shown: i + 1 });
            if (steps[i + 1]?.type === 'para') await sleep(PARA_MS);
          }
        }
      }
    };

    // Runs only while it's on screen in a visible tab.
    const sync = () => {
      if (!clock) return;
      if (inView && !document.hidden) clock.resume(); else clock.pause();
    };
    const start = () => {
      clock?.cancel();
      const c = pausableClock();
      clock = c;
      phase = 'playing';
      play(c.sleep).then(() => {
        if (clock !== c) return;
        clock = null;
        phase = 'done';
        set({ canReplay: true });
      }, () => {}); // cancelled: a Replay, reduced motion turned on, or unmount
      sync();
    };
    replayRef.current = () => { if (phase === 'done' && !reduce.matches) start(); };

    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= IN_VIEW) {
        inView = true;
        if (phase === 'idle' && !reduce.matches) start(); else sync();
      } else if (!e.isIntersecting) {
        inView = false;
        sync();
      }
    }, { threshold: [0, IN_VIEW] });
    const onVisibility = () => sync();
    // Reduced motion turned on midway: the finished conversation, at once, for good (no Replay). Turned off:
    // whatever was due carries on (not started yet: it waits for the screen; finished: Replay comes back).
    const onMotion = () => {
      if (reduce.matches) {
        clock?.cancel();
        clock = null;
        phase = 'done';
        dirty = true;
        setFrame(finished(convos, false));
      } else if (phase === 'done') {
        set({ canReplay: true });
      }
    };

    if (!reduce.matches) setFrame(blank(0));
    else phase = 'done';
    io.observe(el);
    document.addEventListener('visibilitychange', onVisibility);
    reduce.addEventListener('change', onMotion);
    return () => {
      clock?.cancel();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduce.removeEventListener('change', onMotion);
      replayRef.current = () => {};
    };
  }, [convos]);

  return [ref, frame, () => replayRef.current()];
}

/** The last conversation, finished, with nothing animating. */
function finished(convos, canReplay) {
  const c = convos.length - 1;
  return { conv: c, shown: convos[c].steps.length, working: -1, typed: null, press: false, out: false, live: false, canReplay };
}
