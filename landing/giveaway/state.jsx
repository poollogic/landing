import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { giveawayApi } from './api.js';
import { BATCH_SIZE } from './giveawayMeta.js';

// What the hero panel, the sticky bar and the entry popup share: the count toward the next winner and the
// last winner (fetched once the page is up, then every minute while the tab is showing), the referral
// code the visitor arrived with (?ref=), and opening the popup. Pre-rendered: the server and the first
// render in the browser both show 0 entries and no winner, and the real numbers arrive in an effect.

const Ctx = createContext(null);
const REF_RE = /^[A-Za-z0-9_-]{1,40}$/;
const REFRESH_MS = 60_000;

export function GiveawayProvider({ children }) {
  // ended: all the entries are in (it ends with the 10th winner, at entry 1,000).
  const [status, setStatus] = useState({ count: 0, lastWinner: null, ended: false, loaded: false, failed: false });
  const [referral, setReferral] = useState(null);
  const dialogRef = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const s = await giveawayApi.getStatus();
      setStatus({ count: s.count, lastWinner: s.lastWinner, ended: s.ended, loaded: true, failed: false });
    } catch {
      setStatus((p) => ({ ...p, failed: true }));
    }
  }, []);

  useEffect(() => {
    refresh();
    // The referral code: from the address, kept for the visit so it survives a reload.
    try {
      const fromUrl = new URLSearchParams(location.search).get('ref');
      if (fromUrl && REF_RE.test(fromUrl)) { sessionStorage.setItem('gw-ref', fromUrl); setReferral(fromUrl); }
      else { const kept = sessionStorage.getItem('gw-ref'); if (kept && REF_RE.test(kept)) setReferral(kept); }
    } catch { /* storage blocked: the code from the address still counts for this page */ }
    const tick = setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, REFRESH_MS);
    const onShow = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onShow);
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', onShow); };
  }, [refresh]);

  /** A new entry: its number is the batch's new count (the 100th starts the next batch at 0), then the
   *  server's own numbers, which include anyone else's entries and a new winner. */
  const entered = useCallback((entry) => {
    setStatus((p) => ({ ...p, count: entry.number % BATCH_SIZE, loaded: true }));
    refresh();
  }, [refresh]);

  const openEntry = useCallback((e) => dialogRef.current?.open(e?.currentTarget), []);

  const value = useMemo(() => ({ ...status, referral, entered, openEntry, dialogRef }), [status, referral, entered, openEntry]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useGiveaway = () => useContext(Ctx);

/** Every "Enter to win" on the page: the site's primary button, opening the entry popup. */
export function EnterButton({ full = false, className = '' }) {
  const { openEntry } = useGiveaway();
  return (
    <button type="button" className={`hero-cta gw-cta${full ? ' gw-cta-full' : ''} ${className}`} aria-haspopup="dialog" onClick={openEntry}>
      <span className="hero-cta-label">Enter to win</span>
      <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

/** Counts from where it is to `target` over `duration` ms (ease-out), or jumps there with reduced motion. */
export function useCountUp(target, duration = 1300) {
  const [value, setValue] = useState(0);
  const at = useRef(0);
  useEffect(() => {
    const from = at.current;
    if (from === target) return undefined;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { at.current = target; setValue(target); return undefined; }
    let frame;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const v = from + (target - from) * (1 - (1 - p) ** 3);
      at.current = p === 1 ? target : v;
      setValue(at.current);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}
