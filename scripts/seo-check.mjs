#!/usr/bin/env node
/* SEO guardrails for the homepage hero and /ai-and-automations (see CLAUDE.md → "SEO guardrails"). The hero
   (<section class="hero">) of each route in ROUTES is held to these rules, its code and its behaviour in the
   browser; on pre-rendered routes the served HTML must also carry the whole page's text. Widen SOURCE /
   ROUTES when more of the site should be covered.
   Run after `npm run build`:  npm run check:seo
   Exits 1 if a rule is broken, so CI stops before deploying.

   1. Crawlable text   – the served HTML must carry a title and description. A route with strictStatic (it's
                         pre-rendered, entry-server.jsx) must also carry its <h1>, every <h2> the page shows
                         in the browser, its canonical URL and its JSON-LD; for the rest that's a warning until
                         they're pre-rendered too. In a real browser the hero must show a non-empty <h1> quickly.
   2. Asset weight     – no PNG/JPEG/GIF in the hero code; <img>/<video> must be WebP/AVIF/SVG, lazy-loaded
                         unless marked high priority, and sized; no imported image over the budget.
   3. Layout shift     – load / in headless Chrome (desktop + phone):
                         a) the hero's key elements (headline, copy, button, dashboard preview) must sit in the
                            same layout position and size once fonts and lazy parts have loaded as at first
                            render (±2px). Measured on layout boxes, so transform-based animation is fine.
                         b) scroll through the hero; Google's CLS metric for anything inside it must stay
                            under the budget. (Chrome doesn't report every shift, which is why (a) exists.)
                         Page errors and console errors (hydration mismatches among them) fail too.

   Needs Node 22+ (global WebSocket) and Chrome (CHROME_PATH, or the usual install locations). */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { createServer } from 'node:net';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');

