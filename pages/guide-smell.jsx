import React from 'react';
import { Check, Shield, WavesLadder } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import '../landing/guides/smell/smell.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import SmellCard from '../landing/guides/smell/SmellCard.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import { CLOUDY_GUIDE_PATH } from '../landing/guides/cloudyPoolMeta.js';
import { GREEN_GUIDE_PATH } from '../landing/guides/greenPoolMeta.js';
import { SALT_GUIDE_PATH } from '../landing/guides/saltMeta.js';
import { FT_GUIDE_PATH } from '../landing/guides/freeTotalMeta.js';
import {
  SMELL_GUIDE_PATH, SMELL_GUIDE_DESCRIPTION, SMELL_GUIDE_H1, SMELL_GUIDE_H1_LEAD, SMELL_GUIDE_H1_SOFT, SMELL_GUIDE_LEDE, SMELL_GUIDE_PUBLISHED, SMELL_GUIDE_MODIFIED, SMELL_GUIDE_BYLINE,
} from '../landing/guides/smellMeta.js';

// /guides/why-does-my-pool-smell-like-chlorine: the seventeenth guide, from the owner's brief of 2026-11-29, in
// "Water chemistry" on /guides. The guides' template (the stabilizer guide's structure and classes): one h1 (two
// tones), six parts (h2), the FAQ and the Sources line, h3s for the sub-headings and questions; the template's
// tables, tip box, lists and step lists. New for this page only (landing/guides/smell/, styled by smell.css, classes
// smc-): the hero's myth-and-truth card, the green answer box and the red warning box. Every table has a header row
// and row headers; Part 6's becomes blocks on phones. No "Run a pool route?" panel: one product mention, the linked
// sentence in Part 6. Plain words: "used-up chlorine" in running text, "chloramines" only where the brief has it.
// Everything is in the pre-rendered markup. Structured data: Article, FAQPage, HowTo (getting rid of the smell) and
// the breadcrumb.
//
// Owner TODOs (search for TODO(owner)): Part 4's steps 4 to 6, and Part 6's "fades within the hour" and "musty or
// earthy" rows and its Poolnautics sentence.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${SMELL_GUIDE_PATH}`;
const CHLORINE_TOOL = '/tools/pool-chlorine-calculator';
const CHLORINE_LEVEL = '/tools/pool-chlorine-level';

const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

const SHORTCUTS = [
  ['fix', 'Fix it now', Check],
  ['safe', 'Is it safe to swim?', WavesLadder],
  ['prevent', 'Stop it coming back', Shield],
];

const TOC = [
  ['what', 'What causes the smell'],
  ['signs', 'Other signs'],
  ['safe', 'Is it safe to swim?'],
  ['fix', 'How to get rid of it'],
  ['prevent', 'How to stop it coming back'],
  ['other', 'When it is something else'],
  ['questions', 'Common questions'],
];

// How to get rid of the chlorine smell: the page's steps and the HowTo's. [title, the rest, the rest as page markup
// if it links]
const FIX = [
  ['Test free and total chlorine.', 'Write both numbers down.'],
  ['Work out the gap.', 'Total minus free. That is how much used-up chlorine is in the water.'],
  ['Add about ten times the gap.', 'A gap of 1 ppm needs about 10 ppm of chlorine. The chlorine calculator turns that into gallons for your pool.',
    <>A gap of 1 ppm needs about 10 ppm of chlorine. The <A href={CHLORINE_TOOL}>chlorine calculator</A> turns that into gallons for your pool.</>],
  ['Add it in the evening', 'with the pump running, and leave the pump on overnight.'],
  ['Retest the next day.', 'Free and total should be close together again, and the smell should be gone or fading.'],
  ['Wait to swim', 'until chlorine has dropped back to its normal level.'],
];

