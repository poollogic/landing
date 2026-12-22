import React, { useEffect, useRef, useState } from 'react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/giveaway/giveaway.css';
import {
  ArrowRight, BellRing, Calculator, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, FlaskConical, Lock,
  PanelLeft, Plus, Receipt, RotateCw, Route, Share, WifiOff, Wrench,
} from 'lucide-react';
import SectionHeader from '../landing/SectionHeader.jsx';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { StatusIcons } from '../landing/PhoneFrame.jsx';
import NextWinnerPanel from '../landing/giveaway/NextWinnerPanel.jsx';
import StickyBar from '../landing/giveaway/StickyBar.jsx';
import EntryDialog from '../landing/giveaway/EntryDialog.jsx';
import { CopyLink, ShareButtons } from '../landing/giveaway/Share.jsx';
import { mountGlow } from '../landing/giveaway/heroGlow.js';
import { EnterButton, GiveawayProvider, useGiveaway } from '../landing/giveaway/state.jsx';
import { BRACKETS } from '../pricingPlans.js';
import {
  GIVEAWAY_DESCRIPTION, GIVEAWAY_RULES_PATH, GIVEAWAY_TITLE, GIVEAWAY_URL, MAX_ENTRIES, MAX_WINNERS, ORIGIN, PAGE_PATH, PAGE_URL,
  PRIZE_CAP_CUSTOMERS, PRIZE_CAP_MONTHLY, TRIAL_URL,
} from '../landing/giveaway/giveawayMeta.js';

// /free-pool-service-software (was /giveaway, which 301s here): the free 60 days, or a year to win, one
// winner every 100 entries. Built from the owner's briefs (giveaway-page-ide-prompt.md, 2026-12-21; the
// final-state brief, 2026-12-22): their copy word for word, the site's curly apostrophes. "60 days" never
// breaks across lines (a no-break space). The site's nav and footer (the owner, 2026-12-22), the nav's
// trial button on the 60-day offer too; the giveaway's fine print (rules, privacy) in a row above the
// footer. Dark hero, light sections (white and #f8fafc), the near-black year timeline, the dark close. Every
// "Enter to win" opens the entry popup (EntryDialog); every trial link is TRIAL_URL, the 60-day offer. The
// numbers come from landing/giveaway/api.js (/api/giveaway, server/giveaway.js). Styles:
// landing/giveaway/giveaway.css (.gw-*, and .tk-* for the technician app). Pre-rendered (entry-server.jsx),
// so nothing here reads window or document while rendering.

const COUNT = new Intl.NumberFormat('en-US');
const NB = ' '; // between "60" and "days"
const [, STARTER_PRICE, VISION_PRICE] = BRACKETS[0]; // the smallest plan's two prices (pricingPlans.js)

const STEPS = [
  ['Enter in under a minute', 'Your email and company name. One entry per company.'],
  ['Start your free trial if you like', `Try it free for 60${NB}days with no card needed. It doesn’t change your odds.`],
  ['A winner every 100 entries', 'One company in each 100 wins 12 months of Vision, credited to their account.'],
];

