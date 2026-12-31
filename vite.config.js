import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FEATURE_LIST } from './landing/featureGroups.js';

// Every route shares one index.html, and each page is a lazy chunk, so the
// browser would only find a page's code after the main script has run. This
// adds a small inline script to <head> that, for the current path, starts
// downloading that page's JS, CSS and fonts right away, in parallel with
// the main script. Hashed file names come from the build itself.
// Every link is crossorigin, as Vite's own module and stylesheet links are,
// so the browser reuses these downloads. Fonts start once the main script
// has run (DOMContentLoaded), so they don't share the connection with it; the
// text renders in a metric-matched fallback until they arrive (landing.css).
// A page's EARLY_FONTS start at once instead: the homepage hero's headline font, so it's in
// place for the first paint more often (a late swap moved the headline on slower machines).
const ROUTE_PAGES = { '/': 'pages/landing.jsx', '/pricing': 'pages/pricing.jsx', '/reserve': 'pages/reserve.jsx', '/ai-and-automations': 'pages/ai-integrations.jsx', '/claude': 'pages/claude.jsx', '/workflow': 'pages/workflow.jsx', '/contact': 'pages/contact.jsx', '/tech-app': 'pages/tech-app.jsx', '/partners': 'pages/partners.jsx', '/partners/kit': 'pages/partner-kit.jsx', '/partners/terms': 'pages/partner-terms.jsx', '/terms': 'pages/terms.jsx', '/privacy': 'pages/privacy.jsx', '/technician-terms': 'pages/technician-terms.jsx', '/delete-account': 'pages/delete-account.jsx', '/pool-service-billing': 'pages/billing.jsx', '/pool-route-software': 'pages/route-software.jsx', '/pool-service-mileage-tracking': 'pages/mileage-tracking.jsx', '/pool-service-fleet-management': 'pages/fleet-management.jsx', '/pool-service-price-increases': 'pages/price-increases.jsx', '/guides': 'pages/guides.jsx', '/guides/how-to-raise-prices': 'pages/guide-raise-prices.jsx', '/guides/how-to-start-a-pool-cleaning-business': 'pages/guide-start-business.jsx', '/guides/how-to-choose-pool-service-software': 'pages/guide-choose-software.jsx', '/guides/how-to-find-out-if-a-pool-tech-is-stealing-chemicals': 'pages/guide-chemicals.jsx', '/guides/pool-stabilizer-cyanuric-acid': 'pages/guide-stabilizer.jsx', '/guides/phosphates-in-pool': 'pages/guide-phosphates.jsx', '/guides/buying-a-pool-route': 'pages/guide-route.jsx', '/guides/pool-ph': 'pages/guide-ph.jsx', '/guides/pool-alkalinity': 'pages/guide-alkalinity.jsx', '/guides/green-pool': 'pages/guide-green-pool.jsx', '/guides/how-to-shock-a-pool': 'pages/guide-shock.jsx', '/guides/cloudy-pool-water': 'pages/guide-cloudy-pool.jsx', '/guides/mustard-algae': 'pages/guide-mustard.jsx', '/guides/cpo-certification': 'pages/guide-cpo.jsx', '/guides/how-to-adjust-a-salt-chlorine-generator': 'pages/guide-salt.jsx', '/guides/free-chlorine-vs-total-chlorine': 'pages/guide-free-total.jsx', '/guides/why-does-my-pool-smell-like-chlorine': 'pages/guide-smell.jsx', '/tools': 'pages/tools.jsx', '/tools/pool-calculator-widget': 'pages/tool-widget.jsx', '/tools/pool-volume-calculator-widget': 'pages/tool-widget-volume.jsx', '/tools/pool-stabilizer-calculator-widget': 'pages/tool-widget-stabilizer.jsx', '/tools/pool-shock-calculator-widget': 'pages/tool-widget-shock.jsx', '/tools/pool-volume-calculator': 'pages/tool-pool-volume.jsx', '/tools/pool-stabilizer-calculator': 'pages/tool-stabilizer.jsx', '/tools/pool-chlorine-calculator': 'pages/tool-chlorine.jsx', '/tools/pool-chlorine-level': 'pages/tool-chlorine-level.jsx', '/switch-pool-service-software': 'pages/switch-software.jsx', '/pool-service-software-quickbooks-integration': 'pages/quickbooks.jsx', '/free-pool-service-software': 'pages/giveaway.jsx', '/giveaway/rules': 'pages/giveaway-rules.jsx' };
const MARKETING_FONTS = ['/fonts/Satoshi-Regular.woff2', '/fonts/Satoshi-Medium.woff2', '/fonts/Satoshi-Bold.woff2'];
// Extra fonts a page's first screen uses: the homepage hero's dashboard preview is drawn in Inter
// (preview/preview.css), which the browser would otherwise only find once that CSS applies.
const PAGE_FONTS = { '/': ['/fonts/Inter-latin.woff2'], '/pool-service-billing': ['/fonts/Inter-latin.woff2'], '/pool-route-software': ['/fonts/Inter-latin.woff2'], '/switch-pool-service-software': ['/fonts/Inter-latin.woff2'] }; // /pool-service-billing: its month chips, settings and invoice; /pool-route-software: its route board; /switch-pool-service-software: its importer
// Fonts a page starts downloading straight away, with the main script: the homepage's h1 (.hero-title, 700),
// and all of Satoshi on the partner pages, which take it with font-display: optional (scripts/prerender.mjs,
// SATOSHI_OPTIONAL): only a file there by the first paint is used, so the sooner it starts the better.
const PARTNER_FONTS = ['/fonts/Satoshi-Regular.woff2', '/fonts/Satoshi-Medium.woff2', '/fonts/Satoshi-Bold.woff2'];
const EARLY_FONTS = { '/': ['/fonts/Satoshi-Bold.woff2'], '/partners': PARTNER_FONTS, '/partners/kit': PARTNER_FONTS, '/partners/terms': PARTNER_FONTS };
// Pages that preload only their EARLY_FONTS: the homepage carries its first screen's CSS in the page, so
// the browser finds Satoshi 400/500 and Inter at its first layout, before these later preloads were added
// (performance pass, 2026-12-05).
const EARLY_FONTS_ONLY = new Set(['/']);
const SITE_FONTS = ['/fonts/Geist.woff2']; // the rest of the site
// Pre-rendered pages drawn in Geist (the site's own pages, not the marketing ones): they get Geist, not Satoshi.
// /partners, /partners/kit and /partners/terms left them on 2026-12-29: they're drawn like the homepage now
// (landing/partners/partners.css).
const GEIST_PAGES = new Set(['/terms', '/privacy', '/technician-terms', '/delete-account']);