/* ---------- Settings ---------- */
const HERO = 'section.hero'; // a route's hero (its own `hero` overrides), including its product mockup
const HEROES = 'section.hero, section.pr-hero, section.rf-hero, main > header, main > div > header, main > section:first-of-type'; // every route's, for the layout-shift observer
// html: the file the server sends for the route. stable: hero elements that must not move or resize after
// first render. strictStatic: the served HTML must carry the page's text (a pre-rendered route).
const ROUTES = [
  // The homepage: pre-rendered (its dashboard preview is .mockup-holder)
  { path: '/', html: 'index.html', strictStatic: true, jsonLd: ['Organization', 'WebSite', 'SoftwareApplication', 'FAQPage'], stable: ['.hero-title', '.hero-sub', '.hero-actions', '.hero-ticks', '.mockup-holder'] },
  // AI, automations and integrations: pre-rendered (its hero's visual is the toast stack's box, .ai-toasts).
  { path: '/ai-and-automations', html: 'ai-and-automations.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], stable: ['.hero-title', '.hero-sub', '.ai-hero-actions', '.ai-hero-small', '.ai-toasts'] },
  // The Claude connector (pages/claude.jsx): pre-rendered, its own copy of the AI page's hero (landing/claude/hero/, ch- classes).
  { path: '/claude', html: 'claude.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], stable: ['.hero-eyebrow', '.hero-title', '.hero-sub', '.ch-cta-row', '.hero-fine', '.ch-chat'] },
  // Pricing: pre-rendered, with its plans and FAQ as structured data. Its hero is the heading block.
  { path: '/pricing', html: 'pricing.html', strictStatic: true, jsonLd: ['WebPage', 'SoftwareApplication', 'BreadcrumbList', 'FAQPage'], hero: 'section.pr-hero', stable: ['#pricing-heading', '.section-sub'] },
  // Requests, diagnostics and work orders: pre-rendered. Its FAQ and
  // breadcrumbs are structured data; its screenshots are PhoneFrame / BrowserFrame (landing/workflow).
  // The rest of the indexable pages, pre-rendered too. Contact's hero is the homepage kind (.hero); the
  // others' is their heading block.
  { path: '/contact', html: 'contact.html', strictStatic: true, stable: ['.ct-eyebrow', '#contact-heading', '.hero-sub'] },
  // The technician app (pages/tech-app.jsx, landing/tech-app/): a dark hero with three CSS phones (.tap-trio).
  { path: '/tech-app', html: 'tech-app.html', strictStatic: true, jsonLd: ['MobileApplication', 'FAQPage'], hero: 'main > section:first-of-type', stable: ['h1', '.tap-sub', '.tap-actions', '.tap-fine', '.tap-trio'] },
  { path: '/partners', html: 'partners.html', strictStatic: true, hero: 'main > section:first-of-type', stable: ['h1'] },
  { path: '/partners/kit', html: 'partners/kit.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/partners/terms', html: 'partners/terms.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/terms', html: 'terms.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/privacy', html: 'privacy.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/technician-terms', html: 'technician-terms.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/delete-account', html: 'delete-account.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  // Recurring billing (pages/billing.jsx): pre-rendered, the AI page's hero as one centred column (its
  // billing calendar is .bc-panel, its payout card .bh-payout). Its page, breadcrumbs and FAQ are structured data.
  { path: '/pool-service-billing', html: 'pool-service-billing.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], stable: ['.hero-eyebrow', '.hero-title', '.hero-sub', '.ai-cta-row', '.bc-panel', '.bh-payout'] },
  { path: '/pool-route-software', html: 'pool-route-software.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], stable: ['.hero-eyebrow', '.hero-title', '.hero-sub', '.ai-cta-row', '.hero-fine', '.rb-panel'] },
  // Mileage tracking (pages/mileage-tracking.jsx): pre-rendered, the AI page's light hero with its route card.
  { path: '/pool-service-mileage-tracking', html: 'pool-service-mileage-tracking.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList'], stable: ['.hero-title', '.hero-sub', '.fp-hero-cta', '.fp-notes', '.mtk-route'] },
  // Fleet management (pages/fleet-management.jsx): pre-rendered, the mileage page's sibling, with its Fleet card.
  // The guides' index (pages/guides.jsx): a light hero with the dark "Browse by topic" card, then a section per topic.
  // Its h1 starts with the one word "Guides" (the owner's), so it's allowed a shorter one than the check's usual 10 characters.
  { path: '/guides', html: 'guides.html', h1Min: 5, strictStatic: true, jsonLd: ['CollectionPage', 'BreadcrumbList'], hero: 'header.gx-hero', stable: ['.gx-eyebrow', 'h1', '.gx-lede', '.gx-index'] },
  // The first guide (pages/guide-raise-prices.jsx): pre-rendered, a light article hero (header.gd-hero).
  { path: '/guides/how-to-raise-prices', html: 'guides/how-to-raise-prices.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.gd-vis'] },
  // The second and third guides (pages/guide-start-business.jsx, pages/guide-choose-software.jsx): the first one's template.
  { path: '/guides/how-to-start-a-pool-cleaning-business', html: 'guides/how-to-start-a-pool-cleaning-business.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.gd-vis'] },
  // Its hero is the homepage's dark kind since the scorecard brief (2026-12-08); its visual is the scorecard PDF's preview (.sc-pdf).
  { path: '/guides/how-to-choose-pool-service-software', html: 'guides/how-to-choose-pool-service-software.html', strictStatic: true, jsonLd: ['Article', 'FAQPage', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.sc-pdf'] },
  // The fourth guide (pages/guide-chemicals.jsx): the same template, with its own hero card.
  // Since 2026-12-07 its hero has no eyebrow or chips: a label and two buttons ("Start with your version") under the lede.
  { path: '/guides/how-to-find-out-if-a-pool-tech-is-stealing-chemicals', html: 'guides/how-to-find-out-if-a-pool-tech-is-stealing-chemicals.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['h1', '.gd-lede', '.gd-start', '.gd-pick', '.gd-byline', '.gd-vis'] },
  // The fifth guide (pages/guide-stabilizer.jsx): the same template, a chart panel (.hx) in place of the hero cards.
  { path: '/guides/pool-stabilizer-cyanuric-acid', html: 'guides/pool-stabilizer-cyanuric-acid.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.hx'] },
  // The sixth guide (pages/guide-phosphates.jsx): the same template, a dial panel (.px) in place of the hero cards.
  { path: '/guides/phosphates-in-pool', html: 'guides/phosphates-in-pool.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.px'] },
  // The seventh guide (pages/guide-route.jsx): the same template, a price range card (.rx) in place of the hero cards.
  { path: '/guides/buying-a-pool-route', html: 'guides/buying-a-pool-route.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.rx'] },
  // The eighth guide (pages/guide-ph.jsx): the stabilizer guide's template, a pH colour scale (.phx) in the hero, and an FAQPage.
  { path: '/guides/pool-ph', html: 'guides/pool-ph.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.phx'] },
  // The ninth guide (pages/guide-alkalinity.jsx): the pH guide's template, a "your pH over a week" card (.akx) in the hero, and an FAQPage.
  { path: '/guides/pool-alkalinity', html: 'guides/pool-alkalinity.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.akx'] },
  // The tenth guide (pages/guide-green-pool.jsx): the pH guide's template, a green pool illustration (.gpx) in the hero, and an FAQPage.
  { path: '/guides/green-pool', html: 'guides/green-pool.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.gpx'] },
  // The eleventh guide (pages/guide-shock.jsx): the same template, a shock calculator (.shk) in the hero, and an FAQPage.
  { path: '/guides/how-to-shock-a-pool', html: 'guides/how-to-shock-a-pool.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.shk'] },
  // The twelfth guide (pages/guide-cloudy-pool.jsx): the same template, a cloudy pool illustration (.cpx) in the hero, and an FAQPage.
  { path: '/guides/cloudy-pool-water', html: 'guides/cloudy-pool-water.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.cpx'] },
  // The thirteenth guide (pages/guide-mustard.jsx): the same template, a pool corner illustration (.mpx) in the hero, and an FAQPage.
  { path: '/guides/mustard-algae', html: 'guides/mustard-algae.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.mpx'] },
  // The fourteenth guide (pages/guide-cpo.jsx): the same template, the "How you get certified" card (.cpo-card) in the hero, and an FAQPage.
  { path: '/guides/cpo-certification', html: 'guides/cpo-certification.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.cpo-card'] },
  // The fifteenth guide (pages/guide-salt.jsx): the same template, the output card (.so-card) in the hero, an FAQPage and a HowTo.
  { path: '/guides/how-to-adjust-a-salt-chlorine-generator', html: 'guides/how-to-adjust-a-salt-chlorine-generator.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage', 'HowTo'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.so-card'] },
  // The sixteenth guide (pages/guide-free-total.jsx): the same template, the two-pool card (.ft-card) in the hero, an FAQPage.
  { path: '/guides/free-chlorine-vs-total-chlorine', html: 'guides/free-chlorine-vs-total-chlorine.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.ft-card'] },
  // The seventeenth guide (pages/guide-smell.jsx): the same template, the myth-and-truth card (.smc-card) in the hero, an FAQPage and a HowTo.
  { path: '/guides/why-does-my-pool-smell-like-chlorine', html: 'guides/why-does-my-pool-smell-like-chlorine.html', strictStatic: true, jsonLd: ['Article', 'BreadcrumbList', 'FAQPage', 'HowTo'], hero: 'header.gd-hero', stable: ['.gd-eyebrow', 'h1', '.gd-lede', '.gd-in', '.smc-card'] },
  // The tools (pages/tools.jsx, pages/tool-pool-volume.jsx): the page top is the back link, h1, one line and, on the
  // calculator, the calculator itself; a WebApplication and an FAQPage.
  { path: '/tools', html: 'tools.html', strictStatic: true, jsonLd: ['CollectionPage', 'BreadcrumbList'], hero: 'main > section.tix-top', stable: ['h1', '.tix-lede', '.tix-feature', '.tix-cards'] },
  // The pool calculator widgets (pages/tool-widget*.jsx): the builder's boxes in the first screen.
  { path: '/tools/pool-calculator-widget', html: 'tools/pool-calculator-widget.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'main > section.cw-top', stable: ['.cw-backlink', 'h1', '.cw-lede', '.cw-col:first-child .cw-box'] },
  { path: '/tools/pool-volume-calculator-widget', html: 'tools/pool-volume-calculator-widget.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'main > section.wp-top', stable: ['.wp-backlink', 'h1', '.wp-lede', '.wp-col:first-child .wp-box'] },
  { path: '/tools/pool-stabilizer-calculator-widget', html: 'tools/pool-stabilizer-calculator-widget.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'main > section.wp-top', stable: ['.wp-backlink', 'h1', '.wp-lede', '.wp-col:first-child .wp-box'] },
  { path: '/tools/pool-shock-calculator-widget', html: 'tools/pool-shock-calculator-widget.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'main > section.wp-top', stable: ['.wp-backlink', 'h1', '.wp-lede', '.wp-col:first-child .wp-box'] },
  { path: '/tools/pool-volume-calculator', html: 'tools/pool-volume-calculator.html', strictStatic: true, jsonLd: ['WebApplication', 'FAQPage', 'BreadcrumbList'], hero: 'main > section.tl-top', stable: ['.tl-back', 'h1', '.pv-card'] },
  // The stabilizer calculator (pages/tool-stabilizer.jsx): written apart from the volume calculator, the same checks.
  { path: '/tools/pool-stabilizer-calculator', html: 'tools/pool-stabilizer-calculator.html', strictStatic: true, jsonLd: ['WebApplication', 'FAQPage', 'BreadcrumbList'], hero: 'main > section.cy-top', stable: ['.cy-back', 'h1', '.cy-card'] },
  // The chlorine calculator (pages/tool-chlorine.jsx): written apart from the other tools, the same checks.
  { path: '/tools/pool-chlorine-calculator', html: 'tools/pool-chlorine-calculator.html', strictStatic: true, jsonLd: ['WebApplication', 'FAQPage', 'BreadcrumbList'], hero: 'main > section.clc-top', stable: ['.clc-back', 'h1', '.clc-card'] },
  // The chlorine level tool (pages/tool-chlorine-level.jsx): written apart from the other tools, the same checks.
  { path: '/tools/pool-chlorine-level', html: 'tools/pool-chlorine-level.html', strictStatic: true, jsonLd: ['WebApplication', 'FAQPage', 'BreadcrumbList'], hero: 'main > section.lvl-top', stable: ['.lvl-back', 'h1', '.lvl-card'] },
  // Raising prices (pages/price-increases.jsx): pre-rendered, the billing page's dark hero without buttons.
  { path: '/pool-service-price-increases', html: 'pool-service-price-increases.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList'], stable: ['.hero-eyebrow', '.hero-title', '.hero-sub', '.pr-open', '.pr-stage'] },
  { path: '/pool-service-fleet-management', html: 'pool-service-fleet-management.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList'], stable: ['.hero-title', '.hero-sub', '.fp-hero-cta', '.fp-notes', '.flt-fo'] },
  // Switching from other pool software (pages/switch-software.jsx): pre-rendered, the billing page's hero in a
  // light theme, with the homepage's import demo (phones: the compact import card, #hd).
  { path: '/switch-pool-service-software', html: 'switch-pool-service-software.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], stable: ['.hero-eyebrow', '.hero-title', '.hero-sub', '.ai-cta-row', '.hero-fine', '.sw-hero-visual'] },
  // The QuickBooks Online integration (pages/quickbooks.jsx): pre-rendered, /partners' light hero with a sync
  // window built in HTML (its pills change words inside fixed columns, so nothing moves).
  { path: '/pool-service-software-quickbooks-integration', html: 'pool-service-software-quickbooks-integration.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'main > section:first-of-type', stable: ['h1', '.pt-hero-intro', '.pt-hero-actions', '.pt-hero-checks', '.qb-window'] },
  // The giveaway (pages/giveaway.jsx): a dark hero with the "next winner" panel (.gw-panel), whose count rises once
  // the numbers arrive (its bar slides; the panel keeps its size). Its official rules use the legal pages' layout.
  { path: '/free-pool-service-software', html: 'free-pool-service-software.html', strictStatic: true, jsonLd: ['WebPage', 'BreadcrumbList', 'FAQPage'], hero: 'section.gw-hero', stable: ['h1', '.gw-hero-sub', '.gw-trial-btn', '.gw-checks', '.gw-panel'] },
  { path: '/giveaway/rules', html: 'giveaway/rules.html', strictStatic: true, hero: 'main header', stable: ['h1'] },
  { path: '/workflow', html: 'workflow.html', strictStatic: true, jsonLd: ['BreadcrumbList', 'FAQPage'], hero: 'section.rf-hero', stable: ['.rf-hero-eyebrow', '.rf-hero-title', '.rf-hero-sub', '.rf-hero-checks', '.rf-hero-actions', '.rf-hero-visual'] },
];
const SOURCE = ['landing/Hero.jsx', 'landing/hero.css', 'landing/HeroPhoneDash.jsx', 'landing/useHeroToastAnchor.js', 'landing/preview', 'pages/ai-integrations.jsx', 'landing/ai', 'pages/claude.jsx', 'landing/claude', 'pages/pricing.jsx', 'pages/workflow.jsx', 'landing/workflow', 'pages/billing.jsx', 'landing/billing-page', 'pages/route-software.jsx', 'landing/route-page', 'pages/mileage-tracking.jsx', 'landing/mileage-page', 'pages/fleet-management.jsx', 'landing/fleet-page', 'pages/price-increases.jsx', 'landing/price-page', 'pages/guides.jsx', 'pages/guide-raise-prices.jsx', 'pages/guide-start-business.jsx', 'pages/guide-choose-software.jsx', 'landing/guides', 'pages/switch-software.jsx', 'landing/switch-page', 'pages/quickbooks.jsx', 'landing/quickbooks-page', 'landing/brands', 'pages/giveaway.jsx', 'landing/giveaway', 'landing/feature-page', 'pages/tech-app.jsx', 'landing/tech-app', 'landing/AppStoreBadge.jsx']; // the heroes' own code (and the App Store badge, in /tech-app's)
const IMAGE_BUDGET_KB = 150; // any image file imported by the hero code
const STABLE_TOLERANCE_PX = 2;
const CLS_BUDGET = 0.01; // we hold the new pages at zero; Google's "good" line is 0.1
const H1_BUDGET_MS = 4000; // a rendered, non-empty <h1> must exist by then (headless, no throttling)
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false },
  { name: 'phone', width: 390, height: 844, deviceScaleFactor: 3, mobile: true },
];

const failures = [];
const warnings = [];
const fail = (rule, msg) => failures.push(`[${rule}] ${msg}`);
const warn = (rule, msg) => warnings.push(`[${rule}] ${msg}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 1 + 2: static checks ---------- */
function filesUnder(p) {
  const abs = join(ROOT, p);
  if (!existsSync(abs)) return [];
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs, { recursive: true }).map((f) => join(abs, f)).filter((f) => statSync(f).isFile());
}

function checkSource() {
  const RASTER = /\.(png|jpe?g|gif|bmp|tiff?)\b/i;
  for (const file of SOURCE.flatMap(filesUnder).filter((f) => /\.(jsx?|tsx?|css|html)$/.test(f))) {
    const rel = relative(ROOT, file);
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (RASTER.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)) fail('asset weight', `${rel}:${i + 1} references a PNG/JPEG/GIF – export it as WebP or AVIF (or build it in SVG/CSS)`);
    });
    // Each <img …> / <video …> tag: sized, lazy unless explicitly high priority
    const src = lines.join('\n');
    for (const m of src.matchAll(/<(img|video)\b[^>]*?\/?>/gs)) {
      const tag = m[0], line = src.slice(0, m.index).split('\n').length;
      const where = `${rel}:${line} <${m[1]}>`;
      if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) fail('layout shift', `${where} needs width and height so the browser reserves its space`);
      const priority = /fetch[pP]riority=["{]?["']?high/.test(tag);
      if (!priority && !/loading=["{]?["']?lazy/.test(tag)) fail('asset weight', `${where} needs loading="lazy" (or fetchPriority="high" if it is in the first screen)`);
      const srcAttr = tag.match(/\bsrc=["{]["'`]?([^"'`}\s]+)/);
      if (srcAttr && !/\.(webp|avif|svg|mp4|webm)\b/i.test(srcAttr[1]) && !/^\{?[a-zA-Z_$]/.test(srcAttr[1])) fail('asset weight', `${where} uses ${srcAttr[1]} – use WebP/AVIF/SVG`);
    }
  }
}

function checkImportedImages() {
  // Image files the hero code imports (import x from './y.webp' or new URL('./y.avif', …))
  for (const file of SOURCE.flatMap(filesUnder).filter((f) => /\.(jsx?|tsx?)$/.test(f))) {
    const rel = relative(ROOT, file);
    for (const m of readFileSync(file, 'utf8').matchAll(/['"](\.{1,2}\/[^'"]+\.(?:webp|avif|svg|png|jpe?g|gif))['"]/gi)) {
      const img = join(file, '..', m[1]);
      if (!existsSync(img)) continue;
      const kb = statSync(img).size / 1024;
      if (kb > IMAGE_BUDGET_KB) fail('asset weight', `${rel} imports ${relative(ROOT, img)} – ${kb.toFixed(0)} KB (budget ${IMAGE_BUDGET_KB} KB)`);
    }
  }
}

const ORIGIN = 'https://getpoolnautics.com';
const textOf = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const servedHeadings = {}; // route → the <h1>/<h2> texts in the served HTML, compared with the browser's below

function checkServedHtml(route) {
  const file = join(DIST, route.html);
  const rel = `dist/${route.html}`;
  if (!existsSync(file)) { fail('crawlable text', `${rel} is missing – run \`npm run build\` first`); return; }
  const html = readFileSync(file, 'utf8');
  if (!/<title>[^<]{10,}<\/title>/.test(html)) fail('crawlable text', `${rel} has no real <title>`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) fail('crawlable text', `${rel} has no meta description`);
  // #root, which a pre-rendered page marks with its route (main.jsx only hydrates its own).
  const open = html.match(/<div id="root"(?: data-prerendered="([^"]*)")?>/);
  const root = open ? html.slice(open.index + open[0].length, html.lastIndexOf('</div>', html.lastIndexOf('</body>'))) : '';
  if (route.strictStatic && open && open[1] !== route.path) fail('crawlable text', `${rel}: #root is marked for ${open[1] ?? 'no route'}, not ${route.path}, so the browser won't hydrate it`);
  const hasCopy = /<h1[\s>]/.test(root) && textOf(root).length > 200;
  if (!hasCopy) {
    const msg = `${route.path}: the HTML the server sends has no <h1> or page copy – text only appears after JavaScript runs (not pre-rendered)`;
    route.strictStatic ? fail('crawlable text', msg) : warn('crawlable text', msg);
  }
  if (!route.strictStatic) return;
  servedHeadings[route.path] = [...root.matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => textOf(m[2]));
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (canonical !== ORIGIN + route.path) fail('crawlable text', `${rel}: canonical is ${canonical}, not ${ORIGIN + route.path}`);
  const types = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1])['@type']; } catch { return null; } });
  for (const t of route.jsonLd ?? []) if (!types.includes(t)) fail('crawlable text', `${rel} has no ${t} JSON-LD in <head>`);
}

