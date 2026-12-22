import React, { useEffect, useRef } from 'react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/giveaway/giveaway.css';
import { BellRing, Check, Receipt, Route, Wrench } from 'lucide-react';
import SectionHeader from '../landing/SectionHeader.jsx';
import GiveawayTop from '../landing/giveaway/GiveawayTop.jsx';
import NextWinnerPanel from '../landing/giveaway/NextWinnerPanel.jsx';
import StickyBar from '../landing/giveaway/StickyBar.jsx';
import EntryDialog from '../landing/giveaway/EntryDialog.jsx';
import { CopyLink, ShareButtons } from '../landing/giveaway/Share.jsx';
import { mountGlow } from '../landing/giveaway/heroGlow.js';
import { EnterButton, GiveawayProvider, useGiveaway } from '../landing/giveaway/state.jsx';
import { GIVEAWAY_DESCRIPTION, GIVEAWAY_RULES_PATH, GIVEAWAY_TITLE, GIVEAWAY_URL, MAX_ENTRIES, MAX_WINNERS, ORIGIN, PRIZE_CAP_CUSTOMERS, PRIZE_CAP_MONTHLY } from '../landing/giveaway/giveawayMeta.js';

// /giveaway: a winner every 100 entries, 12 months of Vision credited to their account. Built from the
// owner's brief (giveaway-page-ide-prompt.md, 2026-12-21): its copy word for word. Its placeholders were
// filled from the owner's answers (2026-12-21: US residents 18+, the credit capped at the 500-customer
// price, ten winners), and the optional founder line was left out. No site navigation: its own header
// row (GiveawayTop) and footer row. Dark hero, light sections (white and #f8fafc), the near-black year
// timeline, the dark close. Every "Enter to win" opens the entry popup (EntryDialog). The numbers come
// from landing/giveaway/api.js (/api/giveaway, server/giveaway.js). Styles: landing/giveaway/giveaway.css
// (.gw-*). Pre-rendered (entry-server.jsx), so nothing here reads window or document while rendering.

const COUNT = new Intl.NumberFormat('en-US');

const STEPS = [
  ['Enter in under a minute', 'Your email and company name. One entry per company.'],
  ['Start your free trial if you like', 'A month to try it with no card needed. It doesn’t change your odds.'],
  ['A winner every 100 entries', 'One company in each 100 wins 12 months of Vision, credited to their account.'],
];

const PRIZE_CARDS = [
  [Receipt, 'Invoicing that runs itself', 'Set each customer’s price and billing date once. After that, every invoice and autopay charge happens without you.'],
  [BellRing, 'Overdue balances followed up', 'Reminder emails, late fees and service holds go out on the schedule you set.'],
  [Route, 'Routes your techs can’t lose', 'Each tech’s phone shows the day’s stops, and each visit is logged with photos and a location stamp.'],
  [Wrench, 'Repairs that get billed', 'A problem spotted at the pool becomes a priced job, an approval and an invoice, in that order.'],
];

const DAY_TO_DAY = [
  'Logins for every tech and office hire, with no per-seat charge',
  'Recurring invoices and autopay with nothing to click',
  'The option to add card processing costs to the customer’s bill',
  'Late fees and past-due nudges on a schedule',
  'Route planning by drag and drop, and a tech app that keeps working offline',
  'Your customer list imported for you at no charge',
];
const TOP_PLAN = [
  'Service holds for accounts that stay unpaid',
  'Truck mileage, odometer check-ins and oil change alerts',
  'A link to your own Claude, ChatGPT or Grok',
  'Rules that act for you, such as billing a job the moment it’s done',
  'Customer texting (Twilio, Telnyx, Dialpad or Quo)',
  'Mass emails sent under your own domain name',
  'Developer access (API and webhooks) for your site and ad tools',
];

