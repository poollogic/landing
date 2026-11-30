// /guides/how-to-adjust-a-salt-chlorine-generator's title, description and sharing: one place for app.jsx's
// ROUTE_META (the <head>, written at build time by scripts/prerender.mjs) and the page's Article JSON-LD
// (pages/guide-salt.jsx). From the owner's brief of 2026-11-29. og:type is article. The share image is
// shareImages.js's guideSalt entry (public/og/how-to-adjust-a-salt-chlorine-generator.png).
export const SALT_GUIDE_PATH = '/guides/how-to-adjust-a-salt-chlorine-generator';
export const SALT_GUIDE_TITLE = 'How to Adjust a Salt Chlorine Generator: What % to Set It | Poolnautics';
export const SALT_GUIDE_DESCRIPTION = "Most manuals say set your salt cell to 50%. WARNING: on many pools that's far too high. Here's how pool pros set a salt system and keep it there.";
export const SALT_GUIDE_OG_TITLE = 'How to Adjust a Salt Chlorine Generator';
// The guide's h1, in its two tones (the second line is the softer one; a no-break space keeps "%" with "output"),
// and the paragraph under it: on the page, and on its card on /guides (pages/guides.jsx).
export const SALT_GUIDE_H1_LEAD = 'How to adjust a salt chlorine generator';
export const SALT_GUIDE_H1_SOFT = 'and where to set the output %';
export const SALT_GUIDE_H1 = `${SALT_GUIDE_H1_LEAD} ${SALT_GUIDE_H1_SOFT}`;
export const SALT_GUIDE_LEDE = 'Most manuals say to start at 50%. On many pools that is far too high. Here is how we dial in a salt system on a service route.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const SALT_GUIDE_PUBLISHED = '2026-11-29';
export const SALT_GUIDE_MODIFIED = '2026-11-29';
// The byline under the lede: the other guides'.
export const SALT_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