// [question, answer as text (the FAQPage's), the answer as page markup if it links]
const FAQ = [
  ['Does a chlorine smell mean there is too much chlorine in the pool?', 'No. It almost always means there is too little working chlorine. The smell comes from chlorine that has already been used up.'],
  ['Why do my eyes burn in the pool?', 'Usually the same used-up chlorine that causes the smell, sometimes along with pH that is too high or too low. Fresh chlorine at the right level rarely stings.'],
  ['How do I get rid of the chlorine smell in my pool?', 'Shock the pool. Add about ten times the gap between your total and free chlorine readings, run the pump overnight, and retest the next day.'],
  ['How long does the smell take to go after shocking?', 'Often by the next day. A pool that was badly behind can take a second dose.'],
  ['Why does my indoor pool smell so strongly?', 'Indoors there is no sunlight and little fresh air, so used-up chlorine builds in the water and the smell collects in the room. Indoor pools need shocking more often and good ventilation.'],
  ['Why does my hot tub smell like chlorine?', 'For the same reason, only faster. A few people in a small amount of warm water use chlorine up quickly. Shock it after use and keep the level topped up.'],
  ['Should I add less chlorine if my pool smells?', 'No. That makes it worse. The pool needs more chlorine to clear the used-up part.'],
  ['Why does my pool smell like chlorine when the chlorine reads low?', 'Because the smell comes from used-up chlorine, which a basic test does not show. Free chlorine can be near zero while the pool smells strongly. Test total chlorine as well and you will see the gap.'],
  ['Why does my salt water pool smell like chlorine?', 'A salt pool makes its own chlorine, so it can run short in the same way. A strong smell means the salt system is not keeping up. Shock the pool, then see how to adjust a salt chlorine generator.',
    <>A salt pool makes its own chlorine, so it can run short in the same way. A strong smell means the salt system is not keeping up. Shock the pool, then see <A href={SALT_GUIDE_PATH}>how to adjust a salt chlorine generator</A>.</>],
  ['Is the chlorine smell harmful?', 'The chemicals behind it, chloramines, irritate the eyes, skin and lungs, and they are worse indoors where the air does not clear. The bigger concern is what the smell tells you: the water is not being sanitized as it should be.'],
  ['Why does my pool smell like chlorine after I shock it?', 'A short-lived smell right after shocking is normal while the used-up chlorine is being burned off. It should fade within a day. If it does not, the dose was too small. Retest and shock again.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: SMELL_GUIDE_H1,
    description: SMELL_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: SMELL_GUIDE_PUBLISHED,
    dateModified: SMELL_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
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
    '@type': 'HowTo',
    '@id': `${PAGE_URL}#fix`,
    name: 'How to get rid of the chlorine smell',
    url: `${PAGE_URL}#fix`,
    step: FIX.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/\.$/, ''), text: `${t} ${d}`, url: `${PAGE_URL}#fix` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Why does my pool smell like chlorine?', item: PAGE_URL },
    ],
  },
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table in the template's frame (guide.css .gd-table): a header row, and each row's first cell its row header.
 *  stack: on phones (640px and under) each row becomes a block, its first cell a small caps title and every other
 *  cell under its column's name (data-l, smell.css). num: the column indexes holding short figures. */
