import React from 'react';
import { ArrowDown, ArrowUp, Gauge } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import AlkalinityCard from '../landing/guides/AlkalinityCard.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import {
  ALK_GUIDE_PATH, ALK_GUIDE_DESCRIPTION, ALK_GUIDE_H1, ALK_GUIDE_H1_LEAD, ALK_GUIDE_H1_SOFT, ALK_GUIDE_LEDE, ALK_GUIDE_PUBLISHED, ALK_GUIDE_MODIFIED, ALK_GUIDE_BYLINE,
} from '../landing/guides/alkalinityMeta.js';

// /guides/pool-alkalinity: the ninth guide, from the owner's brief of 2026-11-29, on the pH and stabilizer
// guides' template (pages/guide-ph.jsx): one h1 (two tones), an h2 per part, h3s for the sub-headings, the
// low/high cards and the FAQ's questions; their tables, tip boxes, pull quotes, step lists, low/high cards, FAQ
// and Sources block, and the pH guide's phone jump labels and red (--ph-red, shared in guide.css). The hero's
// right column is the "your pH over a week" card (landing/guides/AlkalinityCard.jsx), the page's one new piece.
// No "Run a pool route?" panel or question list: the brief allows one product mention, the linked sentence in
// Part 6. Everything is in the pre-rendered markup.
//
// Five parts are unfinished or await the owner's review, as the brief says (search for TODO-):
//   TODO-TARGETS     the salt water (60 to 80 ppm) and tablet pool (100 to 120 ppm) targets, Part 2's table
//   TODO-BOTH-OFF    the "When pH and alkalinity are both off" table, Part 2
//   TODO-TRICK       the "The trick is ..." box in Part 4 needs the owner's own method
//   TODO-SOURCES     the Sources list is empty
//   TODO-SHARE-IMAGE the share image (shareImages.js's guideAlkalinity) hasn't been reviewed by the owner

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${ALK_GUIDE_PATH}`;

const FAQ = [
  ['What should pool alkalinity be?', '80 to 120 ppm for most pools.'],
  ['How do I raise alkalinity in my pool?', 'Add baking soda. About 1.5 pounds per 10,000 gallons raises alkalinity by 10 ppm. Spread it across the deep end with the pump running and retest after a few hours.'],
  ['How do I lower alkalinity in my pool?', 'Add muriatic acid to bring pH down to about 7.2, then aerate the water until pH climbs back. Repeat until alkalinity reaches your target.'],
  ['Is alkalinity increaser the same as baking soda?', 'Yes. Both are sodium bicarbonate, and the dose is the same.'],
  ['Should I fix alkalinity or pH first?', 'Alkalinity. Changing it moves pH, and pH will not hold until alkalinity is in range.'],
  ['Will alkalinity come down on its own?', 'Slowly. Acid, chlorine tablets and rain all lower it over time. If it is well above 120 ppm, lowering it yourself is faster.'],
  ['Can I swim with high alkalinity?', 'Usually, yes. High alkalinity is hard on the pool, not on swimmers. Check that pH and chlorine are in range before anyone gets in.'],
  ['Does baking soda raise pH too?', 'A little. It mainly raises alkalinity. To raise pH on its own, use soda ash.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: ALK_GUIDE_H1,
    description: ALK_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: ALK_GUIDE_PUBLISHED,
    dateModified: ALK_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Pool alkalinity', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

// The jump links: the other guides' icons; on phones (600px and under) the short label shows and the full one
// stays for screen readers (the pH guide's rules).
const SHORTCUTS = [
  ['level', 'The right level', 'Right level', Gauge],
  ['raise', 'Raise alkalinity', 'Raise it', ArrowUp],
  ['lower', 'Lower alkalinity', 'Lower it', ArrowDown],
];

const TOC = [
  ['what', 'What alkalinity does'],
  ['level', 'The right level'],
  ['test', 'How to test it'],
  ['raise', 'How to raise alkalinity'],
  ['lower', 'How to lower alkalinity'],
  ['signs', 'High and low alkalinity'],
  ['questions', 'Common questions'],
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table (guide.css .gd-table) in its scrolling frame. cols: header cells; rows: cells; num: the column
 *  indexes holding short figures (no wrapping, tabular digits). */
function Table({ cols, rows, stack, num = [] }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table${stack ? ' is-stack' : ''}`}>
        <thead><tr>{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>{r.map((c, i) => <td key={i} className={num.includes(i) ? 'num' : undefined}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GuideAlkalinityPage() {
  return (
    <div className="mktg guide-page guide-alk relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--alk">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{ALK_GUIDE_H1_LEAD} <span className="gd-h1-soft">{ALK_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{ALK_GUIDE_LEDE}</p>
                <p className="gd-byline">{ALK_GUIDE_BYLINE}</p>
                <ul className="gd-in">
                  {SHORTCUTS.map(([id, label, short, Icon]) => (
                    <li key={id}>
                      <a href={`#${id}`}>
                        <Icon strokeWidth={1.9} aria-hidden="true" />
                        <span className="ph-in-full">{label}</span>
                        <span className="ph-in-short" aria-hidden="true">{short}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <AlkalinityCard />
            </div>
          </div>
        </header>

        <div className="container">
          <div className="gd-body">
            <GuideToc items={TOC} articleId="gd-art" />

            <article className="gd-art" id="gd-art">
              <div className="gd-short">
                <h2>The short version</h2>
                <ol>
                  <li>Total alkalinity is the buffer that holds pH steady. It is not the same thing as pH.</li>
                  <li>Aim for 80 to 120 ppm.</li>
                  <li>Too low, and pH bounces with every dose. Too high, and pH keeps climbing and is hard to bring down.</li>
                  <li>To raise it, add baking soda. Alkalinity increaser is the same chemical.</li>
                  <li>To lower it, add muriatic acid, then aerate the water to bring pH back up.</li>
                  <li>Fix alkalinity before you fix pH. The pH will not hold until you do.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What alkalinity does</h2>
                <p><b>Total alkalinity is your pool's shock absorber.</b> It measures the dissolved minerals that soak up acid and keep pH from swinging every time something is added to the water.</p>
                <p><b>Too little, and pH bounces.</b> A dose of chlorine, a rainstorm or a busy weekend can send pH up or down in a day. The water turns corrosive and hard to keep balanced.</p>
                <p><b>Too much, and pH gets stubborn.</b> It drifts high, climbs back within days of adding acid, and brings scale and cloudy water with it.</p>
                <div className="gd-note"><p><b>Alkalinity and pH are not the same thing.</b> pH is the reading. Alkalinity is what holds that reading in place. See <a className="gd-a" href={PH_GUIDE_PATH}>our pH guide</a> for the reading itself.</p></div>
              </section>

              <section id="level" aria-labelledby="level-title">
                <Part n={2} />
                <h2 id="level-title">The right alkalinity level</h2>
                <p>For most pools the target is <b>80 to 120 ppm</b>.</p>
                {/* TODO-TARGETS: the salt water (60 to 80 ppm) and tablet pool (100 to 120 ppm) targets are unverified. */}
                <Table
                  stack
                  cols={['Type of pool', 'Target', 'Why']}
                  rows={[
                    ['Most chlorine pools', '80 to 120 ppm', 'Enough buffer to hold pH steady without making it stubborn'],
                    ['Salt water pool', '60 to 80 ppm', <><a className="gd-a" href="/guides/how-to-adjust-a-salt-chlorine-generator">Salt cells</a> push pH up. A lower level slows the climb</>],
                    ['Tablet pool', '100 to 120 ppm', 'Tablets are acidic and wear alkalinity down over time'],
                  ]}
                />
                <p><b>Fix alkalinity first, then pH.</b> Changing alkalinity moves pH with it. If you set pH first, you will be setting it twice.</p>
                <h3 className="gd-sub">How to adjust alkalinity in a pool</h3>
                <ul className="gd-list">
                  <li><b>Too low?</b> Add baking soda. See <a className="gd-a" href="#raise">how to raise alkalinity</a>.</li>
                  <li><b>Too high?</b> Add muriatic acid, then aerate. See <a className="gd-a" href="#lower">how to lower alkalinity</a>.</li>
                </ul>
                <h3 className="gd-sub">When pH and alkalinity are both off</h3>
                {/* TODO-BOTH-OFF: this table needs the owner's review. */}
                <Table
                  stack
                  cols={['Alkalinity', 'pH', 'What to do']}
                  rows={[
                    ['Low', 'Low', 'Add baking soda first and retest. Use soda ash only if pH is still low'],
                    ['Low', 'High', 'Add baking soda for alkalinity, then a small dose of acid for pH'],
                    ['High', 'Low', 'Aerate. Air raises pH without adding alkalinity'],
                    ['High', 'High', 'Add muriatic acid. It lowers both'],
                  ]}
                />
                <div className="gd-pull"><p>If your pH will not hold, do not add more pH chemicals. Check alkalinity.</p></div>
              </section>

              <section id="test" aria-labelledby="test-title">
                <Part n={3} />
                <h2 id="test-title">How to test it</h2>
                <p>We recommend a drop test kit. With most kits you add drops one at a time until the sample changes color, and each drop counts as 10 ppm.</p>
                <ul className="gd-list">
                  <li><b>Weekly.</b> Test at least once a week in season.</li>
                  <li><b>After big changes.</b> Test again after heavy rain, a large refill, or a big dose of acid.</li>
                  <li><b>Before you adjust pH.</b> Always read alkalinity first.</li>
                </ul>
                <div className="gd-note"><p><b>High stabilizer inflates the reading.</b> Part of what the test measures is stabilizer. If yours is high, subtract about a third of the <a className="gd-a" href={STAB_GUIDE_PATH}>stabilizer level</a> from the alkalinity reading to see the true number.</p></div>
              </section>

              <section id="raise" aria-labelledby="raise-title">
                <Part n={4} />
                <h2 id="raise-title">How to raise alkalinity in a pool</h2>
                <p><b>To raise alkalinity, use baking soda.</b> It increases alkalinity with only a small effect on pH, which is what you want.</p>
                <h3 className="gd-sub">How much baking soda to raise alkalinity</h3>
                <p>About 1.5 pounds per <a className="gd-a" href="/tools/pool-volume-calculator">10,000 gallons</a> raises alkalinity by 10 ppm.</p>
                <Table
                  num={[1, 2]}
                  cols={['Pool size', 'To add 10 ppm', 'To add 30 ppm']}
                  rows={[
                    ['10,000 gallons', '1 lb 8 oz', '4 lb 8 oz'],
                    ['15,000 gallons', '2 lb 4 oz', '6 lb 12 oz'],
                    ['20,000 gallons', '3 lb', '9 lb'],
                    ['30,000 gallons', '4 lb 8 oz', '13 lb 8 oz'],
                  ]}
                />
                <p><b>An example.</b> A 15,000 gallon pool tests at 60 ppm and you want 90. You need 30 more ppm, which is about 6 pounds 12 ounces.</p>
                <h3 className="gd-sub">Is alkalinity increaser the same as baking soda?</h3>
                <p><b>Yes.</b> Pool alkalinity increaser is sodium bicarbonate, the same chemical as baking soda from the grocery store. The pool-store bucket usually costs more per pound. Either one works, and the dose is the same.</p>
                <h3 className="gd-sub">How to add it</h3>
                <ol className="gd-steps">
                  <li><b>Test first.</b> Work out how many ppm you need to add.</li>
                  <li><b>Add it in stages.</b> For a big increase, add half, then retest before adding the rest.</li>
                  <li><b>Spread it across the deep end.</b> Pour it over the surface with the pump running. Do not dump it in one pile.</li>
                  <li><b>Brush anything that settles.</b></li>
                  <li><b>Retest after a few hours.</b> Then check pH, which will have moved up a little too.</li>
                </ol>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                <p><b>Do not use soda ash for this.</b> Soda ash raises pH far more than it raises alkalinity. Use it only when both are low.</p>
              </section>

              <section id="lower" aria-labelledby="lower-title">
                <Part n={5} />
                <h2 id="lower-title">How to lower alkalinity in a pool</h2>
                <p><b>To lower alkalinity, use muriatic acid.</b> There is no product that reduces alkalinity on its own. Acid brings it down, and it takes pH down with it. Then you bring pH back up with air, not chemicals.</p>
                <h3 className="gd-sub">How much muriatic acid to lower alkalinity</h3>
                <p>About 26 fluid ounces of muriatic acid per 10,000 gallons lowers alkalinity by 10 ppm.</p>
                <Table
                  num={[1]}
                  cols={['Pool size', 'To remove 10 ppm']}
                  rows={[
                    ['10,000 gallons', '26 fl oz'],
                    ['15,000 gallons', '38 fl oz'],
                    ['20,000 gallons', '51 fl oz'],
                    ['30,000 gallons', '77 fl oz'],
                  ]}
                />
                <div className="gd-note"><p><b>Check your label.</b> These amounts assume full-strength muriatic acid (about 31%). Dry acid works too, at about 2 pounds per 10,000 gallons for the same 10 ppm.</p></div>
                <h3 className="gd-sub">How to do it</h3>
                <ol className="gd-steps">
                  <li><b>Gear up.</b> Gloves and eye protection, every time.</li>
                  <li><b>Add acid until pH reads about 7.2.</b> Pour it slowly in the deep end with the pump running. Do not go below 7.0.</li>
                  <li><b>Aerate.</b> Point the returns up to break the surface, and run any fountains, spillovers or spa jets. Air raises pH without raising alkalinity.</li>
                  <li><b>Wait for pH to climb back to about 7.6.</b> This can take a day or more.</li>
                  <li><b>Test alkalinity and repeat.</b> Each round takes it down a step. Stop when you reach your target.</li>
                </ol>
                <h3 className="gd-sub">Is there an alkalinity decreaser?</h3>
                <p><b>Yes, but it is just acid.</b> Products sold as alkalinity decreaser or pH decreaser are dry acid in a bucket. They work the same way muriatic acid does, so the method above still applies.</p>
                <div className="gd-pull"><p>Raising alkalinity takes an afternoon. Lowering it takes patience.</p></div>
                <p><b>Never mix acid with chlorine,</b> and never pour it into the skimmer.</p>
              </section>

              <section id="signs" aria-labelledby="signs-title">
                <Part n={6} />
                <h2 id="signs-title">High and low alkalinity: signs and causes</h2>
                <div className="gd-two">
                  <div className="is-low">
                    <h3><i aria-hidden="true" />Low alkalinity in a pool</h3>
                    <ul>
                      <li>pH swings from one test to the next.</li>
                      <li>Stains or etching on plaster and around metal fittings.</li>
                      <li>Stinging eyes even when chlorine reads normal.</li>
                    </ul>
                  </div>
                  <div className="is-high">
                    <h3><i aria-hidden="true" />High alkalinity in a pool</h3>
                    <ul>
                      <li>pH keeps climbing back up after you add acid.</li>
                      <li>Cloudy water and white scale on the tile line.</li>
                      <li>You go through acid faster than you should.</li>
                    </ul>
                  </div>
                </div>
                <h3 className="gd-sub">What causes low alkalinity</h3>
                <p><b>Acid, in one form or another.</b> Chlorine tablets are acidic and wear alkalinity down all season. So does every dose of muriatic acid. Heavy rain dilutes it too.</p>
                <h3 className="gd-sub">What causes high alkalinity</h3>
                <p><b>Usually the fill water.</b> Tap and well water in many areas comes out of the hose well above 120 ppm, so every top-off adds more. Overdoing the baking soda is the other common cause.</p>
                <p>
                  <b>For pool pros: check alkalinity on your heaviest acid users.</b> Pull up the pools on your route that take the most acid. Most of them will have alkalinity well over 120 ppm. Lower it once and the weekly acid mostly stops.{' '}
                  <a className="gd-a" href="/">Poolnautics</a> lists acid use by pool, so finding them takes a minute.
                </p>
              </section>

              <section id="questions" className="gd-faq" aria-labelledby="questions-title">
                <span className="gd-num">FAQ</span>
                <h2 id="questions-title">Common questions</h2>
                {FAQ.map(([q, a]) => (
                  <React.Fragment key={q}>
                    <h3>{q}</h3>
                    <p>{a}</p>
                  </React.Fragment>
                ))}
              </section>
              {/* TODO-SOURCES: the Sources list is empty until the owner supplies sources; none are invented. */}
              <div className="gd-sources">
                <p className="gd-sources-h">Sources</p>
                <p className="gd-reviewed">Last reviewed: November 2026</p>
              </div>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
