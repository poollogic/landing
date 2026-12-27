import React, { useEffect, useState } from 'react';
import { I } from '../components/icons.jsx';
import { PARTNER, perkLine } from '../partnerProgram.js';
import { APP_ORIGIN, SIGNUP_URL, countedToday, rememberPartner, withRef } from '../landing/partners/partnerRef.js';

// /with/<handle>: a partner's own page (Partner Program Terms §3), what their link opens. Rendered
// in the browser (public/_redirects sends it the empty page, noindex): the partner's name, their
// words and their code come from the app (GET /api/public/partners/<handle>), and the visit is
// remembered on this browser for 90 days (landing/partners/partnerRef.js), so a sign-up from here,
// or from any page of the site after it, is theirs. ?code=<code> credits one of their other codes
// (one per video). A page that's paused, ended or unknown says so and still offers the trial.

const label = { fontSize: 10.5, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' };
const ACCENT_SOFT = 'color-mix(in oklab, var(--accent) 12%, transparent)';

const handleOf = (path) => decodeURIComponent((path.match(/^\/with\/([^/?#]+)/) || [])[1] || '').toLowerCase();

const FEATURES = [
  { t: 'Routes and the tech app', d: 'Plan routes, and give every technician the stops, readings, photos and reports in one app.', icon: <I.map /> },
  { t: 'Billing that runs itself', d: 'Recurring invoices, autopay, reminders and late fees, sent on their own.', icon: <I.billing /> },
  { t: 'Repairs and quotes', d: 'From the tech’s request to an approved quote and a paid invoice.', icon: <I.estimate /> },
];

const PartnerPage = ({ path }) => {
  const handle = handleOf(path ?? (typeof window !== 'undefined' ? window.location.pathname : ''));
  const [state, setState] = useState({ kind: 'loading' });

  useEffect(() => {
    let live = true;
    const code = new URLSearchParams(window.location.search).get('code') || '';
    fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}${code ? `?code=${encodeURIComponent(code)}` : ''}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((p) => {
        if (!live) return;
        if (!p?.available) { setState({ kind: 'unavailable' }); return; }
        const ref = rememberPartner(p.code) ?? { code: p.code, at: Date.now() };
        setState({ kind: 'ready', partner: p, ref });
        document.title = `${p.displayName} recommends Poolnautics`;
        if (!countedToday(handle)) {
          fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}/visit`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: p.code }), keepalive: true,
          }).catch(() => {});
        }
      })
      .catch(() => { if (live) setState({ kind: 'error' }); });
    return () => { live = false; };
  }, [handle]);

  if (state.kind === 'loading') return <main style={{ minHeight: '70vh', background: 'var(--bg)' }} aria-busy="true" />;
  if (state.kind !== 'ready') return <Unavailable error={state.kind === 'error'} />;
  const p = state.partner;
  const signup = withRef(SIGNUP_URL, state.ref);
  return (
    <main style={{ background: 'var(--bg)', color: 'var(--ink-2)', minHeight: '100vh' }}>
      <section style={{ position: 'relative', overflow: 'hidden', paddingTop: 'var(--page-top)', paddingBottom: 64 }}>
        <div aria-hidden="true" style={{
          position: 'absolute', inset: '0 0 auto 0', height: 480, zIndex: -1, pointerEvents: 'none',
          background: 'radial-gradient(900px 360px at 50% 0%, color-mix(in oklab, var(--accent) 5%, transparent), transparent 70%)',
        }} />
        <div className="container">
          <header style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto' }}>
            <div style={{ ...label, color: 'var(--brand-blue-deep)' }}>Recommended by {p.displayName}</div>
            <h1 style={{ marginTop: 16, fontSize: 'clamp(34px, 4.2vw, 52px)', letterSpacing: '-0.035em', lineHeight: 1.06, color: 'var(--ink)', textWrap: 'balance' }}>
              {p.headline || 'The pool service software pros switch to.'}
            </h1>
            <p style={{ marginTop: 18, fontSize: 17, color: 'var(--ink-4)', lineHeight: 1.55, maxWidth: 580, marginLeft: 'auto', marginRight: 'auto', textWrap: 'pretty' }}>
              {p.message || 'Routes, the tech app, billing and repairs in one place, priced by your active customers, with unlimited technicians.'}
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 30, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={signup} className="btn btn-accent btn-lg" style={{ textDecoration: 'none' }}>Start your free trial<I.arrowR /></a>
              <a href="/pricing" className="btn btn-outline btn-lg" style={{ textDecoration: 'none' }}>See pricing</a>
            </div>
            <div style={{ marginTop: 22, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 14px', borderRadius: 999, background: ACCENT_SOFT, color: 'var(--ink-2)', fontSize: 13.5 }}>
              <span style={{ ...label, color: 'var(--brand-blue-deep)' }}>Code</span>
              <span className="mono" style={{ fontWeight: 600, letterSpacing: '0.06em' }}>{p.codeLabel}</span>
              <span style={{ color: 'var(--ink-4)' }}>is applied when you sign up from here</span>
            </div>
            <div className="mono" style={{ marginTop: 18, display: 'flex', gap: '6px 18px', flexWrap: 'wrap', justifyContent: 'center', fontSize: 11.5, color: 'var(--ink-5)' }}>
              <span>{PARTNER.trial.everyoneDays} days free</span>
              <span>· No credit card</span>
              <span>· Unlimited technicians</span>
              {PARTNER.perkLive && <span>· {perkLine()} with {p.displayName}’s code</span>}
            </div>
          </header>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 8, background: 'var(--bg-soft)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 16 }}>
            {FEATURES.map((f) => (
              <div key={f.t} style={{ border: '1px solid var(--line)', borderRadius: 16, padding: '24px 22px', background: 'var(--bg)' }}>
                <span style={{ display: 'inline-flex', width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', background: ACCENT_SOFT, color: 'var(--accent)' }}>{f.icon}</span>
                <h2 style={{ marginTop: 14, fontSize: 17, fontWeight: 600, color: 'var(--ink)' }}>{f.t}</h2>
                <p style={{ marginTop: 6, fontSize: 14, lineHeight: 1.55, color: 'var(--ink-4)' }}>{f.d}</p>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 28, textAlign: 'center', fontSize: 14, color: 'var(--ink-4)' }}>
            No credit card, so nothing is charged when the trial ends: to keep going, you choose a plan. <a href={signup} style={{ color: 'var(--brand-blue-deep)', textDecoration: 'underline', textUnderlineOffset: 2 }}>Start free</a>
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <p style={{ marginTop: 32, fontSize: 12.5, color: 'var(--ink-5)', lineHeight: 1.6, textAlign: 'center', maxWidth: 640, marginLeft: 'auto', marginRight: 'auto', textWrap: 'pretty' }}>
            {p.displayName} is a Poolnautics partner and is paid when a company that signs up from this page pays for a plan. It costs you nothing.
            {' '}<a href="/partners" style={{ color: 'var(--ink-3)', textDecoration: 'underline' }}>About the Partner Program</a>
          </p>
        </div>
      </section>
    </main>
  );
};

const Unavailable = ({ error }) => (
  <main style={{ background: 'var(--bg)', color: 'var(--ink-2)', minHeight: '70vh', paddingTop: 'var(--page-top)' }}>
    <div className="container" style={{ textAlign: 'center', maxWidth: 560 }}>
      <h1 style={{ fontSize: 'clamp(28px, 3.4vw, 40px)', letterSpacing: '-0.03em', color: 'var(--ink)' }}>
        {error ? 'This page didn’t load' : 'This page isn’t available'}
      </h1>
      <p style={{ marginTop: 14, fontSize: 16, color: 'var(--ink-4)', lineHeight: 1.55 }}>
        {error ? 'Check your connection and try again. You can still start your free trial.' : 'The partner link you followed isn’t active. You can still try Poolnautics free for 30 days.'}
      </p>
      <div style={{ display: 'flex', gap: 10, marginTop: 26, justifyContent: 'center', flexWrap: 'wrap' }}>
        <a href={SIGNUP_URL} className="btn btn-accent btn-lg" style={{ textDecoration: 'none' }}>Start your free trial<I.arrowR /></a>
        <a href="/" className="btn btn-outline btn-lg" style={{ textDecoration: 'none' }}>About Poolnautics</a>
      </div>
    </div>
  </main>
);

export default PartnerPage;
