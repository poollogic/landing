// npm run snapshots -- the homepage's product pictures, made from the real product (owner's brief,
// 2026-12-05: "rendered from the real product components ... so they stay in sync with the product").
//
// The invoice a customer opens (as a computer shows it) and the invoice email live in the web app, a separate
// repo the marketing site can't import. This script runs that code with the demo data below (Beachside
// Pool Care, Kim Wexler, INV-1042) and saves what it draws into landing/snapshots/: each picture's markup
// and only the CSS rules it uses, scoped under its own class so nothing leaks into the page. The deploy
// never needs the web app; re-run this when the invoice or the email changes, and commit the result.
//
//   WEB_APP=../poollogic-web-app npm run snapshots      (a checkout of the web app, its node_modules installed)
//
// Since 2026-12-07 the homepage shows both as pictures (public/images/invoice-beachside-laptop.webp and
// autopay-invoice-email.webp), rendered at 3× from what this drew; Snapshot.jsx and landing/snapshots/
// were removed then (git history). To change either picture: restore them, re-run this, and re-render it.
//
// How: the invoice page (PublicBillingView, the real component, in its demo mode: no network, no Stripe)
// is drawn by the web app's own dev server in headless Chrome, at a desktop width. (The homepage's phone
// shows a screenshot instead: public/images/invoice-beachside.webp.) The email is built by the web app's own builder
// (buildBillingDocumentEmailHtml) and drawn the same way. Each capture keeps the CSS rules that match
// something in it, with the media queries resolved at the width it was drawn at; container queries stay.

import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = resolve(ROOT, process.env.WEB_APP || '../poollogic-web-app');
const OUT = join(ROOT, 'landing/snapshots');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (!existsSync(join(WEB, 'src/components/PublicBillingView.tsx'))) {
  console.error(`product-snapshots: no web app at ${WEB} (set WEB_APP to a checkout of it)`);
  process.exit(1);
}

// ---------- The demo data (owner's brief, Part 2 rule 5). Never a real customer's. ----------
// The billing page's emblem over its wordmark (public/images/), stacked: the invoice page crops a logo
// to 112 × 76 (object-cover), so a wide one loses its ends.
const LOGO_PATH = '/images/beachside-logo-stacked.svg';
const LOGO_DATA = `data:image/svg+xml;base64,${readFileSync(join(ROOT, 'public', LOGO_PATH)).toString('base64')}`;
const BRAND = '#2976bb'; // Beachside's blue: the billing page's invoice (--inv-blue)
const COMPANY = {
  name: 'Beachside Pool Care',
  address: '400 Marina Boulevard, Clearwater, FL 33755',
  email: 'billing@beachsidepoolcare.com',
  phone: '(727) 555-0142',
};
const CUSTOMER = {
  full_name: 'Kim Wexler', first_name: 'Kim', last_name: 'Wexler',
  service_address: '18 Lakeview Drive, Clearwater, FL, 33764',
  street_address: '18 Lakeview Drive, Clearwater, FL, 33764',
  email: 'kim.wexler@example.com',
  phone: '(727) 555-0187',
};
const LINE = {
  title: 'Weekly Pool Service - Monthly Billing',
  description: 'Water testing and balancing, surface cleaning, debris removal and an equipment check.',
  price: 160,
};

// What /api/public/billing/:id returns (the shape the web app's own demo, DemoMobileInvoice.tsx, uses).
const PORTAL_DATA = {
  transaction: {
    id: '00000000-0000-0000-0000-000000001042', type: 'invoice', amount: LINE.price, tax_rate: 0,
    processing_fee_rate: 2.9, late_fee_amount: null, late_fee_description: null, discount_amount: null,
    discount_reason: null, doc_number: 1042, expiration_date: '2026-12-20', date_issued: '2026-12-05',
    status: 'issued', approved: true, customers: CUSTOMER,
  },
  items: [{ id: 'item-1', title: LINE.title, description: LINE.description, quantity: 1, unit_price: LINE.price, total_price: LINE.price, is_taxable: false }],
  organization: {
    company_name: COMPANY.name, address: COMPANY.address, email: COMPANY.email, phone_number: COMPANY.phone,
    stripe_account_id: 'acct_demo_landing', stripe_account_country: 'US',
    branding: { color: BRAND, logoUrl: LOGO_DATA }, accept_mailed_checks: true,
  },
  card_on_file: null, pm_on_file: null, pending_ach_doc_number: null, autopay_enabled: false,
};