const PRIZE_CARDS = [
  [Receipt, 'Pool service billing that runs itself', 'Set each customer’s price and billing date once. After that, every invoice and autopay charge happens without you.'],
  [BellRing, 'Overdue balances followed up', 'Reminder emails, late fees and service holds go out on the schedule you set.'],
  [Route, 'Pool routes your techs can’t lose', 'Each tech’s phone shows the day’s stops, and each visit is logged with photos and a location stamp.'],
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

// The technician app: [icon, title, text], left and right of the phone.
const TECH_LEFT = [
  [Camera, 'Photo proof at every stop', 'Reports need at least one photo from the app’s camera, and they’re stamped with the phone’s location.'],
  [FlaskConical, 'Bad readings get flagged', 'You choose the readings and the ideal ranges. Anything outside them is flagged on the spot.'],
];
const TECH_RIGHT = [
  [Calculator, 'The dosing math is done', 'The built-in calculator works out the chemical dose, so nobody is guessing at the truck.'],
  [WifiOff, 'No signal, no problem', 'It keeps working offline, so a dead spot in someone’s backyard doesn’t stop the route.'],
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

// The questions, in two groups: [question, bold first sentence, the rest, optional link]. Shown in the FAQ
// and sent as FAQPage structured data from these lists, so the two always match. The trial's answers
// (the owner, 2026-12-22) agree with the Terms (pages/terms.jsx, §11 and §12: no card, never paid on its
// own, read-only 7 days after it ends, deleted 60 days later). In the giveaway's, the last sentences of
// the first, third and fifth answers fill the first brief's placeholders (the owner's answers, 2026-12-21).
export const TRIAL_FAQ = [
  [`Is it really free for 60${NB}days?`, 'Yes.', `You get everything in Vision, our top plan, with no credit card. The 60${NB}days start when you add your first customer. Outside costs, like card processing fees, still apply if you use them.`],
  [`What happens when the 60${NB}days are up?`, 'You choose a plan or walk away.', `It never turns into a paid plan on its own. If you haven’t chosen one 7 days later, your account becomes read-only. You can still view and export your data for 60${NB}days before the account is deleted.`],
  ['What does it cost after that?', `Plans start at $${STARTER_PRICE} a month.`, `Vision, the plan you’ll be trying, starts at $${VISION_PRICE}. The price depends on how many active customers you have, never on how many techs.`, { href: '/pricing', label: 'See pricing' }],
  ['Can you move my customers over?', 'Yes, for free.', 'Send us an export from Skimmer, Jobber, QuickBooks or a spreadsheet and we’ll load it, or import it yourself. Service history, balances and saved cards don’t transfer.'],
];
export const GIVEAWAY_FAQ = [
  ['Who can enter?', 'Pool service companies new to Poolnautics.', `That means you’re not a customer yet, or you joined within the 60${NB}days before you enter. One entry per company, and you don’t need to buy anything. You need to be 18 or older and live in the US, and the company has to work in the US.`],
  ['I’m already a customer. Can I enter?', `If you joined in the last 60${NB}days, yes.`, `Your account has to be 60${NB}days old or less on the day you enter. If you win, the 12 months are credited to it. And if you enter first and sign up later, you stay eligible.`],
  ['What exactly is the prize?', 'Twelve months of Vision, our top plan.', `Nothing is held back, your whole team can use it, and it’s sized to however many customers you have. Each winner gets their own 12 months. The credit goes up to the price for ${PRIZE_CAP_CUSTOMERS} customers, $${PRIZE_CAP_MONTHLY} a month; a bigger company pays only the difference.`],
  ['What happens after the 12 months?', 'Your call.', 'Stay on at the regular price or stop. You’re never tied in, and all your data can be downloaded as spreadsheet files.'],
  ['When are winners drawn?', 'Every 100 entries.', `The moment entry 100 comes in, we pick one company at random and email them the same day. Then the count starts again. The giveaway ends with the ${MAX_WINNERS}th winner, drawn at entry ${COUNT.format(MAX_ENTRIES)}.`],
  ['What if I don’t win my draw?', 'You stay in.', 'Your entry carries over to every later draw until you win, so entering early gets you more chances.'],
  ['Should I wait for the draw before trying it?', 'No.', `You can try it for 60${NB}days without entering a card, and a win is credited to your account whenever you started.`],
];
const FAQ_GROUPS = [
  { id: 'gw-faq-trial', label: `The free 60${NB}days`, items: TRIAL_FAQ },
  { id: 'gw-faq-giveaway', label: 'The giveaway', items: GIVEAWAY_FAQ },
];

const plain = (s) => s.replace(/ /g, ' ');

// Structured data for the pre-rendered <head> (entry-server.jsx): the page (about the product, index.html's
// site-wide SoftwareApplication #software), where it sits, and the questions as shown.
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: GIVEAWAY_TITLE,
    description: GIVEAWAY_DESCRIPTION,
    inLanguage: 'en-US',
    dateModified: '2026-12-22',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#software` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Free pool service software', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [...TRIAL_FAQ, ...GIVEAWAY_FAQ].map(([q, lead, rest]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(`${lead} ${rest}`) } })),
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
        <div className="gw-hero-grid">
          <div className="gw-hero-copy">
            <p className="gw-eyebrow">The Poolnautics giveaway</p>
            <h1 id="gw-h1" className="gw-h1">Free pool service software for 60{NB}days. <span className="gw-h1-alt">Or win a full year.</span></h1>
            <p className="gw-hero-sub">Every 100 entries, one company wins 12 months of Poolnautics, the software that sends the invoices, chases the late payers and runs the routes.</p>
            {/* The trial, outlined: "Enter to win" (in the card) is the hero's only solid blue button. */}
            <a href={TRIAL_URL} className="gw-trial-btn">
              Start your free 60{NB}days
              <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
            </a>
            <ul className="gw-checks">
              <li><Tick />No credit card needed</li>
              <li><Tick />We import your customer list free</li>
              <li><Tick />Unlimited technicians and office staff</li>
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

/** Safari's toolbar above the dashboard screenshot: decorative, so hidden from screen readers. Phones
 *  (640px and below) show the phone screenshot without it. */
function BrowserBar() {
  const icon = { size: 17, strokeWidth: 1.75, 'aria-hidden': true };
  return (
    <div className="gw-shot-bar" aria-hidden="true">
      <div className="gw-sb-side">
        <span className="gw-sb-dots"><i /><i /><i /></span>
        <PanelLeft {...icon} className="gw-sb-sidebar" />
        <ChevronLeft {...icon} className="gw-sb-dim" />
        <ChevronRight {...icon} className="gw-sb-dim" />
      </div>
      <div className="gw-sb-url">
        <Lock size={12} strokeWidth={2} aria-hidden="true" />
        <span>app.poolnautics.app</span>
        <RotateCw size={14} strokeWidth={1.9} aria-hidden="true" className="gw-sb-reload" />
      </div>
      <div className="gw-sb-side gw-sb-end">
        <Share {...icon} />
        <Plus {...icon} className="gw-sb-plus" />
        <Copy {...icon} />
      </div>
    </div>
  );
}

/** "Everything in Vision": open on larger screens; on phones, behind a button, the list still in the page. */
function VisionList() {
  const [open, setOpen] = useState(false);
  return (
    <div className={`gw-list-panel${open ? ' is-open' : ''}`}>
      <div className="gw-list-head">
        <h3>Everything in Vision</h3>
        <a href="/pricing" className="gw-link">See the Vision plan <span aria-hidden="true">→</span></a>
      </div>
      <button type="button" className="gw-list-toggle" aria-expanded={open} aria-controls="gw-vision-list" onClick={() => setOpen((o) => !o)}>
        See everything in Vision
        <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
      </button>
      <div id="gw-vision-list" className="gw-list-cols">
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
  );
}

function Prize() {
  return (
    <section className="gw-band gw-band--white" aria-labelledby="gw-prize">
      <div className="container">
        <Head id="gw-prize" eyebrow="What you get" title="Pool service software that handles the office work." subtitle={`Everything in Vision, our top plan, with unlimited technicians and office staff. Free for 60${NB}days, or for a full year if you win.`} />
        <figure className="gw-shot">
          <BrowserBar />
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
        <VisionList />
      </div>
    </section>
  );
}

const TechPoint = ([Icon, title, text]) => (
  <div key={title} className="tk-pt">
    <span className="tk-ic"><Icon strokeWidth={1.75} aria-hidden="true" /></span>
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

/** The technician app: two points either side of the phone, with today's route on its screen. */
function TechApp() {
  return (
    <section className="gw-band gw-tech" aria-labelledby="gw-tech">
      <div className="container">
        <Head id="gw-tech" eyebrow="The technician app" title="A pool service app your techs will actually use." subtitle="They open it, see today’s stops and send the report. You get proof that every pool was serviced." />
        <div className="tk-grid">
          <div className="tk-col">{TECH_LEFT.map(TechPoint)}</div>
          <div className="tk-stage">
            <span className="tk-chip tk-c1" aria-hidden="true"><span className="tk-dot" />Low chlorine flagged</span>
            <span className="tk-chip tk-c2" aria-hidden="true"><span className="tk-dot" />Report sent</span>
            <div className="tk-phone">
              <div className="tk-screen">
                <div className="tk-status" aria-hidden="true">
                  <span className="tk-time">9:41</span>
                  <span className="tk-island" />
                  <StatusIcons />
                </div>
                <img src="/images/tech-app-route.webp" width="738" height="1492" loading="lazy" decoding="async" alt="Pool service technician app showing today’s route stops" />
              </div>
            </div>
          </div>
          <div className="tk-col">{TECH_RIGHT.map(TechPoint)}</div>
        </div>
        <p className="tk-foot">
          <span>Free on iPhone. Android is coming soon.</span>
          <a href="/tech-app">See the tech app <span aria-hidden="true">→</span></a>
        </p>
      </div>
    </section>
  );
}

function Year() {
  return (
    <section className="gw-band gw-band--black" aria-labelledby="gw-year">
      <div className="container">
        <Head id="gw-year" tone="dark" eyebrow="Your 12 months" title="What a year of free pool service software looks like." subtitle="A rough map of what changes, from the first week to the last month." />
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
        <Head id="gw-win" eyebrow="Getting started" title="Switching pool service software isn’t a big project." subtitle="Getting set up is a short job you can do yourself or pass to us, free either way." />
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
        <Head id="gw-faq" eyebrow="Questions" title="Free trial and giveaway questions." />
        <div className="gw-faq">
          {FAQ_GROUPS.map(({ id, label, items }) => (
            // Each group is named by its label, so a screen reader announces it on the way in.
            <div key={id} className="gw-faq-group" role="group" aria-labelledby={id}>
              <p id={id} className="gw-faq-label">{label}</p>
              {items.map(([q, lead, rest, link]) => (
                <div key={q} className="gw-faq-row">
                  <h3>{q}</h3>
                  <p><strong>{lead}</strong> {rest}{link && <> <a href={link.href} className="gw-faq-link">{link.label}</a></>}</p>
                </div>
              ))}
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
        {/* The short /giveaway link, like every share link (it 301s to this page). */}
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
        <h2 id="gw-close-title" className="gw-close-title">Every 100 entries, another pool company wins a year.</h2>
        <p className="gw-close-text">It takes under a minute, and you can start your free 60{NB}days while you wait.</p>
        <EnterButton />
      </div>
    </section>
  );
}

/** The giveaway's fine print, on the closing section's dark band below a hairline, above the site's footer. */
function FinePrint() {
  return (
    <div id="gw-foot" className="gw-foot">
      <div className="container">
        <div className="gw-foot-in">
          <p>No purchase necessary. Void where prohibited. Open to legal residents of the 50 US states and DC, 18 or older. <a href={GIVEAWAY_RULES_PATH}>Official rules</a> · <a href="/privacy">Privacy</a></p>
        </div>
      </div>
    </div>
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
        <Nav current={PAGE_PATH} trialHref={TRIAL_URL} trialTerms={`Free for 60${NB}days. No credit card.`} />
        <main>
          <Hero />
          <StepsStrip />
          <Prize />
          <TechApp />
          <Year />
          <Why />
          <IfYouWin />
          <Faq />
          <PassItOn />
          <Closing />
          <FinePrint />
        </main>
        <Footer />
        <StickyBar />
        <Dialog />
      </div>
    </GiveawayProvider>
  );
}
