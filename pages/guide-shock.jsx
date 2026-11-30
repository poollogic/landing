import React from 'react';
import { Calculator, Clock, ListOrdered } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import ShockCalculator from '../landing/guides/ShockCalculator.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { GREEN_GUIDE_PATH } from '../landing/guides/greenPoolMeta.js';
import { EXAMPLE, PRODUCT_TABLE, SHOCK_TABLE, SIZE_TABLE } from '../landing/guides/shockMath.js';
import {
  SHOCK_GUIDE_PATH, SHOCK_GUIDE_DESCRIPTION, SHOCK_GUIDE_H1, SHOCK_GUIDE_H1_LEAD, SHOCK_GUIDE_H1_SOFT, SHOCK_GUIDE_LEDE, SHOCK_GUIDE_PUBLISHED, SHOCK_GUIDE_MODIFIED, SHOCK_GUIDE_BYLINE,
} from '../landing/guides/shockMeta.js';

// /guides/how-to-shock-a-pool: the eleventh guide, from the owner's brief of 2026-11-29, on the water chemistry
// guides' template: one h1 (two tones), seven parts (h2) and the FAQ, h3s for the sub-headings and questions;
// their tables, tip boxes, pull quotes, step lists, FAQ and Sources block, and the pH guide's phone jump labels.
// The hero's right column is the pool shock calculator (landing/guides/ShockCalculator.jsx), the page's one new
// piece. Every shock level and product strength comes from landing/guides/shockMath.js, the one place for them:
// the calculator, Step 1's table, the worked example, the by-pool-size table and FAQ 1 all read it. No "Run a
// pool route?" panel: the brief allows one product mention, the linked sentence in Part 7. Everything is in the
// pre-rendered markup, the calculator's default answer included.
//
// Five parts are unfinished or wait on the owner, as the brief says (search for TODO-):
//   TODO-SHOCK      shock levels by stabilizer (landing/guides/shockMath.js; shown in the calculator, Step 1,
//                   the example, the by-pool-size table and FAQ 1)
//   TODO-STRENGTHS  product strengths (landing/guides/shockMath.js; the calculator and Step 2's table)
//   TODO-SWIM       the "about 5 ppm or lower" swim threshold in Part 6 and FAQ 7
//   TODO-TRICK      the "The trick is ..." box in Part 5 needs the owner's own method
//   TODO-SOURCES    the Sources list is empty

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${SHOCK_GUIDE_PATH}`;

const FAQ = [
  // TODO-SHOCK: this answer's figures come from landing/guides/shockMath.js.
  ['How much shock do I need for my pool?', `It depends on pool size and stabilizer. At 40 ppm of stabilizer, a 15,000 gallon pool needs about ${EXAMPLE.liquid} of liquid chlorine or ${EXAMPLE.calhypo} of cal hypo to reach shock level.`],
  ['Is pool shock the same as chlorine?', 'Mostly, yes. Shock is chlorine in a strong, fast-acting form, used in a bigger dose. Non-chlorine shock is the exception.'],
  ['What is the best pool shock?', 'Liquid chlorine for most pools, because it adds nothing else to the water. Cal hypo is a good second choice if your calcium is not already high.'],
  ['Can I use bleach to shock my pool?', 'Yes, if it is plain, unscented bleach. It is weaker than pool chlorine, so you need more of it.'],
  ['How often should I shock my pool?', 'When the water needs it: algae, a strong chlorine smell, cloudy water, or after heavy use. A pool that holds the right chlorine level may rarely need it.'],
  ['When is the best time to shock a pool?', 'At dusk. Sunlight burns off chlorine, so shocking in the evening lets it work all night.'],
  // TODO-SWIM: the "about 5 ppm or lower" threshold in this answer is unverified.
  ['How long after shocking a pool can you swim?', 'When free chlorine is back down to about 5 ppm or lower. After a routine shock that is usually the next day.'],
  ['Should I shock a pool before or after adjusting pH?', 'After. Lower pH to about 7.2 first, because chlorine works harder at a lower pH.'],
  ['Does shock raise stabilizer?', 'Dichlor shock does, by about 9 ppm for every 10 ppm of chlorine. Liquid chlorine and cal hypo do not.'],
  ['Can you shock a salt water pool?', 'Yes. Use liquid chlorine, or the boost setting on the salt system for a small bump. The same shock levels apply.',
    <>Yes. Use liquid chlorine, or the <a className="gd-a" href="/guides/how-to-adjust-a-salt-chlorine-generator">boost setting on the salt system</a> for a small bump. The same shock levels apply.</>],
  ['What is pool shock?', 'A strong, fast-acting dose of chlorine used to kill algae and bacteria and burn off waste. Non-chlorine shock is the one kind that is not chlorine.'],
  ['Can you over shock a pool?', 'You can add more than you need, which wastes product and keeps the pool closed longer while chlorine comes down. Very high levels can also fade liners and swimsuits. Dose for your pool size and stabilizer.'],
  ['What is non-chlorine shock used for?', 'Burning off sweat, oils and combined chlorine in a pool that is otherwise clean. It does not kill algae or raise chlorine, and you can usually swim 15 minutes after adding it.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

// The main procedure ("How to shock a pool"): the page's steps and the HowTo's. [bold lead-in, the rest as text, the rest as page markup if it links]
const SHOCK_STEPS = [
  ["Test the water.", "You need chlorine, pH and stabilizer."],
  ["Lower the pH to about 7.2.", "Chlorine works harder at a lower pH, and shock pushes pH up. See how to lower pH.",
    <>Chlorine works harder at a lower pH, and shock pushes pH up. See <A href={PH_GUIDE_PATH}>how to lower pH</A>.</>],
  ["Work out your dose.", "Use the calculator at the top of the page."],
  ["Wait for dusk.", "Sunlight burns off chlorine. Shock in the evening and it works all night."],
  ["Turn the pump on,", "and leave it running overnight."],
  ["Add the shock.", "Pour liquid chlorine slowly around the edge of the deep end. Dissolve cal hypo in a bucket of pool water first, then pour that in."],
  ["Brush the walls and floor.", ""],
  ["Retest in the morning.", "If you are fighting algae, bring chlorine back up to shock level and repeat until the water is clear."],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: SHOCK_GUIDE_H1,
    description: SHOCK_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: SHOCK_GUIDE_PUBLISHED,
    dateModified: SHOCK_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${PAGE_URL}#how`,
    name: 'How to shock a pool',
    url: `${PAGE_URL}#how`,
    step: SHOCK_STEPS.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/[.,]$/, ''), text: d ? `${t} ${d}` : t, url: `${PAGE_URL}#how` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'How to shock a pool', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

