import React, { useEffect } from 'react';
import { APP_ORIGIN, countedToday, homeFor, rememberPartner } from '../landing/partners/partnerRef.js';

// /with/<handle>: a partner's link (Partner Program Terms §3). It records the partner and opens the
// homepage (owner, 2026-12-28: "that link should take them to the normal poolnautics landing page and
// just record the partner that sent them"). The partner's code comes from the app
// (GET /api/public/partners/<handle>; ?code=<code> for one of their other codes, one per video) and is
// remembered on this browser for 90 days (landing/partners/partnerRef.js), so a sign-up from any page of
// the site after it is theirs; the visit is counted once a day. Then the homepage, with the link's other
// query (utm_… tags) kept. A link that's paused, ended or unknown, or an app that hasn't answered within
// WAIT_MS, records nothing and still goes home: a visitor never waits on us or lands on an error.

const WAIT_MS = 3000;

const handleOf = (path) => decodeURIComponent((path.match(/^\/with\/([^/?#]+)/) || [])[1] || '').toLowerCase();

const PartnerPage = ({ path }) => {
  const handle = handleOf(path ?? (typeof window !== 'undefined' ? window.location.pathname : ''));

  useEffect(() => {
    let left = false;
    const home = () => {
      if (left) return;
      left = true;
      window.location.replace(homeFor(window.location.search));
    };
    const timer = window.setTimeout(home, WAIT_MS);
    const code = new URLSearchParams(window.location.search).get('code') || '';
    fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}${code ? `?code=${encodeURIComponent(code)}` : ''}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (left || !p?.available) return;
        rememberPartner(p.code);
        if (!countedToday(handle)) {
          // keepalive: it finishes after the page has moved on.
          fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}/visit`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: p.code }), keepalive: true,
          }).catch(() => {});
        }
      })
      .catch(() => {})
      .finally(() => { window.clearTimeout(timer); home(); });
    return () => window.clearTimeout(timer);
  }, [handle]);

  return <main style={{ minHeight: '70vh', background: 'var(--bg)' }} aria-busy="true" />;
};

export default PartnerPage;
