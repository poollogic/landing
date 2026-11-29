// /guides/how-to-shock-a-pool's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>,
// written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-shock.jsx). From the
// owner's brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideShock entry
// (public/og/how-to-shock-a-pool.png).
export const SHOCK_GUIDE_PATH = '/guides/how-to-shock-a-pool';
export const SHOCK_GUIDE_TITLE = 'How to Shock a Pool: Shock Calculator and When You Can Swim | Poolnautics';
export const SHOCK_GUIDE_DESCRIPTION = "Use the pool shock calculator to get your dose by pool size and stabilizer level. Plus which shock to use, how to add it, and when it's safe to swim.";
export const SHOCK_GUIDE_OG_TITLE = 'How to Shock a Pool: Shock Calculator and When You Can Swim';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the
// page, and on its row on /guides (pages/guides.jsx).
export const SHOCK_GUIDE_H1_LEAD = 'How to Shock a Pool';
export const SHOCK_GUIDE_H1_SOFT = 'How Much to Use, Which Kind, and When';
export const SHOCK_GUIDE_H1 = `${SHOCK_GUIDE_H1_LEAD}: ${SHOCK_GUIDE_H1_SOFT}`;
export const SHOCK_GUIDE_LEDE = 'Shocking a pool is adding a big dose of chlorine, on purpose. How much you need depends on two numbers: the size of your pool and how much stabilizer is in it.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const SHOCK_GUIDE_PUBLISHED = '2026-11-29';
export const SHOCK_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides'.
export const SHOCK_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
