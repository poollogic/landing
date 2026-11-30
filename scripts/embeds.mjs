// The pool calculator widgets' pages, written after the builds (package.json "build"): dist/embed/index.html (the
// embed's own build, vite.embed.config.js) becomes one page per calculator, each with its own title, and the two
// wordmark files the pasted code's credit shows (navy and white), drawn from the site's wordmark
// (components/brandName.js). Cloudflare serves /embed/pool-volume-calculator from dist/embed/pool-volume-calculator.html.
// Their headers (framing allowed, noindex) are in dist/_headers: scripts/csp.mjs and public/_headers.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CALCS } from '../landing/widget-code/embedCode.js';
import { COLORS, NAME, NAME_PATH, TM_PATH } from '../components/brandName.js';

const DIR = new URL('../dist/embed/', import.meta.url).pathname;
const template = join(DIR, 'index.html');
if (!existsSync(template)) throw new Error('embeds.mjs: dist/embed/index.html is missing. Run the embed build first (vite build -c vite.embed.config.js).');
const html = readFileSync(template, 'utf8');
if (!html.includes('<title>Pool calculator | Poolnautics</title>')) throw new Error('embeds.mjs: the embed template\'s <title> was not found');

for (const c of Object.values(CALCS)) {
  writeFileSync(join(DIR, `${c.slug}.html`), html.replace('<title>Pool calculator | Poolnautics</title>', `<title>${c.title} | Poolnautics</title>`));
}
rmSync(template); // no page at /embed/ itself

// The wordmark: the site header's colors (COLORS.light), and all white for dark sites.
const logo = (name, tm) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${NAME.x} ${NAME.y} ${NAME.w} ${NAME.h}" width="${(NAME.w * 28 / NAME.h).toFixed(2)}" height="28" role="img" aria-label="Poolnautics"><path d="${NAME_PATH}" fill="${name}"/><path d="${TM_PATH}" fill="${tm}"/></svg>\n`;
writeFileSync(join(DIR, 'logo.svg'), logo(COLORS.light.name, COLORS.light.tm));
writeFileSync(join(DIR, 'logo-white.svg'), logo('#ffffff', '#ffffff'));
console.log(`embeds.mjs: ${Object.keys(CALCS).length} embed pages and 2 logos written to dist/embed/.`);
