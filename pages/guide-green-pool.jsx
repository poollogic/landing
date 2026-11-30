import React from 'react';
import { CircleHelp, FlaskConical, Sparkles } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import GreenPool from '../landing/guides/GreenPool.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import {
  GREEN_GUIDE_PATH, GREEN_GUIDE_DESCRIPTION, GREEN_GUIDE_H1, GREEN_GUIDE_H1_LEAD, GREEN_GUIDE_H1_SOFT, GREEN_GUIDE_LEDE, GREEN_GUIDE_PUBLISHED, GREEN_GUIDE_MODIFIED, GREEN_GUIDE_BYLINE,
} from '../landing/guides/greenPoolMeta.js';

// /guides/green-pool: the tenth guide, from the owner's brief of 2026-11-29, on the pH and alkalinity guides'
// template: one h1 (two tones), an h2 per part, h3s for the sub-headings and the FAQ's questions; their
// tables, tip boxes, pull quotes, step lists, FAQ and Sources block, and the pH guide's phone jump labels. The
// hero's right column is the green pool illustration (landing/guides/GreenPool.jsx), the page's one new piece.
// No "Run a pool route?" panel or question list: the brief allows one product mention, the linked sentence in
// Part 6. Everything is in the pre-rendered markup.
//
// Six parts are unfinished or wait on the owner, as the brief says (search for TODO-):
//   TODO-TIMES   the "Typical time to clear" column in Part 2's table
//   TODO-SHOCK   the shock levels by stabilizer in Part 4's table (and FAQ 4)
//   TODO-SWIM    the "about 5 ppm or lower" swim threshold in Part 4 (and FAQ 10)
//   TODO-TRICK   the "The trick is ..." box in Part 5 needs the owner's own method
//   TODO-PHOTOS  real before, during and after photos, in Part 3 after "What you will see"
//   TODO-SOURCES the Sources list is empty

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${GREEN_GUIDE_PATH}`;

const FAQ = [
  ['Why is my pool green?', 'Almost always algae. It grows when chlorine drops too low, or when stabilizer is so high that chlorine cannot work. If the water is green but still clear, the cause may be copper.'],
  ['How do I fix a green pool fast?', 'Brush it, lower pH to about 7.2, shock it to the level your stabilizer calls for, and run the filter nonstop. Test twice a day and keep chlorine at shock level until the water clears.'],
  ['Can I clear a green pool overnight?', 'Only a light green one. A pool you cannot see the bottom of takes several days, because the filter has to remove all the dead algae.'],
  // TODO-SHOCK: the shock level in this answer is unverified.
  ['How much shock does a green pool need?', 'Enough to hold chlorine at shock level, which depends on stabilizer. At 40 ppm of stabilizer that is about 16 ppm of chlorine.'],
  ['Can you swim in a green pool?', 'No. If you cannot see the bottom, you cannot see a swimmer in trouble, and water that grows algae can grow bacteria too. Wait until it is clear and chlorine is back to normal.'],
  ['Why is my pool still green after shocking?', 'It needs more chlorine, held for longer. If chlorine reads high and the water is still green, check stabilizer, or suspect copper if the water is clear.'],
  ['Why did my pool turn green after rain?', 'Rain dilutes chlorine and washes in dirt and debris that use up the rest. Test and add chlorine after a heavy storm.'],
  ['Will algaecide clear a green pool?', 'No. Algaecide helps prevent algae but will not kill a bloom. Chlorine does that.'],
  ['Should I drain a green pool?', 'Usually not. Consider a partial drain if stabilizer is above 100 ppm or the pool is a swamp full of debris.'],
  // TODO-SWIM: the "about 5 ppm or lower" threshold in this answer is unverified.
  ['How long after shocking a pool can you swim?', 'Wait until free chlorine is back down to about 5 ppm or lower and the water is clear. After clearing a green pool, that usually takes a few days.'],
  ['How do I get rid of algae in my pool?', 'Brush it loose, lower pH to about 7.2, raise chlorine to shock level and hold it there, and run the filter nonstop until the water is clear and chlorine holds overnight.'],
  ['What is the difference between green, mustard and black algae?', 'Green algae turns the water green and is the easiest to kill. Mustard algae is a yellow-brown dust on shady walls that needs more chlorine. Black algae forms dark, rooted spots and needs hard brushing and repeated treatment.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

// The main procedure ("How to clear a green pool", The steps): the page's steps and the HowTo's. [bold lead-in, the rest as text, the rest as page markup if it links]
const CLEAR_STEPS = [
  ["Test the water.", "You need three numbers: chlorine, pH and stabilizer. The stabilizer reading decides how much shock you need."],
  ["Scoop out the debris.", "Leaves and dirt eat chlorine. Net out what you can before you add any."],
  ["Brush everything.", "Walls, floor, steps and corners. Brushing breaks algae loose so the chlorine can reach it."],
  ["Lower the pH to about 7.2.", "Chlorine works harder at a lower pH. See how to lower pH.",
    <>Chlorine works harder at a lower pH. See <A href={PH_GUIDE_PATH}>how to lower pH</A>.</>],
  ["Shock the pool.", "Add enough chlorine to reach shock level. How much shock is covered below. Do it at dusk so the sun does not burn it off.",
    <>Add enough chlorine to reach shock level. <A href="#shock">How much shock</A> is covered below. Do it at dusk so the sun does not burn it off.</>],
  ["Run the filter around the clock.", "Do not turn the pump off until the water is clear."],
  ["Test and add chlorine again.", "Algae uses chlorine up fast. Test morning and evening and bring it back to shock level each time."],
  ["Brush every day, and clean the filter often.", "Backwash or rinse it whenever the pressure climbs 8 to 10 psi above its clean reading."],
  ["Rebalance when it is clear.", "Let chlorine drift back down, then set alkalinity and pH.",
    <>Let chlorine drift back down, then set <A href={ALK_GUIDE_PATH}>alkalinity</A> and <A href={PH_GUIDE_PATH}>pH</A>.</>],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: GREEN_GUIDE_H1,
    description: GREEN_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: GREEN_GUIDE_PUBLISHED,
    dateModified: GREEN_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${PAGE_URL}#clear`,
    name: 'How to clear a green pool',
    url: `${PAGE_URL}#clear`,
    step: CLEAR_STEPS.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/[.,]$/, ''), text: d ? `${t} ${d}` : t, url: `${PAGE_URL}#clear` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Green pool', item: PAGE_URL },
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
  ['why', 'Why it is green', 'Why', CircleHelp],
  ['clear', 'How to clear it', 'Clear it', Sparkles],
  ['shock', 'How much shock', 'How much shock', FlaskConical],
];