function Table({ cols, rows, stack, num = [], className = '' }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table smc-table${stack ? ' smc-stack' : ''}${className ? ` ${className}` : ''}`}>
        <thead><tr>{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map(([head, ...cells], j) => (
            <tr key={j}>
              <th scope="row" className={num.includes(0) ? 'num' : undefined}>{head}</th>
              {cells.map((c, i) => <td key={i} className={num.includes(i + 1) ? 'num' : undefined} data-l={stack ? cols[i + 1] : undefined}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The green answer box (new in this guide): a small caps label, then the answer in one paragraph. */
const Answer = ({ children }) => (
  <div className="smc-answer">
    <p className="smc-answer-k">The answer</p>
    <p className="smc-answer-v">{children}</p>
  </div>
);

/** The red warning box (new in this guide): a small caps heading with a red "!" dot, then its paragraph. */
const Warn = ({ title, children }) => (
  <aside className="smc-warn" aria-label={title}>
    <p className="smc-warn-k"><i aria-hidden="true">!</i>{title}</p>
    {children}
  </aside>
);

export default function GuideSmellPage() {
  return (
    <div className="mktg guide-page guide-smell relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--smell">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{SMELL_GUIDE_H1_LEAD} <span className="gd-h1-soft">{SMELL_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{SMELL_GUIDE_LEDE}</p>
                <p className="gd-byline">{SMELL_GUIDE_BYLINE}</p>
                <ul className="gd-in">
                  {SHORTCUTS.map(([id, label, Icon]) => (
                    <li key={id}>
                      <a href={`#${id}`}>
                        <Icon strokeWidth={1.9} aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <SmellCard />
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
                  <li>A pool smells like chlorine when its chlorine has been used up. The smell is not fresh chlorine. It is what is left after chlorine reacts with sweat, urine and sunscreen.</li>
                  <li>A strong smell means the pool does not have enough working chlorine left.</li>
                  <li>The fix is a large dose of chlorine, called shocking, to burn off the used-up part.</li>
                  <li>Do not swim until it is sorted. The water is not being sanitized properly.</li>
                  <li>Keep chlorine at the right level and the smell does not come back.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What causes the chlorine smell in a pool?</h2>
                <Answer>A pool smells like chlorine because the chlorine in it has been used up. When chlorine reacts with sweat, urine and sunscreen it forms chloramines, and they cause the smell. It means the pool needs more chlorine, not less.</Answer>
                <p>Chlorine in a clean pool has very little smell. You can stand next to a well-kept pool and barely notice it.</p>
                <p>The sharp, stinging smell comes later. When chlorine meets sweat, urine, body oils and sunscreen, it reacts with them and gets used up. What is left behind is a group of chemicals called chloramines. They are what you smell.</p>
                <p>So the smell is a sign that the chlorine has been working hard and has run short. The more swimmers and the less fresh chlorine, the stronger it gets.</p>
                <div className="gd-note"><p><b>Think of it like smoke.</b> Smoke does not mean there is plenty of fuel. It means something has been burned. The chlorine smell is the same: it tells you chlorine has been used, not that there is a lot of it.</p></div>
              </section>

              <section id="signs" aria-labelledby="signs-title">
                <Part n={2} />
                <h2 id="signs-title">Red eyes, itchy skin and other signs</h2>
                <p>The smell rarely shows up alone. If you notice these too, they all point to the same cause.</p>
                <ul className="gd-list">
                  <li><b>Red, stinging eyes.</b> Blamed on too much chlorine. Usually caused by too little that works.</li>
                  <li><b>Itchy skin or a cough</b> after swimming, more so indoors.</li>
                  <li><b>Water that looks dull</b> or slightly cloudy. See <A href={CLOUDY_GUIDE_PATH}>cloudy pool water</A>.</li>
                  <li><b>The smell is strongest</b> after a busy weekend, a party or a run of hot days.</li>
                </ul>
                <h3 className="gd-sub">How to confirm it</h3>
                <p>Use a test kit that reads both free chlorine and total chlorine. Free chlorine is the part still working. Total chlorine is everything, including the used-up part.</p>
                <p>If total is clearly higher than free, the gap is the used-up chlorine you are smelling. The <A href={FT_GUIDE_PATH}>free chlorine vs total chlorine guide</A> explains the test and has a checker for your readings.</p>
              </section>

              <section id="safe" aria-labelledby="safe-title">
                <Part n={3} />
                <h2 id="safe-title">Is it safe to swim in a pool that smells like chlorine?</h2>
                <p>Not until you have tested it. A pool that smells strongly has less protection than it should.</p>
                <Table
                  className="smc-t-safe"
                  cols={['What you find', 'Can you swim?']}
                  rows={[
                    ['Faint smell, free chlorine in range, free and total nearly the same', 'Yes. Keep an eye on it.'],
                    ['Strong smell, free chlorine low', 'No. Fix it first.'],
                    ['Strong smell and you cannot test', 'Assume no, and shock the pool.'],
                    ['Indoor pool or enclosed spa with a smell in the air', 'No. Air it out and treat the water.'],
                  ]}
                />
                <Warn title="Do not turn the chlorine down">
                  <p>Cutting back on chlorine because of the smell makes it worse. With less chlorine, more of it gets used up, and the smell gets stronger.</p>
                </Warn>
              </section>

              <section id="fix" aria-labelledby="fix-title">
                <Part n={4} />
                <h2 id="fix-title">How to get rid of the chlorine smell</h2>
                <p>You need to add enough chlorine in one go to burn off the used-up part. This is called shocking the pool.</p>
                {/* TODO(owner): confirm steps 4 to 6 (evening, pump overnight, retest next day, wait to swim). */}
                <ol className="gd-steps">
                  {FIX.map(([t, d, node]) => <li key={t}><b>{t}</b> {node || d}</li>)}
                </ol>
                <h3 className="gd-sub">How much chlorine is that?</h3>
                <p>Roughly what it takes in 12.5% liquid chlorine, rounded to the nearest quarter gallon.</p>
                <Table
                  className="smc-t-dose"
                  num={[0, 1, 2]}
                  cols={['Pool size', 'Gap of 0.5 ppm', 'Gap of 1 ppm']}
                  rows={[
                    ['10,000 gal', '½ gal', '¾ gal'],
                    ['15,000 gal', '½ gal', '1¼ gal'],
                    ['20,000 gal', '¾ gal', '1½ gal'],
                    ['30,000 gal', '1¼ gal', '2½ gal'],
                  ]}
                />
                <p>A bigger gap needs more. Double the gap, double the dose.</p>
                <p><b>Cannot test total chlorine?</b> Shock the pool to the level for its size and stabilizer using the <A href={SHOCK_GUIDE_PATH}>shock guide</A>. That covers it in almost every case.</p>
                <p>If the smell is back within a few days, something is using chlorine faster than you are adding it. Check your stabilizer and your normal chlorine level, below.</p>
              </section>

              <section id="prevent" aria-labelledby="prevent-title">
                <Part n={5} />
                <h2 id="prevent-title">How to stop your pool smelling of chlorine</h2>
                <p>The smell only builds when chlorine runs short. Keep it topped up and there is nothing to smell.</p>
                <ul className="gd-list">
                  <li><b>Hold chlorine at the right level.</b> It depends on your stabilizer. See <A href={CHLORINE_LEVEL}>what your chlorine level should be</A>.</li>
                  <li><b>Test at least once a week,</b> and after any busy day.</li>
                  <li><b>Shock after heavy use:</b> a party, a heat wave, or a storm.</li>
                  <li><b>Rinse off before swimming.</b> Less sweat and sunscreen in the water means less chlorine used up.</li>
                  <li><b>Keep the pump running long enough</b> to turn the water over each day.</li>
                  <li><b>Indoors, keep the air moving.</b> The smell builds in the room as well as in the water.</li>
                </ul>
                <h3 className="gd-sub">A simple weekly routine</h3>
                <ol className="gd-steps">
                  <li><b>Test free chlorine</b> and bring it to the right level for your pool.</li>
                  <li><b>Test total chlorine</b> once a week. If it is more than a little above free, shock.</li>
                  <li><b>Empty the baskets and brush the walls,</b> so the chlorine is not wasted on debris.</li>
                </ol>
                <p>Hot tubs and spas are the hardest to keep on top of, because there is a lot of body in very little water. Expect to shock them far more often than a pool.</p>
              </section>

              <section id="other" aria-labelledby="other-title">
                <Part n={6} />
                <h2 id="other-title">When the smell is something else</h2>
                <p>Not every pool smell is used-up chlorine. A few to rule out:</p>
                {/* TODO(owner): confirm the "fades within the hour" and "musty or earthy" rows. */}
                <Table
                  stack
                  className="smc-t-other"
                  cols={['What you notice', 'Likely cause', 'What to do']}
                  rows={[
                    ['A brief chlorine smell right after you add chlorine', 'Normal. It fades within the hour.', 'Nothing.'],
                    ['A strong smell from the tablet bucket or feeder', 'Concentrated tablets. It is not the pool.', 'Open containers outdoors and stand back.'],
                    ['A musty or earthy smell', 'Algae getting started.', <>See the <A href={GREEN_GUIDE_PATH}>green pool guide</A>.</>],
                    ['A chlorine smell with green or cloudy water', 'The pool is well behind on chlorine.', <>Shock it. See <A href={SHOCK_GUIDE_PATH}>how to shock a pool</A>.</>],
                  ]}
                />
                {/* TODO(owner): confirm the Poolnautics sentence describes the product accurately. */}
                <p>If you look after pools for a living, the <A href={FT_GUIDE_PATH}>free chlorine vs total chlorine guide</A> has a table for reading these numbers on a route. <A href="/">Poolnautics</A> keeps both readings on every visit, so a pool that is starting to smell shows up before the customer calls.</p>
              </section>

              <section id="questions" className="gd-faq" aria-labelledby="questions-title">
                <span className="gd-num">FAQ</span>
                <h2 id="questions-title">Common questions</h2>
                {FAQ.map(([q, a, node]) => (
                  <React.Fragment key={q}>
                    <h3>{q}</h3>
                    <p>{node || a}</p>
                  </React.Fragment>
                ))}
              </section>
              <div className="gd-sources">
                <p className="gd-sources-h">Sources</p>
                <p>How chloramines form and the ten-times rule for clearing them follow the CDC Model Aquatic Health Code.</p>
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
