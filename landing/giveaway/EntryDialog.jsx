import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import Turnstile from '../Turnstile.jsx';
import { giveawayApi, USES_TURNSTILE } from './api.js';
import { BATCH_SIZE, GIVEAWAY_RULES_PATH, MAX_ENTRIES, TRIAL_URL } from './giveawayMeta.js';
import { entries, nextNumber, remainingAfter } from './logic.js';
import { useGiveaway } from './state.jsx';
import { CopyLink, ShareButtons } from './Share.jsx';

// The entry popup that every "Enter to win" opens. /claude's popup pattern (AddToClaudeDialog.jsx): a
// native <dialog> opened with showModal(), so the page underneath is inert; Tab cycles inside it, focus
// goes back to the button that opened it, and the page can't scroll. Closes on the ×, Escape, or a click
// outside. Step 1 is the form (focus starts in the email field); step 2 replaces it once the entry is
// saved, which is when it counts (the owner, 2026-12-21). Reopened after entering, it shows step 2 again.
// Step 2 is the share box and "Start your free 60 days" only: the owner took out the brief's two optional
// questions (pools serviced, current software) on 2026-12-21.

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// What the popup says when an entry is refused. (Not in the brief: placeholder wording, Claude's, to review.)
const ERROR_TEXT = {
  duplicate: 'That email is already entered, and it stays in every draw until it wins.',
  invalid: 'Please check your email and company name, then try again.',
  check_failed: 'The bot check didn’t go through. Please reload the page and try again.',
  closed: `The giveaway just closed: all ${MAX_ENTRIES.toLocaleString('en-US')} entries are in.`,
  rate_limited: 'Too many tries from here. Please try again in a few minutes.',
  unavailable: 'We couldn’t save your entry. Please try again in a moment.',
};