const YEAR = [
  ['Week 1', 'Your customer list moves in', 'Hand us whatever you have, even a snapshot of your paper route list, and we set up each customer and their billing.'],
  ['First billing day', 'The month’s invoices leave on their own', 'Each customer is billed on the date you picked, and anyone on autopay is charged automatically.'],
  ['Month 1', 'Overdue accounts get followed up for you', 'Nudges go out once a due date passes, with late fees and service holds if that’s how you want it handled.'],
  ['Month 3', 'Every stop comes back with proof', 'Techs file each visit from their phone, with location-stamped photos and the water readings you ask for.'],
  ['Month 6', 'Repair work stops slipping through', 'A tech flags a problem at the pool, the customer okays the price on their phone, and the bill follows the finished job.'],
  ['Month 12', 'Your call from here', 'Stay on at the regular price, or leave with a full download of your data. Nothing ties you in.'],
];

const WIN_ROUTES = [
  ['Quick route', 'Import it yourself', 'Upload a customer export from the tool you use now, or a plain spreadsheet. You check how the columns line up before anything is stored.'],
  ['Hands-off route', 'Leave it with us', 'Email us the list in whatever shape it’s in. We load the customers and set their billing, and you choose when invoicing begins.'],
];

// The questions: [question, bold lead-in, the rest]. Shown in the FAQ and sent as FAQPage structured
// data from this one list, so the two always match. The last sentences of the first, third and fifth
// answers fill the brief's placeholders, from the owner's answers (2026-12-21).
export const FAQ = [
  ['Who can enter?', 'Pool service companies new to Poolnautics.', 'That means you’re not a customer yet, or you joined within the 60 days before you enter. One entry per company, and you don’t need to buy anything. You need to be 18 or older and live in the US, and the company has to work in the US.'],
  ['I’m already a customer. Can I enter?', 'If you joined in the last 60 days, yes.', 'Your account has to be 60 days old or less on the day you enter. If you win, the 12 months are credited to it. And if you enter first and sign up later, you stay eligible.'],
  ['What exactly is the prize?', 'Twelve months of Vision, our top plan.', `Nothing is held back, your whole team can use it, and it’s sized to however many customers you have. Each winner gets their own 12 months. The credit goes up to the price for ${PRIZE_CAP_CUSTOMERS} customers, $${PRIZE_CAP_MONTHLY} a month; a bigger company pays only the difference.`],
  ['What happens after the 12 months?', 'Your call.', 'Stay on at the regular price or stop. You’re never tied in, and all your data can be downloaded as spreadsheet files.'],
  ['When are winners drawn?', 'Every 100 entries.', `The moment entry 100 comes in, we pick one company at random and email them the same day. Then the count starts again. The giveaway ends with the ${MAX_WINNERS}th winner, drawn at entry ${COUNT.format(MAX_ENTRIES)}.`],
  ['What if I don’t win my draw?', 'You stay in.', 'Your entry carries over to every later draw until you win, so entering early gets you more chances.'],
  ['Should I wait for the draw before trying it?', 'No.', 'You can try it for 30 days without entering a card, and a win is credited to your account whenever you started.'],
];

// Structured data for the pre-rendered <head> (entry-server.jsx): the page (about the product, index.html's
// site-wide SoftwareApplication #software), where it sits, and the questions as shown.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${GIVEAWAY_URL}#webpage`,
    url: GIVEAWAY_URL,
    name: GIVEAWAY_TITLE,
    description: GIVEAWAY_DESCRIPTION,
    inLanguage: 'en-US',
    dateModified: '2026-12-21',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#software` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Giveaway', item: GIVEAWAY_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, lead, rest]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: `${lead} ${rest}` } })),
  },
];

const Tick = () => <Check className="gw-tick" size={16} strokeWidth={2.4} aria-hidden="true" />;

/** A centred section head (SectionHeader.jsx) in this page's sizes; tone picks the dark band's colours. */
const Head = ({ id, eyebrow, title, subtitle, tone = 'light' }) => (
  <SectionHeader
    id={id}
    eyebrow={eyebrow}
    title={title}
    subtitle={subtitle}
    className={`gw-head gw-head--${tone}`}
  />
);

