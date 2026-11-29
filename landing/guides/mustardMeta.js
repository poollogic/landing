// /guides/mustard-algae's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>, written
// at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-mustard.jsx). From the owner's
// brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideMustard entry
// (public/og/mustard-algae.png).
// TODO-ADDRESS: the URL slug is waiting on the owner's confirmation. If it changes, change it here; the sitemap
// (public/sitemap.xml), vite.config.js ROUTE_PAGES, entry-server.jsx and scripts/seo-check.mjs name it too.
export const MUSTARD_GUIDE_PATH = '/guides/mustard-algae';
export const MUSTARD_GUIDE_TITLE = 'Mustard Algae in a Pool: How to Get Rid of Yellow Algae | Poolnautics';
export const MUSTARD_GUIDE_DESCRIPTION = "Yellow dust on the shady wall that brushes off and comes back? That's mustard algae. Here's how to tell it from pollen and get rid of it for good.";
export const MUSTARD_GUIDE_OG_TITLE = 'Mustard Algae in a Pool: How to Get Rid of Yellow Algae';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it.
export const MUSTARD_GUIDE_H1_LEAD = 'Mustard Algae';
export const MUSTARD_GUIDE_H1_SOFT = 'How to Get Rid of Yellow Algae in a Pool';
export const MUSTARD_GUIDE_H1 = `${MUSTARD_GUIDE_H1_LEAD}: ${MUSTARD_GUIDE_H1_SOFT}`;
export const MUSTARD_GUIDE_LEDE = 'Mustard algae, also called yellow algae, looks like yellow dust on the shady side of the pool. It brushes away in seconds and is back the next day. Here is how to get rid of it for good.';
// Its row on /guides (pages/guides.jsx): the owner's own blurb, shorter than the lede.
export const MUSTARD_GUIDE_BLURB = 'Mustard algae looks like yellow dust on the shady side of the pool. It brushes away in seconds and is back the next day. Here is how to get rid of it for good.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const MUSTARD_GUIDE_PUBLISHED = '2026-11-29';
export const MUSTARD_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides'.
export const MUSTARD_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
