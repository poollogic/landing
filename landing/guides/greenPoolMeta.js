// /guides/green-pool's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>, written at
// build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-green-pool.jsx). From the
// owner's brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideGreenPool entry
// (public/og/green-pool.png).
export const GREEN_GUIDE_PATH = '/guides/green-pool';
export const GREEN_GUIDE_TITLE = 'Green Pool? Why It Happens and How to Fix It | Poolnautics';
export const GREEN_GUIDE_DESCRIPTION = "A green pool is almost always algae. Here's how to clear it step by step: how much shock to use, how long it takes, and how to stop it coming back.";
export const GREEN_GUIDE_OG_TITLE = 'Green Pool? Why It Happens and How to Fix It';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the
// page, and on its row on /guides (pages/guides.jsx).
export const GREEN_GUIDE_H1_LEAD = 'Green Pool';
export const GREEN_GUIDE_H1_SOFT = 'Why It Happens and How to Clear It';
export const GREEN_GUIDE_H1 = `${GREEN_GUIDE_H1_LEAD}: ${GREEN_GUIDE_H1_SOFT}`;
export const GREEN_GUIDE_LEDE = 'A green pool is almost always algae, and algae means the chlorine lost. Here is how to kill it, clear the water, and keep it from coming back.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const GREEN_GUIDE_PUBLISHED = '2026-11-29';
export const GREEN_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides' (the one the owner chose for the chemicals guide).
export const GREEN_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
