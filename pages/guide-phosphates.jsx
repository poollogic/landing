import React from 'react';
import { ArrowRight, Droplet, Filter, FlaskConical, Gauge, Leaf, Sprout, Users } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import AskList from '../landing/guides/AskList.jsx';
import PhosphateDial from '../landing/guides/PhosphateDial.jsx';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';
import { ctaHref } from '../landing/onboarding.js';
import { TRIAL_DAYS } from '../aiFacts.js';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import {
  PHOS_GUIDE_PATH, PHOS_GUIDE_DESCRIPTION, PHOS_GUIDE_H1, PHOS_GUIDE_H1_LEAD, PHOS_GUIDE_H1_SOFT, PHOS_GUIDE_LEDE, PHOS_GUIDE_PUBLISHED, PHOS_GUIDE_MODIFIED, PHOS_GUIDE_BYLINE,
} from '../landing/guides/phosphatesMeta.js';

// /guides/phosphates-in-pool: the sixth guide, from the owner's brief of 2026-11-28
// (phosphates-guide-ide-prompt.md): its copy, order, ids and new pieces, on the first guide's template
// (pages/guide-raise-prices.jsx, landing/guides/guide.css). One h1 (two tones), an h2 per part, h3s for the
// sub-headings, the two camps, the five sources and the FAQ's questions. The hero's right column is the dial
// panel (landing/guides/PhosphateDial.jsx). The diagram, camps, source cards, flow and level dots are guide.css's
// "sixth guide" rules; the tables, sub-headings, FAQ and question list are the stabilizer and chemicals guides'.
// Everything is in the pre-rendered markup, the dial included. The byline is the one the owner chose for the
// chemicals guide (the brief left the author to the owner); in the Article the author is Poolnautics.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${PHOS_GUIDE_PATH}`;
const AI_SETTINGS_URL = 'https://app.poolnautics.app/settings/ai-assistants';

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
// The FAQ's questions and answers: drawn on the page and listed in the FAQPage, so the two always match.
const FAQ = [
  ["Do phosphates use up chlorine?", "No. Phosphates do not react with chlorine. They feed algae, and fast-growing algae is what uses the chlorine up."],
  ["Do phosphates matter if my pool is clear?", "Not by themselves. Phosphates only matter because they feed algae. They reduce your margin, though: if chlorine slips, a high-phosphate pool turns green faster."],
  ["What is a good phosphate level for a pool?", "Under 500 ppb is the usual target, and under 125 ppb is very low. A clear pool with good chlorine can run higher without trouble."],
  ["How much phosphate remover should I add to my pool?", "It depends on the product. For a 10,000 gallon pool at about 1,000 ppb, real labels range from 4 fl oz to about 48 fl oz. Use the dose chart on your own bottle for your pool size and reading."],
  ["Will phosphate remover clear a green pool?", "No. Only chlorine kills algae. Clear the pool first, then remove phosphate so it is harder for algae to come back."],
  ["Why did my pool turn cloudy after phosphate remover?", "The remover turns dissolved phosphate into fine particles. Keep the pump running and the filter will clear it, then clean the filter."],
  ["How long does phosphate remover take to work?", "Most labels call for 24 to 48 hours of filtering. Clean the filter, then retest after 48 hours."],
  ["Can you swim after adding phosphate remover?", "It depends on the product. Some labels say you can swim right away and others ask you to wait, so check yours."],
  ["Why do phosphates keep coming back?", "Something is still adding them. The usual sources are fill water, fertilizer, debris, and phosphate-based stain and scale products."],
  ["Is ppb the same as ppm?", "No. 1,000 ppb equals 1 ppm, so 500 ppb of phosphate is half of one part per million."],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: PHOS_GUIDE_H1,
    description: PHOS_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: PHOS_GUIDE_PUBLISHED,
    dateModified: PHOS_GUIDE_MODIFIED,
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
      { '@type': 'ListItem', position: 3, name: 'Phosphates in pools', item: PAGE_URL },
    ],
  },
];

const SHORTCUTS = [
  ['level', 'What level matters', Gauge],
  ['sources', 'Where they come from', Droplet],
  ['remove', 'How to remove them', Filter],
];

const TOC = [
  ['what', 'What phosphates do'],
  ['sources', 'Where they come from'],
  ['level', 'What level matters'],
  ['test', 'How to test'],
  ['remove', 'How to remove them'],
  ['dose', 'How much remover to add'],
  ['prevent', 'How to keep them down'],
  ['questions', 'Common questions'],
];

// In this order: each builds on the one before.
const QUESTIONS = [
  ['Low chlorine', 'Do we have any pools reading below 1 ppm of chlorine on their last report?'],
  ['Rule out stabilizer', 'For those pools, what is their stabilizer level?'],
  ['Chlorine going in', 'Which of those pools got the most chlorine this month?'],
];

