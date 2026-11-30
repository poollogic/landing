import React from 'react';
import { ArrowRight } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools-index/tools-index.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { TOOLS_INDEX_DESCRIPTION, TOOLS_INDEX_H1, TOOLS_INDEX_PATH } from '../landing/tools-index/toolsIndexMeta.js';
import { ctaHref } from '../landing/onboarding.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';

// /tools, the pool calculators' index, from the owner's brief of 2026-11-29. Static: no calculator logic, all of it in
// the served HTML. Its own markup, classes (tix-) and styles (landing/tools-index/tools-index.css): it shares nothing
// with the tool pages. The h1 and a line, the volume calculator as the featured card, a card for each of the other
// three, then which calculator to use, the order to work in, what's coming, and the pool pro band above the footer.
// Structured data: a CollectionPage with an ItemList of the four tools, and the breadcrumb (Home > Tools).
//
// Owner TODOs (search for TODO(owner)): the sample answers on the cards, the "Coming soon" list, and the 30-day trial.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${TOOLS_INDEX_PATH}`;

const VOLUME = '/tools/pool-volume-calculator';
const STABILIZER = '/tools/pool-stabilizer-calculator';
const CHLORINE = '/tools/pool-chlorine-calculator';
const LEVEL = '/tools/pool-chlorine-level';
const SHOCK = '/guides/how-to-shock-a-pool#calculator';

// TODO(owner): the three sample answers must equal what the live calculators show for these inputs (checked
// 2026-11-29: stabilizer 1 lb 4 oz, chlorine 1 gal, shock 2 gallons, chlorine level 3 ppm, volume 18,200 gallons /
// 512 sq ft / 4.75 ft).
const CARDS = [
  { href: STABILIZER, k: '15,000 gal, 20 to 30 ppm', amount: [['1', 'lb'], ['4', 'oz']], what: 'of stabilizer to add',
    name: 'Stabilizer calculator', line: 'How much stabilizer (CYA) to add, or how much water to replace if it is too high.' },
  { href: CHLORINE, k: '15,000 gal, next dose in 7 days', amount: [['1', 'gal']], what: 'of liquid chlorine',
    name: 'Chlorine calculator', line: 'How much liquid chlorine, bleach or powder to add so it lasts until your next dose.' },
  { href: SHOCK, k: '15,000 gal, 40 ppm stabilizer', amount: [['2', 'gal']], what: 'of liquid chlorine to shock',
    name: 'Shock calculator', line: 'How much shock a problem pool needs, based on its size and stabilizer level.' },
  { href: LEVEL, k: '40 ppm stabilizer', amount: [['3', 'ppm']], what: 'of free chlorine to hold',
    name: 'Chlorine level', line: 'What your pool chlorine level should be for your stabilizer, with a full chart.' },
];

const WHICH = [
  ['How many gallons is my pool?', VOLUME, 'Pool volume calculator'],
  ['How much chlorine do I add this week?', CHLORINE, 'Chlorine calculator'],
  ['My stabilizer is low, or too high', STABILIZER, 'Stabilizer calculator'],
  ['The pool is green or cloudy', SHOCK, 'Shock calculator'],
  ['Is my chlorine level right?', LEVEL, 'Chlorine level'],
];

// TODO(owner): keep only the ones you plan to build soon, or remove this section.
const SOON = ['Alkalinity calculator', 'pH calculator', 'Salt calculator', 'Pool chemical calculator'];

const L = ({ href, children }) => <a className="tix-a" href={href}>{children}</a>;

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: 'Pool calculators',
    description: TOOLS_INDEX_DESCRIPTION,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [
        ['Pool volume calculator', VOLUME],
        ['Pool stabilizer calculator', STABILIZER],
        ['Pool chlorine calculator', CHLORINE],
        ['Pool shock calculator', SHOCK],
        ['Pool chlorine level calculator', LEVEL],
      ].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, url: `${ORIGIN}${path}` })),
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: PAGE_URL },
    ],
  },
];

