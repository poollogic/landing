import React from 'react';
import { FlaskConical, Search, Sparkles } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import CloudyPool from '../landing/guides/CloudyPool.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import { SHOCK_GUIDE_PATH } from '../landing/guides/shockMeta.js';
import {
  CLOUDY_GUIDE_PATH, CLOUDY_GUIDE_DESCRIPTION, CLOUDY_GUIDE_H1, CLOUDY_GUIDE_H1_LEAD, CLOUDY_GUIDE_H1_SOFT, CLOUDY_GUIDE_LEDE, CLOUDY_GUIDE_PUBLISHED, CLOUDY_GUIDE_MODIFIED, CLOUDY_GUIDE_BYLINE,
} from '../landing/guides/cloudyPoolMeta.js';

// /guides/cloudy-pool-water: the twelfth guide, the green pool guide's companion, from the owner's brief of
// 2026-11-29, on the water chemistry guides' template: one h1 (two tones), six parts (h2) and the FAQ, h3s for
// the sub-headings and questions; their tables, tip boxes, pull quotes, step lists, FAQ and Sources block, and
// the pH guide's phone jump labels. The hero's right column is the cloudy pool illustration
// (landing/guides/CloudyPool.jsx): the green pool's drawing with different water, sharing its deck, coping, tile
// band and ladder top (landing/guides/poolParts.js). No "Run a pool route?" panel: the brief allows one product
// mention, the linked sentence in Part 6. Everything is in the pre-rendered markup.
//
// Six parts are unfinished or wait on the owner, as the brief says (search for TODO-):
//   TODO-KEYWORDS  the headings haven't been checked against search data: every heading is in H below
//   TODO-TIMES     the "Typical time to clear" table in Part 3
//   TODO-FILTER    the filter lifespans in Part 3's "by type" table
//   TODO-TRICK     the "The trick is ..." box in Part 3 needs the owner's own method
//   TODO-PHOTOS    the owner's before and after photos, in Part 3 after the steps
//   TODO-SOURCES   the Sources list is empty

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${CLOUDY_GUIDE_PATH}`;

// TODO-KEYWORDS: every heading on the page, and the contents labels, in one place so they're easy to change once
// they've been checked against search data.
const H = {
  why: 'Why is my pool cloudy?',
  cause: 'Find the cause',
  milky: 'White and milky, or dull and hazy?',
  clear: 'How to clear a cloudy pool',
  filter: 'How to clean the filter, by type',
  howLong: 'How long does it take to clear a cloudy pool?',
  isClear: 'How to know it is clear',
  clarifier: 'Clarifier or flocculant?',
  still: 'Still cloudy?',
  afterShock: 'Pool is cloudy after shocking',
  chemsFine: 'Pool is cloudy but the chemicals are fine',
  chlorineHigh: 'Pool is cloudy and chlorine is high',
  afterRain: 'Pool is cloudy after rain',
  afterOpening: 'Pool is cloudy after opening',
  prevent: 'Swimming and prevention',
  swim: 'Can you swim in a cloudy pool?',
  keep: 'How to keep it from coming back',
  questions: 'Common questions',
};
const TOC = [
  ['why', 'Why your pool is cloudy'],
  ['cause', 'Find the cause'],
  ['clear', 'How to clear it'],
  ['clarifier', 'Clarifier or flocculant'],
  ['still-cloudy', 'Still cloudy?'],
  ['prevent', 'Swimming and prevention'],
  ['questions', 'Common questions'],
];

const FAQ = [
  ['Why is my pool cloudy?', 'Usually low chlorine, a filter that is dirty or not running long enough, or water that is out of balance. Test the water and check the filter pressure to find out which.'],
  ['How do I clear a cloudy pool fast?', 'Fix chlorine and pH, clean the filter, and run the pump nonstop. For the fastest result, use a flocculant overnight and vacuum to waste in the morning.'],
  ['Will shock clear a cloudy pool?', 'Only if low chlorine is the cause. If chlorine is already fine, shock will not help, and the filter or water balance is the place to look.'],
  ['Why is my pool cloudy after I shocked it?', 'Dead algae, or the shock itself if you used cal hypo. Keep the filter running and clean it when the pressure rises.'],
  ['Can you swim in a cloudy pool?', 'Not if you cannot see the main drain. Wait until the water clears and chlorine is in range.'],
  ['Does baking soda clear a cloudy pool?', 'No. Baking soda raises alkalinity, and too much of it can make water cloudier.'],
  ['Is clarifier or flocculant better?', 'Clarifier is easier and works with any filter. Flocculant is faster but needs a filter with a waste setting and a slow, careful vacuum.'],
  ['How long does it take for a cloudy pool to clear?', 'A light haze takes a day or two. A milky pool takes several days of nonstop filtering.'],
  ['Why is my pool cloudy when the chemicals are balanced?', 'The filter is not catching fine particles. Clean it, run the pump longer, and check for worn sand or a torn cartridge.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;

// The main procedure ("How to clear a cloudy pool"): the page's steps and the HowTo's. [bold lead-in, the rest as text, the rest as page markup if it links]
const CLEAR_STEPS = [
  ["Test the water.", "Chlorine, pH, alkalinity and stabilizer. Add calcium hardness if your kit has it."],
  ["Fix chlorine first.", "If it is low, or it will not hold overnight, shock the pool. Nothing else will work until chlorine is right.",
    <>If it is low, or <A href="/guides/free-chlorine-vs-total-chlorine">it will not hold overnight</A>, <A href={SHOCK_GUIDE_PATH}>shock the pool</A>. Nothing else will work until chlorine is right.</>],
  ["Bring pH into range.", "Aim for 7.4 to 7.6. See our pH guide.",
    <>Aim for 7.4 to 7.6. See <A href={PH_GUIDE_PATH}>our pH guide</A>.</>],
  ["Clean the filter.", "Backwash a sand or DE filter. Hose off or replace a cartridge. Note the pressure when it is clean."],
  ["Run the pump around the clock.", "Do not turn it off until the water is clear."],
  ["Brush and vacuum.", "Brushing lifts what has settled so the filter can catch it."],
  ["Clean the filter again", "whenever the pressure climbs 8 to 10 psi above its clean reading."],
  ["Give it time.", "If it is still hazy after a day or two with good chlorine and a clean filter, add a clarifier."],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: CLOUDY_GUIDE_H1,
    description: CLOUDY_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: CLOUDY_GUIDE_PUBLISHED,
    dateModified: CLOUDY_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    '@id': `${PAGE_URL}#clear`,
    name: H.clear,
    url: `${PAGE_URL}#clear`,
    step: CLEAR_STEPS.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t.replace(/[.,]$/, ''), text: d ? `${t} ${d}` : t, url: `${PAGE_URL}#clear` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Cloudy pool water', item: PAGE_URL },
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
  ['cause', 'Find the cause', 'Find the cause', Search],
  ['clear', 'How to clear it', 'Clear it', Sparkles],
  ['clarifier', 'Clarifier or floc', 'Clarifier', FlaskConical],
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table (guide.css .gd-table) in its scrolling frame. cols: header cells; rows: cells; stack: cards on phones;
 *  labels: phones print each column's name before its value (the clarifier table, whose columns are things). */
