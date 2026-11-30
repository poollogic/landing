import React from 'react';
import { CircleHelp, RotateCcw, Sparkles } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import MustardCorner from '../landing/guides/MustardCorner.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import { shockLevel } from '../landing/guides/shockMath.js';
import {
  MUSTARD_GUIDE_PATH, MUSTARD_GUIDE_DESCRIPTION, MUSTARD_GUIDE_H1, MUSTARD_GUIDE_H1_LEAD, MUSTARD_GUIDE_H1_SOFT, MUSTARD_GUIDE_LEDE, MUSTARD_GUIDE_PUBLISHED, MUSTARD_GUIDE_MODIFIED, MUSTARD_GUIDE_BYLINE,
} from '../landing/guides/mustardMeta.js';

// /guides/mustard-algae: the thirteenth guide, from the owner's brief of 2026-11-29, on the water chemistry guides'
// template but built around identifying the algae and why it returns: one h1 (two tones), six parts (h2) and the
// FAQ, h3s for the sub-headings and questions; their tables, tip boxes, pull quote, step list, FAQ and Sources
// block, and the pH guide's phone jump labels. The hero's right column is the pool corner illustration
// (landing/guides/MustardCorner.jsx). No "Run a pool route?" panel: the brief allows one product mention, the
// linked sentence in Part 6. Everything is in the pre-rendered markup.
//
// Six parts are unfinished or wait on the owner, as the brief says (search for TODO-):
//   TODO-KEYWORDS  the headings haven't been checked against search data: every heading is in H below
//   TODO-SHOCK     the mustard algae shock levels in Part 4 (MUSTARD_FACTOR below)
//   TODO-TRICK     the "The trick is ..." box in Part 3 needs the owner's own method
//   TODO-PHOTO     the owner's photo of mustard algae, in Part 2 below the look-alike table
//   TODO-SOURCES   the Sources list is empty
//   TODO-ADDRESS   the URL slug, waiting on the owner (landing/guides/mustardMeta.js)

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${MUSTARD_GUIDE_PATH}`;

// TODO-KEYWORDS: every heading on the page, and the contents labels, in one place so they're easy to change once
// they've been checked against search data.
const H = {
  what: 'What is mustard algae?',
  causes: 'What causes mustard algae?',
  identify: 'Is it mustard algae, pollen, sand or dead algae?',
  treat: 'How to get rid of mustard algae',
  algaecide: 'Does algaecide kill mustard algae?',
  shock: 'How much shock for mustard algae',
  returns: 'Why mustard algae keeps coming back',
  hides: 'Where it hides',
  dips: 'The other reason: chlorine that dips',
  travels: 'It came from somewhere',
  after: 'After it is gone',
  gone: 'How to know it is gone',
  swim: 'Can you swim with mustard algae?',
  keepOut: 'Keeping it out',
  questions: 'Common questions',
};
const TOC = [
  ['what', 'What mustard algae is'],
  ['identify', 'Algae, pollen or sand?'],
  ['treat', 'How to get rid of it'],
  ['shock', 'How much shock'],
  ['returns', 'Why it keeps coming back'],
  ['after', 'After it is gone'],
  ['questions', 'Common questions'],
];

// TODO-SHOCK: the mustard algae level is unverified. The brief's table is half again a normal shock; the normal
// column is the shock guide's own levels (landing/guides/shockMath.js), so the two guides stay in step.
const MUSTARD_FACTOR = 1.5;
const SHOCK_ROWS = [
  ...[30, 40, 50].map((s) => [`${s} ppm`, `${shockLevel(s)} ppm`, `${Math.round(shockLevel(s) * MUSTARD_FACTOR)} ppm`]),
  ['60 ppm and up', `${shockLevel(60)} ppm or more`, 'Replace some water first'],
];

const FAQ = [
  ['What does mustard algae look like?', 'A yellow, tan or brownish dust on the walls, steps or floor, usually on the shady side. It is not slimy, and the water often stays clear.'],
  ['How do I know if it is mustard algae or pollen?', 'Brush it. Mustard algae clouds up and settles back in the same spot within a day or two. Pollen floats and collects on the surface and at the waterline.'],
  ['Will shock kill mustard algae?', 'Yes, at a higher level than a normal shock and held for at least a day. A single ordinary dose usually is not enough.'],
  ['How long does it take to get rid of mustard algae?', 'Most of a week: a day at a high chlorine level, then several days of brushing, filtering and holding chlorine up.'],
  ['Why does mustard algae keep coming back?', 'It survives on brushes, toys, swimsuits and in the filter, and it returns whenever chlorine dips. Treat the gear as well as the water.'],
  ['Is mustard algae harmful to swim in?', 'The algae itself is not harmful, but it means the water has not been well sanitized. Treat the pool first.'],
  ['Can mustard algae live in a salt water pool?', 'Yes. A salt pool is a chlorine pool, and mustard algae appears whenever the chlorine level is too low for the stabilizer level.'],
  ['Does mustard algae stain?', 'It can leave a yellowish tint on plaster if it sits for a long time. Brushing and a proper shock usually remove it.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

// The main procedure ("How to get rid of mustard algae"): the page's steps and the HowTo's. [bold lead-in, the rest as text, the rest as page markup if it links]
const TREAT_STEPS = [
  ["Test the water.", "Chlorine, pH and stabilizer. Stabilizer decides how much shock you need."],
  ["Lower pH to about 7.2.", "See how to lower pH.",
    <>See <A href={PH_GUIDE_PATH}>how to lower pH</A>.</>],
  ["Put your gear in the pool.", "Brushes, the vacuum head, hoses, the leaf net and pool toys go in the shallow end so the shock treats them too."],
  ["Brush everything, hard.", "Walls, floor, steps, behind ladders and around lights. Pay extra attention to the shady side."],
  ["Shock the pool to the mustard algae level.", "It is higher than a normal shock. See how much shock below. Add it at dusk.",
    <>It is higher than a normal shock. See <A href="#shock">how much shock</A> below. Add it at dusk.</>],
  ["Run the filter around the clock.", ""],
  ["Hold chlorine high for at least a day,", "testing morning and evening and topping it back up."],
  ["Brush again every day", "for the next several days."],
  ["Clean the filter thoroughly.", "Backwash or wash the cartridge, then do it again a few days later. Algae that survives in the filter starts the next round."],
  ["Wash swimsuits and towels", "that were used in the pool."],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: MUSTARD_GUIDE_H1,
    description: MUSTARD_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: MUSTARD_GUIDE_PUBLISHED,
    dateModified: MUSTARD_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${PAGE_URL}#treat`,
    name: H.treat,
    url: `${PAGE_URL}#treat`,
    step: TREAT_STEPS.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/[.,]$/, ''), text: d ? `${t} ${d}` : t, url: `${PAGE_URL}#treat` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Mustard algae', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