function Hero() {
  // The moving glow (heroGlow.js): added once the page is running, so the pre-rendered hero (with its
  // gradient background) and the first render in the browser are the same.
  const hero = useRef(null);
  useEffect(() => mountGlow(hero.current), []);
  return (
    <section id="gw-hero" ref={hero} className="gw-hero" aria-labelledby="gw-h1">
      <div className="container">
        <GiveawayTop />
        <div className="gw-hero-grid">
          <div className="gw-hero-copy">
            <p className="gw-eyebrow">The Poolnautics giveaway</p>
            <h1 id="gw-h1" className="gw-h1">Win a free year of pool service software.</h1>
            <p className="gw-hero-sub">Every time 100 pool service companies enter, one of them wins 12 months of Poolnautics: the software that sends the invoices, chases the late payers and runs the routes.</p>
            <ul className="gw-checks">
              <li><Tick />No purchase needed</li>
              <li><Tick />One entry per company, in under a minute</li>
              <li><Tick />Joined in the last 60 days? You can enter too</li>
            </ul>
          </div>
          <NextWinnerPanel />
        </div>
      </div>
    </section>
  );
}

function StepsStrip() {
  return (
    <section className="gw-steps">
      <ol className="container gw-steps-list">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="gw-step-n" aria-hidden="true">{i + 1}</span>
            <div>
              <p className="gw-step-title">{title}</p>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Prize() {
  return (
    <section className="gw-band gw-band--white" aria-labelledby="gw-prize">
      <div className="container">
        <Head id="gw-prize" eyebrow="The prize" title="A year of the admin work handled for you." subtitle="Twelve months of Vision, our top plan, with unlimited technicians and office staff." />
        <figure className="gw-shot">
          <div className="gw-shot-bar" aria-hidden="true"><span /><span /><span /></div>
          {/* Both captured from the homepage hero's own dashboard mockup (the owner's choice, 2026-12-21):
              the desktop one in its light theme, the phone one the iPhone's screen, its corners transparent.
              Under 641px the phone one takes over. A new image needs its own width and height here. */}
          <picture>
            <source media="(max-width: 640px)" srcSet="/images/giveaway-dashboard-phone.webp" width="900" height="1951" />
            <img
              src="/images/giveaway-dashboard.webp"
              width="2400"
              height="1415"
              loading="lazy"
              decoding="async"
              alt="Poolnautics dashboard showing invoiced revenue, recurring revenue and technician route progress"
            />
          </picture>
        </figure>
        <ul className="gw-cards">
          {PRIZE_CARDS.map(([Icon, title, text]) => (
            <li key={title} className="gw-card">
              <span className="gw-icon"><Icon size={20} strokeWidth={1.75} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
        <div className="gw-list-panel">
          <div className="gw-list-head">
            <h3>What a winner gets, in full</h3>
            <a href="/pricing" className="gw-link">See the Vision plan <span aria-hidden="true">→</span></a>
          </div>
          <div className="gw-list-cols">
            <div>
              <h4>Day to day</h4>
              <ul className="gw-ticks">{DAY_TO_DAY.map((t) => <li key={t}><Tick />{t}</li>)}</ul>
            </div>
            <div>
              <h4>Top-plan extras</h4>
              <ul className="gw-ticks">{TOP_PLAN.map((t) => <li key={t}><Tick />{t}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Year() {
  return (
    <section className="gw-band gw-band--black" aria-labelledby="gw-year">
      <div className="container">
        <Head id="gw-year" tone="dark" eyebrow="Your 12 months" title="Here’s the year you’d be winning." subtitle="A rough map of what changes, from the first week to the last month." />
        <ol className="gw-timeline">
          {YEAR.map(([when, title, text]) => (
            <li key={when}>
              <span className="gw-pill">{when}</span>
              <div className="gw-tl-body">
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="gw-year-end">
          <p>Twelve months of that, and it costs the winner nothing.</p>
          <EnterButton />
        </div>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="gw-band gw-band--white" aria-labelledby="gw-why">
      <div className="container">
        <div className="gw-why">
          <div className="gw-why-copy">
            <p className="gw-eyebrow gw-eyebrow--light">Why we’re doing this</p>
            <h2 id="gw-why" className="gw-h2">A demo can’t show you a year. So we’re handing one out.</h2>
            <p>Poolnautics came out of a working pool service company, where the same office chores kept swallowing the week. Watching a walkthrough doesn’t tell you what it’s like to have those chores gone. Running your company on it for twelve months does, so every 100 entries we give one company exactly that.</p>
          </div>
          <div className="gw-why-stats">
            <h3>What it did at founder Jonathan Timms’s own pool company</h3>
            <dl>
              <div><dt>of customers paying late</dt><dd>30% → 3%</dd></div>
              <div><dt>office hours a week</dt><dd>30+ → under 2</dd></div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function IfYouWin() {
  return (
    <section className="gw-band gw-band--grey" aria-labelledby="gw-win">
      <div className="container">
        <Head id="gw-win" eyebrow="If you win" title="Winning doesn’t come with a migration project." subtitle="Getting set up is a short job you can do yourself or pass to us, free either way." />
        <ul className="gw-routes">
          {WIN_ROUTES.map(([label, title, text]) => (
            <li key={label} className="gw-card">
              <p className="gw-route-label">{label}</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="gw-band gw-band--white" aria-labelledby="gw-faq">
      <div className="container gw-faq-wrap">
        <Head id="gw-faq" eyebrow="Giveaway questions" title="How the giveaway works." />
        <div className="gw-faq">
          {FAQ.map(([q, lead, rest]) => (
            <div key={q} className="gw-faq-row">
              <h3>{q}</h3>
              <p><strong>{lead}</strong> {rest}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PassItOn() {
  return (
    <section className="gw-band gw-band--grey gw-pass" aria-labelledby="gw-pass">
      <div className="container gw-pass-grid">
        <div>
          <p className="gw-eyebrow gw-eyebrow--light">Pass it on</p>
          <h2 id="gw-pass" className="gw-h2">Know another pool company?</h2>
          <p className="gw-pass-text">Send them this page. Each company that enters moves the count toward the next winner, and more entries mean more winners.</p>
        </div>
        <div className="gw-pass-card">
          <CopyLink url={GIVEAWAY_URL} tone="light" label="Giveaway link" />
          <ShareButtons url={GIVEAWAY_URL} tone="light" />
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section id="gw-closing" className="gw-close" aria-labelledby="gw-close-title">
      <div className="container">
        <h2 id="gw-close-title" className="gw-close-title">Every 100 entries, another company wins a year.</h2>
        <p className="gw-close-text">It takes under a minute, and you can start your free trial while you wait.</p>
        <EnterButton />
      </div>
    </section>
  );
}

/** The footer row, on the closing section's dark band below a hairline. */
function Foot() {
  return (
    <footer id="gw-foot" className="gw-foot">
      <div className="container">
        <div className="gw-foot-in">
          <p>No purchase necessary. Void where prohibited. Open to legal residents of the 50 US states and DC, 18 or older. <a href={GIVEAWAY_RULES_PATH}>Official rules</a> · <a href="/privacy">Privacy</a></p>
          <p>© 2026 Poolnautics LLC · St. Petersburg, Florida</p>
        </div>
      </div>
    </footer>
  );
}

function Dialog() {
  const { dialogRef } = useGiveaway();
  return <EntryDialog ref={dialogRef} />;
}

export default function GiveawayPage() {
  return (
    <GiveawayProvider>
      <div className="gw-page">
        <main>
          <Hero />
          <StepsStrip />
          <Prize />
          <Year />
          <Why />
          <IfYouWin />
          <Faq />
          <PassItOn />
          <Closing />
        </main>
        <Foot />
        <StickyBar />
        <Dialog />
      </div>
    </GiveawayProvider>
  );
}
