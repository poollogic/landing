import React from 'react';
import { ArrowDown, Check, FlaskConical } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import '../landing/guides/free-total/free-total.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import TwoPoolsCard from '../landing/guides/free-total/TwoPoolsCard.jsx';
import ReadingsCheck from '../landing/guides/free-total/ReadingsCheck.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import { CLOUDY_GUIDE_PATH } from '../landing/guides/cloudyPoolMeta.js';
import {
  FT_GUIDE_PATH, FT_GUIDE_DESCRIPTION, FT_GUIDE_H1, FT_GUIDE_H1_LEAD, FT_GUIDE_H1_SOFT, FT_GUIDE_LEDE, FT_GUIDE_PUBLISHED, FT_GUIDE_MODIFIED, FT_GUIDE_BYLINE,
} from '../landing/guides/freeTotalMeta.js';

// /guides/free-chlorine-vs-total-chlorine: the sixteenth guide, from the owner's brief of 2026-11-29, in "Water
// chemistry" on /guides. The guides' template (the stabilizer guide's structure and classes): one h1 (two tones),
// six parts (h2), the FAQ and the Sources line, h3s for the sub-headings and questions; the template's tables, tip
// boxes, lists and step lists. New for this page only (landing/guides/free-total/, styled by free-total.css, classes
// ft-): the hero's two-pool card, the readings checker, the formula box, the quote box and the red callout. Every
// table has a header row and row headers; the three wordy ones become blocks on phones. No "Run a pool route?"
// panel: one product mention, the linked sentence in Part 6. Everything is in the pre-rendered markup, the
// checker's default answer included. Structured data: Article, FAQPage and the breadcrumb.
//
// Owner TODOs (search for TODO(owner)): Part 5's step 3, the "higher of the two" rule and the spa and indoor
// section, and a tip from your techs in Part 6.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${FT_GUIDE_PATH}`;
const CHLORINE_TOOL = '/tools/pool-chlorine-calculator';
const CHLORINE_LEVEL = '/tools/pool-chlorine-level';
// The chlorine smell guide: linked from Part 4's last paragraph and the FAQ answer.
const SMELL_GUIDE = '/guides/why-does-my-pool-smell-like-chlorine';
// Part 3's DPD kit photo (public/images/guides/, a WebP with a JPG fallback, 1400 × 1400), from the owner's brief of
// 2026-11-29. Also in the Article's "image" list (entry-server.jsx). Not the share image.
export const DPD_PHOTO = '/images/guides/dpd-chlorine-test-comparator';

const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;
/** A link to the smell guide (plain text if SMELL_GUIDE is ever unset). */
const Smell = ({ children }) => (SMELL_GUIDE ? <A href={SMELL_GUIDE}>{children}</A> : children);

const SHORTCUTS = [
  ['check', 'Check my readings', Check],
  ['test', 'How to test', FlaskConical],
  ['fix', 'Clear combined chlorine', ArrowDown],
];

const TOC = [
  ['what', 'The three numbers'],
  ['level', 'What each should read'],
  ['test', 'How to test for them'],
  ['signs', 'Why a pool smells like chlorine'],
  ['fix', 'How to get rid of it'],
  ['route', 'Reading it on a route'],
  ['questions', 'Common questions'],
];

