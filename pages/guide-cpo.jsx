import React from 'react';
import { ArrowRight, BadgeCheck, ListChecks, Wallet } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import '../landing/guides/cpoPathCard.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import CpoPathCard from '../landing/guides/cpoPathCard.js';
import { Footer } from '../components/site-chrome.jsx';
import { STAB_GUIDE_PATH } from '../landing/guides/stabilizerMeta.js';
import { PH_GUIDE_PATH } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH } from '../landing/guides/alkalinityMeta.js';
import { CPO_PRICES, CPO_PRICE_YEAR, CPO_TYPICAL, priceRange } from '../landing/guides/cpoPrices.js';
import {
  CPO_GUIDE_PATH, CPO_GUIDE_DESCRIPTION, CPO_GUIDE_H1, CPO_GUIDE_H1_LEAD, CPO_GUIDE_H1_SOFT, CPO_GUIDE_LEDE, CPO_GUIDE_PUBLISHED, CPO_GUIDE_MODIFIED, CPO_GUIDE_BYLINE,
  PHTA_FIND_CLASS_URL,
} from '../landing/guides/cpoMeta.js';

// /guides/cpo-certification: the fourteenth guide, from the owner's brief of 2026-11-29, in "Running your pool
// business" on /guides. A guide ABOUT the certification: Poolnautics doesn't teach or sell the course, so the page,
// its <head> and its structured data (Article, BreadcrumbList, FAQPage; no Course, Event or Product) say nothing
// that suggests otherwise, and there's no PHTA logo or anything like a certificate. The guides' template: one h1
// (two tones), six parts (h2) and the FAQ, h3s for the sub-headings and questions; their tables, tip boxes, pull
// quote, step lists, FAQ and Sources block, and the pH guide's phone jump labels. Its two new pieces: the hero card
// (landing/guides/cpoPathCard.js) and the class banner below the hero, which points anyone who came to book a class
// to PHTA's class search. The banner is in the markup once: on desktop the grid puts it at the top of the article
// column, beside the contents list; where the contents list stops being sticky (1020px and under, the template's
// breakpoint) it simply comes first, before the list. The contents list has a small "Find a class" box at its
// foot on desktop. No "Run a pool route?" panel: one product mention, the linked sentence in Part 5. Everything is
// in the pre-rendered markup.
//
// Seven parts are unfinished or wait on the owner, as the brief says (search for TODO-):
//   TODO-PRICES    every price is in landing/guides/cpoPrices.js, with the year
//   TODO-STATES    "about half of US states" (Part 2) is approximate
//   TODO-EXAM      the passing score (Part 4's exam table) varies by source
//   TODO-TIMING    "eight to ten hours of online study" and "results within a week or two" (Part 4) are approximate
//   TODO-TRICK     the "The trick is ..." box in Part 5 needs the owner's own experience
//   TODO-BYLINE    the byline may become a named, certified author (landing/guides/cpoMeta.js, this page only)
//   TODO-KEYWORDS  the headings haven't been checked against search data: every heading is in H below

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${CPO_GUIDE_PATH}`;

// TODO-KEYWORDS: every heading on the page, and the contents labels, in one place so they're easy to change once
// they've been checked against search data.
const H = {
  what: 'What is CPO certification?',
  who: 'Who needs CPO certification?',
  requirements: 'CPO certification requirements',
  residential: 'Do residential pool techs need it?',
  cost: 'How much does CPO certification cost?',
  includes: 'What the price includes',
  realCost: 'What it really costs',
  course: 'The course and the exam',
  covers: 'What the course covers',
  howLong: 'How long does it take to get CPO certified?',
  exam: 'The CPO exam',
  hard: 'Is the CPO exam hard?',
  math: 'The kind of math to practice',
  worth: 'Is CPO certification worth it?',
  connections: 'The connections it teaches',
  sanitizer: 'Why the sanitizer level matters so much',
  else: 'What else it does for you',
  how: 'How to get CPO certified',
  bring: 'What to bring',
  lasts: 'How long does CPO certification last?',
  renew: 'How to renew',
  online: 'Can you take CPO certification online?',
  questions: 'Common questions',
};
const TOC = [
  ['what', 'What CPO certification is'],
  ['who', 'Who needs it'],
  ['cost', 'What it costs'],
  ['course', 'The course and the exam'],
  ['worth-it', 'Is it worth it?'],
  ['how', 'How to get certified'],
  ['questions', 'Common questions'],
];

const FAQ = [
  ['What does CPO stand for?', 'Certified Pool Operator. The full name of the credential is Certified Pool and Spa Operator.'],
  ['How much does CPO certification cost?', `About ${CPO_TYPICAL} for most people, depending on the format and the instructor.`],
  ['How long does it take to get CPO certified?', 'Two days in a class, or an online course followed by one day with an instructor. The certificate arrives a few weeks after you pass.'],
  ['How long is CPO certification good for?', 'Five years.'],
  ['Is the CPO exam open book?', 'With most instructors, yes. Bring the handbook and a basic calculator, and confirm the rules with your instructor before the class.'],
  ['Do I need CPO certification to clean residential pools?', 'No state requires it for backyard pools. It is required for many public and commercial pools, and the training is useful on every pool.'],
  ['Is CPO certification worth it?', 'For a working technician, yes. It opens commercial accounts, and it teaches how chlorine, stabilizer and pH work together to keep water safe.'],
  ['Who issues CPO certification?', 'The Pool and Hot Tub Alliance, through instructors it has approved.'],
  ['What is the difference between CPO and AFO?', 'Both are pool operator certifications. CPO is from the Pool and Hot Tub Alliance and is the more common one. AFO, Aquatic Facility Operator, is from the National Recreation and Park Association. Many health departments accept either.'],
];

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: CPO_GUIDE_H1,
    description: CPO_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: CPO_GUIDE_PUBLISHED,
    dateModified: CPO_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` }, // TODO-BYLINE: a named author goes here too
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
      { '@type': 'ListItem', position: 3, name: 'CPO certification', item: PAGE_URL },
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
  ['cost', 'What it costs', 'Cost', Wallet],
  ['worth-it', 'Why it is worth it', 'Worth it?', BadgeCheck],
  ['how', 'How to get certified', 'How to get it', ListChecks],
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A table (guide.css .gd-table) in its scrolling frame. cols: header cells (an empty one is a visually hidden
 *  label, `corner`); rows: cells. stack: cards on phones; labelled: on phones each card prints the column's name
 *  before its value (data-l), as the cloudy pool guide's clarifier table does. */