// The SoftwareApplication JSON-LD (#software in index.html) lists every feature: the homepage feature
// card's, from landing/featureGroups.js, so the two never drift. index.html leaves "featureList" empty
// and this writes it in, in dev and in builds (so every pre-rendered page has it too). It fails the
// build rather than ship an empty or broken list.
function featureListJsonLd() {
  return {
    name: 'feature-list-json-ld',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const re = /(<script type="application\/ld\+json">)([^<]*"@id": "https:\/\/getpoolnautics\.com\/#software"[^<]*)(<\/script>)/;
        const m = html.match(re);
        if (!m || !m[2].includes('"featureList": []')) throw new Error('index.html: the #software JSON-LD with an empty "featureList": [] was not found');
        const list = JSON.stringify(FEATURE_LIST, null, 2).replace(/\n/g, '\n  ');
        const block = m[2].replace('"featureList": []', `"featureList": ${list}`);
        JSON.parse(block); // throws if the result isn't valid JSON
        // A function, not a replacement string: the block has prices like "$1,299", which a string
        // would read as "insert group 1".
        const out = html.replace(re, (_, open, _old, close) => open + block + close);
        if (!out.includes(block)) throw new Error('featureListJsonLd: the #software JSON-LD was not written as built');
        return out;
      },
    },
  };
}