// The jump links; on phones (600px and under) the short label shows and the full one stays for screen readers.
const SHORTCUTS = [
  ['identify', 'Is it algae?', 'Is it algae?', CircleHelp],
  ['treat', 'Get rid of it', 'Get rid of it', Sparkles],
  ['returns', 'Why it comes back', 'Comes back', RotateCcw],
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


export default function GuideMustardPage() {
  return (
    <div className="mktg guide-page guide-mustard relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--mustard">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{MUSTARD_GUIDE_H1_LEAD} <span className="gd-h1-soft">{MUSTARD_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{MUSTARD_GUIDE_LEDE}</p>
                <p className="gd-byline">{MUSTARD_GUIDE_BYLINE}</p>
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
              <MustardCorner />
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
                  <li>Mustard algae is a yellow-brown algae that clings to walls and floors, mostly in the shade.</li>
                  <li>It looks like dust, sand or pollen. It brushes off in a cloud and comes back to the same spot.</li>
                  <li>It resists <A href="/tools/pool-chlorine-level">normal chlorine levels</A>, so it needs a stronger shock than <A href="/guides/green-pool">green algae</A>, held for longer.</li>
                  <li>It hides on brushes, toys, swimsuits and in the filter. Treat those too, or it returns.</li>
                  <li>Brush, shock hard, keep chlorine high for several days, and clean the filter.</li>
                  <li>Keep chlorine in step with stabilizer afterward. That is what stops it coming back.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">{H.what}</h2>
                <p><b>A yellow-brown algae that sticks to pool surfaces.</b> It is also called yellow algae. It settles on walls, steps and the floor as a fine, dusty film, most often on the side of the pool that gets the least sun.</p>
                <p><b>It is tougher than green algae.</b> Mustard algae survives chlorine levels that would kill a green bloom, which is why a normal shock often does nothing to it.</p>
                <p><b>The water usually stays clear.</b> A green pool is hard to miss. Mustard algae can sit on a wall for weeks while the water looks fine.</p>
                <h3 className="gd-sub">{H.causes}</h3>
                <ul className="gd-list">
                  <li><b>Chlorine that dipped too low,</b> even for a few days.</li>
                  <li><b>High stabilizer,</b> which makes a normal chlorine level too weak to stop it.</li>
                  <li><b>Shade and still water.</b> It starts where the sun and the returns do not reach.</li>
                  <li><b>Something carried it in.</b> A swimsuit, a toy or a brush that was in a lake or another pool.</li>
                </ul>
                <div className="gd-note"><p><b>Is mustard algae harmful?</b> The algae itself is not dangerous to swimmers. It is a sign that chlorine has not been doing its job, and water like that can carry bacteria too. Treat it before anyone swims.</p></div>
              </section>

              <section id="identify" aria-labelledby="identify-title">
                <Part n={2} />
                <h2 id="identify-title">{H.identify}</h2>
                <p>All four look like dust in a pool. One quick test tells them apart.</p>
                <p><b>Brush it.</b> Then watch what it does over the next day.</p>
                <Table
                  stack
                  cols={['What it is', 'When you brush it', 'Where you find it']}
                  rows={[
                    ['Mustard algae', 'Puffs into a cloud, then settles back in the same place within a day or two', 'Walls, steps and floor, mostly in the shade'],
                    ['Pollen', 'Floats. It gathers on the surface and at the waterline', 'On top of the water, in spring and early summer'],
                    ['Sand or dirt', 'Feels gritty. It sinks and stays where it lands', 'On the floor, often below a return or near the filter'],
                    ['Dead algae', 'Puffs up, then settles as gray or white dust. Vacuuming removes it for good', 'On the floor, after a pool has been shocked'],
                  ]}
                />
                {/* TODO-PHOTO: slot for the owner's real photo of mustard algae (not a stock image), below the look-alike
                    table. Nothing is shown until it arrives. */}
                <p><b>Still not sure?</b> Vacuum it up. Sand and dirt stay gone. Mustard algae is back on the same wall by the weekend.</p>
                <div className="gd-pull"><p>If it comes back to the same spot after you brush it, it is algae.</p></div>
              </section>

              <section id="treat" aria-labelledby="treat-title">
                <Part n={3} />
                <h2 id="treat-title">{H.treat}</h2>
                <p><b>Mustard algae needs more chlorine than green algae, held for longer, and it needs everything that touches the water treated too.</b></p>
                <ol className="gd-steps">
                  {TREAT_STEPS.map(([t, d, node]) => <li key={t}><b>{t}</b>{d && <> {node || d}</>}</li>)}
                </ol>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                <h3 className="gd-sub">{H.algaecide}</h3>
                <p><b>Some products help, but chlorine does the killing.</b> Treatments sold for yellow or mustard algae work alongside a shock, not in place of one. Many contain sodium bromide, which stays in the water and can make the pool use more chlorine in sunlight afterward. Copper-based algaecides can stain. Use either one sparingly and follow the label.</p>
              </section>

              <section id="shock" aria-labelledby="shock-title">
                <Part n={4} />
                <h2 id="shock-title">{H.shock}</h2>
                <p><b>About half again as much as a normal shock.</b> Mustard algae shrugs off the level that clears a green pool, so the target is higher.</p>
                {/* TODO-SHOCK: the third column is unverified (MUSTARD_FACTOR above). */}
                <Table num={[1, 2]} cols={['Stabilizer level', 'A normal shock', 'For mustard algae']} rows={SHOCK_ROWS} />
                <p><b>Work out the dose with the calculator.</b> Our <A href={`${SHOCK_GUIDE_PATH}#calculator`}>pool shock calculator</A> gives the amount for a normal shock. For mustard algae, add half as much again.</p>
                <p><b>Use liquid chlorine or cal hypo.</b> Dichlor and tablets add stabilizer, and high stabilizer is often how the algae got started.</p>
                <div className="gd-note"><p><b>Hold it, do not just hit it.</b> Reaching the number once is not enough. Keep chlorine at that level for a full day, then let it drift down to a normal shock level and hold that until the walls stay clean.</p></div>
              </section>

              <section id="returns" aria-labelledby="returns-title">
                <Part n={5} />
                <h2 id="returns-title">{H.returns}</h2>
                <p><b>Because some of it was never in the water.</b> Mustard algae survives out of the pool and in places chlorine barely reaches. Miss one of them and it seeds the pool again.</p>
                <h3 className="gd-sub">{H.hides}</h3>
                <Table
                  stack
                  cols={['Hiding place', 'What to do']}
                  rows={[
                    ['Brushes, poles, vacuum heads and hoses', 'Leave them in the pool during the shock'],
                    ['Pool toys, floats and noodles', 'Put them in the pool during the shock, or wipe them down with diluted bleach'],
                    ['Swimsuits and towels', 'Machine wash them'],
                    ['The filter', 'Clean it during treatment and again a few days later'],
                    ['Behind ladders, around light rings, under step edges', 'Brush them by hand. The wall brush does not reach'],
                    ['The pool cover', 'Hose it off and treat it before it goes back on'],
                  ]}
                />
                <h3 className="gd-sub">{H.dips}</h3>
                <p><b>It only needs a few low days.</b> A pool that runs out of chlorine now and then, or one where <A href={STAB_GUIDE_PATH}>stabilizer</A> has crept up until the chlorine cannot keep pace, gives mustard algae its opening every time.</p>
                <h3 className="gd-sub">{H.travels}</h3>
                <p><b>Mustard algae travels.</b> It rides in on swimsuits from lakes and other pools, and on equipment that has been in an infected pool. If you service more than one pool, this is how it spreads along a route.</p>
              </section>

              <section id="after" aria-labelledby="after-title">
                <Part n={6} />
                <h2 id="after-title">{H.after}</h2>
                <h3 className="gd-sub">{H.gone}</h3>
                <ul className="gd-list">
                  <li><b>The walls stay clean for a week</b> without brushing.</li>
                  <li><b>Chlorine holds overnight,</b> dropping 1 ppm or less between dusk and dawn.</li>
                </ul>
                <h3 className="gd-sub">{H.swim}</h3>
                <p><b>Wait until it is treated.</b> The algae will not hurt you, but the water it grows in has not been properly sanitized, and swimmers carry it out on their suits. During treatment the chlorine is also far too high to swim in.</p>
                <h3 className="gd-sub">{H.keepOut}</h3>
                <ul className="gd-list">
                  <li><b>Never let chlorine reach zero.</b> Hold it at 7.5% of your stabilizer level or higher.</li>
                  <li><b>Brush the shady wall every week,</b> even when it looks clean.</li>
                  <li><b>Rinse suits and toys</b> that have been in a lake, the sea or another pool.</li>
                  <li><b>Keep stabilizer in range,</b> so normal chlorine levels stay effective.</li>
                </ul>
                <p>
                  <b>If you run a route, mustard algae is the one that follows you.</b> A brush used in an infected pool on Monday can seed three clean ones by Friday. Disinfect gear between stops, and note which pools have had it.{' '}
                  <A href="/">Poolnautics</A> keeps that history on each pool.
                </p>
              </section>

              <section id="questions" className="gd-faq" aria-labelledby="questions-title">
                <span className="gd-num">FAQ</span>
                <h2 id="questions-title">{H.questions}</h2>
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
