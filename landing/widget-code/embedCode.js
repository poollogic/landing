// The pool calculator widgets' pasted code, from the owner's brief of 2026-11-29: one place for what the main page
// (/tools/pool-calculator-widget), the three widget pages and the embeds (/embed/*) must agree on. The calculators,
// their embed addresses, credits and frame heights; the swatches; the color check; the code people paste; the
// one-line link for sites that can't take code; and the email to a web person. Logic only: no markup, no classes.

export const ORIGIN = 'https://getpoolnautics.com';
export const WIDGET_MAIN_PATH = '/tools/pool-calculator-widget';
// The main page's "How to add the calculator to your website" section (3c): the widget pages link here.
export const HOW_TO_ID = 'add-to-your-site';
export const DEFAULT_COLOR = '2e85ff';
export const SWATCHES = ['2e85ff', '0ea5a4', '10b981', '0b1220', '7c3aed', 'dc2626'];

// height: the iframe height in the pasted code (no script on the host page, so it can't grow; past it, the embed
// scrolls inside the frame): the taller of each embed's default state at 360px and at 560px wide, spa off, fonts loaded.
// Measured 2026-11-30: volume 577 and 577 (after the help link moved and the spa line went), stabilizer 457 and 417,
// shock 406 and 367 (the same in liters and dark).
// Re-measure if an embed changes.
export const CALCS = {
  volume: {
    key: 'volume',
    slug: 'pool-volume-calculator',
    title: 'Pool volume calculator',
    name: 'Pool volume',
    line: 'How many gallons a pool holds',
    heading: 'How many gallons is my pool?',
    tool: '/tools/pool-volume-calculator',
    page: '/tools/pool-volume-calculator-widget',
    height: 577,
  },
  stabilizer: {
    key: 'stabilizer',
    slug: 'pool-stabilizer-calculator',
    title: 'Pool stabilizer calculator',
    name: 'Stabilizer (CYA)',
    line: 'How much stabilizer to add',
    heading: 'How much stabilizer does my pool need?',
    tool: '/tools/pool-stabilizer-calculator',
    page: '/tools/pool-stabilizer-calculator-widget',
    height: 457,
  },
  shock: {
    key: 'shock',
    slug: 'pool-shock-calculator',
    title: 'Pool shock calculator',
    name: 'Pool shock',
    line: "How much shock for a pool's size",
    heading: 'How much shock does my pool need?',
    tool: '/guides/how-to-shock-a-pool',
    page: '/tools/pool-shock-calculator-widget',
    height: 406,
  },
};
export const CALC_ORDER = ['volume', 'stabilizer', 'shock'];

/** A color as 6 lowercase hex digits (a leading # allowed), or null. Nothing else ever reaches the code or a style. */
export function validHex(v) {
  const s = String(v ?? '').trim().replace(/^#/, '');
  return /^[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : null;
}

/** The embed's address. origin '' gives the site-relative one (the builders' live preview, on whatever host runs it). */
export function embedSrc({ calc, color, theme, units }, origin = ORIGIN) {
  const c = CALCS[calc];
  const q = `color=${validHex(color) ?? DEFAULT_COLOR}${theme === 'dark' ? '&theme=dark' : ''}${units === 'liters' ? '&units=liters' : ''}`;
  return `${origin}/embed/${c.slug}?${q}`;
}

/** The code people paste, exactly as the brief writes it: the bordered box, the frame, and the one credit. */
export function embedCode(opts, origin = ORIGIN) {
  const c = CALCS[opts.calc];
  const dark = opts.theme === 'dark';
  const box = dark ? 'border:1px solid #2a3a57;border-radius:16px;background:#121e33' : 'border:1px solid #d9dde5;border-radius:16px;background:#fff';
  return [
    `<div style="max-width:560px;padding:24px 24px 18px;${box}">`,
    `<iframe src="${embedSrc(opts, origin)}" title="${c.title}" width="100%" height="${c.height}" style="border:0" loading="lazy"></iframe>`,
    `<p style="margin:14px 0 0;font:13px system-ui,sans-serif;color:${dark ? '#a9b6cc' : '#5b6680'};text-align:right">Powered by <a href="${ORIGIN}${c.tool}" target="_blank" rel="noopener nofollow"><img src="${origin}/embed/${dark ? 'logo-white.svg' : 'logo.svg'}" alt="Poolnautics" height="14" style="display:inline;width:auto;height:14px;border:0;vertical-align:-2px"></a></p>`,
    '</div>',
  ].join('\n');
}

/** For a plan that can't take code: the calculator's own page, as one plain link. */
export const linkCode = (calc) => `${ORIGIN}${CALCS[calc].tool}`;

/** "Email it to my web person": a mailto with no recipient, the subject and body URL-encoded. */
export function mailtoHref(code) {
  const body = [
    "Hi, can you add this pool calculator to our site? Paste the code below into an HTML or embed block on the page where it should appear. It's a few lines of standard HTML with nothing to install.",
    '',
    code,
    '',
    'Steps for WordPress, Wix, Squarespace and GoDaddy:',
    `${ORIGIN}${WIDGET_MAIN_PATH}`,
  ].join('\n');
  return `mailto:?subject=${encodeURIComponent('Pool calculator for our website')}&body=${encodeURIComponent(body)}`;
}
