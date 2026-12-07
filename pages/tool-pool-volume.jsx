import React, { useState } from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools/tools.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import PoolVolumeCalculator from '../landing/tools/PoolVolumeCalculator.jsx';
import { ABOVE_GROUND_OVAL, ABOVE_GROUND_ROUND, IN_GROUND, compute, initialState, roundGallons } from '../landing/tools/poolVolume.js';
import { POOL_VOLUME_DESCRIPTION, POOL_VOLUME_H1, POOL_VOLUME_PATH, POOL_VOLUME_TITLE, TOOLS_PATH } from '../landing/tools/toolsMeta.js';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import { ctaHref } from '../landing/onboarding.js';
import { TRIAL_DAYS } from '../aiFacts.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import { GREEN_GUIDE_PATH } from '../landing/guides/greenPoolMeta.js';
import { CLOUDY_GUIDE_PATH } from '../landing/guides/cloudyPoolMeta.js';

// /tools/pool-volume-calculator, from the owner's brief of 2026-11-29: a tool page, not a guide (no hero, no side
// nav). The calculator is the first thing on the page (landing/tools/PoolVolumeCalculator.jsx), under a back link,
// the h1 and one line; below it, in one column, the common sizes, links to the guides that dose by gallons, and four
// questions. Everything, the default result (18,200 gallons) included, is in the pre-rendered markup; the answers
// to the questions are <details>, closed, but in the HTML. Structured data: a free WebApplication, the FAQPage
// and the breadcrumb (Home > Tools > Pool volume calculator).
//
// Changed the same day (Part 2 of the owner's stabilizer brief): no line under the h1, a ft | m switch, and the pool
// pro band above the footer.
//
// Owner TODOs (search for TODO(owner)): the pro band's line, the 30-day trial, the share image (shareImages.js toolPoolVolume, drawn but not reviewed), the
// step 3 tip in the "How to measure your pool" popup, the 400 to 800 gallon spa range, the 10 percent figure, and the
// paragraph on how our techs estimate gallons (TECH_ESTIMATE below).

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${POOL_VOLUME_PATH}`;

// TODO(owner): one or two sentences on how our techs estimate gallons on a pool they have never seen. It goes above
// "Common pool sizes in gallons"; nothing shows until it's written here.
const TECH_ESTIMATE = '';

const FORMULAS = [
  ['Rectangle', 'Length × width × average depth × 7.48'],
  ['Round', 'Diameter × diameter × average depth × 5.9'],
  ['Oval', 'Length × width × average depth × 5.9'],
  ['L-shape', 'Work out each rectangle, then add them'],
  ['Kidney', '(Widest + narrowest width) × length × average depth × 3.4'],
];
const FORMULA_LEAD = 'Surface area times average depth gives cubic feet, and each cubic foot holds 7.48 gallons. Average depth is the shallow end plus the deep end, divided by two.';

const FAQ = [
  ['What if my pool is an odd shape?', 'Split it into simple shapes, work out each one, and add them together. An L-shaped pool is two rectangles. For a freeform pool, the kidney setting gets you close.'],
  // TODO(owner): confirm the 400 to 800 gallon range.
  ['Does an attached spa count?', 'Yes, if it shares water with the pool. Switch on "Add an attached spa" above and enter its size. Most attached spas hold 400 to 800 gallons.'],
  // TODO(owner): confirm the 10 percent figure.
  ['How exact does the number need to be?', 'Within about 10 percent is fine. Chemical doses are rounded anyway, and you should always retest after adding anything.'],
  ['What is the formula for pool volume?', FORMULA_LEAD],
];

// The two calculators first, carrying the calculator's rounded gallons (?gallons=N), then the guides.
const TOOL_LINKS = [
  ['/tools/pool-chlorine-calculator', 'Chlorine calculator', 'How much chlorine to add, and how long it lasts'],
  ['/tools/pool-stabilizer-calculator', 'Stabilizer calculator', 'How much to add, or how much water to replace'],
];
// The calculator's default answer, so the server and the first render carry the same gallons.
const DEFAULT_GALLONS = (() => { const t = compute(initialState()).total; return t != null ? roundGallons(t) : null; })();
const GUIDE_LINKS = [
  [SHOCK_GUIDE_PATH, 'How to shock a pool', 'Shock calculator by gallons and stabilizer'],
  [STAB_GUIDE_PATH, 'Pool stabilizer', 'How much to add and the right level'],
  [PH_GUIDE_PATH, 'Pool pH', 'How to raise or lower it'],
  [ALK_GUIDE_PATH, 'Pool alkalinity', 'Doses for baking soda and acid'],
  [GREEN_GUIDE_PATH, 'Green pool', 'How to clear it step by step'],
  [CLOUDY_GUIDE_PATH, 'Cloudy pool water', 'Why it happens and how to fix it'],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${PAGE_URL}#app`,
    name: POOL_VOLUME_TITLE,
    url: PAGE_URL,
    description: POOL_VOLUME_DESCRIPTION,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a], i) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: i === FAQ.length - 1 ? `${a} ${FORMULAS.map(([s, f]) => `${s}: ${f}.`).join(' ')}` : a },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${ORIGIN}${TOOLS_PATH}` },
      { '@type': 'ListItem', position: 3, name: 'Pool volume calculator', item: PAGE_URL },
    ],
  },
];

/** The band above the footer for pool companies (the stabilizer calculator has its own, written separately). */
function PoolProBand() {
  const theme = usePreviewTheme();
  return (
    <aside className="pv-pro" aria-labelledby="pv-pro-k">
      <div>
        <p className="pv-pro-k" id="pv-pro-k">Are you a pool pro?</p>
        {/* TODO(owner): confirm this line describes the product accurately. */}
        <p className="pv-pro-line">Poolnautics keeps every customer&apos;s pool size, readings and chemical doses in one place.</p>
      </div>
      <div className="pv-pro-act">
        <a className="pv-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        <a className="pv-pro-link" href={ctaHref(theme)}>{`Get ${TRIAL_DAYS} days free`}</a>
      </div>
    </aside>
  );
}

function SizeTable({ head, rows }) {
  return (
    <table className="pv-table">
      <thead><tr><th scope="col">{head}</th><th scope="col">Gallons</th></tr></thead>
      <tbody>{rows.map(([size, gal]) => <tr key={size}><td>{size}</td><td>{gal}</td></tr>)}</tbody>
    </table>
  );
}

export default function ToolPoolVolumePage() {
  const [gallons, setGallons] = useState(DEFAULT_GALLONS);
  return (
    <div className="mktg tools-page pv-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <section className="tl-top pv-top">
          <a className="tl-back" href={TOOLS_PATH}><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />More tools</a>
          <h1>{POOL_VOLUME_H1}</h1>
          <PoolVolumeCalculator onGallons={setGallons} />
          <p className="pv-embed"><a href="/tools/pool-volume-calculator-widget">Add this calculator to your website</a></p>
        </section>

        <div className="pv-more">
          {TECH_ESTIMATE && <p>{TECH_ESTIMATE}</p>}

          <h2>Common pool sizes in gallons</h2>
          <p>No tape handy? These are close. In-ground sizes assume a 5 foot average depth. Above-ground sizes assume 4 feet of water.</p>
          <div className="pv-tables">
            <SizeTable head="In-ground" rows={IN_GROUND} />
            <SizeTable head="Above ground, round" rows={ABOVE_GROUND_ROUND} />
            <SizeTable head="Above ground, oval" rows={ABOVE_GROUND_OVAL} />
          </div>

          <h2>What to do with your gallons</h2>
          <p>Every chemical dose starts with pool volume. These tools and guides use it.</p>
          <ul className="pv-links">
            {TOOL_LINKS.map(([href, title, line]) => (
              <li key={href}><a href={gallons ? `${href}?gallons=${gallons}` : href}><b>{title}</b><span>{line}</span></a></li>
            ))}
            {GUIDE_LINKS.map(([href, title, line]) => (
              <li key={href}><a href={href}><b>{title}</b><span>{line}</span></a></li>
            ))}
          </ul>

          <h2>Common questions</h2>
          <div className="pv-faq">
            {FAQ.map(([q, a], i) => (
              <details key={q}>
                <summary>{q}</summary>
                <div className="pv-faq-a">
                  <p>{a}</p>
                  {i === FAQ.length - 1 && (
                    <table className="pv-table pv-formula">
                      <thead><tr><th scope="col">Shape</th><th scope="col">Gallons</th></tr></thead>
                      <tbody>{FORMULAS.map(([s, f]) => <tr key={s}><td>{s}</td><td>{f}</td></tr>)}</tbody>
                    </table>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>

        <div className="pv-pro-wrap"><PoolProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