/** A sample answer: numbers big, units smaller beside them. */
const Sample = ({ parts }) => parts.map(([n, u], i) => <span className="tix-part" key={i}><b>{n}</b><small>{u}</small></span>);

function PoolProBand() {
  const theme = usePreviewTheme();
  return (
    <aside className="tix-pro" aria-labelledby="tix-pro-k">
      <div>
        <p className="tix-pro-k" id="tix-pro-k">Are you a pool pro?</p>
        <p className="tix-pro-line">Poolnautics runs your routes, billing and technician app in one place.</p>
      </div>
      <div className="tix-pro-act">
        <a className="tix-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        {/* TODO(owner): confirm the trial is 30 days (landing/onboarding.js says the trial is 30 days). */}
        <a className="tix-pro-link" href={ctaHref(theme)}>Get 30 days free</a>
      </div>
    </aside>
  );
}

export default function ToolsPage() {
  return (
    <div className="mktg tix-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay current={TOOLS_INDEX_PATH} />
      <main>
        <section className="tix-top">
          <h1>{TOOLS_INDEX_H1}</h1>
          <p className="tix-lede">Free pool calculators for volume, chlorine, stabilizer and shock. No sign-up.</p>

          <a className="tix-feature" href={VOLUME}>
            <span className="tix-feature-txt">
              <span className="tix-kicker">Start here</span>
              <h2>Pool volume calculator</h2>
              <span className="tix-feature-p">How many gallons is my pool? Every chemical dose starts with this number. Works for any shape, with or without a spa.</span>
              <span className="tix-btn">Open the calculator<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span>
            </span>
            <span className="tix-feature-ex" aria-hidden="true">
              <span className="tix-ex-k">Example: 16 × 32 ft pool</span>
              <span className="tix-ex-n"><b>18,200</b><small>gallons</small></span>
              <span className="tix-ex-rows">
                <span><span>Surface area</span><b>512 sq ft</b></span>
                <span><span>Average depth</span><b>4.75 ft</b></span>
              </span>
            </span>
          </a>

          <ul className="tix-cards">
            {CARDS.map((c) => (
              <li key={c.href}>
                <a className="tix-card" href={c.href}>
                  <span className="tix-panel" aria-hidden="true">
                    <span className="tix-panel-k">{c.k}</span>
                    <span className="tix-panel-n"><Sample parts={c.amount} /></span>
                    <span className="tix-panel-what">{c.what}</span>
                  </span>
                  <span className="tix-body">
                    <h3>{c.name}</h3>
                    <span className="tix-body-p">{c.line}</span>
                    <span className="tix-open">Open calculator<ArrowRight size={15} strokeWidth={2} aria-hidden="true" /></span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="tix-more">
          <section aria-labelledby="tix-which">
            <h2 id="tix-which">Which calculator do I need?</h2>
            <table className="tix-table">
              <thead><tr><th scope="col">If you are asking</th><th scope="col">Use</th></tr></thead>
              <tbody>
                {WHICH.map(([q, href, name]) => <tr key={q}><th scope="row">{q}</th><td><L href={href}>{name}</L></td></tr>)}
              </tbody>
            </table>
          </section>

          <section aria-labelledby="tix-order">
            <h2 id="tix-order">The order to work in</h2>
            <ol className="tix-steps">
              <li><b>Find your gallons</b><span>Every dose is sized to the pool. Start with the <L href={VOLUME}>pool volume calculator</L>.</span></li>
              <li><b>Set your stabilizer</b><span>It decides how much chlorine the pool needs. Use the <L href={STABILIZER}>stabilizer calculator</L>.</span></li>
              <li><b>Dose your chlorine</b><span>Use the <L href={CHLORINE}>chlorine calculator</L> for the weekly dose, or the <L href={SHOCK}>shock calculator</L> for a green or cloudy pool.</span></li>
            </ol>
          </section>

          <section aria-labelledby="tix-soon">
            <h2 id="tix-soon">Coming soon</h2>
            <ul className="tix-soon">{SOON.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
        </div>

        <div className="tix-pro-wrap"><PoolProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
