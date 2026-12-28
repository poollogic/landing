// A partner's referral on this site (Partner Program Terms §5): a visit to a partner's link
// (getpoolnautics.com/with/<handle>, PartnerLink.jsx, which shows the homepage) is
// remembered on this browser for 90 days from the click, and every link from this site into the app (app.poolnautics.app) then
// carries it as ?ref=<code>&rt=<when it was clicked>. The app remembers it on its side too and
// sends it with the sign-up; the app decides who's credited (poollogic-web-app,
// routes/hono/partners/attribution.ts). A newer partner page replaces an older one. Storage
// can be refused (a private window): the page's own button still carries the code.

// VITE_APP_ORIGIN points a local preview at a local app (scripts/csp.mjs allows it); live, the app.
export const APP_ORIGIN = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_ORIGIN) || 'https://app.poolnautics.app';
/** A partner's link: getpoolnautics.com/with/<handle> (PartnerLink.jsx). Pure. */
export const isPartnerLinkPath = (p) => /^\/with\/[a-z0-9-]+\/?$/i.test(p || '');

/** The app's sign-up page. */
export const SIGNUP_URL = `${APP_ORIGIN}/signup`;
const KEY = 'pn.partnerRef';
export const LINK_DAYS = 90;
const LINK_MS = LINK_DAYS * 86_400_000;
const CODE = /^[a-z0-9]{4,16}$/;

/** A stored referral, if it's whole and inside its 90 days. Pure. */
export function readRef(raw, now = Date.now()) {
  if (!raw) return null;
  try {
    const r = JSON.parse(raw);
    if (!r || typeof r.code !== 'string' || !CODE.test(r.code) || typeof r.at !== 'number') return null;
    if (r.at > now || now - r.at >= LINK_MS) return null;
    return { code: r.code, at: r.at };
  } catch {
    return null;
  }
}

/** Remember a partner's page visit (its code, now). */
export function rememberPartner(code, now = Date.now()) {
  const c = String(code || '').toLowerCase();
  if (!CODE.test(c)) return null;
  const ref = { code: c, at: now };
  try { localStorage.setItem(KEY, JSON.stringify(ref)); } catch { /* the page's own link still carries it */ }
  return ref;
}

/** The referral remembered on this browser, if any. */
export function rememberedPartner(now = Date.now()) {
  try { return readRef(localStorage.getItem(KEY), now); } catch { return null; }
}

/**
 * An app link with the referral on it (?ref=&rt=), or the link as it was: only links into the app
 * itself (not its API or docs), and never over a ref the link already has. Pure.
 */
export function withRef(href, ref) {
  if (!ref || !href) return href;
  let url;
  try { url = new URL(href, 'https://getpoolnautics.com'); } catch { return href; }
  if (url.origin !== 'https://app.poolnautics.app' && url.origin !== APP_ORIGIN) return href;
  if (/^\/(api|docs)(\/|$)/.test(url.pathname)) return href;
  if (url.searchParams.has('ref')) return href;
  url.searchParams.set('ref', ref.code);
  url.searchParams.set('rt', String(ref.at));
  return url.toString();
}

/**
 * Every app link on the site carries the remembered referral: set on the link as it's pressed
 * (any button, so a new tab gets it too), not when the page draws, so it never changes what the
 * pre-rendered pages serve. Installed once (app.jsx).
 */
export function installPartnerLinks() {
  if (typeof document === 'undefined') return () => {};
  const onPress = (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!a) return;
    const ref = rememberedPartner();
    if (!ref) return;
    const next = withRef(a.getAttribute('href'), ref);
    if (next !== a.getAttribute('href')) a.setAttribute('href', next);
  };
  const onKey = (e) => { if (e.key === 'Enter') onPress(e); };
  document.addEventListener('pointerdown', onPress, true);
  document.addEventListener('keydown', onKey, true);
  return () => {
    document.removeEventListener('pointerdown', onPress, true);
    document.removeEventListener('keydown', onKey, true);
  };
}

/**
 * Where a partner's link sends the visitor once it has recorded them: the homepage, with the link's
 * own query (utm_… tags) but not its ?code=, which is the partner's and was recorded. Pure.
 */
export function homeFor(search) {
  const q = new URLSearchParams(search || '');
  q.delete('code');
  const rest = q.toString();
  return rest ? `/?${rest}` : '/';
}

/** Whether this browser has counted a visit to this partner's link today (one a day). */
export function countedToday(handle, now = new Date()) {
  const key = `pn.partnerVisit.${handle}`;
  const day = now.toISOString().slice(0, 10);
  try {
    if (localStorage.getItem(key) === day) return true;
    localStorage.setItem(key, day);
  } catch { /* count it: nothing to remember it by */ }
  return false;
}
