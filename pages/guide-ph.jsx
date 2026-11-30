import React from 'react';
import { ArrowDown, ArrowUp, Gauge } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import PhScale from '../landing/guides/PhScale.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import {
  PH_GUIDE_PATH, PH_GUIDE_DESCRIPTION, PH_GUIDE_H1, PH_GUIDE_H1_LEAD, PH_GUIDE_H1_SOFT, PH_GUIDE_LEDE, PH_GUIDE_PUBLISHED, PH_GUIDE_MODIFIED, PH_GUIDE_BYLINE,
} from '../landing/guides/phMeta.js';

// /guides/pool-ph: the eighth guide, from the owner's brief of 2026-11-28, on the stabilizer guide's template
// (pages/guide-stabilizer.jsx): one h1 (two tones), an h2 per part, h3s for the sub-headings, the low/high
// cards and the FAQ's questions; its tables, tip boxes, pull quotes, step lists, low/high cards, FAQ and Sources
// block. The hero's right column is the pH colour scale (landing/guides/PhScale.jsx), the page's one new piece.
// No "Run a pool route?" panel or question list: the brief allows one product mention, the linked sentence in
// Part 6. The page's red is guide.css's --ph-red, in one place (the owner hasn't chosen between rgb(220,38,38)
// and the site's rgb(230,0,49)). Everything is in the pre-rendered markup.
//
// Four parts are unfinished drafts, as the brief says (search for TODO-):
//   TODO-DOSE    the soda ash and muriatic acid doses: both tables, both lead sentences, FAQ 6
//   TODO-TRICK   the "The trick is ..." box in Part 4 needs the owner's own method
//   TODO-COLORS  the six swatch colours (landing/guides/PhScale.jsx, shareImages.js's guidePh)
//   TODO-SOURCES the Sources list is empty

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${PH_GUIDE_PATH}`;

const FAQ = [
  ['What should pool pH be?', '7.4 to 7.6 is ideal. Anything from 7.2 to 7.8 is acceptable.'],
  ['How do I lower pH in my pool?', 'Add muriatic acid or dry acid with the pump running. Dose for your pool size, pour it slowly in the deep end, and retest after 30 to 60 minutes.'],
  ['How do I raise pH in my pool?', 'Add soda ash. Dissolve it in a bucket of pool water, pour it in with the pump running, and retest after an hour.'],
  ['Does baking soda raise pH in a pool?', 'Barely. Baking soda raises alkalinity and only nudges pH. To raise pH, use soda ash.'],
  ['How much baking soda does it take to raise pH?', 'Baking soda is dosed for alkalinity, not pH. About 1.5 pounds per 10,000 gallons raises alkalinity by 10 ppm, and pH only rises a little with it.'],
  // TODO-DOSE: the muriatic acid dose is an unverified draft.
  ['How much muriatic acid does it take to lower pH?', 'About one cup (8 fluid ounces) per 10,000 gallons lowers pH by roughly 0.2 at normal alkalinity. Add it in steps and retest.'],
  ['Why does my pH keep going up?', 'Air is usually the cause. Waterfalls, spa jets and salt cells all push pH higher, and high alkalinity speeds it up. Bring alkalinity into range first.'],
  ['Does chlorine change pH?', 'It depends on the type. Tablets pull pH down. Cal hypo pushes it up. Liquid chlorine raises it briefly, then it settles back.'],
  ['How long after adding acid can I swim?', 'Wait at least 30 minutes with the pump running, then retest before anyone gets in.'],
  ['Is pH the same as alkalinity?', 'No. pH is how acidic or basic the water is. Alkalinity is the buffer that keeps pH from swinging.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: PH_GUIDE_H1,
    description: PH_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: PH_GUIDE_PUBLISHED,
    dateModified: PH_GUIDE_MODIFIED,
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
      { '@type': 'ListItem', position: 3, name: 'Pool pH', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

// The jump links: the stabilizer guide's icons; on phones (600px and under) the short label shows and the full
// one stays for screen readers.
const SHORTCUTS = [
  ['level', 'The right level', 'Right level', Gauge],
  ['raise', 'How to raise pH', 'Raise pH', ArrowUp],
  ['lower', 'How to lower pH', 'Lower pH', ArrowDown],
];

const TOC = [
  ['what', 'What pH does'],
  ['level', 'The right level'],
  ['test', 'How to test it'],
  ['raise', 'How to raise pH'],
  ['lower', 'How to lower pH'],
  ['signs', 'High and low pH'],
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

const Bad = ({ children }) => <span className="ph-v is-bad">{children}</span>;
const Good = ({ children }) => <span className="ph-v is-ok">{children}</span>;

export default function GuidePhPage() {
  return (
    <div className="mktg guide-page guide-ph relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--ph">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{PH_GUIDE_H1_LEAD} <span className="gd-h1-soft">{PH_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{PH_GUIDE_LEDE}</p>
                <p className="gd-byline">{PH_GUIDE_BYLINE}</p>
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
              <PhScale />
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
                  <li>pH measures how acidic or basic the water is. 7 is neutral.</li>
                  <li>Aim for 7.4 to 7.6. Anything from 7.2 to 7.8 is acceptable.</li>
                  <li>Low pH stings eyes and eats at metal and plaster. High pH weakens chlorine and causes scale.</li>
                  <li>To lower it, add muriatic acid or dry acid.</li>
                  <li>To raise it, add soda ash. Aeration raises it too, with no chemicals.</li>
                  <li>pH climbs on its own in most pools, so lowering it is the job you will do most. Tablet pools are the exception.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What pH does</h2>
                <p><b>pH is a scale from 0 to 14.</b> Below 7 is acidic. Above 7 is basic. Pool water belongs slightly basic, close to the pH of your own eyes.</p>
                <p><b>Too low, and the water turns corrosive.</b> It stings eyes, etches plaster, and eats at heaters, ladders and anything else made of metal.</p>
                <p><b>Too high, and chlorine gets weaker.</b> Scale forms on tile and inside equipment, and the water turns cloudy.</p>
                <div className="gd-note"><p><b><a className="gd-a" href={ALK_GUIDE_PATH}>pH and alkalinity are not the same thing.</a></b> pH is the reading. Total alkalinity is the buffer that holds that reading steady. If pH will not stay put, alkalinity is usually why.</p></div>
                <p>
                  pH is one of three numbers that decide how well chlorine works. The others are the chlorine level itself and{' '}
                  <a className="gd-a" href={STAB_GUIDE_PATH}>stabilizer</a>.
                </p>
              </section>

              <section id="level" aria-labelledby="level-title">
                <Part n={2} />
                <h2 id="level-title">The right pH level</h2>
                <p>For almost every pool the ideal is <b>7.4 to 7.6</b>. Anything from 7.2 to 7.8 is acceptable.</p>
                <Table
                  stack
                  cols={['pH', 'Verdict', 'What happens']}
                  rows={[
                    ['Below 7.2', <Bad>Too low</Bad>, 'Corrosive. Stings eyes, damages plaster and metal'],
                    ['7.2 to 7.3', <Good>Acceptable</Good>, 'In range, on the low side'],
                    ['7.4 to 7.6', <Good>Ideal</Good>, 'Comfortable, and chlorine works well'],
                    ['7.7 to 7.8', <Good>Acceptable</Good>, 'In range, on the high side'],
                    ['Above 7.8', <Bad>Too high</Bad>, 'Weaker chlorine, scale, cloudy water'],
                  ]}
                />
                <p><b><a className="gd-a" href={ALK_GUIDE_PATH}>Check alkalinity first.</a></b> Total alkalinity should sit between 80 and 120 ppm. If it is out of range, fix it before you chase pH, or the pH will drift right back.</p>
                <div className="gd-pull"><p>If pH will not stay put, the problem is usually alkalinity.</p></div>
              </section>

              <section id="test" aria-labelledby="test-title">
                <Part n={3} />
                <h2 id="test-title">How to test it</h2>
                <p>We recommend a drop test kit. You add a few drops of reagent to a water sample and match the color to the scale. Test strips are quick, but harder to read between colors.</p>
                <ul className="gd-list">
                  <li><b>Weekly.</b> Test at least once a week in season. On a route, test at every visit.</li>
                  <li><b>After big changes.</b> Test again after heavy rain, a refill, or a shock.</li>
                  <li><b>Before you add anything.</b> Never dose acid or soda ash on a guess.</li>
                </ul>
                <div className="gd-note"><p><b>Very high chlorine fools the test.</b> Above about 10 ppm of chlorine, the sample can turn purple and read higher than it really is. Wait for chlorine to come down, then test pH again.</p></div>
                <p><b>Reading at the very top or bottom color?</b> Most kits only read from about 7.0 to 8.0. A sample that matches the last color could be far past it. Treat it as out of range, correct in small steps, and retest.</p>
              </section>

              <section id="raise" aria-labelledby="raise-title">
                <Part n={4} />
                <h2 id="raise-title">How to raise pH in a pool</h2>
                <p><b>To raise pH, use soda ash.</b> It is the standard way to bring pH up, and it is what most products sold as pH increaser contain.</p>
                <h3 className="gd-sub">How much soda ash to raise pH</h3>
                {/* TODO-DOSE: the soda ash dose (this sentence and the table) is an unverified draft. */}
                <p>About 12 ounces per <a className="gd-a" href="/tools/pool-volume-calculator">10,000 gallons</a> increases pH by roughly 0.2 at normal alkalinity.</p>
                <Table
                  num={[1]}
                  cols={['Pool size', 'To raise pH by about 0.2']}
                  rows={[
                    ['10,000 gallons', '12 oz'],
                    ['15,000 gallons', '1 lb 2 oz'],
                    ['20,000 gallons', '1 lb 8 oz'],
                    ['30,000 gallons', '2 lb 4 oz'],
                  ]}
                />
                <div className="gd-note"><p><b>Check your label.</b> The dose depends on your alkalinity and on the product. Read the dosing chart on yours and go with it if the numbers differ.</p></div>
                <h3 className="gd-sub">How to add it</h3>
                <ol className="gd-steps">
                  <li><b>Test first.</b> Check pH and alkalinity before you add anything.</li>
                  <li><b>Dissolve it.</b> Stir the soda ash into a bucket of pool water.</li>
                  <li><b>Pour it in slowly.</b> Walk it around the deep end with the pump running.</li>
                  <li><b>Expect a little cloud.</b> The water can haze for an hour or so. It clears on its own.</li>
                  <li><b>Retest after an hour.</b> Add more only if you still need it.</li>
                </ol>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                <h3 className="gd-sub">Does baking soda raise pH in a pool?</h3>
                <p><b>Barely.</b> Baking soda raises total alkalinity. It only nudges pH, and it will never take it much past 8. If your pH is low and your alkalinity is fine, baking soda is the wrong product.</p>
                <p><b><a className="gd-a" href={ALK_GUIDE_PATH}>Use it when alkalinity is low.</a></b> About 1.5 pounds of baking soda per 10,000 gallons raises alkalinity by 10 ppm. If both pH and alkalinity are low, fix alkalinity with baking soda first, then retest pH. It often comes up on its own.</p>
                <h3 className="gd-sub">Other ways to bring pH up</h3>
                <ul className="gd-list">
                  <li><b>Aeration.</b> Fountains, spillovers, or returns pointed up at the surface increase pH without raising alkalinity. Slow, but free.</li>
                  <li><b>Borax.</b> Raises pH with less effect on alkalinity than soda ash.</li>
                </ul>
                <div className="gd-pull"><p>Raising pH takes a scoop. Lowering it takes gloves and goggles.</p></div>
              </section>

              <section id="lower" aria-labelledby="lower-title">
                <Part n={5} />
                <h2 id="lower-title">How to lower pH in a pool</h2>
                <p><b>To lower pH, use muriatic acid.</b> It is the fastest and cheapest way to bring pH down. Dry acid does the same job in granular form.</p>
                <h3 className="gd-sub">How much muriatic acid to lower pH</h3>
                {/* TODO-DOSE: the muriatic acid dose (this sentence and the table) is an unverified draft. */}
                <p>About 8 fluid ounces, one cup, drops the pH of a 10,000 gallon pool by roughly 0.2 at normal alkalinity.</p>
                <Table
                  num={[1]}
                  cols={['Pool size', 'To lower pH by about 0.2']}
                  rows={[
                    ['10,000 gallons', '8 fl oz'],
                    ['15,000 gallons', '12 fl oz'],
                    ['20,000 gallons', '16 fl oz'],
                    ['30,000 gallons', '24 fl oz'],
                  ]}
                />
                <div className="gd-note"><p><b>Check your label.</b> These amounts assume full-strength muriatic acid (about 31%). Weaker acid and dry acid dose differently, and high alkalinity takes more.</p></div>
                <h3 className="gd-sub">How to add it</h3>
                <ol className="gd-steps">
                  <li><b>Gear up.</b> Gloves and eye protection, every time.</li>
                  <li><b>Keep the pump running.</b> The acid has to mix, not sink.</li>
                  <li><b>Pour low and slow.</b> Close to the water, in the deep end, in front of a return. Stay away from the skimmer and the walls.</li>
                  <li><b>Never mix it with chlorine.</b> Not in a bucket, not in the skimmer, not back to back in the same spot.</li>
                  <li><b>Split big corrections.</b> Add part, wait, retest, then add the rest.</li>
                  <li><b>Retest after 30 to 60 minutes.</b></li>
                </ol>
                <p><b>Dry acid</b> is the granular option. It is easier to carry and store, and gentler to handle. It costs more per dose and adds sulfates to the water over time.</p>
              </section>

              <section id="signs" aria-labelledby="signs-title">
                <Part n={6} />
                <h2 id="signs-title">High and low pH: signs and causes</h2>
                <div className="gd-two">
                  <div className="is-low">
                    <h3><i aria-hidden="true" />Low pH in a pool</h3>
                    <ul>
                      <li>Eyes sting and skin feels dry after a swim.</li>
                      <li>Rust-colored or green stains appear near metal fittings.</li>
                      <li>Plaster feels rough or looks etched.</li>
                    </ul>
                  </div>
                  <div className="is-high">
                    <h3><i aria-hidden="true" />High pH in a pool</h3>
                    <ul>
                      <li>White, crusty scale on the tile line.</li>
                      <li>Cloudy water even though chlorine reads normal.</li>
                      <li>The pool needs more chlorine than it used to.</li>
                    </ul>
                  </div>
                </div>
                <h3 className="gd-sub">What causes high pH</h3>
                <p><b>Most pools drift up, not down.</b> Anything that stirs air into the water pushes pH higher: waterfalls, spillovers, spa jets, and <a className="gd-a" href="/guides/how-to-adjust-a-salt-chlorine-generator">salt cells</a>. High alkalinity makes the climb faster. New plaster does it for months.</p>
                <h3 className="gd-sub">What causes low pH</h3>
                <p><b>Tablets are the usual cause.</b> Trichlor tablets are acidic, so a pool run on tablets tends to drift low. Heavy rain and too much acid do it too.</p>
                <p>
                  <b>On a route, a pH that will not stay put is a clue.</b> If a pool needs acid at every visit, look for the reason: a spillover, a spa that runs daily, a salt cell, or high alkalinity. Fix that and the pH settles.{' '}
                  <a className="gd-a" href="/">Poolnautics</a> keeps each pool's pH readings in order, so a steady climb stands out.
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