// The email the customer gets when it's sent (the web app's BillingDocumentEmailParams).
const EMAIL_PARAMS = {
  docLabel: 'Invoice', amountStr: '160.00', viewUrl: 'https://portal.poolnautics.app/inv-1042',
  companyName: COMPANY.name, logoUrl: null, accentColor: BRAND,
  customerName: CUSTOMER.full_name, customerEmail: CUSTOMER.email, customerPhone: CUSTOMER.phone,
  documentRef: 'INV-1042', issuedDateFormatted: 'December 5, 2026', dueDateFormatted: 'December 20, 2026',
  dueDateIso: '2026-12-20', message: null, companyPhone: COMPANY.phone, companyEmail: COMPANY.email,
  companyAddress: COMPANY.address,
  lineItems: [{ title: LINE.title, description: '', quantity: 1, unit_price: LINE.price, is_taxable: false }],
  taxRate: 0, processingFeeRate: 2.9, discountAmount: 0, discountReason: null, lateFeeAmount: 0,
  lateFeeDescription: null, isOverdue: false, isPaid: false, autopayFailed: false, declineReason: null,
  sendType: 'automated', senderName: null, autopayPromptUrl: 'https://portal.poolnautics.app/autopay',
  cardOnFileNoAutopayUrl: null, updateCardUrl: null,
};

// ---------- 1. The email's HTML, from the web app's builder ----------
const work = mkdtempSync(join(tmpdir(), 'pn-snap-'));
const emailScript = join(WEB, '.pn-snapshot-email.mts');
writeFileSync(emailScript, `import { buildBillingDocumentEmailHtml } from './src/emailTemplates/billingDocumentEmail';
process.stdout.write(buildBillingDocumentEmailHtml(${JSON.stringify(EMAIL_PARAMS)} as any));`);
let emailHtml;
try {
  emailHtml = execFileSync(join(WEB, 'node_modules/.bin/tsx'), [emailScript], { cwd: WEB, maxBuffer: 1 << 24 }).toString();
} finally { rmSync(emailScript, { force: true }); }

