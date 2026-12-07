import React from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools-stabilizer/stabilizer-calculator.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import StabilizerCalculator from '../landing/tools-stabilizer/StabilizerCalculator.jsx';
import { RAISE_TABLE } from '../landing/tools-stabilizer/stabCalc.js';
import { STAB_TOOL_DESCRIPTION, STAB_TOOL_H1, STAB_TOOL_PATH, STAB_TOOL_TITLE } from '../landing/tools-stabilizer/stabToolMeta.js';
import { ctaHref } from '../landing/onboarding.js';
import { TRIAL_DAYS } from '../aiFacts.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';

// /tools/pool-stabilizer-calculator, from the owner's brief of 2026-11-29: a sibling of the pool volume calculator in
// look, written separately (the brief: no shared markup, classes, styles or script). The back link and the h1, then
// the calculator (landing/tools-stabilizer/StabilizerCalculator.jsx); below it a lookup table, three steps, four
// questions (<details>, closed, but in the HTML), a list of links on, and the pool pro band above the footer.
// Structured data: a free WebApplication, the FAQPage and the breadcrumb (Home > Tools > Pool stabilizer calculator).
//
// Owner TODOs (search for TODO(owner)): the share image (shareImages.js toolStabilizer, drawn but not reviewed), the
// "70 salt" target and its band, the 80 ppm cap and the tablets figure (stabCalc.js), step 3's wording, "a few days",
// and the 30-day trial.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${STAB_TOOL_PATH}`;
const GUIDE = '/guides/pool-stabilizer-cyanuric-acid';

const STEPS = [
  ['Bag it', 'Pour the dose into a sock, pantyhose or fine net and tie it shut.'],
  ['Hang it in the skimmer', 'Tie it to the skimmer lid so it hangs in the basket without filling it.'],
  // TODO(owner): confirm step 3 wording.
  ['Let it dissolve', 'Keep the pump running. Retest once the bag is empty.'],
];

const FAQ = [
  ['How do I lower stabilizer?', 'Replace water. Stabilizer does not burn off, evaporate or filter out, so draining part of the pool and refilling is the only reliable way to bring it down. Set a lower target above to see how much.'],
  ['Why did my stabilizer go up on its own?', 'Chlorine tablets (trichlor) and dichlor shock both contain it. Every pound you add leaves stabilizer behind, and it builds up over a season.'],
  ['Is stabilizer the same as conditioner or cyanuric acid?', 'Yes. Stabilizer, conditioner, CYA and cyanuric acid are four names for the same thing.'],
  // TODO(owner): confirm "a few days".
  ['How long before I retest?', 'Wait until the bag in the skimmer is empty and the pump has run for a few days. Testing sooner reads low and leads to adding too much.'],
];

const NEXT = [
  [GUIDE, 'Pool stabilizer guide', 'The right level, and what high stabilizer does to chlorine'],
  ['/tools/pool-volume-calculator', 'Pool volume calculator', 'Work out your gallons first'],
  ['/tools/pool-chlorine-calculator', 'Pool chlorine calculator', 'Set your chlorine from your stabilizer level'],
  ['/tools/pool-chlorine-level', 'Pool chlorine level', 'The chlorine to hold at your stabilizer'],
  ['/guides/how-to-shock-a-pool', 'How to shock a pool', 'Shock level depends on your stabilizer reading'],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${PAGE_URL}#app`,
    name: STAB_TOOL_TITLE,
    url: PAGE_URL,
    description: STAB_TOOL_DESCRIPTION,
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
      { '@type': 'ListItem', position: 3, name: 'Pool stabilizer calculator', item: PAGE_URL },
    ],
  },
];

/** The band above the footer for pool companies. */
function ProBand() {
  const theme = usePreviewTheme();
  return (
    <aside className="cy-pro" aria-labelledby="cy-pro-k">
      <div className="cy-pro-txt">
        <p className="cy-pro-k" id="cy-pro-k">Are you a pool pro?</p>
        <p className="cy-pro-line">Poolnautics is software with everything you need to run your pool service business.</p>
      </div>
      <div className="cy-pro-act">
        <a className="cy-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        <a className="cy-pro-link" href={ctaHref(theme)}>{`Get ${TRIAL_DAYS} days free`}</a>
      </div>
    </aside>
  );
}

export default function ToolStabilizerPage() {
  return (
    <div className="mktg cy-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <section className="cy-top">
          <a className="cy-back" href="/tools"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />More tools</a>
          <h1>{STAB_TOOL_H1}</h1>
          <StabilizerCalculator />
          <p className="cy-embed"><a href="/tools/pool-stabilizer-calculator-widget">Add this calculator to your website</a></p>
        </section>

        <div className="cy-more">
          <h2>How much stabilizer to raise 10 ppm</h2>
          <p>A quick lookup if you only need a small bump. Amounts are for granular stabilizer (cyanuric acid).</p>
          {/* Its own box scrolls sideways if the table is ever wider than the screen; the page never does. */}
          <div className="cy-table-scroll">
            <table className="cy-table">
              <thead><tr><th scope="col">Pool size</th><th scope="col">+10 ppm</th><th scope="col">+20 ppm</th><th scope="col">+30 ppm</th></tr></thead>
              <tbody>{RAISE_TABLE.map(([s, ...v]) => <tr key={s}><th scope="row">{s}</th>{v.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody>
            </table>
          </div>

          <h2>How to add stabilizer</h2>
          <ol className="cy-steps">
            {STEPS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
          </ol>

          <h2>Common questions</h2>
          <div className="cy-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>

          <h2>Keep going</h2>
          <ul className="cy-next">
            {NEXT.map(([href, t, d]) => (
              <li key={href}><a href={href}><span><b>{t}</b><span>{d}</span></span><ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" /></a></li>
            ))}
          </ul>
        </div>

        <div className="cy-pro-wrap"><ProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
