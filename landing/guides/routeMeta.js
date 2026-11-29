// /guides/buying-a-pool-route's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>,
// written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-route.jsx).
// From the owner's brief of 2026-11-28 (route-guide-ide-prompt.md). og:type is article. The share image is
// shareImages.js's guideRoute entry (public/og/buying-a-pool-route.png).
export const ROUTE_GUIDE_PATH = '/guides/buying-a-pool-route';
export const ROUTE_GUIDE_TITLE = "Don't Buy a Pool Route Before You Read Our Guide | Poolnautics";
export const ROUTE_GUIDE_DESCRIPTION = "A buyer's guide to pool routes for sale. Two routes with the same billing can be worth very different money. Read this before you buy a route or pool business.";
export const ROUTE_GUIDE_OG_TITLE = "Don't Buy a Pool Route Before You Read Our Guide";
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the
// page, and on its row on /guides (pages/guides.jsx).
export const ROUTE_GUIDE_H1_LEAD = 'Buying a Pool Route';
export const ROUTE_GUIDE_H1_SOFT = "What It's Worth and What to Check First";
export const ROUTE_GUIDE_H1 = `${ROUTE_GUIDE_H1_LEAD}: ${ROUTE_GUIDE_H1_SOFT}`;
export const ROUTE_GUIDE_LEDE = 'A pool route is a list of customers who pay every month. Two routes with the same monthly billing can be worth very different money. This guide covers how routes are priced, what makes one worth more, and what to check before you sign.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes. No byline on the page: the brief leaves the author to the owner, and allows Poolnautics in only
// two places in the body (the Part 3 tip and the closing panel), so the other guides' collaboration byline isn't used.
export const ROUTE_GUIDE_PUBLISHED = '2026-11-28';
export const ROUTE_GUIDE_MODIFIED = '2026-11-28';