// ---------- 2. The invoice page, in the web app's dev server ----------
const HARNESS_HTML = '.pn-snapshot.html';
const HARNESS_TSX = 'src/.pn-snapshot.tsx';
writeFileSync(join(WEB, HARNESS_HTML), `<!doctype html><html lang="en" class="light" style="color-scheme: light"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" /></head><body><div id="root"></div>
<script type="module" src="/${HARNESS_TSX}"></script></body></html>`);
writeFileSync(join(WEB, HARNESS_TSX), `import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import './fonts.css';
import './index.css';
import { PublicBillingView } from './components/PublicBillingView';
const data = ${JSON.stringify(PORTAL_DATA)};
createRoot(document.getElementById('root')!).render(<MemoryRouter><PublicBillingView demoData={data} /></MemoryRouter>);
`);
const PORT = 5300 + Math.floor(Math.random() * 300);
// A publishable key's presence is what shows Pay now and the Stripe bar; nothing is charged or loaded with it.
const vite = spawn(join(WEB, 'node_modules/.bin/vite'), ['--port', String(PORT), '--strictPort'], {
  cwd: WEB, stdio: 'ignore', env: { ...process.env, VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_marketing_snapshot' },
});
const cleanup = () => { try { vite.kill(); } catch {} rmSync(join(WEB, HARNESS_HTML), { force: true }); rmSync(join(WEB, HARNESS_TSX), { force: true }); };
process.on('exit', cleanup);
for (let i = 0; i < 100; i++) { try { await fetch(`http://localhost:${PORT}/`); break; } catch { await sleep(200); } }

// ---------- Chrome ----------
const CDP = 9500 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${join(work, 'chrome')}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
process.on('exit', () => { try { chrome.kill(); } catch {} try { rmSync(work, { recursive: true, force: true, maxRetries: 3 }); } catch {} });
let ver; for (let i = 0; i < 50 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${CDP}/json/version`)).json(); } catch { await sleep(200); } }
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); let sid; const errors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
  else if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.split('\n')[0]); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId: sid })); });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
sid = (await send('Target.attachToTarget', { targetId, flatten: true })).result.sessionId;
await send('Runtime.enable'); await send('Page.enable');
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'evaluate failed');
  return r.result.result.value;
};

// Runs in the page: the subtree's markup and the CSS rules it uses, scoped under `scope`.
const CAPTURE = String.raw`(scope, rootSel, marks) => {
  const root = document.querySelector(rootSel);
  // Marks: a class on a part the homepage styles (the email's autopay box, its header). A class changes
  // nothing on its own.
  for (const [text, closest, cls] of marks) {
    const hit = [...root.querySelectorAll('*')].find((e) => e.children.length === 0 && e.textContent.includes(text));
    const el = hit && hit.closest(closest);
    if (!el) throw new Error('mark not found: ' + text);
    el.classList.add(cls);
  }
  const DYNAMIC = /:(hover|focus|focus-visible|focus-within|active|visited|disabled|checked|placeholder-shown|autofill)\b/;
  const matches = (sel) => {
    // Pseudo-elements and state classes don't change whether the element is there.
    const bare = sel.replace(/::?(before|after|placeholder|marker|selection|backdrop|-webkit-[\w-]+|-moz-[\w-]+|file-selector-button)\b(\([^)]*\))?/g, '').trim() || '*';
    try { return root.matches(bare) || !!root.querySelector(bare) || !!onPage(bare); } catch { return false; }
  };
  // A selector whose first part picks <html> or <body> (":root", ".light", "html.light ..."): it becomes the
  // picture's own box, which stands in for the page it was drawn on.
  const COMBINATOR = /\s*[>+~]\s*|\s+(?![^(]*\))/;
  const onPage = (sel) => {
    const first = sel.split(COMBINATOR)[0];
    if (!first) return null;
    try { return document.documentElement.matches(first) || document.body.matches(first) ? first : null; } catch { return null; }
  };
  const scopeSel = (sel) => sel.split(/,(?![^(]*\))/).map((s) => {
    s = s.trim();
    const bare = s.replace(/::?(before|after|placeholder|marker|selection|backdrop)\b/g, '');
    const first = onPage(bare);
    if (first && !(root.matches(first))) {
      const rest = s.slice(first.length);
      return '.' + scope + rest;
    }
    return '.' + scope + ' ' + s;
  }).join(', ');
  const props = []; // @property initial values, set on every element instead (as Tailwind's own fallback does)
  const SPLIT = /,(?![^(]*\))/;
  // A nested rule's selector, with its parent's put in for "&" (Tailwind 4 nests its variants).
  const resolve = (child, parent) => child.split(SPLIT).map((c) => {
    c = c.trim();
    const p = parent.includes(',') ? ':is(' + parent + ')' : parent;
    return c.includes('&') ? c.replace(/&/g, p) : p + ' ' + c;
  }).join(', ');
  const wrap = (wrappers, text) => wrappers.reduceRight((t, w) => w + '{' + t + '}', text) + '\n';
  const walk = (rules, parent, wrappers) => {
    let out = '';
    for (const r of rules) {
      const kind = r.constructor.name;
      if (kind === 'CSSStyleRule') {
        const full = parent ? resolve(r.selectorText, parent) : r.selectorText;
        const keep = full.split(SPLIT).map((x) => x.trim()).filter((x) => !DYNAMIC.test(x) && matches(x));
        if (!keep.length) continue;
        const sel = keep.join(', ');
        if (r.style.cssText) out += wrap(wrappers, scopeSel(sel) + '{' + r.style.cssText + '}');
        if (r.cssRules && r.cssRules.length) out += walk(r.cssRules, sel, wrappers);
      } else if (kind === 'CSSNestedDeclarations') {
        if (parent && r.style.cssText) out += wrap(wrappers, scopeSel(parent) + '{' + r.style.cssText + '}');
      } else if (kind === 'CSSMediaRule') {
        // Resolved at the width it was drawn at: the picture keeps that layout wherever it's shown.
        if (matchMedia(r.conditionText).matches) out += walk(r.cssRules, parent, wrappers);
      } else if (kind === 'CSSContainerRule' || kind === 'CSSSupportsRule') {
        out += walk(r.cssRules, parent, [...wrappers, (kind === 'CSSContainerRule' ? '@container ' : '@supports ') + r.conditionText]);
      } else if (kind === 'CSSLayerBlockRule') {
        out += walk(r.cssRules, parent, wrappers);
      } else if (kind === 'CSSPropertyRule') {
        if (r.initialValue != null) props.push(r.name + ':' + r.initialValue);
      }
      // @keyframes, @font-face (the site has Inter), @layer statements: not needed by a still picture.
    }
    return out;
  };
  let css = '';
  for (const sh of document.styleSheets) { try { css += walk(sh.cssRules, null, []); } catch {} }
  if (props.length) css = '.' + scope + ', .' + scope + ' *, .' + scope + ' ::before, .' + scope + ' ::after{' + props.join(';') + '}\n' + css;
  const DROP = 'script, noscript, iframe, link, style, template';
  const clone = root.cloneNode(true);
  clone.querySelectorAll(DROP).forEach((n) => n.remove());
  // Inline custom properties set on <html> and <body> by script (the company's accent colour).
  const vars = document.documentElement.style.cssText + ';' + document.body.style.cssText;
  const r = root.getBoundingClientRect();
  const kept = [...root.querySelectorAll('*')].filter((e) => !e.closest(DROP));
  const rects = [root, ...kept].map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; });
  // Animated parts are frozen where the animation left them (the padlock's ring ends invisible): the
  // picture has no @keyframes, and an animation that names a missing one would show its first state.
  const copies = [...clone.querySelectorAll('*')];
  kept.forEach((e, i) => {
    const cs = getComputedStyle(e);
    if (cs.animationName === 'none' || !copies[i]) return;
    const st = copies[i].style;
    st.removeProperty('animation');
    st.setProperty('animation', 'none');
    st.setProperty('opacity', cs.opacity);
    st.setProperty('transform', cs.transform);
  });
  // A picture, not a page: no headings in the page's outline (each becomes a <div> with the same classes
  // and styles: the picture's own CSS styles them by class), no links to follow, no ids to clash with
  // the page's (or the other pictures').
  for (const h of [...clone.querySelectorAll('h1, h2, h3, h4, h5, h6')]) {
    const d = document.createElement('div');
    for (const a of h.attributes) d.setAttribute(a.name, a.value);
    d.append(...h.childNodes);
    h.replaceWith(d);
  }
  // An id something inside refers to (an SVG gradient's url(#…)) is kept, renamed for this picture.
  const all = [clone, ...clone.querySelectorAll('*')];
  const markup = clone.outerHTML;
  for (const e of all) {
    if (e.tagName === 'A') e.removeAttribute('href');
    e.removeAttribute('tabindex');
    if (!e.id) continue;
    const ref = new RegExp('#' + e.id.replace(/[^\w-]/g, '\\$&') + '\\b');
    if (!ref.test(markup)) { e.removeAttribute('id'); continue; }
    const to = scope + '-' + e.id;
    for (const x of all) for (const a of [...x.attributes]) if (a.value.includes('#' + e.id)) x.setAttribute(a.name, a.value.split('#' + e.id).join('#' + to));
    e.id = to;
  }
  // <body> can't sit inside the page's markup: it becomes a <div> carrying its attributes.
  let html = clone.outerHTML;
  if (root === document.body) html = '<div' + [...root.attributes].map((a) => ' ' + a.name + '="' + a.value.replace(/"/g, '&quot;') + '"').join('') + '>' + clone.innerHTML + '</div>';
  return { rects, html, css, vars, width: Math.round(r.width), height: Math.round(r.height), vw: innerWidth, vh: innerHeight, count: clone.getElementsByTagName('*').length + 1 };
}`;

async function capture({ url, width, height, rootSel, scope, marks = [] }) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.navigate', { url });
  await sleep(2500);
  await ev('document.fonts.ready.then(() => 1)');
  if (process.env.SNAP_DEBUG) { // a screenshot of the live page, to compare the capture with
    const { result } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    writeFileSync(join(process.env.SNAP_DEBUG, `${scope}.png`), Buffer.from(result.data, 'base64'));
  }
  return ev(`(${CAPTURE})(${JSON.stringify(scope)}, ${JSON.stringify(rootSel)}, ${JSON.stringify(marks)})`);
}

// The check: the saved picture, drawn alone at the same size, must put every element where the live page
// did (within 1px). Reports the first few that don't.
async function verify(snap, scope, css, html, width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Page.navigate', { url: 'about:blank' });
  await sleep(300);
  const doc = `<!doctype html><html><head><style>@font-face{font-family:Inter;src:url(${JSON.stringify(SITE_INTER)}) format('woff2');font-weight:100 900}body{margin:0}</style><style>${css}</style></head><body><div class="${scope}" style="width:${width}px">${html}</div></body></html>`;
  await ev(`document.open(); document.write(${JSON.stringify(doc)}); document.close(); 1`);
  await sleep(800);
  await ev('document.fonts.ready.then(() => 1)');
  const got = await ev(`(() => { const root = document.querySelector('.${scope}').firstElementChild; return [root, ...root.querySelectorAll('*')].map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), (e.getAttribute('class') || e.tagName).slice(0, 70)]; }); })()`);
  const bad = [];
  snap.rects.forEach((r, i) => { const g = got[i]; if (!g || r.some((v, k) => Math.abs(v - g[k]) > 1)) bad.push({ i, live: r, saved: g }); });
  return bad;
}
const SITE_INTER = 'data:font/woff2;base64,' + readFileSync(join(ROOT, 'public/fonts/Inter-latin.woff2')).toString('base64');

const portal = `http://localhost:${PORT}/${HARNESS_HTML}`;
const desktop = await capture({ url: portal, width: 1440, height: 1100, rootSel: '#root', scope: 'pn-inv-d' });
writeFileSync(join(work, 'email.html'), emailHtml);
const email = await capture({
  url: 'file://' + join(work, 'email.html'), width: 390, height: 900, rootSel: 'body', scope: 'pn-mail',
  // The homepage styles these (autopay.css): the autopay box (a glow, one row), the card's header and the
  // cell around the card (less space above, in the phone only).
  marks: [
    ['Set up autopay', 'table', 'pn-autopay-box'],
    ['Beachside Pool Care', 'td', 'pn-mail-head'],
    ['Beachside Pool Care', 'td:has(> table)', 'pn-mail-outer'],
  ],
});

