import { useEffect } from 'react';
import { APP_ORIGIN, countedToday, homeFor, rememberPartner } from './partnerRef.js';

// getpoolnautics.com/with/<handle>: a partner's link (Partner Program Terms §3). The visitor gets the
// homepage itself, from its first frame (public/_redirects serves the homepage's pre-rendered page at
// /with/*, and main.jsx hydrates it as the homepage; owner, 2026-12-28: "that link should take them to the
// normal poolnautics landing page and just record the partner that sent them", without the light page
// that flashed before the dark homepage). This draws nothing: it puts the homepage's own address in the bar
// (the link's utm tags kept, its ?code= dropped) and records the partner behind it. Their code comes from
// the app (GET /api/public/partners/<handle>; ?code=<code> for one of their other codes, one per video) and
// is remembered on this browser for 90 days (partnerRef.js), so a sign-up from any page of the site after
// it is theirs; the visit is counted once a day. A paused, ended or unknown link, or an app that doesn't
// answer, records nothing: the visitor has the homepage either way.

const handleOf = (path) => decodeURIComponent((path.match(/^\/with\/([^/?#]+)/) || [])[1] || '').toLowerCase();

export function PartnerLink({ path }) {
  const handle = handleOf(path);
  useEffect(() => {
    const { search, hash } = window.location;
    window.history.replaceState(window.history.state, '', `${homeFor(search)}${hash}`);
    const code = new URLSearchParams(search).get('code') || '';
    fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}${code ? `?code=${encodeURIComponent(code)}` : ''}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (!p?.available) return;
        rememberPartner(p.code);
        if (!countedToday(handle)) {
          fetch(`${APP_ORIGIN}/api/public/partners/${encodeURIComponent(handle)}/visit`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: p.code }), keepalive: true,
          }).catch(() => {});
        }
      })
      .catch(() => {});
  }, [handle]);
  return null;
}
