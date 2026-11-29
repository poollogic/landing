// /guides/phosphates-in-pool's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>,
// written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-phosphates.jsx).
// From the owner's brief of 2026-11-28 (phosphates-guide-ide-prompt.md). og:type is article. The share image is
// shareImages.js's guidePhosphates entry (public/og/phosphates-in-pool.png).
export const PHOS_GUIDE_PATH = '/guides/phosphates-in-pool';
export const PHOS_GUIDE_TITLE = 'Phosphates in Your Pool: Do You Need Phosphate Remover? | Poolnautics';
export const PHOS_GUIDE_DESCRIPTION = 'Pool store says your phosphates are high? You may not need remover at all. See what level is worth treating and how much to add if it is.';
export const PHOS_GUIDE_OG_TITLE = 'Phosphates in Your Pool: Do You Need Phosphate Remover?';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it: on the
// page, and on its row on /guides (pages/guides.jsx).
export const PHOS_GUIDE_H1_LEAD = 'Phosphates in Pools';
export const PHOS_GUIDE_H1_SOFT = 'When They Matter and How to Remove Them';
export const PHOS_GUIDE_H1 = `${PHOS_GUIDE_H1_LEAD}: ${PHOS_GUIDE_H1_SOFT}`;
export const PHOS_GUIDE_LEDE = 'Phosphates do not eat chlorine. They feed the algae that does. Here is what the science says, what level is worth treating, and how to bring it down.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const PHOS_GUIDE_PUBLISHED = '2026-11-28';
export const PHOS_GUIDE_MODIFIED = '2026-11-28';
// The byline under the lede: the brief left the author for the owner to supply; until then, the one the owner
// chose for the chemicals guide (2026-11-28), as on the stabilizer guide.
export const PHOS_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