const EntryDialog = forwardRef(function EntryDialog(_, ref) {
  const { count, ended, referral, entered } = useGiveaway();
  const dialogRef = useRef(null);
  const opener = useRef(null);
  const pressedOnBackdrop = useRef(false);
  const turnstileToken = useRef(null);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [entry, setEntry] = useState(null);
  const [checkRun, setCheckRun] = useState(0); // remounts the bot check after each refused try

  useImperativeHandle(ref, () => ({
    open: (from) => { opener.current = from ?? document.activeElement; setOpen(true); },
  }), []);

  const close = useCallback(() => setOpen(false), []);
  const onToken = useCallback((t) => { turnstileToken.current = t; }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return undefined;
    // The page stays put: no scrolling, and the scrollbar's width kept as padding so nothing moves.
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const bar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (bar > 0) root.style.paddingRight = `${(parseFloat(getComputedStyle(root).paddingRight) || 0) + bar}px`;
    if (!dialog.open) dialog.showModal();
    (dialog.querySelector('#gw-email') ?? dialog.querySelector('#gw-dialog-title'))?.focus();
    return () => {
      turnstileToken.current = null; // the widget goes with the popup; its token would be stale next time
      if (dialog.open) dialog.close(); // first: while it's open, the page (and the opener) is inert
      root.style.overflow = before.overflow;
      root.style.paddingRight = before.paddingRight;
      const back = opener.current;
      opener.current = null;
      if (back?.isConnected) back.focus({ preventScroll: true });
    };
  }, [open]);

  // With a phone's keyboard up, the popup fits the part of the screen still showing (the visual viewport),
  // so the card can scroll to its button: iPhones don't shrink 100dvh for the keyboard. Without one, the
  // card is the screen's height less 24px at most, centred (giveaway.css, "The entry popup").
  useEffect(() => {
    const dialog = dialogRef.current;
    const vv = window.visualViewport;
    if (!open || !dialog || !vv) return undefined;
    const fit = () => {
      dialog.style.setProperty('--gw-vv-h', `${vv.height}px`);
      dialog.style.setProperty('--gw-vv-top', `${vv.offsetTop}px`);
      dialog.toggleAttribute('data-squeezed', vv.height < window.innerHeight - 1);
    };
    fit();
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    return () => {
      vv.removeEventListener('resize', fit);
      vv.removeEventListener('scroll', fit);
      dialog.style.removeProperty('--gw-vv-h');
      dialog.style.removeProperty('--gw-vv-top');
      dialog.removeAttribute('data-squeezed');
    };
  }, [open]);

  // Step 2 replaces the form: focus its title, so a screen reader hears "You're in."
  useEffect(() => {
    if (entry && open) dialogRef.current?.querySelector('#gw-dialog-title')?.focus();
  }, [entry]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Tab and Shift+Tab go round the popup's own controls. */
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || !items.includes(at))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (at === last || !items.includes(at))) { e.preventDefault(); first.focus(); }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    // The bot check usually answers within a second of the popup opening; give it up to 5s more.
    for (let i = 0; USES_TURNSTILE && !turnstileToken.current && i < 25; i++) await new Promise((r) => setTimeout(r, 200));
    const res = await giveawayApi.createEntry({ email: email.trim(), company: company.trim(), ref: referral, turnstileToken: turnstileToken.current });
    setBusy(false);
    // A token works once: after a refusal, a fresh widget gets a fresh one for the next try.
    turnstileToken.current = null;
    if (!res.ok) { setError(res.error); setCheckRun((n) => n + 1); return; }
    setEntry(res.entry);
    entered(res.entry);
  };

  const left = entry ? remainingAfter(entry.number) : 0;

  return (
    <dialog
      ref={dialogRef}
      className="gw-dialog"
      aria-modal="true"
      aria-labelledby="gw-dialog-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={onKeyDown}
      // The backdrop closes it only for a press that began there (a text selection dragged out of a
      // field and let go outside doesn't).
      onPointerDown={(e) => { pressedOnBackdrop.current = e.target === dialogRef.current; }}
      onClick={(e) => { if (e.target === dialogRef.current && pressedOnBackdrop.current) close(); pressedOnBackdrop.current = false; }}
    >
      <div className="gw-dialog-card">
        <button type="button" className="gw-dialog-close" aria-label="Close" onClick={close}>
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>

        {!entry && ended ? (
          // All the entries are in (the giveaway ends with the 10th winner). Wording: Claude's, for the owner.
          <div className="gw-done">
            <h2 id="gw-dialog-title" className="gw-dialog-title" tabIndex={-1}>Entries are closed</h2>
            <p className="gw-dialog-sub">All {MAX_ENTRIES.toLocaleString('en-US')} entries are in, so the giveaway isn’t taking new ones. You can still try Poolnautics free for 60{'\u00a0'}days, with no card needed.</p>
            <a href={TRIAL_URL} className="hero-cta gw-cta gw-cta-full">
              <span className="hero-cta-label">Start your free 60{'\u00a0'}days</span>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
        ) : !entry ? (
          <form className="gw-form" onSubmit={submit}>
            <h2 id="gw-dialog-title" className="gw-dialog-title" tabIndex={-1}>Enter the giveaway</h2>
            <p className="gw-dialog-sub">You’d be entry {nextNumber(count)} of {BATCH_SIZE} toward the next winner.</p>
            <div className="gw-field">
              <label htmlFor="gw-email">Work email</label>
              <input
                id="gw-email"
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                required
                maxLength={254}
                placeholder="you@yourpoolcompany.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="gw-field">
              <label htmlFor="gw-company">Company name</label>
              <input
                id="gw-company"
                type="text"
                name="organization"
                autoComplete="organization"
                required
                maxLength={150}
                placeholder="Beachside Pool Care"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            {USES_TURNSTILE && open && <Turnstile key={checkRun} onToken={onToken} theme="dark" appearance="interaction-only" />}
            {error && <p className="gw-form-error" role="alert">{ERROR_TEXT[error] ?? ERROR_TEXT.unavailable}</p>}
            <button type="submit" className="hero-cta gw-cta gw-cta-full" disabled={busy} aria-busy={busy}>
              <span className="hero-cta-label">Enter to win</span>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <p className="gw-dialog-fine">
              One entry per company. No purchase necessary. See the <a href={GIVEAWAY_RULES_PATH} target="_blank" rel="noopener">official rules<span className="sr-only"> (opens in a new tab)</span></a>. We’ll email you about the giveaway and Poolnautics; unsubscribe any time.
            </p>
          </form>
        ) : (
          <div className="gw-done">
            <span className="gw-done-check" aria-hidden="true"><Check size={22} strokeWidth={2.6} /></span>
            <h2 id="gw-dialog-title" className="gw-dialog-title" tabIndex={-1}>You’re in.</h2>
            <p className="gw-dialog-sub">Entry {entry.number} of {BATCH_SIZE}. We’ve emailed your confirmation.</p>

            <section className="gw-dshare" aria-labelledby="gw-dshare-title">
              <h3 id="gw-dshare-title">{left} more {entries(left)} and a winner is drawn</h3>
              <p>Share your link with other pool companies to bring the draw closer.</p>
              <CopyLink url={entry.referralUrl} tone="dark" ariaLabel="Your referral link" />
              <ShareButtons url={entry.referralUrl} tone="dark" />
            </section>

            <a href={TRIAL_URL} className="hero-cta gw-cta gw-cta-full">
              <span className="hero-cta-label">Start your free 60{'\u00a0'}days</span>
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <p className="gw-dialog-fine gw-dialog-fine--center">Free for 60{'\u00a0'}days with no card needed. A win is credited to your account.</p>
          </div>
        )}
      </div>
    </dialog>
  );
});

export default EntryDialog;
