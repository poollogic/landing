import React from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools-chlorine-level/chlorine-level.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { LevelCard, LevelChart, useLevel } from '../landing/tools-chlorine-level/ChlorineLevelTool.jsx';
import { LEVEL_TOOL_DESCRIPTION, LEVEL_TOOL_H1, LEVEL_TOOL_PATH } from '../landing/tools-chlorine-level/chlorineLevelMeta.js';
import { ctaHref } from '../landing/onboarding.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';

// /tools/pool-chlorine-level, from the owner's brief of 2026-11-29: a sibling of the other tool pages in look, written
// separately (the brief: no shared markup, classes, styles or script). The back link and the h1, then the tool
// (landing/tools-chlorine-level/ChlorineLevelTool.jsx); below it the chart (its row follows the stabilizer), why the
// level depends on stabilizer, four questions (<details>, closed, but in the HTML), next steps, and the pool pro band
// above the footer. Structured data: a free WebApplication, the FAQPage and the breadcrumb (Home > Tools > Pool
// chlorine level).
//
// Owner TODOs (search for TODO(owner)): the four values in levelMath.js, the swim wording, the pool pro band's line
// and the 30-day trial.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${LEVEL_TOOL_PATH}`;
const STAB_TOOL = '/tools/pool-stabilizer-calculator';

const FAQ = [
  ['What is the ideal chlorine level for a pool?', 'For most outdoor pools with 30 to 50 ppm of stabilizer, the ideal free chlorine level is about 2.5 to 4 ppm. Higher stabilizer needs more. Use the calculator at the top of this page for your exact number.'],
  ['What chlorine level should a salt pool be?', 'Salt pools usually run 60 to 80 ppm of stabilizer, so they need about 4.5 to 6 ppm of free chlorine. Many salt system manuals list 1 to 3 ppm, which suits a pool with much less stabilizer.'],
  ['Is 5 ppm of chlorine too high to swim?', 'It depends on stabilizer. At 60 to 80 ppm of stabilizer, 5 ppm is the normal level for the pool. At 30 ppm it is on the high side but not unusual after a dose.'],
  // [question, answer as text (the FAQPage's), the answer as page markup if it links]
  ['Is this free chlorine or total chlorine?', 'Free chlorine. That is the chlorine still available to work. Total chlorine includes the part that has already been used up.',
    <><a href="/guides/free-chlorine-vs-total-chlorine">Free chlorine</a>. That is the chlorine still available to work. Total chlorine includes the part that has already been used up.</>],
  ['Why does my pool smell like chlorine if the level is fine?', 'The smell comes from used-up chlorine, which a free chlorine test does not show, so a pool can read fine and still need shocking: see why your pool smells like chlorine.',
    <>The smell comes from used-up chlorine, which a free chlorine test does not show, so a pool can read fine and still need shocking: see <a href="/guides/why-does-my-pool-smell-like-chlorine">why your pool smells like chlorine</a>.</>],
];

const NEXT = [
  ['/tools/pool-chlorine-calculator', 'Chlorine calculator', 'How much to add to reach your level'],
  [STAB_TOOL, 'Stabilizer calculator', 'Raise it, or see how much water to replace'],
  ['/guides/how-to-shock-a-pool', 'How to shock a pool', 'When the pool needs the shock level'],
  ['/guides/how-to-adjust-a-salt-chlorine-generator', 'Adjust a salt chlorine generator', 'Hold this level on a salt pool'],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${PAGE_URL}#app`,
    name: 'Pool chlorine level calculator',
    url: PAGE_URL,
    description: LEVEL_TOOL_DESCRIPTION,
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
      { '@type': 'ListItem', position: 3, name: 'Pool chlorine level', item: PAGE_URL },
    ],
  },
];

function LevelProBand() {
  const theme = usePreviewTheme();
  return (
    <aside className="lvl-pro" aria-labelledby="lvl-pro-k">
      <div>
        <p className="lvl-pro-k" id="lvl-pro-k">Are you a pool pro?</p>
        {/* TODO(owner): confirm this line describes the product accurately. */}
        <p className="lvl-pro-line">Poolnautics flags readings that are out of range, so a low pool gets caught before it turns green.</p>
      </div>
      <div className="lvl-pro-act">
        <a className="lvl-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        {/* TODO(owner): confirm the trial is 30 days (landing/onboarding.js says the trial is 30 days). */}
        <a className="lvl-pro-link" href={ctaHref(theme)}>Get 30 days free</a>
      </div>
    </aside>
  );
}

export default function ToolChlorineLevelPage() {
  const level = useLevel();
  return (
    <div className="mktg lvl-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <section className="lvl-top">
          <a className="lvl-back" href="/tools"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />More tools</a>
          <h1>{LEVEL_TOOL_H1}</h1>
          <LevelCard {...level} />
        </section>

        <div className="lvl-more">
          <h2>Pool chlorine level chart</h2>
          <p>Most charts say to keep chlorine at 1 to 3 ppm. With high stabilizer, that is too low. There is no single ideal chlorine level for every pool: the optimal level rises with stabilizer, because stabilizer holds some of the chlorine back. Your row is highlighted.</p>
          <LevelChart r={level.r} />

          <h2>Why chlorine depends on stabilizer</h2>
          <p>Stabilizer protects chlorine from the sun, but it does it by holding on to it. The more stabilizer in the water, the less of your chlorine is free to work at any moment. So a pool at 80 ppm of stabilizer needs about twice the chlorine reading of a pool at 40 ppm to be just as clean.</p>
          <p>That is why a pool can test at 3 ppm and still turn green. The reading is fine for low stabilizer and too low for high stabilizer. If your stabilizer is above 80 ppm, lower it first with the <a href={STAB_TOOL}>stabilizer calculator</a>.</p>

          <h2>Common questions</h2>
          <div className="lvl-faq">
            {FAQ.map(([q, a, node]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{node || a}</p>
              </details>
            ))}
          </div>

          <h2>Next steps</h2>
          <ul className="lvl-next">
            {NEXT.map(([href, t, d]) => (
              <li key={href}><a href={href}><span><b>{t}</b><span>{d}</span></span><ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" /></a></li>
            ))}
          </ul>
        </div>

        <div className="lvl-pro-wrap"><LevelProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
