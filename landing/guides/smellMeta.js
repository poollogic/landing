// /guides/why-does-my-pool-smell-like-chlorine's title, description and sharing: one place for app.jsx's ROUTE_META
// (the <head>, written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-smell.jsx).
// From the owner's brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideSmell entry
// (public/og/why-does-my-pool-smell-like-chlorine.png). The title has no " | Poolnautics" ending (the brief).
export const SMELL_GUIDE_PATH = '/guides/why-does-my-pool-smell-like-chlorine';
export const SMELL_GUIDE_TITLE = 'Why Does My Pool Smell Like Chlorine? (It Needs More, Not Less)';
export const SMELL_GUIDE_DESCRIPTION = "That strong chlorine smell isn't too much chlorine. It's chlorine that's been used up. Here's why it happens, whether it's safe to swim, and how to fix it.";
export const SMELL_GUIDE_OG_TITLE = 'Why Does My Pool Smell Like Chlorine?';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the page,
// and on its card on /guides (pages/guides.jsx).
export const SMELL_GUIDE_H1_LEAD = 'Why does my pool smell like chlorine?';
export const SMELL_GUIDE_H1_SOFT = 'It needs more, not less';
export const SMELL_GUIDE_H1 = `${SMELL_GUIDE_H1_LEAD} ${SMELL_GUIDE_H1_SOFT}`;
export const SMELL_GUIDE_LEDE = 'A clean pool barely smells. That sharp smell is chlorine that has been used up, and it means the pool is running short.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const SMELL_GUIDE_PUBLISHED = '2026-11-29';
export const SMELL_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides'.
export const SMELL_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