// [question, answer as text (the FAQPage's), the answer as page markup if it links]
const FAQ = [
  ['What is the difference between free chlorine and total chlorine?', 'Free chlorine is the chlorine still able to sanitize. Total chlorine is free chlorine plus combined chlorine, the part that has already been used up. The gap between them is combined chlorine.'],
  ['Should free chlorine and total chlorine be the same?', 'Yes, or very close. When they match, there is no combined chlorine and all of your chlorine is working.'],
  ['What if total chlorine is higher than free chlorine?', 'The difference is combined chlorine. A small gap of under 0.2 ppm is normal. Above 0.5 ppm, shock the pool to break it down.'],
  ['Why is my total chlorine high but my free chlorine low?', 'Most of the chlorine in the pool has been used up and is now combined chlorine. The pool needs shocking to break it down. Adding a normal dose will not fix it.'],
  ['Can I swim if free chlorine is low but total chlorine is high?', 'No. Only free chlorine sanitizes the water. A high total reading with low free chlorine means the pool is not protected, whatever it smells like.'],
  ['Which is more important, free or total chlorine?', 'Free chlorine. It is the only one that sanitizes the water. Total chlorine matters because it lets you work out combined chlorine.'],
  ['Why does my pool smell like chlorine?', 'The smell is combined chlorine, not free chlorine. It usually means the pool needs more chlorine, not less. See why your pool smells like chlorine and how to fix it.',
    <>The smell is combined chlorine, not free chlorine. It usually means the pool needs more chlorine, not less. See <Smell>why your pool smells like chlorine and how to fix it</Smell>.</>],
  ['Can free chlorine be higher than total chlorine?', 'No. If your test shows that, it is a testing error. Rinse the tube and test again.'],
  ['What are chloramines?', 'Another name for combined chlorine. They form when chlorine reacts with sweat, urine and other waste in the water.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: FT_GUIDE_H1,
    description: FT_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: FT_GUIDE_PUBLISHED,
    dateModified: FT_GUIDE_MODIFIED,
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
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Free chlorine vs total chlorine', item: PAGE_URL },
    ],
  },
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table in the template's frame (guide.css .gd-table): a header row, and each row's first cell its row header.
 *  stack: on phones (640px and under) each row becomes a block, its first cell a small caps title and every other
 *  cell under its column's name (data-l, free-total.css). */
