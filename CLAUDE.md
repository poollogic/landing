# Poolnautics marketing site

Formerly PoolLogic. From launch the site is getpoolnautics.com, and poollogic.app (apex and www) 301s to it, keeping the path and query. The app still lives at app.poollogic.app (and the customer portal at portal.poollogic.app), so links and mockup address bars that point there stay as they are until the app moves.

React 18 + Vite 5 + Tailwind 3, deployed to Cloudflare Pages by `.github/workflows/deploy.yml` on every push to `main`. The homepage (`/`) is `pages/landing.jsx` with its sections in `landing/`.

## Pre-rendering

Every indexable page is pre-rendered: the homepage (`pages/landing.jsx`, `landing/`), `/ai-and-automations` (`pages/ai-integrations.jsx`, `landing/ai/`, numbers in `aiFacts.js`), `/claude` (the Claude connector: `pages/claude.jsx`, `landing/claude/`, on `ai.css`), `/pricing` (`pages/pricing.jsx`, prices in `pricingPlans.js`), `/workflow` (`pages/workflow.jsx`, `landing/workflow/`), and `/contact`, `/tech-app` (`pages/tech-app.jsx`, `landing/tech-app/`, its own CSS scoped under `.tap`), `/partners`, `/partners/kit`, `/partners/terms`, `/terms`, `/privacy`, `/technician-terms` and `/delete-account` (Google Play's account deletion page: its URL is in the Play Console listing, so it stays at exactly that address). `/pool-service-billing` (`pages/billing.jsx`, `landing/billing-page/`; `/billing` 301s to it) is pre-rendered too. Only `/reserve` is still rendered in the browser. `npm run build` also renders them on the server (`entry-server.jsx`, then `scripts/prerender.mjs`): the homepage to `dist/index.html`, the others to `dist/<route>.html` (`/partners/kit` to `dist/partners/kit.html`). Each has its own `<head>` (title, description, canonical, Open Graph, JSON-LD, stylesheets) and its full markup in `#root`, which is marked with its route (`data-prerendered`). `main.jsx` hydrates that markup only on the page it was made for.

- **Serving.** Cloudflare Pages serves each of them from its file (200; `/index.html`, the trailing-slash and `.html` URLs 308 to them).
- **CSS in the page.** A pre-rendered page carries its first screen's stylesheets inline (`<style data-href>`), so the first paint waits on no CSS request; each `<link>` stays as a `disabled` marker (never downloaded) so Vite's lazy loader doesn't fetch it again, and `<html data-css-inline>` tells the head's preload script to skip them. Below-the-fold CSS still loads without blocking.
- **Largest Contentful Paint.** Text painted at opacity 0 doesn't count for LCP, so the hero copy's entrance on phones rises without fading (`hero-rise`, hero.css). Don't fade the hero text in from 0, and don't hide it until scripts run.
- **Structured data.** The product, its plans' prices and its feature lists are one SoftwareApplication (`#software`) in `index.html`, on every page; keep it in step with `pricingPlans.js` and the plan lists in `pages/pricing.jsx`. Its `featureList` is the homepage feature card's 42 features (`landing/featureGroups.js`, shown by `landing/FeatureCard.jsx`): `index.html` leaves it empty and `vite.config.js` (`featureListJsonLd`) writes it in, in dev and in builds, so change features in `featureGroups.js` only. `public/llms.txt` sums up the product and plans for AI tools: update it with them too.
  - A page rendered in the browser (now only `/reserve`) gets `dist/app-shell.html`, the empty page. It's Vite's `index.html` as built, saved before the homepage replaces it, without the homepage's canonical (which would tell search engines that address is the homepage).
  - `public/_redirects` sends each of them there with its own `/x /app-shell 200` rule. Cloudflare applies these rules before real files, so never add a `/*` rule: it would capture every file and the homepage.
  - An address with no rule and no file gets Cloudflare's default, `index.html`: the homepage, which is also what the app shows there. A route added to `app.jsx` needs its rule, and `npm run check:seo` fails without it.
  - `vite preview` follows the same rules (`vite.config.js`).
- **Same render everywhere.** A pre-rendered page must render the same on the server as on first render in the browser: no `window`, `document` or device checks while rendering.
  - For a part drawn per device, render it once `useHydrated()` is true (`landing/useHydrated.js`), or use `useSyncExternalStore` with a server snapshot.
  - Use `useBrowserLayoutEffect` instead of `useLayoutEffect`.
  - Put a `<style>`'s CSS in `dangerouslySetInnerHTML`, never as a child: the server escapes `>` and `&`, and the browser's text then doesn't match.
  - A mismatch makes React throw the markup away and redraw. Test in a production build: there's no warning in development, because `npm run dev` doesn't pre-render.
- **Before the scripts run.** The homepage's first script (`landing/firstPaint.js`, inlined by the build) adds `pv-pending` to `<html>`, so the first paint matches what the scripts will draw (hero.css, "Before the scripts run"). `/tech-app`'s (`tapFirstPaintScript`, `landing/tech-app/TechApp.jsx`) adds `tap-js`, so its walkthrough paints with the one pinned phone from the start; set by the bundle instead, the page shrank 360px under the reader.
  - The sections below the hero load their code late (`pages/landing.jsx`), but their markup and stylesheets are in the page from the start.
- **Adding a route.** To pre-render another route, add it to `PRERENDERED` in `entry-server.jsx` and to `ROUTE_PAGES` in `vite.config.js`, remove its `_redirects` rule, and add it to `ROUTES` in the check.

## SEO guardrails

These apply to the homepage hero for now: `<section class="hero">`, including the dashboard preview inside it (`landing/Hero.jsx`, `landing/hero.css`, `landing/useHeroToastAnchor.js`, `landing/preview/`, and below 768px the iPhone, `landing/HeroPhoneDash.jsx`), and to `/ai-and-automations` (its hero, and the whole page's text in the served HTML). `scripts/seo-check.mjs` enforces them (`npm run check:seo` after `npm run build`), and the deploy workflow runs it before deploying, so a broken rule stops the deploy.

1. **Crawlable text.** Search crawlers must be able to read the hero's `<h1>` and copy without waiting on animation.
   - Keep the headline and copy as real text in the DOM, never in images, canvas or SVG paths. Animate it with opacity and transforms only. Never mount it late, or after a scroll or timer.
   - The `<title>` and meta description in `index.html` must stay meaningful.
   - Every page in `ROUTES` is pre-rendered. The check fails if any of their served HTML lacks any of these:
     - the `<h1>`
     - any `<h2>` the browser shows
     - its canonical URL
     - its JSON-LD
     - its route mark
   - The check also fails if the empty page gains content, or if a route in `app.jsx` has no `_redirects` rule.

2. **Asset weight.** The laptop, phone and dashboard mockups are built in HTML, CSS and SVG, and they stay that way.
   - Use no PNG, JPEG or GIF in hero code.
   - Any image or video added must be WebP or AVIF (or SVG, MP4 or WebM) and use `loading="lazy"`, unless it is in the first screen, where it uses `fetchPriority="high"`.
   - An image file the hero imports must be 150 KB or smaller.

3. **Layout shift.** Once first rendered, nothing in the hero may move or resize.
   - Give every image, video, mockup and animated container a fixed width and height (or aspect ratio) before its scripts or fonts load.
   - Animate with `transform` and `opacity`, never with properties that change layout (`height`, `top`, `margin`, …).
   - Keep the metric-matched font fallbacks (`landing/landing.css`) in place.
   - The check compares the layout boxes of each hero's eyebrow, headline, copy, button, fine print (the homepage's two lines under its buttons) and mockup at first render with their boxes after load, allowing ±2px. It also scrolls through the hero and keeps Google's layout-shift score for it under 0.01, on desktop and phone.

To widen the guardrails to more of the site, extend `SOURCE` and `ROUTES` at the top of `scripts/seo-check.mjs`, and update this section.

## Homepage sections are drawn near the screen only

Every homepage section below the hero has `content-visibility: auto` (end of `landing/home-roles.css`): the browser lays out and paints it only when it comes near the screen, which keeps PageSpeed's blocking time and the headline's render delay down. Until a section has been drawn its height is a guess (1000px, 1600px on phones); `measureSections` in `landing/BelowFold.jsx` draws each one once, in idle time, after the first scroll or on a `/#section` link, so the browser keeps the real heights. Code that measures a section, or anything in it, before then gets the guess. A new homepage section is covered automatically if it's a `<section>` directly in `<main>`.

## Page gutter

Every page's nav, sections and footer share one left and right edge: `--gutter` in `index.html`, `clamp(32px, 5vw, 64px)` from 768px (38px at 768, 51px at 1024, 64px from 1280). Content is 1120px wide (`--container-max`). Use `.container`, or pad a section's sides with `var(--gutter)` and cap its inner wrapper at `--container-max`. A wrapper whose max-width includes its padding must size from the token, `calc(var(--container-max) + 2 * var(--gutter))`, or the content shrinks when the gutter grows. Below 768px each page keeps its own side padding (the token's phone value is `clamp(16px, 4vw, 32px)`; some sections use a fixed 20–32px there), so put a section's phone padding in a `max-width: 767.98px` rule.

## Buttons

The main call-to-action button is `.hero-cta` (primary, with a page modifier such as `.ai-cta` or `.rsv-cta`) and `.cta-secondary` (the outlined one beside it). On desktop (1024px and up) every one of them is one size, the `--cta-*` tokens in `index.html` applied by the "Main buttons" rule in `landing/hero.css`: 48px tall, 24px side padding, 15px semibold, 10px corners. A page's own button sizes go in a `max-width: 1023.98px` rule, so they never fight that one. The nav's button, chips and text links are separate.

## Deploys

Don't put a long or `immutable` Cache-Control on `/assets/*` in `public/_headers`. A missing asset URL is answered with HTML (`dist/404.html`, the homepage marked noindex, with a 404 status; it used to be `index.html` with a 200), and a long cache pins that HTML under a JS URL, which took the site down once. Every address with no page or rule gets that 404, so a new page needs its pre-render or its `_redirects` rule (the check enforces it). `/with/*` is a partner's link: Cloudflare serves it the homepage's own page (`public/_redirects`), which hydrates as the homepage (`main.jsx`), and `landing/partners/PartnerLink.jsx` puts `/` in the address bar and reads the partner from the app (`GET https://app.poolnautics.app/api/public/partners/<handle>`, which answers this site's origins only), remembers the visit for 90 days so every link into the app then carries their code (`landing/partners/partnerRef.js`, installed in `app.jsx`) (owner, 2026-12-28: the visitor sees the homepage from the first frame, recorded or not). The numbers on `/partners` come from `partnerProgram.js` and must match the app's `src/lib/partnerProgram.ts`. `/unsubscribe` is a Pages Function (`functions/unsubscribe.js`, logic in `server/unsubscribe.js`), not a route in `app.jsx`: the noindex page behind the unsubscribe link in the site's emails, so it needs no pre-render or `_redirects` rule. `public/.well-known/ard.json` lists the site's resources for AI agents (Agentic Resource Discovery): keep its URLs real. After a push, load the live homepage and `/pricing` in a fresh browser and check for module errors.
