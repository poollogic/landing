// /guides/free-chlorine-vs-total-chlorine's title, description and sharing: one place for app.jsx's ROUTE_META (the
// <head>, written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-free-total.jsx).
// From the owner's brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideFreeTotal entry
// (public/og/free-chlorine-vs-total-chlorine.png).
export const FT_GUIDE_PATH = '/guides/free-chlorine-vs-total-chlorine';
export const FT_GUIDE_TITLE = "Free Chlorine vs Total Chlorine: What's the Difference? | Poolnautics";
export const FT_GUIDE_DESCRIPTION = "A pool can smell of chlorine and have almost none that works. See the difference between free and total chlorine, and what to do when they don't match.";
export const FT_GUIDE_OG_TITLE = "Free Chlorine vs Total Chlorine: What's the Difference?";
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the page,
// and on its card on /guides (pages/guides.jsx).
export const FT_GUIDE_H1_LEAD = 'Free chlorine vs total chlorine';
export const FT_GUIDE_H1_SOFT = 'and what the gap tells you';
export const FT_GUIDE_H1 = `${FT_GUIDE_H1_LEAD} ${FT_GUIDE_H1_SOFT}`;
export const FT_GUIDE_LEDE = 'A pool can smell of chlorine and have almost none that works. The gap between free and total shows which pool you have.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const FT_GUIDE_PUBLISHED = '2026-11-29';
export const FT_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides'.
export const FT_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
