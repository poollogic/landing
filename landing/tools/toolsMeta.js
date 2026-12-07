// The tools' addresses, titles and descriptions: one place for app.jsx's ROUTE_META (the <head>, written at build
// time by scripts/prerender.mjs) and the pages' JSON-LD. From the owner's brief of 2026-11-29.

// /tools/pool-volume-calculator (pages/tool-pool-volume.jsx). Its share image is shareImages.js's toolPoolVolume
// entry (public/og/pool-volume-calculator.png).
export const POOL_VOLUME_PATH = '/tools/pool-volume-calculator';
// Title and description from the owner's brief of 2026-12-07; also the page's WebApplication name and description.
export const POOL_VOLUME_TITLE = 'Free Pool Volume Calculator: How Many Gallons Is My Pool?';
export const POOL_VOLUME_DESCRIPTION = 'Work out how many gallons or liters your pool holds, in feet or meters. Rectangle, round, oval, L-shape or kidney, with an attached spa.';
export const POOL_VOLUME_OG_TITLE = POOL_VOLUME_TITLE;
export const POOL_VOLUME_H1 = 'Pool volume calculator';

// /tools, the index the volume calculator's back link and breadcrumb go to. The index's own title and description
// are landing/tools-index/toolsIndexMeta.js's.
export const TOOLS_PATH = '/tools';

// The shock calculator lives in the shock guide's hero; the volume calculator hands it the gallons (?gallons=N).
export const SHOCK_CALC_PATH = '/guides/how-to-shock-a-pool';