function Table({ cols, rows, stack, labelled, corner, num = [] }) {
  return (
    <div className="gd-table-wrap">
      <table className={`gd-table${stack ? ' is-stack' : ''}${labelled ? ' is-labelled' : ''}`}>
        <thead><tr>{cols.map((c, i) => <th key={i} scope="col">{c || <span className="cp-sr">{corner}</span>}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>
              {r.map((c, i) => <td key={i} className={num.includes(i) ? 'num' : undefined} data-l={labelled && i > 0 ? cols[i] : undefined}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const A = ({ href, children }) => <a className="gd-a" href={href}>{children}</a>;
/** A link to PHTA: a new tab, said to screen readers. */
const Phta = ({ children }) => (
  <a className="gd-a" href={PHTA_FIND_CLASS_URL} target="_blank" rel="noopener">{children}<span className="cp-sr"> (PHTA website, opens in a new tab)</span></a>
);
const Ext = ({ href, children }) => (
  <a className="gd-a" href={href} target="_blank" rel="noopener">{children}<span className="cp-sr"> (opens in a new tab)</span></a>
);

export default function GuideCpoPage() {
  return (
    <div className="mktg guide-page guide-cpo relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--cpo">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool techs and pool company owners</p>
                <h1>{CPO_GUIDE_H1_LEAD} <span className="gd-h1-soft">{CPO_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{CPO_GUIDE_LEDE}</p>
                {/* TODO-BYLINE: the standard byline for now (landing/guides/cpoMeta.js). */}
                <p className="gd-byline">{CPO_GUIDE_BYLINE}</p>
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
              <CpoPathCard />
            </div>
          </div>
        </header>

        <div className="container">
          <div className="gd-body gd-body--cpo">
            {/* The class banner: once, first in the markup (guide.css places it on desktop). Not sticky. */}
            <a className="cpo-banner" href={PHTA_FIND_CLASS_URL} target="_blank" rel="noopener">
              <span className="cpo-banner-txt">
                <span className="cpo-banner-k">Ready to book a class?</span>
                <strong className="cpo-banner-h">Find a CPO class near you</strong>
                <span className="cpo-banner-p">This is a guide. We do not teach the course. PHTA lists every approved class.</span>
              </span>
              <span className="hero-cta cpo-cta">Find a class<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></span>
              <span className="cp-sr"> (PHTA website, opens in a new tab)</span>
            </a>

            <GuideToc items={TOC} articleId="gd-art">
              {/* Desktop only (guide.css): hidden where the contents list isn't sticky. */}
              <div className="cpo-side">
                <p>Ready to book a class?</p>
                <a href={PHTA_FIND_CLASS_URL} target="_blank" rel="noopener">Find a class<ArrowRight size={14} strokeWidth={2.2} aria-hidden="true" /><span className="cp-sr"> (PHTA website, opens in a new tab)</span></a>
              </div>
            </GuideToc>

            <article className="gd-art" id="gd-art">
              <div className="gd-short">
                <h2>The short version</h2>
                <ol>
                  <li>CPO stands for Certified Pool Operator. It is issued by the Pool and Hot Tub Alliance (PHTA).</li>
                  <li>It takes two days in a class, or an online course plus one day, followed by an exam.</li>
                  <li>{`Expect to pay about ${CPO_TYPICAL}, depending on the format and the instructor.`}</li>
                  <li>It is valid for five years.</li>
                  <li>Many states and counties require a certified operator for public and commercial pools.</li>
                  <li>For a technician, the real value is learning how the readings connect, and what keeps swimmers safe.</li>
                </ol>
              </div>

              <section id="what" aria-labelledby="what-title">
                <Part n={1} />
                <h2 id="what-title">{H.what}</h2>
                <p><b>CPO stands for Certified Pool Operator.</b> The full name is Certified Pool and Spa Operator. It is a training course and exam run by the Pool and Hot Tub Alliance, or PHTA, and taught by instructors it has approved.</p>
                <p><b>It is the most widely recognized pool credential in the United States.</b> Health departments in many states accept it as proof that the person looking after a public pool has been trained.</p>
                <p><b>It is not a contractor license.</b> A CPO certificate shows you were trained to operate a pool safely. It does not replace a state contractor or business license where one is required.</p>
                <div className="gd-note"><p><b>No experience is needed to take it.</b> There are no prerequisites. New technicians take it in their first season, and so do owners with twenty years on a route.</p></div>
              </section>

              <section id="who" aria-labelledby="who-title">
                <Part n={2} />
                <h2 id="who-title">{H.who}</h2>
                <p><b>Anyone who operates a public or commercial pool in a place that requires it.</b> That means hotel, apartment, condo, gym, school and city pools.</p>
                <ul className="gd-list">
                  {/* TODO-STATES: "about half of US states" is approximate. */}
                  <li><b>About half of US states require a certified operator</b> for public pools statewide.</li>
                  <li><b>Many counties and cities require it</b> even where the state does not.</li>
                  <li><b>Backyard pools are not covered.</b> No state requires certification to service a residential pool.</li>
                </ul>
                <p><b>Check with your local health department.</b> Rules change, and some places accept only certain course formats. PHTA also keeps a state-by-state map.</p>
                <h3 className="gd-sub">{H.requirements}</h3>
                <p><b>To take the course, there are none.</b> No experience, no license and no minimum age set by PHTA, though some instructors and employers set their own.</p>
                <p><b>To earn the certificate,</b> you complete the full course and pass the exam.</p>
                <p><b>To satisfy a health department,</b> the certified person usually has to be the one responsible for that pool, and the certificate has to be current and available at inspection.</p>
                <h3 className="gd-sub">{H.residential}</h3>
                <p><b>Not by law. We think they should have it anyway.</b> The day you take on your first apartment complex or HOA pool, you will need it. And what it teaches applies to every pool on a route, public or not. More on that <A href="#worth-it">below</A>.</p>
              </section>

              <section id="cost" aria-labelledby="cost-title">
                <Part n={3} />
                <h2 id="cost-title">{H.cost}</h2>
                <p><b>{`About ${CPO_TYPICAL} for most people.`}</b> PHTA does not set one price. Each instructor sets their own, so it varies by format and by region.</p>
                {/* TODO-PRICES: the prices are landing/guides/cpoPrices.js's. */}
                <Table
                  stack
                  labelled
                  num={[2]}
                  cols={['Format', 'How it works', 'Typical price']}
                  rows={[
                    ['Two-day class', 'Two full days with an instructor, in person or live online. Exam on day two', priceRange(CPO_PRICES.twoDay)],
                    ['Blended', 'An online course at your own pace, then one day with an instructor and the exam', priceRange(CPO_PRICES.blended)],
                    ['Recertification', 'A shorter review course and the exam, for people renewing', `About $${CPO_PRICES.recert}`],
                  ]}
                />
                <h3 className="gd-sub">{H.includes}</h3>
                <ul className="gd-list">
                  <li><b>The course and the exam.</b></li>
                  <li><b>The handbook,</b>{` in most cases. Bought on its own it runs about $${CPO_PRICES.handbook}, so check.`}</li>
                  <li><b>The certificate,</b> good for five years.</li>
                </ul>
                <h3 className="gd-sub">{H.realCost}</h3>
                <ul className="gd-list">
                  <li><b>Two days off the route.</b> For most techs this is the bigger cost. Winter and weekend classes help.</li>
                  <li><b>Late fees.</b>{` Many instructors charge $${CPO_PRICES.lateFee} or so more inside two weeks of the class.`}</li>
                  <li><b>Travel,</b> if the nearest in-person class is not near.</li>
                </ul>
                {/* Worked out from the top typical price over five years (cpoPrices.js CPO_PER_WEEK; scripts/cpo-prices.test.mjs). */}
                <div className="gd-pull"><p>Spread over five years, it costs less than two dollars a week.</p></div>
                <p><b>Who pays?</b> Many pool companies pay for their technicians, and it is a normal business expense for an owner.</p>
              </section>

              <section id="course" aria-labelledby="course-title">
                <Part n={4} />
                <h2 id="course-title">{H.course}</h2>
                <p><b>The course follows the PHTA Pool and Spa Operator Handbook,</b> chapter by chapter. It runs about 14 to 16 hours.</p>
                <h3 className="gd-sub">{H.covers}</h3>
                <ul className="gd-list">
                  <li><b>Water chemistry.</b> Sanitizers, pH, alkalinity, calcium and stabilizer, and how they act on each other.</li>
                  <li><b>Disinfection and illness.</b> What lives in pool water and what it takes to kill it.</li>
                  <li><b>Water balance,</b> including the saturation index.</li>
                  <li><b>Pool math.</b> Volume, turnover, flow rate and dosing.</li>
                  <li><b>Circulation and filtration.</b> Pumps, filters, heaters and feeders.</li>
                  <li><b>Testing and records.</b></li>
                  <li><b>Safety.</b> Chemical storage and handling, drain entrapment, and what to do after a fecal or vomit incident.</li>
                  <li><b>Rules.</b> Health codes and the operator&apos;s responsibilities.</li>
                </ul>
                <h3 className="gd-sub">{H.howLong}</h3>
                {/* TODO-TIMING: "eight to ten hours of online study" and "results within a week or two" are approximate. */}
                <p><b>Two days of class,</b> or about eight to ten hours of online study followed by one day with an instructor. Results usually come within a week or two, and the certificate itself a few weeks after that.</p>
                <h3 className="gd-sub">{H.exam}</h3>
                <Table
                  stack
                  corner="The exam"
                  cols={['', 'What to expect']}
                  rows={[
                    ['Questions', '50, multiple choice'],
                    // TODO-EXAM: the passing score varies by source.
                    ['Passing score', 'About 75 percent, or 37 correct'],
                    ['Open book?', 'Yes with most instructors. Bring the handbook and a calculator'],
                    ['When', 'At the end of the class, or in a proctored online session'],
                    ['If you do not pass', 'You can retake it. Ask your instructor about the retest rules'],
                  ]}
                />
                <h3 className="gd-sub">{H.hard}</h3>
                <p><b>Not if you do the reading.</b> The part that catches people is the math: pool volume, dosing and turnover. Practice those before the class and the rest follows.</p>
                <h3 className="gd-sub">{H.math}</h3>
                <p>These are our own examples, not questions from the exam. They show the two calculations that come up most.</p>
                <div className="gd-note">
                  <div>
                    <p><b>Pool volume.</b> A rectangular pool is 40 feet long and 20 feet wide, with an average depth of 5 feet. How many gallons does it hold?</p>
                    <p>Length times width times average depth times 7.5.</p>
                    <p>40 × 20 × 5 × 7.5 = <b>30,000 gallons</b>.</p>
                  </div>
                </div>
                <div className="gd-note">
                  <div>
                    <p><b>Turnover time.</b> That 30,000 gallon pool has a flow rate of 100 gallons per minute. How long does one turnover take?</p>
                    <p>Volume divided by flow rate.</p>
                    <p>30,000 ÷ 100 = 300 minutes, or <b>5 hours</b>.</p>
                  </div>
                </div>
                <p><b>If you can do those two without looking anything up,</b> you are ready for most of the math on the day.</p>
              </section>

              <section id="worth-it" aria-labelledby="worth-it-title">
                <Part n={5} />
                <h2 id="worth-it-title">{H.worth}</h2>
                <p><b>Most techs learn the job as a list of steps.</b> Test, add chlorine, add acid, brush, empty the baskets, move on. That works until a pool does something the list does not cover.</p>
                <p><b>CPO training teaches the reasons behind the steps.</b> Once you know how the readings affect each other, you stop treating symptoms and start fixing causes.</p>
                <h3 className="gd-sub">{H.connections}</h3>
                <Table
                  stack
                  labelled
                  cols={['What you see on the route', 'What CPO teaches you about it']}
                  rows={[
                    ['Chlorine reads fine, but the pool keeps growing algae', <><A href={STAB_GUIDE_PATH}>Stabilizer</A> holds chlorine back. The more stabilizer in the water, the more chlorine it takes to disinfect. A reading that is safe at 30 ppm of stabilizer is not safe at 100</>],
                    ['The same chlorine level works in one pool and not the next', <><A href={PH_GUIDE_PATH}>pH</A> decides how much of that chlorine is in its active form. As pH climbs, chlorine gets weaker</>],
                    ['A pool smells strongly of chlorine', 'That smell is used-up chlorine, not too much of it. The pool needs more, not less'],
                    ['pH will not hold from visit to visit', <><A href={ALK_GUIDE_PATH}>Alkalinity</A> is the buffer. Fix it and pH settles</>],
                    ['The water is hazy even though the chemistry is right', 'Circulation and filtration do half the work. Water that does not pass through the filter does not get clean'],
                    ['A child has an accident in the pool', 'There is a set response: a chlorine level and a length of time that kills what was left behind. Guessing is not good enough'],
                  ]}
                />
                <h3 className="gd-sub">{H.sanitizer}</h3>
                <p><b>Chlorine is not there to make the water look clean. It is there to kill what swimmers bring in.</b> Clear water can still carry germs that cause stomach illness, skin rashes, and ear and lung infections.</p>
                <p><b>What protects swimmers is a sanitizer level that is high enough for that pool, every day.</b> High enough depends on the stabilizer level and the pH, which is why the three have to be read together. A technician who understands that keeps people from getting sick. One who only matches a color on a test strip is hoping.</p>
                <p><b>That is the single most useful thing the course teaches.</b> It changes how you read every test for the rest of your career.</p>
                <h3 className="gd-sub">{H.else}</h3>
                <ul className="gd-list">
                  <li><b>Commercial accounts.</b> Hotels, HOAs and apartment complexes often need a certified operator on record. Without the certificate you cannot bid.</li>
                  <li><b>Fewer callbacks.</b> Fixing the cause the first time means fewer return visits and less wasted chemical.</li>
                  <li><b>Safer chemical handling.</b> You learn which products must never meet, how to store them, and what to do when something goes wrong.</li>
                  <li><b>Better pay and more trust.</b> A certificate is something a customer or an employer can check.</li>
                  <li><b>Cover if something goes wrong.</b> Documented training and good records matter when there is a complaint or a claim.</li>
                </ul>
                {/* TODO-TRICK: placeholder. The owner supplies their own experience of what changed in their work after the course. */}
                <div className="gd-note"><p><b>The trick is ...</b></p></div>
                <p>
                  <b>For owners: it is the cheapest training you will ever buy.</b> One avoided green pool or one landed commercial account pays for a technician&apos;s course.{' '}
                  <A href="/">Poolnautics</A> keeps every reading and dose on record, which is the logbook the course tells you to keep.
                </p>
              </section>

              <section id="how" aria-labelledby="how-title">
                <Part n={6} />
                <h2 id="how-title">{H.how}</h2>
                <ol className="gd-steps">
                  <li><b>Check what your area accepts.</b> Ask your health department whether online or blended classes count.</li>
                  <li><b>Pick a format.</b> Two days with an instructor, or online study plus one day.</li>
                  <li><b>Find an instructor.</b> PHTA lists approved classes <Phta>on its website</Phta>. Search by state or look for a live online class.</li>
                  <li><b>Register early.</b> It is usually cheaper, and the handbook arrives in time to read.</li>
                  <li><b>Read the handbook and practice the math</b> before the class.</li>
                  <li><b>Take the class and the exam.</b></li>
                  <li><b>Get your certificate.</b> It arrives a few weeks after you pass.</li>
                </ol>
                <h3 className="gd-sub">{H.bring}</h3>
                <ul className="gd-list">
                  <li><b>The handbook.</b> Read it first, and tab the chemistry and math chapters.</li>
                  <li><b>A basic calculator.</b> Not the one on your phone, which may not be allowed in the exam.</li>
                  <li><b>Photo ID.</b></li>
                  <li><b>A pencil and a notepad.</b></li>
                  <li><b>For an online class:</b> a computer with a working webcam and a steady connection.</li>
                </ul>
                <p>Rules differ a little by instructor, so check the email they send before the class.</p>
                <h3 className="gd-sub">{H.lasts}</h3>
                <p><b>Five years.</b> It runs to the end of the month it was issued in, five years on.</p>
                <h3 className="gd-sub">{H.renew}</h3>
                <p><b>Retake the course, or take a shorter recertification course, and pass the exam again</b> before yours expires. Do not let it lapse if your accounts depend on it.</p>
                <h3 className="gd-sub">{H.online}</h3>
                <p><b>Yes, in most places.</b> Live online classes and blended courses are widely offered. A few states limit which formats they accept, so check before you pay.</p>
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
              <div className="gd-sources">
                <p className="gd-sources-h">Sources</p>
                <ul>
                  {/* The brief's address for this page (phta.org/certification/recertify) answers 404; this is where PHTA's own menu links. */}
                  <li><Ext href="https://www.phta.org/education-certification/certification/resources/certification-toolkit/recertify/">Pool and Hot Tub Alliance: Maintain Your Certification</Ext></li>
                  <li><Ext href={PHTA_FIND_CLASS_URL}>Pool and Hot Tub Alliance: Find a certification class</Ext></li>
                </ul>
                <p>{`Pricing is from published ${CPO_PRICE_YEAR} class schedules of several instructors and will vary.`}</p>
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