// Custom properties nothing reads (the web app's whole palette and type scale come with :root): dropped,
// over and over, since one variable can be the only reader of another.
function prune(css, html) {
  const DECL = /(^|[{;])\s*(--[\w-]+)\s*:[^;{}]*(?=[;}])/g;
  for (;;) {
    const used = new Set([...(css + html).matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
    const next = css.replace(DECL, (m, lead, name) => (used.has(name) ? m : lead)).replace(/;\s*;/g, ';').replace(/\{\s*;\s*/g, '{');
    if (next === css) return css.replace(/^[^{}\n@]+\{\s*\}\n/gm, '');
    css = next;
  }
}

// ---------- Save ----------
mkdirSync(OUT, { recursive: true });
const header = (what) => `/* Generated by scripts/product-snapshots.mjs from the web app's ${what}. Don't edit: re-run it. */\n`;
const fix = (s) => s.split(LOGO_DATA).join(LOGO_PATH);
for (const [name, snap, what] of [['invoice-desktop', desktop, 'PublicBillingView at 1440px'], ['invoice-email', email, 'invoice email (buildBillingDocumentEmailHtml)']]) {
  const scope = { 'invoice-desktop': 'pn-inv-d', 'invoice-email': 'pn-mail' }[name];
  // Last, as on the page: what script set on <html> (the company's colour) beats the stylesheet's defaults.
  // Viewport units become the pixels they were at the capture's size: shown in a phone on a wide page,
  // 4vw would otherwise be 4% of that page.
  const vp = { vw: snap.vw / 100, vh: snap.vh / 100 };
  const px = (t) => t.replace(/(-?\d*\.?\d+)(d|s|l)?(vw|vh)\b/g, (_, n, _k, u) => `${+(n * vp[u]).toFixed(2)}px`);
  const css = header(what) + prune(px(snap.css + (snap.vars.replace(/;/g, '').trim() ? `.${scope}{${snap.vars}}\n` : '')), snap.html);
  writeFileSync(join(OUT, `${name}.css`), css);
  // The markup as a module (a string), so it loads with the code that shows it, not in the page's HTML.
  writeFileSync(join(OUT, `${name}.js`), `${header(what).replace('/*', '//').replace(' */', '')}export const SIZE = ${JSON.stringify({ width: snap.width, height: snap.height })};\nexport default ${JSON.stringify(fix(snap.html))};\n`);
  console.log(`${name}: ${snap.width}×${snap.height}, ${snap.count} elements, markup ${(fix(snap.html).length / 1024).toFixed(1)} KB, CSS ${(css.length / 1024).toFixed(1)} KB`);
  const bad = await verify(snap, scope, css.split(LOGO_PATH).join(LOGO_DATA), snap.html, snap.vw, snap.vh);
  console.log(bad.length ? `  ✗ ${bad.length} of ${snap.rects.length} elements out of place, first: ${bad.slice(0, 6).map((b) => `#${b.i} ${JSON.stringify(b.live)} → ${JSON.stringify(b.saved)}`).join('\n    ')}` : `  ✓ every element where the live page put it`);
}
if (errors.length) console.log('page errors:', errors.join(' | '));
ws.close();
process.exit(0);
