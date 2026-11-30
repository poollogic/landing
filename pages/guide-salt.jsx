import React from 'react';
import { ArrowDown, ArrowUp, Ban, Cylinder } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import SaltOutputCard from '../landing/guides/SaltOutputCard.jsx';
import SaltLevelsDialog, { SaltLevelsButton } from '../landing/guides/SaltLevels.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import {
  SALT_GUIDE_PATH, SALT_GUIDE_DESCRIPTION, SALT_GUIDE_H1, SALT_GUIDE_H1_LEAD, SALT_GUIDE_H1_SOFT, SALT_GUIDE_LEDE, SALT_GUIDE_PUBLISHED, SALT_GUIDE_MODIFIED, SALT_GUIDE_BYLINE,
} from '../landing/guides/saltMeta.js';

// /guides/how-to-adjust-a-salt-chlorine-generator: the fifteenth guide, from the owner's brief of 2026-11-29, in
// "Water chemistry" on /guides. The guides' template (the stabilizer guide's structure and classes): one h1 (two
// tones), seven parts (h2), the FAQ and the Sources line, h3s for the sub-headings and questions; its tables, tip
// boxes and step lists. New pieces: the hero's output card (landing/guides/SaltOutputCard.jsx), the red warning box
// (.sw-warn) and the "Salt level by chlorinator" popup (landing/guides/SaltLevels.jsx), opened by two buttons in
// Part 6. guide.css's "fifteenth guide" block styles them, the hero and the tables' phone layout. No "Run a pool
// route?" panel: one product mention, the linked sentence in Part 6. Everything is in the pre-rendered markup, the
// popup's table included. Structured data: Article, FAQPage, HowTo (cleaning a salt cell) and the breadcrumb.
//
// Owner TODOs (search for TODO(owner)): the PureChlor row of the controls table (hidden until filled in), the usual
// starting setting, an example cell in the warning box, the size of "a small step", steps 4 and 5 of cleaning a cell,
// and the popup's missing manufacturer links (landing/guides/SaltLevels.jsx).

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${SALT_GUIDE_PATH}`;
const CHLORINE_TOOL = '/tools/pool-chlorine-calculator';
// The chlorine level tool (/tools/pool-chlorine-level): the chart and a check of the reading.
const CHLORINE_LEVEL = '/tools/pool-chlorine-level';

const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

// Part 7's before and after photos (public/images/guides/, each a WebP with a JPG fallback, 1600 × 1200), from the
// owner's brief of 2026-11-29: [file, label, alt]. Also in the Article's "image" list (entry-server.jsx) and the
// sitemap. Not the share image.
export const PHOTO_DIR = '/images/guides';
export const CELL_PHOTOS = [
  ['salt-cell-scaled-before-cleaning', 'Before', 'A salt cell held in a hand, its barrel packed with thick white calcium scale'],
  ['salt-cell-clean-after-cleaning', 'After', 'The same style of salt cell after cleaning, with clear plates and no scale'],
];

const SHORTCUTS = [
  ['raise', 'Chlorine low', ArrowDown],
  ['lower', 'Chlorine high', ArrowUp],
  ['signs', 'No chlorine', Ban],
  ['clean', 'Clean the cell', Cylinder],
];

const TOC = [
  ['what', 'What the output setting does'],
  ['level', 'How to dial it in'],
  ['test', 'Test before you change it'],
  ['raise', 'Chlorine is low'],
  ['lower', 'Chlorine is high'],
  ['signs', 'When turning it up does nothing'],
  ['clean', 'How to clean a salt cell'],
  ['questions', 'Common questions'],
];

// How to clean a salt cell: the page's steps and the HowTo's. [title, the rest, the rest as page markup if it links]
// TODO(owner): confirm steps 4 and 5 match how your techs do it (mix in a bucket first, then pour into the capped
// cell), and add any cleaning tip of your own.
const CLEAN = [
  ['Turn the power off.', 'Switch off the pump and the salt system at the breaker.'],
  ['Take the cell out and look through it.', 'White, crusty deposits between the plates are scale. Leaves and debris count too.'],
  ['Try the hose first.', 'A strong jet from a garden hose clears light scale and debris. Never scrape the plates with anything metal.'],
  ['Still scaled? Mix a mild acid solution.', '4 parts water to 1 part muriatic acid, which is 1 gallon of water to 1 quart of acid, in a plastic bucket.'],
  ['Fill the cell.', "If you have the end caps that came with the cell, or ones that fit it, cap one end, stand the cell upright and pour the water and acid mix straight in until the plates are covered. No caps? Use the maker's cleaning stand, or stand the cell in a bucket of the mix with the cable and connector kept out of the acid."],
  ['Let it foam.', 'The foaming is the acid dissolving the scale. When it stops, usually within a few minutes, the cell is clean.'],
  ['Pour it out and rinse well', 'with the hose, then look through the cell again.'],
  ['Put it back and reset the reminder.', 'Then check the salt reading. It often comes back up once the scale is gone.'],
];

const FAQ = [
  ['What percentage should my salt chlorine generator be set at?', 'There is no single number. Manuals suggest starting at 50%. We start lower, bring chlorine up with liquid chlorine, and raise the output in small steps until the cell holds 4 to 6 ppm on its own.'],
  ['Why is my chlorine high when the salt cell is set low?', 'The cell is probably bigger than the pool needs, or the pool is shaded or screened in and loses very little chlorine. Keep nudging the output down. Some pools hold a healthy level at 10% or below.'],
  ['Should I run my salt cell at 100%?', 'Only for a short catch-up. If the pool needs 100% all the time, something else is wrong: low salt, a scaled cell, low stabilizer, too little pump time, or a cell too small for the pool.'],
  ['Is it better to raise the output or run the pump longer?', 'Both make more chlorine. Raise the output first, because it costs nothing. If the output is already near the top of its range, add pump time.'],
  ['How long does it take a salt cell to raise chlorine?', 'Days, not hours. A salt system is built to hold a level, not to raise one quickly. To bring chlorine up fast, add liquid chlorine. The chlorine calculator shows how much.',
    <>Days, not hours. A salt system is built to hold a level, not to raise one quickly. To bring chlorine up fast, add liquid chlorine. The <A href={CHLORINE_TOOL}>chlorine calculator</A> shows how much.</>],
  ['Why is my salt cell not making chlorine in winter?', 'Cold water. Many cells cut back around 60°F and stop near 50°F to protect themselves. The pool needs very little chlorine at that temperature, and you can top it up by hand.'],
  ['Do I still need to add chlorine to a salt pool?', 'Sometimes. After heavy rain, a party, an algae bloom, or in cold water, liquid chlorine does the job faster than the cell can.'],
  ['How often should I clean my salt cell?', 'Inspect it about every three months and clean it only when you see scale. In hard water it may need it more often. See how to clean a salt cell.',
    <>Inspect it about every three months and clean it only when you see scale. In hard water it may need it more often. See <A href="#clean">how to clean a salt cell</A>.</>],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: SALT_GUIDE_H1,
    description: SALT_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: SALT_GUIDE_PUBLISHED,
    dateModified: SALT_GUIDE_MODIFIED,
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
    '@id': `${PAGE_URL}#clean`,
    name: 'How to clean a salt cell',
    url: `${PAGE_URL}#clean`,
    step: CLEAN.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/\.$/, ''), text: `${t} ${d}`, url: `${PAGE_URL}#clean` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'How to adjust a salt chlorine generator', item: PAGE_URL },
    ],
  },
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table (guide.css .gd-table) in its scrolling frame. cols: header cells; rows: cells (text or markup).
 *  stack: on phones (640px and under) each row is a block, its first cell a title and every other cell under its
 *  column's name (data-l). num: the column indexes holding short figures. wrap: the first column may wrap. */