function Table({ cols, rows, stack, labels, caption }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table${stack ? ' is-stack' : ''}${labels ? ' is-labelled' : ''}`}>
        {caption && <caption className="cp-sr">{caption}</caption>}
        <thead><tr>{cols.map((c, i) => <th key={i} scope="col">{c || <span className="cp-sr">Compared</span>}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>{r.map((c, i) => <td key={i} data-l={labels && i ? cols[i] : undefined}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


export default function GuideCloudyPoolPage() {
  return (
    <div className="mktg guide-page guide-cloudy relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--cloudy">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool owners and pool pros</p>
                <h1>{CLOUDY_GUIDE_H1_LEAD} <span className="gd-h1-soft">{CLOUDY_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{CLOUDY_GUIDE_LEDE}</p>
                <p className="gd-byline">{CLOUDY_GUIDE_BYLINE}</p>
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
              <CloudyPool />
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
                  <li>Cloudy water is tiny particles the filter has not caught, or chlorine that is too low to keep the water clean.</li>
                  <li>Test first. Low chlorine is the most common cause, and it turns into <A href="/guides/green-pool">a green pool</A> if you leave it.</li>
                  <li>If chlorine is fine, look at the filter next, then at pH and calcium.</li>
                  <li>Fix the cause, then run the filter around the clock until the water clears.</li>
                  <li>A clarifier helps the filter. A flocculant is faster but takes more work.</li>
                  <li>Do not swim if you cannot see the main drain.</li>
                </ol>
              </div>

              <section id="why" aria-labelledby="why-title">
                <Part n={1} />
                <h2 id="why-title">{H.why}</h2>
                <p><b>Something is in the water that should not be there.</b> Cloudiness is millions of particles too small to see one by one. They are either growing in the water, forming in it, or getting past the filter.</p>
                <p>There are four common causes.</p>
                <ul className="gd-list">
                  <li><b>Low chlorine.</b> The most common one. When chlorine drops, bacteria and algae start to grow, and the water turns dull and hazy before it turns green.</li>
                  <li><b>A filter that is not keeping up.</b> A dirty filter, a worn one, or a pump that does not run long enough leaves fine debris in the water.</li>
                  <li><b>Water that is out of balance.</b> High pH, high alkalinity or high calcium can make calcium come out of the water as a white haze.</li>
                  <li><b>Something that just went in.</b> Dead algae after a shock, pollen and dust after a storm, sunscreen after a pool party, or a chemical you just added.</li>
                </ul>
                <div className="gd-note"><p><b>Cloudy is often the step before green.</b> If chlorine is low, treat a cloudy pool as algae that has not shown its color yet. It is much easier to fix now than next week.</p></div>
              </section>

              <section id="cause" aria-labelledby="cause-title">
                <Part n={2} />
                <h2 id="cause-title">{H.cause}</h2>
                <p>Test the water, look at the filter gauge, and think about what changed in the last day or two. Then find your row.</p>
                <Table
                  stack
                  cols={['What you find', 'Likely cause', 'What to do']}
                  rows={[
                    ['Chlorine is low or zero, or it is gone by morning', 'Algae or bacteria are starting to grow', <A href={SHOCK_GUIDE_PATH}>Shock the pool</A>],
                    ['Chlorine is fine. Filter pressure is high or the returns are weak', 'The filter is dirty or clogged', 'Clean or backwash the filter, then run it nonstop'],
                    ['Chlorine is fine. pH is above 7.8, or alkalinity or calcium is high', 'Water balance', <><A href={PH_GUIDE_PATH}>Lower pH</A> first, then <A href={ALK_GUIDE_PATH}>alkalinity</A></>],
                    ['It turned cloudy right after you shocked a green pool', 'Dead algae', 'Normal. Keep the filter running and clean it often'],
                    ['It turned cloudy right after you added a chemical', 'Cal hypo, soda ash and baking soda can all cloud the water', 'Usually clears on its own in a few hours to a day'],
                    ['It turned cloudy after a storm, a windy day or a busy weekend', 'Fine debris, pollen, sunscreen and oils', 'Run the filter longer. Add a clarifier if it lingers'],
                  ]}
                />
                <h3 className="gd-sub">{H.milky}</h3>
                <ul className="gd-list">
                  <li><b>Dull, flat and slightly green or gray.</b> This is usually low chlorine. Something is starting to grow.</li>
                  <li><b>White and milky,</b> often right after adding a chemical. This is usually calcium coming out of the water because pH, alkalinity or calcium is high.</li>
                  <li><b>Clear in the morning, hazy by evening.</b> This is usually the filter. It is not keeping up with what goes in during the day.</li>
                </ul>
                <div className="gd-pull"><p>Do not buy a clearing product until you know why the water is cloudy.</p></div>
              </section>

              <section id="clear" aria-labelledby="clear-title">
                <Part n={3} />
                <h2 id="clear-title">{H.clear}</h2>
                <p><b>Fix the cause first. Then let the filter do the clearing.</b> No product clears a pool on its own. The filter removes the particles, and everything else helps it.</p>
                <ol className="gd-steps">
                  {CLEAR_STEPS.map(([t, d, node]) => <li key={t}><b>{t}</b>{d && <> {node || d}</>}</li>)}
                </ol>
                {/* TODO-TRICK: placeholder. The owner supplies their own method for this box. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                {/* TODO-PHOTOS: slot for the owner's before and after photos (not stock images). They go here, after the
                    steps. Nothing is shown until they arrive. */}
                <h3 className="gd-sub">{H.filter}</h3>
                {/* TODO-FILTER: the lifespans in the third column are unverified. */}
                <Table
                  stack
                  cols={['Filter', 'How to clean it', 'When cleaning is not enough']}
                  rows={[
                    ['Sand', 'Backwash until the water in the sight glass runs clear, then rinse', 'Sand older than about five years stops catching fine particles. Replace it'],
                    ['Cartridge', 'Take it out and hose it down, top to bottom, between every pleat', 'Soak it in filter cleaner if it feels greasy. Replace it every year or two'],
                    ['DE', 'Backwash, then add fresh DE powder through the skimmer', 'Take it apart and wash the grids once or twice a season'],
                  ]}
                />
                <p><b>Write down the clean pressure.</b> Check the gauge right after cleaning and note the number. When it reads 8 to 10 psi higher, it is time to clean again.</p>
                <h3 className="gd-sub">{H.howLong}</h3>
                {/* TODO-TIMES: the "Typical time to clear" column is unverified. */}
                <Table
                  stack
                  cols={['How cloudy', 'Typical time to clear']}
                  rows={[
                    ['A light haze. You can see the drain', '1 to 2 days'],
                    ['Milky. The drain is hard to see', '2 to 4 days'],
                    ['You cannot see the bottom', 'Up to a week, or use a flocculant'],
                  ]}
                />
                <h3 className="gd-sub">{H.isClear}</h3>
                <p><b>Look at the main drain.</b> When you can see it sharply from the deck at the deep end, the water is clear.</p>
              </section>

              <section id="clarifier" aria-labelledby="clarifier-title">
                <Part n={4} />
                <h2 id="clarifier-title">{H.clarifier}</h2>
                <p>Both make tiny particles clump together so they can be removed. They do it in different ways.</p>
                <Table
                  stack
                  labels
                  caption="Clarifier and flocculant compared"
                  cols={['', 'Clarifier', 'Flocculant']}
                  rows={[
                    ['What it does', 'Clumps particles so the filter can catch them', 'Sinks everything to the floor'],
                    ['How fast', 'A few days', 'Overnight'],
                    ['The work', 'Add it and run the filter', 'Turn the pump off, let it settle, then vacuum to waste'],
                    ['Works with', 'Any filter', 'Sand and DE filters with a waste setting'],
                    ['Best for', 'A haze that will not go away', 'A very cloudy pool you need cleared quickly'],
                  ]}
                />
                <p><b>Start with a clarifier.</b> It is the easier of the two and it suits most cloudy pools.</p>
                <p><b>Do not overdo it.</b> Too much clarifier can make the water cloudier. Follow the label, and do not add a second dose because the first one seems slow.</p>
                <div className="gd-note"><p><b>Neither one fixes the cause.</b> If chlorine is low or the filter is dirty, the water will cloud up again within days.</p></div>
              </section>

              <section id="still-cloudy" aria-labelledby="still-cloudy-title">
                <Part n={5} />
                <h2 id="still-cloudy-title">{H.still}</h2>
                <h3 className="gd-sub">{H.afterShock}</h3>
                <p><b>That is usually dead algae.</b> The shock worked, and now the filter has to remove what it killed. Keep the pump running and clean the filter often. If you used cal hypo, some of the haze is from the product and clears within a day.</p>
                <h3 className="gd-sub">{H.chemsFine}</h3>
                <p><b>Look at the filter.</b> If every reading is in range, the water is carrying particles the filter is not catching. Clean it. Check that the pump runs at least 8 hours a day. Old sand, a torn cartridge or a damaged grid lets fine debris straight through.</p>
                <h3 className="gd-sub">{H.chlorineHigh}</h3>
                <p><b>Check stabilizer and pH.</b> With very high <A href={STAB_GUIDE_PATH}>stabilizer</A>, a normal chlorine reading is not enough to keep the water clean. With high pH, calcium can cloud the water even when chlorine is perfect.</p>
                <h3 className="gd-sub">{H.afterRain}</h3>
                <p><b>Rain dilutes chlorine and washes in dirt.</b> Test, bring chlorine back up, and run the filter longer for a day or two.</p>
                <h3 className="gd-sub">{H.afterOpening}</h3>
                <p><b>Expect it.</b> A pool that sat all winter needs a shock, a clean filter and a few days of nonstop running before it clears.</p>
              </section>

              <section id="prevent" aria-labelledby="prevent-title">
                <Part n={6} />
                <h2 id="prevent-title">{H.prevent}</h2>
                <h3 className="gd-sub">{H.swim}</h3>
                <p><b>Not if you cannot see the main drain.</b> If you cannot see the bottom, you cannot see a swimmer in trouble. Cloudy water also often means chlorine is too low to kill germs. Wait until it clears.</p>
                <p>A slight haze with chlorine and pH in range is a judgment call. If in doubt, stay out.</p>
                <h3 className="gd-sub">{H.keep}</h3>
                <ul className="gd-list">
                  <li><b>Keep chlorine in step with stabilizer.</b> Hold free chlorine at 7.5% of your stabilizer level or higher.</li>
                  <li><b>Run the pump long enough.</b> At least 8 hours a day in season, and longer in hot weather.</li>
                  <li><b>Clean the filter on a schedule,</b> and whenever the pressure is 8 to 10 psi above clean.</li>
                  <li><b>Keep pH between 7.2 and 7.8.</b></li>
                  <li><b>Test after storms, heat waves and pool parties.</b></li>
                </ul>
                <p>
                  <b>Cloudy pools are the callbacks that eat a service week.</b> Most of them trace back to a chlorine reading that was drifting low for a few visits.{' '}
                  <A href="/">Poolnautics</A> shows that trend by pool, so you can fix it before the customer notices.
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
