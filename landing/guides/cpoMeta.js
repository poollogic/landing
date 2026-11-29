// /guides/cpo-certification's title, description and sharing: one place for app.jsx's ROUTE_META (the <head>,
// written at build time by scripts/prerender.mjs) and the page's Article JSON-LD (pages/guide-cpo.jsx). From the
// owner's brief of 2026-11-29. og:type is article. The share image is shareImages.js's guideCpo entry
// (public/og/cpo-certification.png). A guide ABOUT the certification: Poolnautics doesn't teach or sell the
// course, so no Course, Event or Product structured data, and nothing here may suggest otherwise.
export const CPO_GUIDE_PATH = '/guides/cpo-certification';
export const CPO_GUIDE_TITLE = 'Is CPO Certification Worth It? Cost, Exam and What You Learn | Poolnautics';
export const CPO_GUIDE_DESCRIPTION = "An independent guide to CPO (Certified Pool Operator) certification: cost, the exam, and whether it's worth it. Plus where to find a class.";
export const CPO_GUIDE_OG_TITLE = 'Is CPO Certification Worth It? Cost, Exam and What You Learn';
// The guide's h1, in its two tones (the second line is the softer one), and the paragraph under it.
export const CPO_GUIDE_H1_LEAD = 'CPO Certification';
export const CPO_GUIDE_H1_SOFT = 'What It Costs, What It Teaches, and Why It Is Worth It';
export const CPO_GUIDE_H1 = `${CPO_GUIDE_H1_LEAD}: ${CPO_GUIDE_H1_SOFT}`;
export const CPO_GUIDE_LEDE = 'CPO stands for Certified Pool Operator. It takes two days and a few hundred dollars, and for a pool tech it is the difference between knowing what to add and knowing why. Here is what it costs, what is on the exam, and what it does for your work.';
// Its row on /guides (pages/guides.jsx): the owner's own blurb, shorter than the lede.
export const CPO_GUIDE_BLURB = 'Two days and a few hundred dollars. For a pool tech, CPO certification is the difference between knowing what to add and knowing why.';
// First published (the Article's datePublished) and last changed (its dateModified). Change MODIFIED when the
// copy changes.
export const CPO_GUIDE_PUBLISHED = '2026-11-29';
export const CPO_GUIDE_MODIFIED = '2026-11-29';
// TODO-BYLINE: the other guides' byline for now. The owner may name a certified author instead: change it here
// (this page only). If it becomes a person, also give the Article in pages/guide-cpo.jsx that person as its
// author in place of the organization.
export const CPO_GUIDE_BYLINE = 'A collaboration between Poolnautics and our partner companies';
// PHTA's class search: the banner, the contents list's side box and Part 6 link here, in a new tab.
export const PHTA_FIND_CLASS_URL = 'https://www.phta.org/find-cpo';