function routePreloads() {
  return {
    name: 'route-preloads',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle;
        if (!bundle) return html;
        const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
        const entry = chunks.find((c) => c.isEntry);
        // css/js: what the page needs to paint. lazyCss: the stylesheets of the parts it loads later
        // (React.lazy); not preloaded here, but a pre-rendered page has those parts in its markup, so
        // scripts/prerender.mjs links them too, without holding up the first paint.
        const depsOf = (page) => {
          const js = [];
          const css = [];
          const lazyCss = [];
          const seen = new Set();
          const walk = (c, out) => {
            if (!c || c === entry || seen.has(c.fileName)) return;
            seen.add(c.fileName);
            if (out === css) js.push(`/${c.fileName}`);
            for (const f of c.viteMetadata?.importedCss ?? []) out.push(`/${f}`);
            for (const f of c.imports) walk(bundle[f], out);
          };
          // Match on contents: a page chunk that others import from has no facade module.
          const pageChunk = chunks.find((c) => (c.moduleIds ?? Object.keys(c.modules)).some((id) => id.endsWith(page)));
          walk(pageChunk, css);
          for (const f of pageChunk?.dynamicImports ?? []) walk(bundle[f], lazyCss);
          return { js, css, lazyCss };
        };
        const routes = { '*': { js: [], css: [], font: SITE_FONTS } };
        for (const [path, page] of Object.entries(ROUTE_PAGES)) {
          const early = EARLY_FONTS[path] ?? [];
          const font = EARLY_FONTS_ONLY.has(path) ? [] : (GEIST_PAGES.has(path) ? SITE_FONTS : [...MARKETING_FONTS, ...(PAGE_FONTS[path] ?? [])]).filter((f) => !early.includes(f));
          routes[path] = { ...depsOf(page), font, early };
        }
        const script = `(function(){var R=${JSON.stringify(routes)};var p=location.pathname.replace(/\\/+$/,'')||'/';var r=R[p]||R['*'],h=document.head;
function l(rel,href,as,low){var e=document.createElement('link');e.rel=rel;e.href=href;if(as)e.as=as;if(as==='font')e.type='font/woff2';e.crossOrigin='';if(low)e.fetchPriority='low';h.appendChild(e);}
if(!document.documentElement.hasAttribute('data-css-inline'))r.css.forEach(function(f){l('preload',f,'style');});r.js.forEach(function(f){l('modulepreload',f);});(r.early||[]).forEach(function(f){l('preload',f,'font');});var fonts=function(){r.font.forEach(function(f){l('preload',f,'font',1);});};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fonts):fonts();
function q(){var d=document.documentElement,b=document.createElement('div'),c=document.createElement('div');b.style.cssText='position:absolute;left:-9999px;top:0;width:1000px;visibility:hidden;container-type:inline-size';c.style.width='100cqw';b.appendChild(c);d.appendChild(b);var f=b.offsetWidth/(c.offsetWidth||b.offsetWidth);d.removeChild(b);if(Math.abs(f-1)>.001)d.style.setProperty('--cq-fix',f.toFixed(4));else d.style.removeProperty('--cq-fix');}q();addEventListener('resize',q);})();`;
        // q(): Safari with page zoom (⌘+/⌘−, or a default zoom in Settings › Websites) measures container
        // units (cqw) in zoomed pixels, so every "fit this drawing to its box" zoom, tan(atan2(100cqw, Npx)),
        // came out off by the page zoom (found 2026-12-08: #collections' dashboard laid out far wider than
        // 1280px, its text piled up). It measures 100cqw against a 1000px box; where they differ it sets
        // --cq-fix, which those formulas multiply 100cqw by (1 everywhere else). Again on resize, which a
        // page zoom change fires.
        // Right after the viewport meta, ahead of the inline styles and the main script.
        return html.replace(/(<meta name="viewport"[^>]*>)/, `$1\n<script>${script}</script>`);
      },
    },
  };
}