function Table({ cols, rows, stack, num = [], wrap, className = '' }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table${stack ? ' is-stack sw-stack' : ''}${wrap ? ' sw-wrap' : ''}${className ? ` ${className}` : ''}`}>
        <thead><tr>{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>{r.map((c, i) => <td key={i} className={num.includes(i) ? 'num' : undefined} data-l={stack && i > 0 ? cols[i] : undefined}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The red warning box (new in this guide): a small caps heading with a red "!" dot, then its paragraphs. */
const Warn = ({ title, children }) => (
  <aside className="sw-warn" aria-label={title}>
    <p className="sw-warn-k"><i aria-hidden="true">!</i>{title}</p>
    {children}
  </aside>
);

export default function GuideSaltPage() {
  return (
    <div className="mktg guide-page guide-salt relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--salt">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool pros and pool owners</p>
                <h1>{SALT_GUIDE_H1_LEAD} <span className="gd-h1-soft">{SALT_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{SALT_GUIDE_LEDE}</p>
                <p className="gd-byline">{SALT_GUIDE_BYLINE}</p>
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
              <SaltOutputCard />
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
                  <li>The output % is how much of the pump&apos;s run time the cell spends making chlorine. At 40%, it works 40% of the time.</li>
                  <li>Start low. Bring chlorine up to target with liquid chlorine, then let the cell hold it.</li>
                  <li>The target is 4 to 6 ppm of free chlorine, depending on your stabilizer.</li>
                  <li>Check it weekly and move the output in small steps. Big jumps over-chlorinate the pool.</li>
                  <li>If turning it up does nothing, the problem is somewhere else: low salt, a scaled cell, cold water, low stabilizer or too little pump time.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What the output setting does</h2>
                <p>A salt chlorine generator, also called a salt system, salt cell or chlorinator, does not add chlorine all at once. It makes a little, all day, whenever the pump is running. The output setting, shown as a percentage, controls how much of that time the cell is switched on.</p>
                <p>Set it to 50% and the cell makes chlorine for half of the pump&apos;s run time, then rests for the other half. Set it to 100% and it never rests. It is a timer, not a strength control.</p>
                <div className="gd-note"><p><b>An example.</b> The pump runs 8 hours a day and the output is at 50%. The cell makes chlorine for about 4 of those hours. Raise it to 75% and it makes chlorine for about 6.</p></div>
                <p>That is why pump run time matters as much as the setting. A cell at 100% on a pump that only runs 4 hours makes less chlorine than a cell at 60% on a pump that runs 8.</p>
                <h3 className="gd-sub">How to change the output on your system</h3>
                <p>The control is different on every make, and so is the size of the step it moves in.</p>
                <Table
                  stack
                  cols={['System', 'How you change it', 'Moves in steps of']}
                  rows={[
                    ['Hayward AquaRite', 'Turn the Desired Output % dial', 'Any setting from 1 to 100%'],
                    ['Pentair IntelliChlor', 'Press More or Less on the cell', '20%. Some models also allow 2% steps below 10%'],
                    ['Jandy AquaPure', 'Press the up or down arrow on the power center', '5% from an AquaLink controller'],
                    ['Jandy AquaPure Ei', 'Press the Output button', '20%, starting at 20%'],
                    ['Jandy TruClear', 'Press the Output buttons', '10%, starting at 10%'],
                    ['AutoPilot Pool Pilot', 'Press the up or down arrow', 'Shown as Purifier Output %'],
                    // TODO(owner): fill in how the PureChlor output is changed and its step size, or leave the row
                    // out. It is hidden until then: ['PureChlor', '…', '…'],
                  ]}
                />
                <div className="gd-note"><p><b>On an automation system?</b> If the salt system is wired to a controller such as Pentair IntelliTouch or EasyTouch, or Jandy AquaLink, the buttons on the unit are locked out. Change the output from the controller instead. That is also how you reach fine settings like 7% on a cell whose own buttons only move 20% at a time.</p></div>
              </section>

              <section id="level" aria-labelledby="level-title">
                <Part n={2} />
                <h2 id="level-title">How to dial it in</h2>
                <p>Most manuals say to start at 50% and adjust from there. On a service route we do it the other way around: start low and work up. It is easier to add a little chlorine than to deal with a pool that has been over-chlorinated for a week.</p>
                <ol className="gd-steps">
                  {/* TODO(owner): name your usual starting setting. */}
                  <li><b>Start on a low setting.</b> Lower than the manual&apos;s 50%.</li>
                  <li><b>Bring chlorine up by hand.</b> Add liquid chlorine to reach your target today. Do not wait for the cell to get there. The <A href={CHLORINE_TOOL}>chlorine calculator</A> shows how much.</li>
                  <li><b>Check it next week.</b> If chlorine held, the setting is right. If it dropped, nudge the output up and top it up with liquid chlorine again.</li>
                  <li><b>Repeat until the cell holds it on its own.</b> You are done when the chlorinator keeps the pool at 4 to 6 ppm from one visit to the next with no liquid added.</li>
                </ol>
                {/* TODO(owner): optionally name an example cell (for example the Pentair iChlor 30 or IntelliChlor IC40). */}
                <Warn title="Big cell on a small pool">
                  <p>A cell sized for a much larger pool makes far more chlorine than a small pool can use. On a setup like that, you will likely want the cell producing only 20% of the time, or less.</p>
                  <p>The number drops further if the pool is shaded or screened in. We have seen pools set to 7% that hold a completely healthy chlorine level with only 50 ppm of stabilizer.</p>
                </Warn>
                <h3 className="gd-sub">The chlorine level to aim for</h3>
                <p>The target depends on stabilizer. More stabilizer means the pool needs more free chlorine to stay clean.</p>
                <Table
                  num={[0, 1]}
                  cols={['Stabilizer', 'Hold free chlorine at about']}
                  rows={[['60 ppm', '4.5 ppm'], ['70 ppm', '5.5 ppm'], ['80 ppm', '6 ppm']]}
                />
                <p>Stabilizer somewhere else? <A href={CHLORINE_LEVEL}>Find the ideal chlorine level for your stabilizer</A>.</p>
                {/* TODO(owner): if there is a usual size for "a small step", state it here. */}
                <div className="gd-note"><p><b>Adjust slowly.</b> A salt system takes days to show what a change did. Move the output a small step, then leave it until the next visit. Large jumps are how pools end up over-chlorinated.</p></div>
                <h3 className="gd-sub">It changes with the season</h3>
                <Table
                  wrap
                  cols={['Time of year', 'What usually happens to the setting']}
                  rows={[
                    ['Summer, hot water, heavy use', 'It creeps up. Warm water and swimmers use chlorine faster.'],
                    ['Spring and fall', 'Somewhere in the middle. Check it when the weather turns.'],
                    ['Winter, cold water', 'It comes right down. Cold water uses very little chlorine.'],
                    ['Pool with a cover on', 'Turn it down. A covered pool loses far less chlorine.'],
                  ]}
                />
                <p>Write the setting down at every visit. The output % belongs on the service record next to the readings, so the next tech knows what was changed and when.</p>
                <p><b>Looking after your own pool?</b> The same method works. You can test every few days instead of weekly, but keep the steps small.</p>
              </section>

              <section id="test" aria-labelledby="test-title">
                <Part n={3} />
                <h2 id="test-title">Test before you change it</h2>
                <p>The number on the control box is not a chlorine reading. Always test the water before you touch the setting.</p>
                <ul className="gd-list">
                  <li><b>Free chlorine.</b> This is what tells you whether to go up or down. Test free chlorine, not total. <A href="/guides/free-chlorine-vs-total-chlorine">Here is the difference</A>.</li>
                  <li><b>Salt.</b> Test it yourself with a strip or a meter. The reading on the box drifts, and it reads low in cold water or when the cell is scaled.</li>
                  <li><b>Stabilizer.</b> Without enough, the sun burns chlorine off as fast as the cell makes it. Salt pools usually run 60 to 80 ppm. See the <A href={STAB_GUIDE_PATH}>stabilizer guide</A>.</li>
                  <li><b>pH.</b> Salt systems push pH up over time. Check it at the same visit. See the <A href={PH_GUIDE_PATH}>pH guide</A>.</li>
                </ul>
              </section>

              <section id="raise" aria-labelledby="raise-title">
                <Part n={4} />
                <h2 id="raise-title">Chlorine is low: turn it up</h2>
                <p>If chlorine is under target and everything else checks out, the cell needs to run a little more.</p>
                <ol className="gd-steps">
                  <li><b>Nudge the output up.</b> A small step, not a big jump.</li>
                  <li><b>Top it up with liquid chlorine</b> to reach target today. The cell will not close the gap quickly on its own.</li>
                  <li><b>Leave the pump schedule alone</b> for now. Change one thing at a time so you know what worked.</li>
                  <li><b>Check it at the next visit.</b> Still low? Nudge it up again.</li>
                  <li><b>Near the top of the range and still low?</b> Stop turning it up. Go to <A href="#signs">when turning it up does nothing</A>.</li>
                </ol>
                <h3 className="gd-sub">When to use boost or super chlorinate</h3>
                <p>Most systems have a boost or super chlorinate mode that runs the cell at full output for about a day, then drops back to your setting. Use it to catch up after a party, a storm or a heat wave.</p>
                <div className="gd-note"><p><b>Boost is not shock.</b> It raises chlorine slowly. If the pool is already green or cloudy, a salt cell will not catch up on its own. <A href={SHOCK_GUIDE_PATH}>Shock it</A> with liquid chlorine, then let the cell take over.</p></div>
              </section>

              <section id="lower" aria-labelledby="lower-title">
                <Part n={5} />
                <h2 id="lower-title">Chlorine is high: turn it down</h2>
                <p>High chlorine on a salt pool almost always means the output is set higher than the pool needs right now. It is common in fall, when the water cools and nobody has touched the setting since July.</p>
                <ol className="gd-steps">
                  <li><b>Nudge the output down.</b> A small step.</li>
                  <li><b>Check it at the next visit.</b> Chlorine comes down on its own in the sun, so give it the week.</li>
                  <li><b>Still high?</b> Nudge it down again. In cool weather the right setting can be very low.</li>
                </ol>
                <p>Running higher than you need costs money. A cell only has so many hours in it, and every hour it runs at an output the pool does not need is an hour taken off its life.</p>
              </section>

              <section id="signs" aria-labelledby="signs-title">
                <Part n={6} />
                <h2 id="signs-title">When turning it up does nothing</h2>
                <p>This is the call every new pool company gets: the box says 100% and the chlorine still reads zero. The setting is not the problem. Work through these in order.</p>
                <Table
                  stack
                  className="sw-trouble"
                  cols={['Check', 'What to look for', 'The fix']}
                  rows={[
                    ['Salt level', <>It depends on the make. A Hayward AquaRite wants about 3,200 ppm. A PureChlor wants about 4,000. Below its range a cell makes less, then shuts off. <SaltLevelsButton /></>, 'Test it yourself, then add salt to the level your system calls for. See the table below.'],
                    ['The cell', 'White, crusty scale on the plates.', <><A href="#clean">Clean the cell</A>. Hose first, acid only if scale remains.</>],
                    ['Water temperature', 'Many cells cut back around 60°F and stop near 50°F.', 'Nothing is broken. Use liquid chlorine until the water warms up.'],
                    ['Stabilizer', 'Below about 60 ppm on a salt pool, the sun wins.', <>Raise it. Use the <A href="/tools/pool-stabilizer-calculator">stabilizer calculator</A>.</>],
                    ['Pump run time', 'A short schedule or a low pump speed that does not trip the flow switch.', 'Run the pump longer, or faster.'],
                    ['Chlorine demand', 'Algae or cloudy water using chlorine as fast as it is made.', 'Shock the pool first.'],
                    ['Cell age', 'An old cell that reads normal salt but makes little chlorine.', 'Have it tested. Cells wear out.'],
                  ]}
                />
                <h3 className="gd-sub">How much salt to add</h3>
                <p>Salt is sold in 40 lb bags. This is roughly what it takes, worked out from the weight of the water. The target depends on your system: <SaltLevelsButton>see salt levels by chlorinator</SaltLevelsButton>.</p>
                <Table
                  num={[1, 2]}
                  className="sw-salt"
                  cols={['Pool size', '+500 ppm takes', 'One 40 lb bag adds']}
                  rows={[
                    ['10,000 gal', '42 lb', '480 ppm'],
                    ['15,000 gal', '63 lb', '320 ppm'],
                    ['20,000 gal', '83 lb', '240 ppm'],
                    ['25,000 gal', '104 lb', '190 ppm'],
                    ['30,000 gal', '125 lb', '160 ppm'],
                  ]}
                />
                <p>Do not know your gallons? Use the <A href="/tools/pool-volume-calculator">pool volume calculator</A>. Add salt with the pump running, brush it until it dissolves, and wait a day before you trust the reading. Too much salt only comes out by draining water, so add it in stages.</p>
                <p>If you run a route, <A href="/">Poolnautics</A> keeps every reading and note for a pool in one place, so the next tech can see what the last one set.</p>
              </section>

              <section id="clean" aria-labelledby="clean-title">
                <Part n={7} />
                <h2 id="clean-title">How to clean a salt cell</h2>
                <p>Scale on the plates is the most common reason a cell stops making chlorine. It also throws off the salt reading. Look inside the cell about every three months, or whenever the inspect-cell light comes on, which on most systems is around every 500 hours of running.</p>
                <p>Only clean it if you can see scale. Acid wears the coating on the plates a little each time, so a clean cell should be left alone.</p>
                <figure className="sc-photos">
                  <div className="sc-pair">
                    {CELL_PHOTOS.map(([file, label, alt]) => (
                      <div className="sc-photo" key={file}>
                        <picture>
                          <source type="image/webp" srcSet={`${PHOTO_DIR}/${file}.webp`} />
                          <img src={`${PHOTO_DIR}/${file}.jpg`} width="1600" height="1200" loading="lazy" decoding="async" alt={alt} />
                        </picture>
                        <span className="sc-tag">{label}</span>
                      </div>
                    ))}
                  </div>
                  <figcaption>A scaled cell cannot make chlorine, whatever the output is set to. Photos from a Poolnautics partner company&apos;s route.</figcaption>
                </figure>
                <ol className="gd-steps">
                  {CLEAN.map(([t, d]) => <li key={t}><b>{t}</b> {d}</li>)}
                </ol>
                <Warn title="Acid safety">
                  <p>Always add acid to water, never water to acid. Wear gloves and eye protection, and work outside where the fumes can clear.</p>
                </Warn>
                <h3 className="gd-sub">How to stop scale coming back</h3>
                <p>Scale builds faster when pH and calcium are high. Salt systems push pH up on their own, so a cell that scales every few weeks is telling you the water needs attention. Keep <A href={PH_GUIDE_PATH}>pH</A> and <A href={ALK_GUIDE_PATH}>alkalinity</A> in range and the cell will go much longer between cleanings.</p>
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
                <p>Figures for salt ranges, output controls, cold-water cutoff and cell cleaning follow the manufacturers&apos; manuals for Hayward, Pentair, Jandy, PureChlor, AutoPilot and CircuPool systems. Check the manual for your model.</p>
                <p className="gd-reviewed">Last reviewed: November 2026</p>
              </div>
            </article>
          </div>
        </div>
      </main>
      <SaltLevelsDialog />
      <Footer />
    </div>
  );
}
