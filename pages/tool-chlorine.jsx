import React from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools-chlorine/chlorine-calculator.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import ChlorineCalculator from '../landing/tools-chlorine/ChlorineCalculator.jsx';
import { RAISE_TABLE } from '../landing/tools-chlorine/chlorineMath.js';
import { CHLORINE_TOOL_DESCRIPTION, CHLORINE_TOOL_H1, CHLORINE_TOOL_PATH } from '../landing/tools-chlorine/chlorineToolMeta.js';
import { ctaHref } from '../landing/onboarding.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';

// /tools/pool-chlorine-calculator, from the owner's brief of 2026-11-29: a sibling of the other tool pages in look,
// written separately (the brief: no shared markup, classes, styles or script). The back link and the h1, then the
// calculator (landing/tools-chlorine/ChlorineCalculator.jsx); below it two tables, the products, six questions
// (<details>, closed, but in the HTML), related links, and the pool pro band above the footer. Structured data: a free
// WebApplication, the FAQPage and the breadcrumb (Home > Tools > Pool chlorine calculator).
//
// Owner TODOs (search for TODO(owner)): the share image (shareImages.js toolChlorine, drawn but not reviewed), the
// four values at the top of chlorineMath.js, the swim answer, the pool pro band's line and the 30-day trial.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${CHLORINE_TOOL_PATH}`;
const STAB_TOOL = '/tools/pool-stabilizer-calculator';

const RAISE_HEAD = [['Liquid 12.5%', '1 gal'], ['Bleach 7.5%', '1 gal'], ['Cal hypo', '1 lb'], ['Dichlor', '1 lb']];

const PRODUCTS = [
  ['Liquid chlorine (12.5%)', 'Adds chlorine and nothing else. The everyday choice for most service routes.'],
  ['Bleach (around 7.5%)', 'The same thing as liquid chlorine, only weaker. Use plain, unscented bleach.'],
  ['Cal hypo (65%)', 'A powder that also adds calcium. Fine for soft water, a problem if calcium is already high.'],
  ['Dichlor (56%)', 'A fast-dissolving powder that also adds stabilizer. Handy when stabilizer is low, risky when it is not.'],
];

const FAQ = [
  ['How much liquid chlorine do I add per 10,000 gallons?', 'One gallon of 12.5% liquid chlorine raises 10,000 gallons by 12.5 ppm, so a quart raises it by about 3 ppm. Use the calculator above for your pool size.'],
  ['How much chlorine does a pool use in a week?', 'It depends on sun, heat, swimmers and your stabilizer level. This calculator assumes about 1 ppm a day and sizes the dose to carry the pool to your next visit. If the reading is always low when you come back, the pool is using more than that.'],
  ['Can I use household bleach in a pool?', 'Yes. Bleach and liquid pool chlorine are the same chemical at different strengths, so you need more of it. Use plain, unscented bleach with no additives.'],
  ['Does this work for chlorine tablets?', 'No. Tablets dissolve slowly over days, so they hold a level but cannot raise it on the spot. Use liquid or powder to get to your target, then let tablets or a salt cell keep it there. On a salt pool? See how to adjust a salt chlorine generator.',
    <>No. Tablets dissolve slowly over days, so they hold a level but cannot raise it on the spot. Use liquid or powder to get to your target, then let tablets or a salt cell keep it there. On a salt pool? See <a href="/guides/how-to-adjust-a-salt-chlorine-generator">how to adjust a salt chlorine generator</a>.</>],
  ['Why does my chlorine disappear so fast?', 'Usually sunlight and low stabilizer, or something in the water using it up, like algae. Check your stabilizer first. If chlorine drops overnight with the sun down, the pool likely needs shocking.'],
  // TODO(owner): replace this answer with your own rule once the swim threshold is confirmed.
  ['How long after adding chlorine can I swim?', 'For a normal dose like this, wait until it has mixed in with the pump running and the reading is back in the normal range. After shocking, wait longer.'],
];

const RELATED = [
  ['/guides/how-to-shock-a-pool', 'How to shock a pool'],
  [STAB_TOOL, 'Stabilizer calculator'],
  ['/tools/pool-volume-calculator', 'Pool volume calculator'],
  ['/guides/green-pool', 'Green pool'],
  ['/guides/cloudy-pool-water', 'Cloudy pool water'],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${PAGE_URL}#app`,
    name: 'Pool chlorine calculator',
    url: PAGE_URL,
    description: CHLORINE_TOOL_DESCRIPTION,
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
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${ORIGIN}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Pool chlorine calculator', item: PAGE_URL },
    ],
  },
];

/** The band above the footer for pool companies. */
function PoolProBand() {
  const theme = usePreviewTheme();
  return (
    <aside className="clc-pro" aria-labelledby="clc-pro-k">
      <div>
        <p className="clc-pro-k" id="clc-pro-k">Are you a pool pro?</p>
        {/* TODO(owner): confirm this line describes the product accurately. */}
        <p className="clc-pro-line">Poolnautics tracks the chemicals your techs use at every stop, so you know what each pool costs you.</p>
      </div>
      <div className="clc-pro-act">
        <a className="clc-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        {/* TODO(owner): confirm the trial is 30 days (landing/onboarding.js says the trial is 30 days). */}
        <a className="clc-pro-link" href={ctaHref(theme)}>Get 30 days free</a>
      </div>
    </aside>
  );
}

export default function ToolChlorinePage() {
  return (
    <div className="mktg clc-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <section className="clc-top">
          <a className="clc-back" href="/tools"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />More tools</a>
          <h1>{CHLORINE_TOOL_H1}</h1>
          <ChlorineCalculator />
        </section>

        <div className="clc-more">
          <h2>How much one gallon of chlorine raises a pool</h2>
          <p>The quick way to size a dose: know what one jug or one pound does to your pool. Figures are the rise in free chlorine, in ppm. Test free chlorine, not total. <a href="/guides/free-chlorine-vs-total-chlorine">Here is the difference.</a></p>
          <table className="clc-table clc-raise">
            <thead>
              <tr>
                <th scope="col">Pool size</th>
                {RAISE_HEAD.map(([p, a]) => <th scope="col" key={p}><span>{p}</span><span>{a}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {RAISE_TABLE.map(([s, ...v]) => (
                <tr key={s}><th scope="row">{s}</th>{v.map((x, i) => <td key={i}>{x}<span className="clc-unit-ppm"> ppm</span></td>)}</tr>
              ))}
            </tbody>
          </table>

          <h2 id="chlorine-level">What should my chlorine level be?</h2>
          <p>It depends on your stabilizer. A good floor is 7.5 percent of your stabilizer reading. See the full chart and check your own reading with the <a href="/tools/pool-chlorine-level">pool chlorine level calculator</a>.</p>

          <h2>Which chlorine should I use?</h2>
          <dl className="clc-kinds">
            {PRODUCTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
          </dl>

          <h2>Common questions</h2>
          <div className="clc-faq">
            {FAQ.map(([q, a, node]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{node || a}</p>
              </details>
            ))}
          </div>

          <h2>Related</h2>
          <ul className="clc-related">
            {RELATED.map(([href, t]) => <li key={href}><a href={href}>{t}</a></li>)}
          </ul>
        </div>

        <div className="clc-pro-wrap"><PoolProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
