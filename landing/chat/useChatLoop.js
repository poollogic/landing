import { useEffect, useRef, useState } from 'react';
import { keyDelay, rnd } from './typing.js';

// Plays the homepage's AI assistant chat (AiAssistantSection.jsx): its conversations in order, then again,
// for as long as the chat is on screen. Each question is typed into the composer letter by letter and sent;
// the activity line appears working (about 1.3s), then done; the reply's paragraphs fade in about 0.9s
// apart. After a conversation it holds about 5s, fades the conversation out and plays the next.
//
// The frame starts as the first conversation, finished: what the server renders, the first render in the
// browser, and what reduced motion keeps. Once the page runs (motion allowed) it empties, and playback starts
// when the chat is about 45% on screen. Every timer stops when it's off screen or the tab is hidden (an
// AbortController cancels the wait under way); coming back, the conversation it was on starts again. Only
// opacity and transform animate (AiAssistantSection's CSS), and every step is laid out from the start
// (hidden ones at opacity 0), so nothing moves as it plays.
//
// convos: [{ steps: [{ type: 'user', text } | { type: 'act', ... } | { type: 'para', ... }] }], a
// module-level constant.

const IN_VIEW = 0.45;
const ACT_MS = 1300; // the activity line working
const PARA_MS = 900; // between a reply's paragraphs
const HOLD_MS = 5000; // a finished conversation, before the next
const FADE_MS = 400; // the conversation fading out (ai-assistant.css)

export default function useChatLoop(convos) {
  const ref = useRef(null);
  const [frame, setFrame] = useState(() => finished(convos));

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let conv = 0;
    let ac = null;
    let inView = false;
    let dirty = false; // something of a conversation is on show

    const set = (patch) => setFrame((f) => ({ ...f, ...patch }));
    const blank = (c) => ({ conv: c, shown: 0, working: -1, typed: null, press: false, out: false, live: true });

    const play = async (signal) => {
      const sleep = (ms) => new Promise((resolve, reject) => {
        if (signal.aborted) return reject(signal.reason);
        const t = setTimeout(() => { signal.removeEventListener('abort', onAbort); resolve(); }, ms);
        function onAbort() { clearTimeout(t); reject(signal.reason); }
        signal.addEventListener('abort', onAbort, { once: true });
      });
      for (;;) {
        // The conversation it's on, from the start (faded out first if part of it is showing).
        if (dirty) { set({ out: true }); await sleep(FADE_MS); }
        setFrame(blank(conv));
        dirty = false;
        await sleep(700);
        const { steps } = convos[conv];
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
        await sleep(HOLD_MS);
        conv = (conv + 1) % convos.length;
      }
    };

    const stop = () => { ac?.abort(); ac = null; };
    const start = () => {
      if (ac || !inView || document.hidden || reduce.matches) return;
      ac = new AbortController();
      play(ac.signal).catch(() => {}); // an abort ends it
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= IN_VIEW) { inView = true; start(); }
      else if (!e.isIntersecting) { inView = false; stop(); }
    }, { threshold: [0, IN_VIEW] });
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => {
      stop();
      if (reduce.matches) { setFrame(finished(convos)); conv = 0; dirty = false; } else { setFrame(blank(conv)); start(); }
    };

    if (!reduce.matches) setFrame(blank(0));
    io.observe(el);
    document.addEventListener('visibilitychange', onVisibility);
    reduce.addEventListener('change', onMotion);
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reduce.removeEventListener('change', onMotion);
    };
  }, [convos]);

  return [ref, frame];
}

/** The first conversation, finished, with nothing animating. */
function finished(convos) {
  return { conv: 0, shown: convos[0].steps.length, working: -1, typed: null, press: false, out: false, live: false };
}