/* ---------- 1 + 3: real-browser checks ---------- */
function findChrome() {
  const candidates = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return candidates.find((p) => p && existsSync(p));
}

async function waitFor(fn, ms, step = 100) {
  const end = Date.now() + ms;
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch {}
    if (Date.now() > end) return null;
    await sleep(step);
  }
}

async function browserChecks() {
  if (typeof WebSocket === 'undefined') { fail('setup', `Node ${process.version} has no global WebSocket – use Node 22+`); return; }
  const chromePath = findChrome();
  if (!chromePath) { fail('setup', 'Chrome not found – set CHROME_PATH'); return; }

  // Free ports, so another local server (another project's preview) is never checked by mistake.
  const freePort = () => new Promise((r) => { const s = createServer().listen(0, () => { const { port } = s.address(); s.close(() => r(port)); }); });
  const PORT = await freePort();
  const server = spawn(join(ROOT, 'node_modules/.bin/vite'), ['preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  // Chrome, on a fresh profile and debugging port. The deploy's runner has now and then failed to bring
  // it up ("Chrome did not start"): a launch that isn't answering after 15s is stopped and tried once more.
  const chromes = [];
  const launch = async () => {
    const DEBUG = await freePort();
    const profile = mkdtempSync(join(tmpdir(), 'seo-check-'));
    const proc = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run',
      ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio: 'ignore' });
    chromes.push({ proc, profile });
    return waitFor(async () => (await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json()).find((t) => t.type === 'page'), 15000, 200);
  };
  const cleanup = () => {
    for (const { proc, profile } of chromes) { try { proc.kill(); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} }
    try { server.kill(); } catch {}
  };

  try {
    if (!(await waitFor(async () => (await fetch(`http://localhost:${PORT}/`)).ok, 20000, 250))) { fail('setup', 'vite preview did not start'); return; }
    let target = await launch();
    if (!target) {
      console.log('  Chrome did not start; trying once more.');
      try { chromes.at(-1).proc.kill(); } catch {}
      target = await launch();
    }
    if (!target) { fail('setup', 'Chrome did not start (twice)'); return; }

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0; const pending = new Map(); const errors = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text);
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '')) errors.push(m.params.entry.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 160));
    };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
    await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
    // Observe layout shifts from the very first paint
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__seo = { cls: 0, shifts: [], t0: performance.now() };
      const inScope = (e) => (e.sources || []).some((s) => { const n = s.node && (s.node.nodeType === 1 ? s.node : s.node.parentElement); return n && n.closest('${HEROES}'); });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput && inScope(e)) { window.__seo.cls += e.value;
        window.__seo.shifts.push((e.sources || []).map((s) => s.node ? (s.node.id ? '#' + s.node.id : (s.node.className || s.node.nodeName).toString().slice(0, 50)) : '?').join(', ') + ' (' + e.value.toFixed(4) + ')'); } })
        .observe({ type: 'layout-shift', buffered: true });` });

    for (const route of ROUTES) {
      const hero = route.hero ?? HERO;
      const STABLE = route.stable.map((c) => `${hero} ${c}`);
      for (const vp of VIEWPORTS) {
        const label = `${route.path} @ ${vp.name}`;
        errors.length = 0;
        await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: vp.deviceScaleFactor, mobile: vp.mobile });
        await send('Page.navigate', { url: `http://localhost:${PORT}${route.path}` });
        const t0 = Date.now();
        // Rule 1 (rendered): a visible, non-empty <h1>
        const h1 = await waitFor(() => ev(`(() => { const h = document.querySelector('h1'); return h && h.textContent.trim().length > ${route.h1Min ?? 10} && h.getBoundingClientRect().height > 0 ? h.textContent.trim() : null; })()`), H1_BUDGET_MS);
        if (!h1) fail('crawlable text', `${label}: no visible <h1> within ${H1_BUDGET_MS / 1000}s`);
        const h1Ms = Date.now() - t0;
        // Rule 3a: layout boxes (offset chain, so transforms are ignored) at first render vs. after loading
        const boxes = `(() => { const out = {}; for (const sel of ${JSON.stringify(STABLE)}) { const el = document.querySelector(sel); if (!el) { out[sel] = null; continue; }
          let x = 0, y = 0; for (let n = el; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } out[sel] = [x, y, el.offsetWidth, el.offsetHeight]; } return out; })()`;
        const first = await ev(boxes);
        await ev('document.fonts.ready.then(() => true)');
        await sleep(2500);
        const settled = await ev(boxes);
        let moved = 0;
        for (const sel of STABLE) {
          const a = first?.[sel], b = settled?.[sel], name = sel.replace(`${hero} `, '');
          if (!a || !b) { fail('layout shift', `${label}: ${name} ${a ? 'disappeared' : 'was not there at first render'}`); moved++; continue; }
          const d = a.map((v, i) => b[i] - v);
          if (d.some((v) => Math.abs(v) > STABLE_TOLERANCE_PX)) { moved++; fail('layout shift', `${label}: ${name} moved/resized after first render (x ${d[0]}, y ${d[1]}, w ${d[2]}, h ${d[3]} px) – reserve its space up front`); }
        }
        // Pre-rendered: every <h1>/<h2> the browser shows must already be in the served HTML
        if (route.strictStatic && servedHeadings[route.path]) {
          const shown = await ev(`[...document.querySelectorAll('h1, h2')].map((h) => h.textContent.replace(/\\s+/g, ' ').trim())`);
          const missing = (shown ?? []).filter((t) => !servedHeadings[route.path].includes(t));
          if (missing.length) fail('crawlable text', `${label}: headings not in the served HTML: ${missing.slice(0, 3).join(' | ')}`);
        }
        // Scroll through the hero in steps until it has left the screen
        if (!(await ev(`!!document.querySelector('${hero}')`))) fail('setup', `${label}: ${hero} not found`);
        for (let k = 0; k < 40; k++) {
          const done = await ev(`(() => { const h = document.querySelector('${hero}'); if (!h || h.getBoundingClientRect().bottom <= 0) return true; scrollTo({ top: scrollY + innerHeight * 0.5, behavior: 'instant' }); return false; })()`);
          if (done) break;
          await sleep(250);
        }
        await sleep(1200);
        const r = await ev('({ cls: window.__seo.cls, shifts: window.__seo.shifts.slice(0, 5) })');
        const cls = +(r?.cls ?? 0).toFixed(4);
        if (cls > CLS_BUDGET) fail('layout shift', `${label}: hero CLS ${cls} (budget ${CLS_BUDGET}) – shifted: ${r.shifts.join(' | ')}`);
        if (errors.length) fail('errors', `${label}: ${[...new Set(errors)].slice(0, 3).join(' | ')}`);
        console.log(`  ${cls <= CLS_BUDGET && h1 && !moved ? '✓' : '✗'} ${label.padEnd(20)} hero CLS ${cls.toFixed(4)}   ${moved ? moved + ' element(s) moved' : 'nothing moved'}   h1 in ${h1 ? h1Ms + 'ms' : '—'}${h1 ? `  “${h1.slice(0, 48)}${h1.length > 48 ? '…' : ''}”` : ''}`);
      }
    }
    ws.close();
  } finally {
    cleanup();
  }
}

