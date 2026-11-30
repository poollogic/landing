import { useEffect, useRef, useState } from 'react';
import { DEFAULT_COLOR, embedCode, linkCode, mailtoHref, validHex } from './embedCode.js';

// The widget builders' state, shared by the main page's builder (landing/calc-widget/) and the widget pages'
// (landing/calc-widget-page/). Logic only: each builder has its own markup and classes. The server and the first
// render use the defaults (the volume calculator unless the page fixes one, the site blue, light, gallons), so the
// pre-rendered code box and preview match the browser's first render.
export function useWidgetBuilder(initialCalc = 'volume') {
  const [calc, setCalc] = useState(initialCalc);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [hexText, setHexText] = useState(DEFAULT_COLOR);
  const [theme, setTheme] = useState('light');
  const [units, setUnits] = useState('gallons');
  const [view, setView] = useState('desktop');
  const [mode, setMode] = useState('code'); // 'code', or 'link' for a plan that can't take code
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const opts = { calc, color, theme, units };
  const code = embedCode(opts);
  const shown = mode === 'link' ? linkCode(calc) : code;
  // The live preview: the same code, pointing at this site's own /embed route (so it works on any host).
  const previewCode = embedCode(opts, '');

  // The code box always shows the start of the code: on first render and whenever it changes (calculator, color,
  // theme, units or the link fallback).
  useEffect(() => { const el = document.getElementById('widget-code-text'); if (el) el.scrollTop = 0; }, [shown]);

  const pickSwatch = (hex) => { setColor(hex); setHexText(hex); };
  const typeHex = (v) => { setHexText(v); const h = validHex(v); if (h) setColor(h); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(shown); } catch {
      // Older browsers: select the text so the visitor can copy it themselves.
      const el = document.getElementById('widget-code-text');
      if (el) { const r = document.createRange(); r.selectNodeContents(el); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1400);
  };

  return {
    calc, setCalc, color, hexText, pickSwatch, typeHex, theme, setTheme, units, setUnits, view, setView, mode, setMode,
    copied, copy, code, shown, previewCode, mailto: mailtoHref(shown),
  };
}

/** The live preview's frame takes the height its embed posts ({ type: 'poolnautics:height' }), so it shows whole.
 *  host: the element holding the pasted code; deps: re-find the frame when the code changes. */
export function useFrameHeight(host, deps) {
  useEffect(() => {
    const onMessage = (e) => {
      const frame = host.current?.querySelector('iframe');
      if (!frame || e.source !== frame.contentWindow || e.origin !== window.location.origin) return;
      const h = Number(e.data?.height);
      if (e.data?.type === 'poolnautics:height' && Number.isFinite(h) && h > 0 && h < 5000) frame.style.height = `${Math.ceil(h)}px`;
    };
    window.addEventListener('message', onMessage);
    // The frame may have loaded and posted its height before this page was listening: ask it again now, and each
    // time it loads.
    const frame = host.current?.querySelector('iframe');
    const ask = () => { try { frame?.contentWindow?.postMessage({ type: 'poolnautics:measure' }, window.location.origin); } catch { /* not loaded yet */ } };
    frame?.addEventListener('load', ask);
    ask();
    return () => { window.removeEventListener('message', onMessage); frame?.removeEventListener('load', ask); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
