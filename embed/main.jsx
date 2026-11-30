import React from 'react';
import { createRoot } from 'react-dom/client';
import './embed.css';
import { accentVars, readParams } from './params.js';
import VolumeEmbed from './VolumeEmbed.jsx';
import StabilizerEmbed from './StabilizerEmbed.jsx';
import ShockEmbed from './ShockEmbed.jsx';

// The pool calculator widgets' page (/embed/pool-volume-calculator, /embed/pool-stabilizer-calculator,
// /embed/pool-shock-calculator), from the owner's brief of 2026-11-29: what loads inside other companies' sites. Its
// own build (vite.embed.config.js; scripts/embeds.mjs writes the three pages): no site header, footer, analytics or
// site bundle, just the calculator. The query string is read strictly (./params.js). The content's height is posted
// to the parent on load and whenever it changes, for frames that size themselves (our own live preview).

const CALCS = {
  'pool-volume-calculator': VolumeEmbed,
  'pool-stabilizer-calculator': StabilizerEmbed,
  'pool-shock-calculator': ShockEmbed,
};
const slug = window.location.pathname.replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
const Calc = CALCS[slug] ?? VolumeEmbed;
const params = readParams(window.location.search);

const root = document.documentElement;
root.dataset.theme = params.theme;
for (const [k, v] of Object.entries(accentVars(params.color, params.theme))) root.style.setProperty(k, v);

const host = document.getElementById('embed');
createRoot(host).render(<Calc units={params.units} />);

// Height for the parent: the content's own height (not the frame's), on load and on every change.
let last = 0;
const post = () => {
  const h = Math.ceil(host.getBoundingClientRect().height);
  if (h && h !== last) { last = h; window.parent.postMessage({ type: 'poolnautics:height', height: h }, '*'); }
};
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(post).observe(host);
window.addEventListener('load', post);
// A parent that started listening late (our own preview) asks again.
window.addEventListener('message', (e) => { if (e.data?.type === 'poolnautics:measure') { last = 0; post(); } });
window.addEventListener('resize', post);
document.fonts?.ready.then(post);