/* ---------- Run ---------- */
console.log(`SEO guardrails: ${ROUTES.map((r) => r.path).join(', ')}`);
checkSource();
checkImportedImages();
for (const route of ROUTES) checkServedHtml(route);
// The pages rendered in the browser get the empty page (scripts/prerender.mjs, public/_redirects):
// it must stay empty, and every such route in app.jsx needs its rewrite, or Cloudflare would answer it
// with the homepage's index.html.
{
  const shell = join(DIST, 'app-shell.html');
  if (!existsSync(shell)) fail('crawlable text', 'dist/app-shell.html is missing – run `npm run build` first');
  else if (!readFileSync(shell, 'utf8').includes('<div id="root"></div>')) fail('crawlable text', 'dist/app-shell.html, the page every other address gets, has content in #root');
  const redirects = readFileSync(join(ROOT, 'public/_redirects'), 'utf8');
  // Unknown addresses answer 404 (scripts/prerender.mjs), not the homepage with a 200 (a "soft 404").
  const notFound = join(DIST, '404.html');
  if (!existsSync(notFound)) fail('crawlable text', 'dist/404.html is missing: unknown addresses would answer the homepage with a 200');
  else if (!/<meta name="robots" content="noindex/.test(readFileSync(notFound, 'utf8'))) fail('crawlable text', 'dist/404.html is not marked noindex');
  if (/^\/\*\s/m.test(redirects)) fail('crawlable text', 'public/_redirects has a /* rule: Cloudflare applies rules before files, so it would capture every file and the homepage');
  const rewritten = new Set([...redirects.matchAll(/^(\/\S*)\s+\/app-shell\s+200\s*$/gm)].map((m) => m[1]));
  const prerendered = new Set(ROUTES.map((r) => r.path));
  const routes = [...new Set([...readFileSync(join(ROOT, 'app.jsx'), 'utf8').matchAll(/p === '(\/[^']*)'/g)].map((m) => m[1]))];
  const missing = routes.filter((r) => !prerendered.has(r.replace(/(.)\/$/, '$1')) && !rewritten.has(r));
  if (missing.length) fail('crawlable text', `public/_redirects has no "/app-shell 200" rewrite for ${missing.join(', ')} (routes in app.jsx)`);
}
// Share images: every page in the sitemap names its own og:image (and the same twitter:image), sized
// 1200 × 630 in its <head>, and the file is in the build at that size (shareImages.js, scripts/share-images.mjs).
{
  const seen = new Map();
  for (const [, loc] of readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const path = new URL(loc).pathname;
    const file = join(DIST, path === '/' ? 'index.html' : `${path.slice(1)}.html`);
    if (!existsSync(file)) { fail('share image', `${path}: no ${relative(ROOT, file)} in the build`); continue; }
    const html = readFileSync(file, 'utf8');
    const meta = (attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`))?.[1];
    const image = meta('property', 'og:image');
    if (!image) { fail('share image', `${path} has no og:image`); continue; }
    if (meta('name', 'twitter:image') !== image) fail('share image', `${path}: twitter:image isn't its og:image`);
    if (meta('property', 'og:image:width') !== '1200' || meta('property', 'og:image:height') !== '630') fail('share image', `${path}: og:image:width/height aren't 1200 × 630`);
    if (meta('name', 'twitter:card') !== 'summary_large_image') fail('share image', `${path}: twitter:card isn't summary_large_image`);
    if (seen.has(image)) fail('share image', `${path} has the same og:image as ${seen.get(image)} (${image})`);
    seen.set(image, path);
    const png = join(DIST, new URL(image).pathname);
    if (!existsSync(png)) { fail('share image', `${path}: ${new URL(image).pathname} isn't in the build`); continue; }
    const b = readFileSync(png);
    const size = b.toString('ascii', 1, 4) === 'PNG' ? `${b.readUInt32BE(16)} × ${b.readUInt32BE(20)}` : 'not a PNG';
    if (size !== '1200 × 630' && new URL(image).pathname !== '/og-image.png') fail('share image', `${path}: ${new URL(image).pathname} is ${size}, not 1200 × 630`);
  }
}
await browserChecks();
for (const w of warnings) console.log(`  ⚠ ${w}`);
if (failures.length) {
  console.log(`\n${failures.length} problem${failures.length > 1 ? 's' : ''}:`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`\nAll SEO guardrails pass${warnings.length ? ` (${warnings.length} warning${warnings.length > 1 ? 's' : ''})` : ''}.`);