function Table({ cols, rows, stack, className = '' }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table ft-table${stack ? ' ft-stack' : ''}${className ? ` ${className}` : ''}`}>
        <thead><tr>{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map(([head, ...cells]) => (
            <tr key={typeof head === 'string' ? head : cols[0]}>
              <th scope="row">{head}</th>
              {cells.map((c, i) => <td key={i} data-l={stack ? cols[i + 1] : undefined}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The formula box (new in this guide): the sum, its operators in grey. Each side stays on its line, so on phones
 *  it breaks before the "=". */
const Formula = () => (
  <p className="ft-formula">
    <span>Total chlorine <i>−</i> Free chlorine</span> <span><i>=</i> Combined chlorine</span>
  </p>
);

/** The red callout (new in this guide): a small caps heading with a red "!" dot, then its paragraph. */
const Callout = ({ title, children }) => (
  <aside className="ft-alert" aria-label={title}>
    <p className="ft-alert-k"><i aria-hidden="true">!</i>{title}</p>
    {children}
  </aside>
);

/** The quote box (new in this guide): a small caps heading, the words to use, and a line under them. */
const Quote = ({ title, quote, children }) => (
  <aside className="ft-say-box" aria-label={title}>
    <p className="ft-say-k">{title}</p>
    <blockquote className="ft-quote"><p>{quote}</p></blockquote>
    <p className="ft-say-line">{children}</p>
  </aside>
);

export default function GuideFreeTotalPage() {
  return (
    <div className="mktg guide-page guide-ft relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--ft">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool pros and pool owners</p>
                <h1>{FT_GUIDE_H1_LEAD} <span className="gd-h1-soft">{FT_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{FT_GUIDE_LEDE}</p>
                <p className="gd-byline">{FT_GUIDE_BYLINE}</p>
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
              <TwoPoolsCard />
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
                  <li>Free chlorine is the chlorine still available to kill germs and algae. It is the number that matters.</li>
                  <li>Combined chlorine is chlorine that has already been used up. It no longer cleans, and it is what smells.</li>
                  <li>Total chlorine is the two added together. Total minus free equals combined.</li>
                  <li>Combined chlorine should be close to zero. Above 0.5 ppm, the pool needs attention.</li>
                  <li>To clear it, raise free chlorine by about ten times the combined reading.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">The three numbers</h2>
                <p>Every chlorine test is really measuring two things, and the third is the difference between them.</p>
                <Table
                  stack
                  className="ft-t-what"
                  cols={['Name', 'What it is', 'What it does']}
                  rows={[
                    ['Free chlorine', 'Chlorine that has not reacted with anything yet.', 'Kills germs and algae. This is your sanitizer.'],
                    ['Combined chlorine', 'Chlorine that has reacted with sweat, urine, sunscreen and other waste. Also called chloramines.', 'Almost nothing useful. It irritates eyes and causes the pool smell.'],
                    ['Total chlorine', 'Free and combined added together.', 'Nothing on its own. It is only useful for working out combined.'],
                  ]}
                />
                <Formula />
                <p>That is why a total chlorine reading by itself tells you very little. A pool reading 3 ppm total could have 3 ppm of working chlorine, or none at all.</p>
              </section>

              <section id="level" aria-labelledby="level-title">
                <Part n={2} />
                <h2 id="level-title">What each should read</h2>
                <Table
                  className="ft-t-level"
                  cols={['Reading', 'Where it should be']}
                  rows={[
                    ['Free chlorine', <>It depends on stabilizer. See <A href={CHLORINE_LEVEL}>what your chlorine level should be</A>.</>],
                    ['Combined chlorine', 'As close to zero as you can get it. Under 0.2 ppm is good.'],
                    ['Total chlorine', 'The same as free chlorine, or very nearly.'],
                  ]}
                />
                <p>The CDC&apos;s Model Aquatic Health Code treats a combined chlorine reading above 0.4 ppm as the point where a pool needs corrective action. Many local health codes for commercial pools set the limit lower, at 0.2 ppm. If you service commercial pools, check the code where you work.</p>
                <div className="gd-note"><p><b>The quick check.</b> If free and total read the same, the pool is clean and the chlorine is working. The wider the gap, the more of your chlorine is already spent.</p></div>
              </section>

              <section id="test" aria-labelledby="test-title">
                <Part n={3} />
                <h2 id="test-title">How to test for them</h2>
                <p>Not every kit can tell free from total. Know which one is in your hand.</p>
                <Table
                  stack
                  className="ft-t-test"
                  cols={['Test', 'What it reads', 'Good for']}
                  rows={[
                    ['DPD drops or tablets (turns pink)', 'Free chlorine, then total chlorine with one more reagent.', 'Everyday service testing.'],
                    ['FAS-DPD drop count', 'Free and combined chlorine, in steps as fine as 0.2 ppm.', 'When you need an exact combined reading, and for high chlorine levels.'],
                    ['OTO (turns yellow)', 'Total chlorine only.', 'A quick check that there is some chlorine. It cannot tell you how much is working.'],
                    ['Test strips', 'Usually free and total on separate pads.', 'A fast read. Not precise enough to judge small combined readings.'],
                  ]}
                />
                <h3 className="gd-sub">Doing it with a DPD kit</h3>
                <figure className="ft-dpd">
                  <picture>
                    <source type="image/webp" srcSet={`${DPD_PHOTO}.webp`} />
                    <img src={`${DPD_PHOTO}.jpg`} width="1400" height="1400" loading="lazy" decoding="async" alt="A DPD chlorine test kit held up to the light, with the pink water sample beside the color blocks numbered 1 to 10" />
                  </picture>
                  <figcaption>A DPD test. The pool water sample, on the left, turns pink and is matched against the chlorine blocks.</figcaption>
                </figure>
                <ol className="gd-steps">
                  <li><b>Fill the tube</b> with pool water to the mark.</li>
                  <li><b>Add the first two reagents,</b> mix, and match the pink. That is free chlorine.</li>
                  <li><b>Add the third reagent</b> to the same sample, mix, and match again straight away. That is total chlorine.</li>
                  <li><b>Subtract.</b> Total minus free is your combined chlorine.</li>
                  <li><b>Rinse the tube well.</b> A trace of the third reagent left behind will throw off the next free chlorine reading.</li>
                </ol>
                <h3 className="gd-sub">Check your own readings</h3>
                <ReadingsCheck />
                <div className="gd-note"><p><b>Using non-chlorine shock?</b> Monopersulfate shock reacts with the third DPD reagent and shows up as combined chlorine that is not really there. Test before you add it, or allow for it.</p></div>
              </section>

              <section id="signs" aria-labelledby="signs-title">
                <Part n={4} />
                <h2 id="signs-title">Why a pool smells like chlorine</h2>
                <p>A pool that smells strongly of chlorine does not have too much chlorine. It has too much combined chlorine, the used-up kind. A high reading means the chlorine has been busy and is not keeping up.</p>
                <ul className="gd-list">
                  <li><b>A strong chlorine smell.</b> A clean pool barely smells. The sharp smell people call chlorine is combined chlorine.</li>
                  <li><b>Red eyes and itchy skin.</b> Usually blamed on too much chlorine. More often it is too little that works.</li>
                  <li><b>Dull or cloudy water.</b> See the <A href={CLOUDY_GUIDE_PATH}>cloudy pool water guide</A>.</li>
                  <li><b>Chlorine that will not hold.</b> You add it and the free reading drops again within a day.</li>
                </ul>
                <Callout title="The pool that smells like chlorine">
                  <p>When a customer says the pool has too much chlorine because of the smell, test before you agree. The usual finding is low free chlorine and high combined chlorine. The fix is more chlorine, not less.</p>
                </Callout>
                <Quote title="What to tell the customer" quote="“That smell is used-up chlorine, not fresh chlorine. The pool needs a bigger dose to clear it, and the smell will go once it has.”">
                  Then show them the two readings. Seeing free at 0.5 and total at 3.0 does more than any explanation.
                </Quote>
                <p>Dealing with it right now? Read <Smell>why does my pool smell like chlorine</Smell> for the step-by-step fix.</p>
              </section>

              <section id="fix" aria-labelledby="fix-title">
                <Part n={5} />
                <h2 id="fix-title">How to get rid of combined chlorine</h2>
                <p>You cannot filter combined chlorine out. You break it apart by adding enough free chlorine to finish the job, which is called breakpoint chlorination.</p>
                {/* TODO(owner): confirm step 3, the "higher of the two" rule below, and the spa and indoor section. */}
                <ol className="gd-steps">
                  <li><b>Work out combined chlorine.</b> Total minus free.</li>
                  <li><b>Multiply by ten.</b> That is roughly how much free chlorine you need to add, in ppm. A combined reading of 0.8 ppm needs about 8 ppm.</li>
                  <li><b>Add it in one dose.</b> Falling short does not get you part of the way. It can make more combined chlorine. Use the <A href={CHLORINE_TOOL}>chlorine calculator</A> to turn ppm into gallons.</li>
                  <li><b>Run the pump and retest</b> at the next visit. Free and total should be close together again.</li>
                </ol>
                <p>On a pool with stabilizer, compare that figure with the shock level for your stabilizer and use the higher of the two. The <A href={SHOCK_GUIDE_PATH}>shock guide</A> has the full method.</p>
                <h3 className="gd-sub">Spas and indoor pools</h3>
                <p>This is where combined chlorine causes the most trouble. Warm water, a lot of people in a small volume, and no sunlight all push it up, and indoors the smell has nowhere to go.</p>
                <ul className="gd-list">
                  <li><b>Test total chlorine every visit,</b> not only free chlorine.</li>
                  <li><b>Expect to shock more often</b> than you would on an outdoor pool of the same size.</li>
                  <li><b>On an indoor pool, a smell in the room</b> is a sign the water has needed attention for a while.</li>
                </ul>
                <p>Outdoor pools tend to carry less combined chlorine, because sunlight and open air help clear it.</p>
              </section>

              <section id="route" aria-labelledby="route-title">
                <Part n={6} />
                <h2 id="route-title">Reading it on a route</h2>
                <p>Two numbers tell you what kind of stop it is going to be.</p>
                <Table
                  stack
                  className="ft-t-route"
                  cols={['What you read', 'What it means', 'What to do']}
                  rows={[
                    ['Free in range, combined under 0.2', 'A healthy pool.', 'Dose as normal.'],
                    ['Free in range, combined above 0.5', 'Something is using chlorine: heavy use, or the start of a problem.', 'Shock to breakpoint and check again next visit.'],
                    ['Free low, combined high', 'The pool is using chlorine faster than it is getting it.', 'Shock now, then find out why. Check stabilizer first.'],
                    ['Free zero, total above zero', 'All the chlorine in the pool is spent. The water is not sanitized.', 'Shock now. Do not judge it by the smell.'],
                    ['Free zero, total zero', 'No chlorine at all.', 'Dose it, then check the feeder, the tablets or the salt cell.'],
                    ['Total lower than free', 'A testing error.', 'Rinse the tube and retest.'],
                  ]}
                />
                <p>Record both numbers at every stop, not only free chlorine. A combined reading that creeps up over three visits is a warning you would otherwise miss. <A href="/">Poolnautics</A> keeps every reading for a pool in one place, so that trend is easy to see.</p>
                {/* TODO(owner): add a tip from your techs here if you have one. */}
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
                <p>The CDC&apos;s 0.4 ppm action level and the ten-times rule come from its Model Aquatic Health Code. Test method notes follow Taylor Technologies&apos; instructions.</p>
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