// The jump links; on phones (600px and under) the short label shows and the full one stays for screen readers
// (the pH guide's rules).
const SHORTCUTS = [
  ['calculator', 'Shock calculator', 'Calculator', Calculator],
  ['how', 'How to shock a pool', 'How to', ListOrdered],
  ['swim', 'When you can swim', 'Swim', Clock],
];

const TOC = [
  ['what', 'What pool shock is'],
  ['which', 'Which kind to use'],
  ['when', 'When to shock'],
  ['how-much', 'How much shock'],
  ['how', 'How to shock a pool'],
  ['swim', 'When you can swim'],
  ['after', 'After you shock'],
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


export default function GuideShockPage() {
  return (
    <div className="mktg guide-page guide-shock relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--shock">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{SHOCK_GUIDE_H1_LEAD} <span className="gd-h1-soft">{SHOCK_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{SHOCK_GUIDE_LEDE}</p>
                <p className="gd-byline">{SHOCK_GUIDE_BYLINE}</p>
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
              <ShockCalculator />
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
                  <li>Shocking a pool means raising chlorine to a high level for a short time to kill algae and burn off waste.</li>
                  <li>How much you need depends on pool size and stabilizer. More stabilizer means more shock.</li>
                  <li>Liquid chlorine and cal hypo are the best choices. Dichlor adds stabilizer, so use it sparingly.</li>
                  <li>Shock at dusk with the pump running, and lower pH to about 7.2 first.</li>
                  <li>Do not swim until chlorine comes back down, usually the next day.</li>
                  <li>Never mix shock with any other pool chemical.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What is pool shock?</h2>
                <p><b>Shock is a big dose of chlorine.</b> Shocking a pool means raising free chlorine well above its normal level for a short time. That kills algae and bacteria, and it burns off the sweat, sunscreen and other waste that normal chlorine levels leave behind.</p>
                <h3 className="gd-sub">What does pool shock do?</h3>
                <p><b>Three things.</b> It kills algae and bacteria. It burns off <A href="/guides/free-chlorine-vs-total-chlorine">combined chlorine</A>, the used-up chlorine that causes the pool smell and stinging eyes. And it clears the organic waste that makes water dull or cloudy.</p>
                <h3 className="gd-sub">Is pool shock the same as chlorine?</h3>
                <p><b>Almost always, yes.</b> Most pool shock is chlorine in a stronger or faster form. The bag says shock. What is in it is chlorine. The one exception is non-chlorine shock, covered below.</p>
                <div className="gd-note"><p><b><A href="/guides/why-does-my-pool-smell-like-chlorine">That strong chlorine smell</A> is not too much chlorine.</b> It is used-up chlorine, called combined chlorine, and it means the pool needs more. Shocking is how you get rid of it.</p></div>
              </section>

              <section id="which" aria-labelledby="which-title">
                <Part n={2} />
                <h2 id="which-title">Which kind of pool shock to use</h2>
                <p>There are four kinds on the shelf. They all raise chlorine or burn off waste, but each one adds something else to the water too.</p>
                <Table
                  stack
                  cols={['Kind', 'What else it adds', 'Best for']}
                  rows={[
                    ['Liquid chlorine (liquid pool shock)', 'Nothing that builds up', 'Almost every pool. It is our first choice'],
                    ['Cal hypo (calcium hypochlorite)', 'Calcium', 'Pools with soft water. Avoid it if calcium is already high'],
                    ['Dichlor', 'Stabilizer, a lot of it', 'Pools that are low on stabilizer. Not for regular use'],
                    ['Non-chlorine shock', 'Nothing', 'Clearing waste in a clean pool. It does not kill algae'],
                  ]}
                />
                <h3 className="gd-sub">Liquid chlorine or cal hypo?</h3>
                <p><b>Liquid chlorine is the simplest.</b> It adds chlorine and nothing else, and you pour it straight in. It is heavy to carry and loses strength in storage, so buy it fresh.</p>
                <p><b>Cal hypo is stronger by weight and stores well.</b> It adds calcium every time, and it should be dissolved in a bucket of water before it goes in, or it can bleach a liner.</p>
                <h3 className="gd-sub">Can you use Clorox as pool shock?</h3>
                <p><b>Yes, if it is plain bleach.</b> Household bleach is the same chemical as liquid pool chlorine, only weaker, so it takes more. Use regular unscented bleach only. Splashless, scented and color-safe versions have additives that do not belong in a pool.</p>
                <h3 className="gd-sub">Dichlor shock: why we use it sparingly</h3>
                <p><b>It adds stabilizer with every dose.</b> About 9 ppm of stabilizer for every 10 ppm of chlorine. A few shocks with dichlor can push <A href={STAB_GUIDE_PATH}>stabilizer</A> past where you want it, and then every shock after that has to be bigger.</p>
                <h3 className="gd-sub">What is non-chlorine shock?</h3>
                <p><b>An oxidizer, not a sanitizer.</b> Non-chlorine shock burns off sweat, oils and combined chlorine, and you can swim about 15 minutes later. It does not kill algae and it does not raise your chlorine level. It is useful for a quick refresh in a clean pool or a spa. It will not fix a green one.</p>
              </section>

              <section id="when" aria-labelledby="when-title">
                <Part n={3} />
                <h2 id="when-title">When and how often to shock a pool</h2>
                <p><b>Shock when the water needs it, not by the calendar.</b> A pool that holds the right chlorine level all week may go a long time without one.</p>
                <ul className="gd-list">
                  <li><b>Algae.</b> Green, yellow or black, anywhere in the pool. See <A href={GREEN_GUIDE_PATH}>our green pool guide</A>, or the <A href="/guides/mustard-algae">mustard algae guide</A> for yellow.</li>
                  <li><b><A href="/guides/why-does-my-pool-smell-like-chlorine">A strong chlorine smell</A> or stinging eyes.</b> That is <A href="/guides/free-chlorine-vs-total-chlorine">combined chlorine</A>. Shock when it tests above 0.5 ppm.</li>
                  <li><b>Cloudy water</b> that the filter is not clearing.</li>
                  <li><b>After a heavy day.</b> A pool party, a big storm, or a heat wave.</li>
                  <li><b>When chlorine has been at zero.</b> Opening the pool, or coming home to a pool that ran out.</li>
                </ul>
                <h3 className="gd-sub">How often should you shock a pool?</h3>
                <p><b>As often as the water asks for it.</b> Many pool stores say every week. A pool that holds <A href="/tools/pool-chlorine-level">the right chlorine level for its stabilizer</A> may only need it a few times a season. If you test weekly and shock when combined chlorine is above 0.5 ppm, or when one of the signs above shows up, you will not be far wrong.</p>
                <h3 className="gd-sub">What is the best time to shock a pool?</h3>
                <p><b>At dusk.</b> Sunlight burns off chlorine, so a shock added in the evening works all night.</p>
                <div className="gd-pull"><p>If you are shocking every week to keep the pool clear, the weekly chlorine level is the real problem.</p></div>
              </section>

              <section id="how-much" aria-labelledby="how-much-title">
                <Part n={4} />
                <h2 id="how-much-title">How much shock to add to a pool</h2>
                <p><b>Two numbers decide it: your pool size and your stabilizer level.</b> The <A href="#calculator">pool shock calculator</A> at the top of this page does the math for you. Here is how it works, and the same numbers as tables.</p>
                <p>The calculator assumes chlorine is near zero, which is the usual case when a pool needs a shock. If you already have some, subtract it from the shock level before you dose.</p>
                <h3 className="gd-sub">Step 1. Find your shock level</h3>
                <p>Stabilizer protects chlorine from the sun, but it also slows chlorine down. The more stabilizer you have, the higher chlorine has to go to do a shock's job.</p>
                {/* TODO-SHOCK: these rows come from landing/guides/shockMath.js (SHOCK_TABLE). */}
                <Table num={[1]} cols={['Stabilizer level', 'Raise free chlorine to']} rows={SHOCK_TABLE} />
                <p><b>Do not know your stabilizer level?</b> Test it before you shock. See <A href={STAB_GUIDE_PATH}>how to test stabilizer</A>. Guessing is how people shock three times and still have a green pool.</p>
                <h3 className="gd-sub">Step 2. Work out the dose for your pool</h3>
                <p>Don&apos;t know your gallons? Use the <A href="/tools/pool-volume-calculator">pool volume calculator</A>.</p>
                {/* TODO-STRENGTHS: these rows come from landing/guides/shockMath.js (PRODUCT_TABLE). */}
                <Table num={[1]} cols={['Product', 'Raises 10,000 gallons by about']} rows={PRODUCT_TABLE} />
                {/* TODO-SHOCK: the example's figures come from landing/guides/shockMath.js (EXAMPLE). */}
                <p><b>An example.</b> {`A 15,000 gallon pool has 40 ppm of stabilizer, so shock level is ${EXAMPLE.level} ppm. Chlorine is near zero. That takes about ${EXAMPLE.liquid} of liquid chlorine, or about ${EXAMPLE.calhypo} of cal hypo.`}</p>
                <h3 className="gd-sub">How much liquid chlorine to shock a pool</h3>
                <p>These amounts are for a pool with 40 ppm of stabilizer and chlorine near zero. For any other numbers, use the calculator.</p>
                {/* TODO-SHOCK, TODO-STRENGTHS: these rows are worked out from landing/guides/shockMath.js (SIZE_TABLE). */}
                <Table num={[1, 2]} cols={['Pool size', 'Liquid chlorine (12.5%)', 'Cal hypo (65%)']} rows={SIZE_TABLE} />
                <div className="gd-note"><p><b>The bag is a starting point.</b> Most bags say one pound per 10,000 gallons. That is about 8 ppm, which is half a shock for a pool with 40 ppm of stabilizer. Dose for your numbers, not the label's.</p></div>
              </section>

              <section id="how" aria-labelledby="how-title">
                <Part n={5} />
                <h2 id="how-title">How to shock a pool</h2>
                <ol className="gd-steps">
                  {SHOCK_STEPS.map(([t, d, node]) => <li key={t}><b>{t}</b>{d && <> {node || d}</>}</li>)}
                </ol>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                <h3 className="gd-sub">Safety, every time</h3>
                <ul className="gd-list">
                  <li><b>Never mix shock with anything.</b> Not with another kind of shock, not with tablets, not with acid. Some combinations catch fire or give off toxic gas.</li>
                  <li><b>Add chemicals to water, never water to chemicals.</b></li>
                  <li><b>Never put shock in the skimmer</b> if a tablet feeder or tablets are on that line.</li>
                  <li><b>Wear gloves and eye protection,</b> and stand upwind when you pour.</li>
                  <li><b>Store it cool, dry and away from other chemicals.</b></li>
                </ul>
              </section>

              <section id="swim" aria-labelledby="swim-title">
                <Part n={6} />
                <h2 id="swim-title">How long after shocking a pool can you swim?</h2>
                {/* TODO-SWIM: the "about 5 ppm or lower" threshold is unverified. */}
                <p><b>When the chlorine comes back down, not after a set number of hours.</b> Test the water. When free chlorine reads about 5 ppm or lower, it is fine to swim.</p>
                <Table
                  stack
                  cols={['What you used', 'How long to wait']}
                  rows={[
                    ['Liquid chlorine or cal hypo, routine shock', 'Usually until the next day'],
                    ['A heavy shock for algae', 'Until the water is clear and chlorine is back down. Often several days'],
                    ['Non-chlorine shock', 'About 15 minutes. Check the label'],
                  ]}
                />
                <h3 className="gd-sub">How to bring chlorine down faster</h3>
                <p><b>Sunlight does it.</b> Take the cover off and let the sun work. A pool with less stabilizer drops faster.</p>
                <h3 className="gd-sub">What happens if you swim too soon?</h3>
                <p><b>Red eyes, itchy skin and faded swimsuits.</b> Very high chlorine irritates skin and eyes and bleaches fabric and hair. It is not worth it for a few extra hours.</p>
              </section>

              <section id="after" aria-labelledby="after-title">
                <Part n={7} />
                <h2 id="after-title">After you shock</h2>
                <h3 className="gd-sub">Pool is cloudy after shocking</h3>
                <p><b>Usually normal.</b> Cal hypo can cloud the water for a few hours, and dead algae clouds it for longer. Keep the filter running and clean it when the pressure rises.</p>
                <h3 className="gd-sub">Pool is still green after shocking</h3>
                <p><b>It needed more, for longer.</b> One dose is used up in hours. Check stabilizer, find your real shock level, and hold chlorine there until the water clears. Our <A href={GREEN_GUIDE_PATH}>green pool guide</A> walks through it.</p>
                <h3 className="gd-sub">Chlorine is gone by morning</h3>
                <p><b>Something in the water is still using it up.</b> That is usually algae you cannot see yet. Shock again and keep going until chlorine holds overnight, losing 1 ppm or less between dusk and dawn.</p>
                <h3 className="gd-sub">Chlorine will not come down</h3>
                <p><b>Give it sun and time.</b> Take the cover off and let sunlight work. It drops faster in pools with less stabilizer.</p>
                <p>
                  <b>Shock is where a route's chemical costs run away.</b> A tech who shocks by the bag and not by the numbers either wastes product or leaves the job half done.{' '}
                  <A href="/">Poolnautics</A> shows each pool's size and last stabilizer reading at the stop, so the dose is right the first time.
                </p>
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
