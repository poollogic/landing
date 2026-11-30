// The pool calculator widget pages' titles, descriptions and headings, from the owner's brief of 2026-11-29: one place
// for app.jsx's ROUTE_META (the <head>, written at build time by scripts/prerender.mjs) and the pages themselves
// (pages/tool-widget.jsx and the three pages/tool-widget-*.jsx). Share images: shareImages.js (widget, widgetVolume,
// widgetStabilizer, widgetShock).
export const WIDGET_PATH = '/tools/pool-calculator-widget';
export const WIDGET_TITLE = 'Free Pool Calculator Widget for WordPress, Wix & Any Website';
export const WIDGET_DESCRIPTION = "Your customers are using someone else's pool calculator. Add a free widget to your own site: paste the code into WordPress, Wix or Squarespace.";
export const WIDGET_H1 = 'Add a free pool calculator to your website';
export const WIDGET_LEDE = 'A pool calculator widget for pool companies. Pick one, match your color and paste the code. No plugin needed.';

// The three widget pages, keyed like landing/widget-code/embedCode.js's CALCS.
export const WIDGET_PAGES = {
  volume: {
    path: '/tools/pool-volume-calculator-widget',
    title: 'Pool Volume Calculator Widget for Your Website (Free)',
    description: 'Add a free pool volume calculator to your website. It handles five pool shapes and attached spas, in gallons or liters. Copy the code and paste it in.',
    h1: 'Free pool volume calculator widget',
    lede: 'Put a pool volume calculator on your website. Set your color and paste the code.',
    crumb: 'Pool volume calculator widget',
  },
  stabilizer: {
    path: '/tools/pool-stabilizer-calculator-widget',
    title: 'Pool Stabilizer (CYA) Calculator Widget for Your Website',
    description: 'Add a free pool stabilizer calculator to your website. It shows how much cyanuric acid to add, or how much water to replace. Copy the code and paste it in.',
    h1: 'Free pool stabilizer calculator widget',
    lede: 'Put a stabilizer (CYA) calculator on your website. Set your color and paste the code.',
    crumb: 'Pool stabilizer calculator widget',
  },
  shock: {
    path: '/tools/pool-shock-calculator-widget',
    title: 'Pool Shock Calculator Widget for Your Website (Free)',
    description: "Add a free pool shock calculator to your website. It gives the dose for a pool's size and stabilizer level, in liquid chlorine or cal hypo.",
    h1: 'Free pool shock calculator widget',
    lede: 'Put a pool shock calculator on your website. Set your color and paste the code.',
    crumb: 'Pool shock calculator widget',
  },
};