const SOURCES = [
  [Droplet, 'Fill water', 'Many water utilities add phosphate on purpose, to stop lead and copper pipes corroding. Every top-up can add more.'],
  [FlaskConical, 'Pool chemicals', 'Stain and scale products are usually phosphate-based. They break down into orthophosphate over time.'],
  [Sprout, 'Fertilizer and lawn care', 'Overspray, wind drift and runoff from your yard or the one next door.'],
  [Leaf, 'Leaves, dirt and dust', 'Plant debris, soil and rain all carry it in.'],
  [Users, 'Swimmers', 'Sweat, skin and cosmetics add a little with every swim.'],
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

const Lv = ({ c, children }) => <><i className="gd-lv" style={{ background: c }} />{children}</>;

function Race({ title, sub, kill, grow }) {
  return (
    <div className="gd-race-row">
      <div className="gd-race-h">{title}<small>{sub}</small></div>
      <div className="gd-race-b is-kill"><span>Chlorine kills</span><u><s style={{ width: `${kill}%` }} /></u></div>
      <div className="gd-race-b is-grow"><span>Algae grows</span><u><s style={{ width: `${grow}%` }} /></u></div>
    </div>
  );
}

const FlowArrow = () => <em><ArrowRight strokeWidth={2} aria-hidden="true" /></em>;

export default function GuidePhosphatesPage() {
  const theme = usePreviewTheme();
  return (
    <div className="mktg guide-page guide-phos relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--phos">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{PHOS_GUIDE_H1_LEAD} <span className="gd-h1-soft">{PHOS_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{PHOS_GUIDE_LEDE}</p>
                <p className="gd-byline">{PHOS_GUIDE_BYLINE}</p>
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
              <PhosphateDial />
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
                  <li>Phosphates are algae food. They do not use up chlorine themselves.</li>
                  <li>They get in through fill water, fertilizer, debris, and some pool chemicals.</li>
                  <li>Under 500 ppb is the usual target. Plenty of pools run clear above it when chlorine is right.</li>
                  <li>Removers use lanthanum to turn dissolved phosphate into particles your filter can catch.</li>
                  <li>Find the source, or the level comes straight back.</li>
                  <li>No phosphate remover replaces chlorine.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">What phosphates are, and what they do</h2>
                <p>Phosphates are compounds of phosphorus and oxygen. The form that matters in a pool, and the one test kits read, is orthophosphate. Every living thing needs phosphorus to grow, and that includes <a className="gd-a" href="/guides/green-pool">algae</a>.</p>
                <p>They are measured in parts per billion. 1,000 ppb is 1 ppm, so even a high reading is a very small amount.</p>
                <h3 className="gd-sub">The science: growth versus kill</h3>
                <p>Phosphates do not react with chlorine. A pool full of phosphate and nothing else would hold chlorine perfectly well.</p>
                <p>The problem is what they feed. Chlorine kills algae at the same speed whatever the phosphate level. But with more phosphate available, algae reproduce faster, up to a ceiling set by sunlight and water temperature. It becomes a race between how fast algae grow and how fast chlorine kills them.</p>
                <div className="gd-race">
                  <Race title="Low phosphate" sub="Chlorine wins easily" kill={78} grow={22} />
                  <Race title="High phosphate" sub="Chlorine has to work harder" kill={78} grow={64} />
                  <p className="gd-race-cap">Direction only, not to scale. The chlorine bar is the same in both rows on purpose.</p>
                </div>
                <p>When growth speeds up, chlorine is used up faster. From the outside that looks like a pool that will not hold chlorine.</p>
                <div className="gd-pull"><p>Phosphates do not use up chlorine. Algae do.</p></div>
                <h3 className="gd-sub">So do phosphates matter in a clear pool?</h3>
                <p>Phosphates only matter because of algae. No algae growth, no problem. A pool can carry a high reading and stay perfectly clear, as long as chlorine is doing its job.</p>
                <p>But algae is never truly absent. Spores arrive all the time on wind, rain, swimmers and equipment. A clear pool is one where chlorine kills them as fast as they show up.</p>
                <p>So think of phosphate as margin. When chlorine slips for a day or two:</p>
                <ul className="gd-list">
                  <li><b>Low phosphate.</b> Algae grows slowly, and the slip usually passes without a bloom.</li>
                  <li><b>High phosphate.</b> Algae grows fast, and the same slip can turn the pool green before anyone notices.</li>
                </ul>
                <h3 className="gd-sub">Where pool pros disagree</h3>
                <div className="gd-debate">
                  <div className="is-a">
                    <span>One camp</span>
                    <h3>Keep them low</h3>
                    <p>Hold phosphates under 500 ppb. Less food means slower growth, lower chlorine use, and more margin on the days chlorine dips.</p>
                  </div>
                  <div className="is-b">
                    <span>The other camp</span>
                    <h3>Chlorine is what matters</h3>
                    <p>A pool with chlorine held in proportion to its stabilizer stays clear at any phosphate level. Remover is insurance, not a cure.</p>
                  </div>
                </div>
                <p>Both sides agree on the two facts that matter: lowering phosphates slows algae, and only chlorine kills it.</p>
                {/* TODO for owner: "Our view" is a draft (the brief). Replace with your own position before launch. */}
                <div className="gd-note"><p><b>Our view.</b> On a pool you see once a week, low phosphates buy you margin between visits. They are never a substitute for holding chlorine.</p></div>
              </section>

              <section id="sources" aria-labelledby="sources-title">
                <Part n={2} />
                <h2 id="sources-title">Where phosphates come from</h2>
                <p>Phosphates get into every pool eventually. These are the usual routes, biggest first.</p>
                <div className="gd-src">
                  {SOURCES.map(([Icon, title, text], i) => (
                    <div key={title} className={i === 0 ? 'is-big' : undefined}>
                      <i><Icon strokeWidth={1.9} aria-hidden="true" /></i>
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="gd-note"><p><b>Why a reading can climb by itself.</b> A test only reads orthophosphate. Other forms convert to it slowly under sunlight and chlorine, so a pool can test low and then rise with nothing new added.</p></div>
              </section>

              <section id="level" aria-labelledby="level-title">
                <Part n={3} />
                <h2 id="level-title">What level matters</h2>
                <p>Most guidance puts the line at 500 ppb.</p>
                <Table
                  stack
                  cols={['Reading', 'What it means', 'What to do']}
                  rows={[
                    [<Lv c="#2dd4bf">Under 125 ppb</Lv>, 'Very low', 'Nothing. This is where a treated pool should land.'],
                    [<Lv c="#34d399">125 to 500 ppb</Lv>, 'Normal', 'No treatment needed. Keep chlorine right.'],
                    [<Lv c="#f4b740">500 to 1,000 ppb</Lv>, 'Elevated', 'Worth treating, especially if the pool keeps fighting algae.'],
                    [<Lv c="#f43f5e">Over 1,000 ppb</Lv>, 'High', 'Treat it, then find where it is coming from.'],
                  ]}
                />
                <p>A clear pool with 800 ppb and good chlorine is not an emergency. A pool that keeps turning green at 800 ppb has told you what to fix.</p>
                <p>What counts as high also depends on where you are. Regions with phosphate-treated tap water or heavy fertilizer use start from a higher baseline.</p>
              </section>

              <section id="test" aria-labelledby="test-title">
                <Part n={4} />
                <h2 id="test-title">How to test for phosphates</h2>
                <p>Use a phosphate test kit or strips that read in ppb. Standard chlorine and pH kits do not include it.</p>
                <ul className="gd-list">
                  <li><b>Test the pool</b> when it keeps going green even though chlorine reads normal.</li>
                  <li><b>Test your fill water</b> once. If it comes out of the hose high, you know the source.</li>
                  <li><b>Test before and after treating.</b> Check again 48 hours after a dose.</li>
                </ul>
                <div className="gd-note"><p><b>Watch the units.</b> Phosphate is read in ppb, and 1,000 ppb equals 1 ppm.</p></div>
              </section>

              <section id="remove" aria-labelledby="remove-title">
                <Part n={5} />
                <h2 id="remove-title">How to remove phosphates</h2>
                <p>Phosphate removers are built on lanthanum, a rare earth metal. It bonds with dissolved phosphate and forms lanthanum phosphate, which does not dissolve in water. The filter then catches those particles.</p>
                <div className="gd-flow">
                  <div><b>1</b><strong>Binds</strong><span>Lanthanum locks on to dissolved phosphate.</span></div>
                  <FlowArrow />
                  <div><b>2</b><strong>Clouds</strong><span>The new particles turn the water hazy for a while.</span></div>
                  <FlowArrow />
                  <div><b>3</b><strong>Filters out</strong><span>The filter traps them. You rinse them away.</span></div>
                </div>
                <ol className="gd-steps">
                  <li><b>Kill any algae first.</b> Algae hold phosphate inside their cells and release it when they die, so clear a green pool before you treat.</li>
                  <li><b>Start with a clean filter.</b> It is about to do the real work.</li>
                  <li><b>Dose for your pool size and your reading.</b> Strengths vary a lot between products, so follow the label. More on that in the next part.</li>
                  <li><b>Run the pump.</b> The water may turn cloudy for a while. That is the phosphate dropping out.</li>
                  <li><b>Clean or backwash the filter after 24 hours.</b> The phosphate is now sitting in it.</li>
                  <li><b>Retest after 48 hours.</b> Repeat if the reading is still high.</li>
                </ol>
                <div className="gd-note"><p><b>Want to skip the cloud?</b> Some removers are added through the skimmer and work inside the filter, which avoids clouding the pool.</p></div>
              </section>

              <section id="dose" aria-labelledby="dose-title">
                <Part n={6} />
                <h2 id="dose-title">How much phosphate remover to add</h2>
                <p>There is no single dose. Removers come in very different strengths, so the right amount is whatever your bottle says for your pool size and your reading.</p>
                <p>Here is the same job on four real labels: a 10,000 gallon pool reading about 1,000 ppb.</p>
                {/* TODO for owner: confirm you want brand names on the page, and recheck these four label doses before launch. */}
                <Table
                  num={[1]}
                  cols={['Product', 'Label dose for that pool']}
                  rows={[
                    ['Orenda PR-10,000', '4 to 8 fl oz'],
                    ['HTH Phosphate Remover', '16 fl oz'],
                    ['A standard-strength remover', '32 fl oz'],
                    ['Natural Chemistry PHOSfree', 'About 48 fl oz'],
                  ]}
                />
                <p>That is more than a tenfold difference for the same pool. Dose one product by another product's chart and you will either waste it or badly overdo it.</p>
                <div className="gd-pull"><p>Read the bottle. Every product, every time.</p></div>
                <p>You need three numbers before you pour:</p>
                <ul className="gd-list">
                  <li><b>Your pool volume,</b> in gallons.</li>
                  <li><b>Your phosphate reading,</b> in ppb.</li>
                  <li><b>The dose chart on your bottle.</b> Most are written per 5,000 or 10,000 gallons.</li>
                </ul>
                <ol className="gd-steps">
                  <li><b>Find your reading on the chart.</b> Use the row that matches your ppb.</li>
                  <li><b>Scale it to your pool.</b> A 20,000 gallon pool needs twice the 10,000 gallon dose.</li>
                  <li><b>Check the limit for one treatment.</b> Some labels cap how much you can add at once. If your reading is very high, treat in rounds and clean the filter between them.</li>
                  <li><b>Retest after 48 hours</b> before you add any more.</li>
                </ol>
                <div className="gd-note"><p><b>Weekly doses are a different thing.</b> Many labels also list a small maintenance dose for keeping phosphates down. Do not confuse it with the treatment dose.</p></div>
              </section>

              <section id="prevent" aria-labelledby="prevent-title">
                <Part n={7} />
                <h2 id="prevent-title">How to keep them down</h2>
                <div className="gd-pull"><p>Removing phosphate without fixing the source is a subscription.</p></div>
                <ul className="gd-list">
                  <li><b>Skim and empty baskets often.</b> Leaves that sit in the water break down and release it.</li>
                  <li><b>Keep fertilizer off the deck.</b> Ask your lawn service to spray away from the pool.</li>
                  <li><b>Check your stain and scale product.</b> If it is phosphate-based, every dose feeds the reading.</li>
                  <li><b>Know your fill water.</b> If it is the source, plan on a small regular dose instead of a big rescue.</li>
                </ul>
                <h3 className="gd-sub">A note on salt pools</h3>
                <p>Some manufacturers warn that phosphates cause scale inside salt cells. Others argue that at normal calcium and pH levels there is not enough of either to form it. The evidence is contested, so follow your cell maker's guidance.</p>
                <p>
                  Whatever the phosphate reading, the thing that keeps a pool clear is chlorine held in proportion to stabilizer. See{' '}
                  <a className="gd-a" href={STAB_GUIDE_PATH}>the pool stabilizer guide</a>.
                </p>
              </section>

              <div className="gd-proof">
                <span className="gd-num">Run a pool route?</span>
                <h2>The easiest way to spot a potential phosphate problem</h2>
                <p>Most technicians do not record phosphates, so you have to look for the signs. You can do it by hand: go through your service reports for pools that keep reading low on chlorine, then check each one's stabilizer.</p>
                <p className="px-easy">
                  The absolute easiest way to discover a potential issue is to connect an AI assistant to Poolnautics and ask it. Our{' '}
                  <a href="/claude">MCP connector</a> gives it your service reports: every reading your technicians took and every chemical they
                  added. Claude, ChatGPT and Grok all work, and the questions below do the digging for you.
                </p>
                <div className="gd-proof-row">
                  <a className="hero-cta gd-cta" href={AI_SETTINGS_URL} target="_blank" rel="noopener">Add AI Assistant<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" /></a>
                  <a className="gd-ghost" href={ctaHref(theme)}>Not on Poolnautics? Start your {TRIAL_DAYS}-day trial</a>
                </div>
                <AskList
                  heading="Questions to ask, in order"
                  questions={QUESTIONS}
                  note="Low chlorine, stabilizer in range, and plenty of chlorine going in? Test that pool for phosphates."
                />
              </div>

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
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