// vite preview answers like Cloudflare Pages: the redirects in public/_redirects (301 and the like, the
// query string kept, as Cloudflare keeps it), its rewrites (each page rendered in the browser gets the
// empty page the build saves as app-shell.html, scripts/prerender.mjs), then a page's own .html file
// (/ai-and-automations), then index.html (the pre-rendered homepage) for the rest.
function previewLikePages() {
  return {
    name: 'preview-like-pages',
    // npm run dev: the calculator widgets' three addresses all load embed/index.html (in a build, scripts/embeds.mjs
    // writes a page for each).
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path, query] = (req.url || '/').split('?');
        if (/^\/embed\/pool-(volume|stabilizer|shock)-calculator\/?$/.test(path)) req.url = `/embed/index.html${query ? `?${query}` : ''}`;
        next();
      });
    },
    configurePreviewServer(server) {
      const dist = resolve(server.config.root, server.config.build.outDir);
      const file = join(dist, '_redirects');
      const rules = existsSync(file) ? readFileSync(file, 'utf8').split('\n').map((l) => l.trim().split(/\s+/)).filter(([from]) => from?.startsWith('/')) : [];
      const rewrites = new Map(rules.filter(([, , code]) => code === '200').map(([from, to]) => [from, to]));
      const redirects = new Map(rules.filter(([, , code]) => /^30[1278]$/.test(code ?? '')).map(([from, to, code]) => [from, [to, Number(code)]]));
      server.middlewares.use((req, res, next) => {
        const [path, query] = (req.url || '/').split('?');
        const hit = redirects.get(path);
        if (!hit) return next();
        res.statusCode = hit[1];
        res.setHeader('Location', `${hit[0]}${query ? `?${query}` : ''}`);
        res.end();
      });
      // The Content-Security-Policy the build wrote (scripts/csp.mjs), enforced here even when it ships
      // report-only, so the SEO check (scripts/seo-check.mjs, which fails on any console error) fails on
      // anything it blocks. Without upgrade-insecure-requests, which would turn this http preview's
      // own requests into https.
      const headers = join(dist, '_headers');
      const headerText = existsSync(headers) ? readFileSync(headers, 'utf8') : '';
      const csp = headerText.match(/^\s*Content-Security-Policy(?:-Report-Only)?:\s*(.+)$/m)?.[1].replace(/;\s*upgrade-insecure-requests/, '') ?? null;
      // The calculator widgets (/embed/*): their own policy (framed by anyone) and noindex, as Cloudflare sends them.
      const embedCsp = headerText.match(/^\/embed\/\*\n(?:[ \t]+.*\n)*?[ \t]+Content-Security-Policy(?:-Report-Only)?:\s*(.+)$/m)?.[1].replace(/;\s*upgrade-insecure-requests/, '') ?? null;
      // The giveaway's API (/api/giveaway/*: a Pages Function live, server/giveaway.js) and the unsubscribe
      // page (/unsubscribe, server/unsubscribe.js), run here too, on one database that starts empty with each
      // preview and lives in memory (server/d1-sqlite.mjs; emails only logged), so /giveaway counts and
      // enters as it does live, and the SEO check sees no 404.
      let giveaway;
      server.middlewares.use((req, res, next) => {
        if (!/^\/(api\/giveaway|unsubscribe)(\/|$|\?)/.test(req.url || '')) return next();
        (giveaway ??= previewGiveaway(server.config.root)).then((handle) => handle(req, res)).catch(next);
      });
      server.middlewares.use((req, res, next) => {
        const [path, query] = (req.url || '/').split('?');
        // A splat rule (/with/*: partner pages) takes every address under it, as Cloudflare does.
        const to = rewrites.get(path) ?? [...rewrites].find(([from]) => from.endsWith('/*') && path.startsWith(from.slice(0, -1)))?.[1];
        if (to) req.url = `${to === '/' ? '/index' : to}.html${query ? `?${query}` : ''}`;
        if (path.startsWith('/embed/')) {
          if (embedCsp) res.setHeader('Content-Security-Policy', embedCsp);
          res.setHeader('X-Robots-Tag', 'noindex');
        } else if (csp) res.setHeader('Content-Security-Policy', csp);
        next();
      });
    },
  };
}

// The giveaway and unsubscribe handlers for vite preview (above): loaded from their own files (not bundled
// into this config), with the bindings Cloudflare gives them live swapped for in-memory ones.
async function previewGiveaway(root) {
  const load = (file) => import(pathToFileURL(join(root, file)).href);
  const [{ handleGiveaway }, { handleUnsubscribe }, { sqliteD1 }] = await Promise.all([load('server/giveaway.js'), load('server/unsubscribe.js'), load('server/d1-sqlite.mjs')]);
  const kv = new Map();
  const env = {
    GIVEAWAY_DB: sqliteD1(),
    FORM_LIMITS: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } },
    MAIL_DRY_RUN: '1',
  };
  return async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const origin = `http://${req.headers.host}`;
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    const request = new Request(new URL(req.url, origin), { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
    const handle = req.url.startsWith('/unsubscribe') ? handleUnsubscribe : handleGiveaway;
    const answer = await handle(request, { ...env, ALLOWED_ORIGINS: origin });
    res.statusCode = answer.status;
    answer.headers.forEach((value, name) => res.setHeader(name, value));
    res.end(Buffer.from(await answer.arrayBuffer()));
  };
}

// Two vendor chunks (performance pass, 2026-12-05): every lucide icon the site uses in one chunk ("icons"),
// instead of one ~0.4KB chunk per icon shared between pages (the homepage's first screen fetched 13 of
// them, ~1.4KB each with headers); and React in its own ("react"), which the icons need, so the icons
// chunk and the main bundle don't import each other. Browser build only: the server build
// (entry-server.jsx) keeps Rollup's own split.
const VENDOR = [
  ['react', /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/],
  ['icons', /[\\/]node_modules[\\/]lucide-react[\\/]/],
];
const vendorChunks = (id) => VENDOR.find(([, re]) => re.test(id))?.[0];

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), featureListJsonLd(), routePreloads(), previewLikePages()],
  build: {
    // ".r2" in every built file name: new URLs for all JS and CSS, so nothing
    // cached under an old name (see public/_headers) can be served for them.
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].r2.js',
        chunkFileNames: 'assets/[name]-[hash].r2.js',
        assetFileNames: 'assets/[name]-[hash].r2[extname]',
        ...(isSsrBuild ? {} : { manualChunks: vendorChunks }),
      },
    },
    target: 'es2020',
    cssMinify: true,
    chunkSizeWarningLimit: 600,
  },
}));