const TOC = [
  ['why', 'Why your pool is green'],
  ['how-bad', 'How bad is it'],
  ['clear', 'How to clear it'],
  ['shock', 'How much shock'],
  ['still-green', 'Still green?'],
  ['prevent', 'Keep it from coming back'],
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


export default function GuideGreenPoolPage() {
  return (
    <div className="mktg guide-page guide-green relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--green">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{GREEN_GUIDE_H1_LEAD} <span className="gd-h1-soft">{GREEN_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{GREEN_GUIDE_LEDE}</p>
                <p className="gd-byline">{GREEN_GUIDE_BYLINE}</p>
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
              <GreenPool />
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
                  <li>A green pool is almost always algae. It grows when chlorine drops too low.</li>
                  <li>Chlorine is the cure. Algaecide alone will not clear it.</li>
                  <li>Brush, lower pH to about 7.2, then shock hard and keep chlorine high until the water clears.</li>
                  <li>Run the filter around the clock and clean it often.</li>
                  <li>Expect green, then cloudy, then clear. Light green can clear in a day or two. Dark green takes most of a week. Stuck at cloudy? See <A href="/guides/cloudy-pool-water">how to clear cloudy pool water</A>.</li>
                  <li>Do not swim until you can see the bottom and <A href="/tools/pool-chlorine-level">chlorine is back to normal</A>.</li>
                </ol>
              </div>

              <section id="why" aria-labelledby="why-title">
                <Part n={1} />
                <h2 id="why-title">Why is my pool green?</h2>
                <p><b>It is almost always algae.</b> Algae is always in pool water in small amounts. Chlorine keeps it down. When chlorine drops too low for too long, algae multiplies, and the water turns green.</p>
                <p><b>It can happen overnight.</b> In warm water with no chlorine, algae can double in a few hours. A pool that looked fine on Friday can be green by Sunday.</p>
                <h3 className="gd-sub">Why pools turn green</h3>
                <ul className="gd-list">
                  <li><b>The chlorine ran out.</b> Heat, heavy rain, a pool party or a week away can all use it up.</li>
                  <li><b>Stabilizer is too high.</b> Chlorine is in the water but cannot do its job. See <A href={STAB_GUIDE_PATH}>our stabilizer guide</A>.</li>
                  <li><b>The water is not moving.</b> A pump that runs too little, or a clogged filter, leaves dead spots where algae starts.</li>
                </ul>
                <h3 className="gd-sub">Is it green, yellow or black algae?</h3>
                <p>Algae in a pool comes in three kinds, and they do not behave the same way.</p>
                <Table
                  stack
                  cols={['Kind', 'What it looks like', 'What is different']}
                  rows={[
                    ['Green algae', 'Green water, or slimy green patches on the walls', 'The most common kind, and the easiest to kill. This guide covers it'],
                    [<><A href="/guides/mustard-algae">Yellow or mustard algae</A></>, 'Dusty yellow-brown patches, usually on the shady side', 'Brushes off easily and comes right back. It needs more chlorine, held longer'],
                    ['Black algae', 'Dark spots the size of a coin, rooted in plaster or grout', 'The hardest to kill. It needs hard brushing and repeated treatment'],
                  ]}
                />
                <div className="gd-note"><p><b>Green but clear?</b> If the water is tinted green and you can still see the bottom sharply, it may be copper, not algae. This often shows up right after shocking. See <A href="#still-green">Still green?</A> below.</p></div>
              </section>

              <section id="how-bad" aria-labelledby="how-bad-title">
                <Part n={2} />
                <h2 id="how-bad-title">How bad is it?</h2>
                <p>The color tells you how much work is ahead.</p>
                {/* TODO-TIMES: the "Typical time to clear" column is unverified. */}
                <Table
                  stack
                  cols={['Your water', 'What it means', 'Typical time to clear']}
                  rows={[
                    ['Light green or teal. You can see the bottom', 'An early bloom', '1 to 2 days'],
                    ['Dark green. You cannot see the bottom', 'A full bloom', '3 to 5 days'],
                    ['Black-green and swampy, with debris', 'A heavy bloom', 'A week or more'],
                  ]}
                />
                <h3 className="gd-sub">When to drain instead</h3>
                <p><b>Sometimes fresh water is faster and cheaper.</b> Consider a partial drain if stabilizer is above 100 ppm, or if the pool is a swamp full of leaves. Never empty a pool completely without knowing it is safe for that pool.</p>
              </section>

              <section id="clear" aria-labelledby="clear-title">
                <Part n={3} />
                <h2 id="clear-title">How to clear a green pool</h2>
                <p><b>This is how to get rid of algae in a pool and get the water back to blue.</b> Chlorine kills the algae. Everything else on this list helps the chlorine do it. Work through the steps in order.</p>
                <h3 className="gd-sub">What you need</h3>
                <ul className="gd-list">
                  <li><b>A test kit</b> that reads stabilizer and high chlorine levels.</li>
                  <li><b>A pool brush and a leaf net.</b></li>
                  <li><b>Liquid chlorine or cal hypo shock.</b> More than you think. Buy for several days of dosing.</li>
                  <li><b>Muriatic acid</b> to bring pH down first.</li>
                  <li><b>A few days.</b> The filter needs time to finish the job.</li>
                </ul>
                <h3 className="gd-sub">The steps</h3>
                <ol className="gd-steps">
                  {CLEAR_STEPS.map(([t, d, node]) => <li key={t}><b>{t}</b>{d && <> {node || d}</>}</li>)}
                </ol>
                <div className="gd-note"><p><b>What you will see.</b> Green turns to a cloudy gray-green, then a cloudy blue, then clear. The cloudiness is dead algae. The filter has to catch all of it, which is why the last stage takes the longest.</p></div>
                {/* TODO-PHOTOS: slot for the owner's real before, during and after photos (not stock images). They go
                    here, after "What you will see". Nothing is shown until they arrive. */}
                <h3 className="gd-sub">How to know you are done</h3>
                <ul className="gd-list">
                  <li><b>The water is clear.</b> You can see the main drain sharply.</li>
                  <li><b>Chlorine holds overnight.</b> Test after dark and again before sunrise. If it dropped by 1 ppm or less, the algae is dead.</li>
                </ul>
                <div className="gd-pull"><p>Do not stop when it turns blue. Stop when it holds chlorine overnight.</p></div>
              </section>

              <section id="shock" aria-labelledby="shock-title">
                <Part n={4} />
                <h2 id="shock-title">How much shock for a green pool</h2>
                <p><b>More than the bag says, and for longer.</b> One dose rarely does it. You raise chlorine to shock level and hold it there until the water clears.</p>
                <p><b><A href={`${SHOCK_GUIDE_PATH}#how-much`}>Shock level depends on your stabilizer.</A></b> The more stabilizer in the water, the more chlorine it takes to kill algae.</p>
                {/* TODO-SHOCK: the shock levels by stabilizer are unverified. */}
                <Table
                  num={[1]}
                  cols={['Stabilizer level', 'Hold free chlorine at']}
                  rows={[
                    ['30 ppm', '12 ppm'],
                    ['40 ppm', '16 ppm'],
                    ['50 ppm', '20 ppm'],
                    ['60 ppm', '24 ppm'],
                    ['Above 80 ppm', 'Replace water first'],
                  ]}
                />
                <h3 className="gd-sub">How much product that takes</h3>
                <Table
                  num={[1]}
                  cols={['Product', 'Raises 10,000 gallons by about']}
                  rows={[
                    ['1 gallon of liquid chlorine (12.5%)', '12 ppm'],
                    ['1 pound of cal hypo shock', '8 ppm'], // 8, not 7: in step with the shock guide's Step 2 table (owner, 2026-11-29)
                  ]}
                />
                <p><b>An example.</b> A 15,000 gallon pool has 40 ppm of stabilizer, so shock level is 16 ppm. Starting from zero, that takes about 2 gallons of liquid chlorine. Expect to add more over the next few days as the algae uses it up.</p>
                <h3 className="gd-sub">How to shock a pool that is green</h3>
                <ol className="gd-steps">
                  <li><b><A href={`${SHOCK_GUIDE_PATH}#which`}>Use liquid chlorine or cal hypo.</A></b> Not tablets, and not dichlor. Both add stabilizer, which makes the problem worse.</li>
                  <li><b>Add it at dusk</b> with the pump running.</li>
                  <li><b>Pour it slowly around the pool.</b> Pre-dissolve cal hypo in a bucket of water first.</li>
                  <li><b>Retest in the morning</b> and top it back up to shock level.</li>
                </ol>
                <div className="gd-note"><p><b>Never mix chlorine products with each other or with acid.</b> Add them to the pool separately, a few minutes apart.</p></div>
                <h3 className="gd-sub">How long after shocking a pool can you swim?</h3>
                {/* TODO-SWIM: the "about 5 ppm or lower" threshold is unverified. */}
                <p><b>Not until chlorine comes back down and the water is clear.</b> Shock level is far too strong to swim in. Wait until free chlorine reads about 5 ppm or lower and you can see the bottom of the deep end. After a green pool cleanup, that is usually a few days, not a few hours.</p>
              </section>

              <section id="still-green" aria-labelledby="still-green-title">
                <Part n={5} />
                <h2 id="still-green-title">Still green after shocking?</h2>
                <h3 className="gd-sub">Pool still green after shocking</h3>
                <p><b>It almost always needs more chlorine, held for longer.</b> A single dose is used up in hours. Test, bring it back to shock level, and keep doing that every day until it clears.</p>
                <h3 className="gd-sub">Pool is green but chlorine is high</h3>
                <ul className="gd-list">
                  <li><b>Stabilizer is too high.</b> Above about 80 ppm, a normal chlorine reading is not enough to kill algae. Check <A href={STAB_GUIDE_PATH}>stabilizer</A> and replace water if you need to.</li>
                  <li><b>It is copper, not algae.</b> If the water is green but clear, metals are the likely cause. Shock turns dissolved copper green. Stop adding copper algaecide and use a metal remover.</li>
                </ul>
                <h3 className="gd-sub">Pool is cloudy after shocking</h3>
                <p><b>That is progress.</b> Cloudy blue or gray water is dead algae. Keep the filter running, clean it whenever the pressure rises, and brush daily. It clears as the filter catches up.</p>
                <p><b>In a hurry?</b> A flocculant sinks everything to the floor in a few hours so you can vacuum it out to waste. It works best on sand filters with a waste setting.</p>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
              </section>

              <section id="prevent" aria-labelledby="prevent-title">
                <Part n={6} />
                <h2 id="prevent-title">How to keep it from coming back</h2>
                <ul className="gd-list">
                  <li><b>Keep chlorine in step with stabilizer.</b> <A href="/tools/pool-chlorine-calculator">Hold free chlorine at 7.5% of your stabilizer level</A> or higher.</li>
                  <li><b>Run the pump long enough.</b> Still water grows algae.</li>
                  <li><b>Brush once a week.</b> Algae starts on walls and in corners before you can see it in the water.</li>
                  <li><b>Keep the filter clean.</b></li>
                  <li><b>Check after trouble.</b> Test after heavy rain, a heat wave, or a busy weekend in the pool.</li>
                </ul>
                <h3 className="gd-sub">Does algaecide clear a green pool?</h3>
                <p><b>No.</b> Algaecide helps prevent algae. It will not kill a bloom that has already turned the water green. Chlorine does that. Copper-based algaecides can also stain surfaces and tint the water.</p>
                <h3 className="gd-sub">Why does my pool keep turning green?</h3>
                <p><b>Chlorine is running out between doses.</b> The usual reason is high stabilizer. A pool on tablets gains stabilizer all season, until a normal dose of chlorine is no longer enough. Test stabilizer before you buy more shock.</p>
                <p>
                  <b>If you run a route, a green pool is your most expensive stop.</b> It takes extra visits, extra chemicals and an unhappy customer.{' '}
                  <A href="/">Poolnautics</A> shows you which pools are running low on chlorine before they turn.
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
