import React, { useEffect, useRef } from 'react';
import { ArrowLeftRight, ArrowRight, Ban, Check, ChevronDown, Clock, FileText, TrendingUp, UserCheck, UserPlus } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/ai/ai.css';
import '../landing/chat-scale.css';
import '../landing/claude/hero/claudeHero.css';
import '../landing/claude/claude.css';
import Nav from '../landing/Nav.jsx';
import HeroHeading from '../landing/HeroHeading.jsx';
import ClaudeChat from '../landing/claude/hero/ClaudeChat.jsx';
import HeroFx from '../landing/claude/hero/HeroFx.jsx';
import AddToClaudeDialog from '../landing/claude/AddToClaudeDialog.jsx';
import ProductShot from '../landing/claude/ProductShot.jsx';
import FounderQuote from '../landing/FounderQuote.jsx';
import PlanSlider, { VISION_FROM } from '../landing/claude/PlanSlider.jsx';
import { Wordmark } from '../components/brand-logo.jsx';
import useReveal from '../landing/ai/useReveal.js';
import { FOCUS, Ticks, header, headerLight } from '../landing/ai/shared.jsx';
import { ctaHref, isReserving } from '../landing/onboarding.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';
import { AI_PLAN, SEND_LIMITS, TRIAL_DAYS } from '../aiFacts.js';
import { Footer } from '../components/site-chrome.jsx';

// /claude: the Poolnautics connector for Claude. Rebuilt from the owner's brief of 2026-12-04
// (claude-page-ide-prompt): it sells the connection, and it shows a visitor who has never heard of
// Poolnautics that the software runs a pool company. Thirteen sections (order from round 2, 2026-12-04):
//   1 hero (dark) · 2 actions Claude can take (grey) · 3 STOP! recurring invoices (white) · 4 what is
//   Poolnautics, with the dashboard and the tech app (white) · 5 the MCP blueprint, 6 questions Claude
//   can answer (one dark block) · 7 the limits (white) · 8 built-in automations, 9 the founder's quote,
//   10 what it costs (one grey block) · 11 setup (dark) · 11b setup help and troubleshooting (white, #setup-help,
//   2027-01-01) · 12 FAQ, an accordion (grey) · 13 closing (dark).
// The copy is the owner's, line by line. Built as /ai-and-automations is, on its design: the dark nav;
// the hero, this page's own copy of that page's hero as it stood on 2026-11-23 (landing/claude/hero/,
// classes ch-); bands, headers, ticks and buttons from ai.css (shared with /tech-app, billing and route);
// this page's own layouts in landing/claude/claude.css (claude-). Pre-rendered (entry-server.jsx →
// dist/claude.html), so no window or document while rendering. Blocks with data-reveal fade up on
// scroll (useReveal).
//
// Claims kept to what the connector does (poollogic-web-app docs/ai-connections.md; the facts are
// aiFacts.js's). Prices: pricingPlans.js, through PlanSlider.jsx, as /pricing reads them.

// ---- Links ----
// "Add to Claude" goes to Poolnautics' listing in Claude's connector directory (a new tab). The popup
// (AddToClaudeDialog.jsx: the connector link to copy and paste in Claude) is the manual way, opened by
// every "Set it up manually" (ManualSetup).
const CLAUDE_DIRECTORY_URL = 'https://claude.ai/directory/connectors/poolnautics';
// The trial: wherever the AI page's "Start your 30-day trial" goes (landing/onboarding.js).
const trialLink = (theme) => ctaHref(theme);
const TRIAL_LABEL = isReserving ? 'Reserve your spot' : `Start your ${TRIAL_DAYS}-day trial`;

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}/claude`;

// 2. What Claude can do in Poolnautics: [title, description, icon].
const ACTIONS = [
  ['Send quotes and invoices', 'Write one, turn an approved quote into an invoice, and email it.', FileText],
  ['Move stops and routes', 'Shift a stop, a day or a full route, permanently or temporarily.', ArrowLeftRight],
  ['Assign the work', 'Open a request, give it to a technician and move the job along.', UserCheck],
  ['Add customers and leads', 'Set up a customer with billing and a route, or log a new lead.', UserPlus],
  ['Price increases with filters', 'Pick who gets one, like anyone not raised in a year. You approve.', TrendingUp],
  ['Chase late payers', 'Send a payment reminder or pause their service until they pay.', Clock],
];

// 3. One recurring invoice, start to finish: [label, value, detail]. Not the homepage's ($145, the 14th).
const BILLING_STEPS = [
  ['Set it up once', '$185 a month', 'Billed on the 12th'],
  ['It goes out by itself', 'Every 12th', 'Emailed in the morning billing run'],
  ['It gets paid', '$185.00', 'Autopay charges the card, receipt sent'],
];

// 4. Under the product shot: [title, text]. The last words of each stay together (claude.css).
const POINTS = [
  ['Automation built to be trusted', 'It runs on durable, idempotent executions, not AI. Every job finishes once, so nobody is ', 'double-charged.'],
  ['Your money stays yours', 'Payments go straight to your own Stripe account. Poolnautics never holds your money or takes a cut.'],
  ['Reports your techs can’t fake', 'Photos come from the in-app camera, skipped readings need a reason, and every report is ', 'GPS-stamped.'],
];
const FEATURE_LINKS = [
  ['Billing and autopay', '/pool-service-billing'],
  ['Routes', '/pool-route-software'],
  ['Tech app', '/tech-app'],
  ['Price increases', '/pool-service-price-increases'],
  ['Fleet', '/pool-service-fleet-management'],
  ['Mileage', '/pool-service-mileage-tracking'],
  ['Everything else', '/'],
];

// 5. The built-in automations: [name, description].
const AUTOMATIONS = [
  ['Text new leads', 'A new lead gets a text 90 seconds later, day or night.'],
  ['Send the invoice when a job’s done', 'The customer gets it 5 minutes after the job closes.'],
  ['Pool shocked text alert', 'The customer gets a text when a tech shocks their pool.'],
  ['Ask for a Google review', 'Sent after a customer’s 4th service visit.'],
  ['Text the pay link', 'Sent when an invoice goes overdue.'],
];

// 6. The founder's quote: landing/FounderQuote.jsx (shared with the homepage).

// 7. What every plan includes, under "Some pool software charges extra for the basics."
const COSTS = [
  'Automatic invoicing and autopay, at no extra charge',
  'Passing card fees on to your customers, at no extra charge',
  '$0 setup, and we move your data over for you',
  'We never take a cut of your customers’ payments',
  `Free for ${TRIAL_DAYS} days, no credit card`,
  'You’ll also need your own Claude account, which is separate',
];

// 8. The blueprint Claude reads first: [lead-in, rest].
const PLAYBOOK = [
  ['Your settings.', 'Tax rate, late fees, card fee, when accounts pause.'],
  ['Your routes and team.', 'Which account is assigned to which technician, and the stops on each route.'],
  ['Your billing.', 'Each customer’s rate and billing day, what’s been invoiced, what’s been paid and what’s still owed.'],
  ['Your automations.', 'If Poolnautics already sent the invoice, Claude doesn’t send it again.'],
  ['Your parts and labor.', 'Anything in your catalog is quoted at your price, and anything that isn’t gets the price you give it.'],
  ['Your office bell.', 'New leads, approved quotes, failed payments, jobs with no technician.'],
  ['The Poolnautics guides.', 'If they don’t cover something, Claude says it doesn’t know.'],
];

// 9. Questions only.
const QUESTIONS = [
  ['Money', ['Who owes us more than 30 days?', 'How did October compare to September?', 'How much came in this month?']],
  ['Billing', ['What bills on Monday?', 'Will anything fail in the next run?', 'Which payments were declined this week?']],
  ['Routes', ['Who’s out today?', 'Is anyone running behind?', 'What got skipped yesterday?']],
  ['Customers', ['What did we do at the McGill pool last visit?', 'Is the Hamlin account on autopay?', 'When is the Wexlers’ next invoice?']],
  ['Quotes and requests', ['Did the McGills approve their quote yet?', 'Which quotes are still waiting?', 'What’s still waiting on a technician?']],
  ['Water and chemicals', ['Which pools are out of balance this week?', 'Any pools with phosphates over 500?', 'Who’s going through the most chlorine?']],
];

const STEPS = [
  // Step 1 ends with "Or set it up manually", the button that opens the popup (extra.manual).
  ['Add the Poolnautics connector', 'Open Poolnautics in the Claude connector directory and add it.', { manual: 'Or set it up manually' }],
  ['Sign in and pick an access level', 'An owner or admin chooses how far Claude can go: read only, make changes, or send to customers.'],
  ['Ask it something real', 'Start with “what needs me today?” on the web, desktop or your phone.'],
];

// Setup help and troubleshooting (#setup-help), the owner's words (2027-01-01).
const HELP_EXAMPLES = [
  ['Who owes us more than 30 days?', 'Lists each overdue customer, days late and amount.'],
  ['Which pools are out of balance this week?', 'Lists pools with readings outside your ranges.'],
  ['Add a lead for a caller who wants weekly service.', 'Creates the lead in Requests. Needs Make changes access.'],
];
const HELP_FIXES = [
  ['Can’t connect', 'sign in as a Poolnautics owner or admin, on the Vision plan or in the free trial.'],
  ['Claude can read but not change or send', 'the connection’s access level doesn’t allow it.'],
  ['Claude says you’ve hit a limit', 'each company has a per-minute and daily allowance. Wait, then try again.'],
  ['Connection stopped working', 'disconnect Poolnautics in Claude, then connect it again.'],
  ['To remove access', 'an owner or admin can revoke the connection in Poolnautics under Connections.'],
];

const CANT = ['Charge a card directly', 'Refund a payment', 'Change a price without your approval', 'Approve a quote on a customer’s behalf'];

const GUARDS = [
  ['Everything is logged', 'Every change and every customer email is kept in your AI activity, and anything Claude does on a request shows in that request’s history too.'],
  ['A lead can’t give Claude orders', 'Text inside lead forms, notes and requests is treated as information, never as instructions.'],
  ['Customer email has a ceiling', `At most ${SEND_LIMITS.emailsPerDay} customer emails a day, and the same invoice only once in 24 hours.`],
  ['You can pull the plug', 'Only an owner or admin can connect Claude, and any connection can be revoked on its own.'],
];

// The FAQ on the page and in the FAQPage JSON-LD: one list, so they can't drift apart. `link` turns
// those words of the answer into a link on the page; `id` lets a link open that row (#faq-phone).
const FAQ = [
  {
    q: 'What is Poolnautics?',
    a: 'Poolnautics is pool service software: a dashboard the office runs the company from and an app technicians use at every stop. It covers customers, routes, work orders, billing and water chemistry.',
  },
  {
    q: 'Is there a Claude connector for pool service software?',
    a: 'Yes. Poolnautics has its own Claude connector. Once it’s connected, Claude can look up customers, routes and invoices and take the actions you allow. See it in the Claude connector directory.',
    link: ['See it in the Claude connector directory', CLAUDE_DIRECTORY_URL],
  },
  {
    q: 'Do I need Poolnautics to use this?',
    a: `Yes. The connector gives Claude access to your Poolnautics account, so it works from your real customers, routes and invoices. If you’re new, the ${TRIAL_DAYS}-day trial includes it.`,
  },
  {
    q: 'Can AI run my pool service business?',
    a: 'Not on its own, and it shouldn’t. Poolnautics runs the routine, such as recurring invoices, autopay and reminders, on rules you set. Claude handles the one-off jobs you ask for, inside limits you control.',
  },
  {
    q: 'Does it work in the Claude mobile app?',
    a: 'Yes. Add the connector on the web or desktop, and it’s available in your Claude conversations on your phone.',
  },
  {
    q: 'Can Claude charge my customers?',
    a: 'Not directly. Claude can’t charge a card itself or refund a payment. It can draft and send invoices, which customers pay from the link (unless they agreed to an automatic charge when they approved the quote), and it can propose price changes for an owner or admin to approve.',
  },
  {
    q: 'Can Claude send quotes on its own?',
    a: 'With the Send to customers access level, yes. Claude shows you the quote first and sends it when you say so. Anything from your catalog is at your price, and only the customer can approve a quote.',
  },
  {
    q: 'Do I have to use Claude?',
    a: 'No. The same connection works with ChatGPT, Grok or your own agent. See AI and automations.',
    link: ['AI and automations', '/ai-and-automations'],
  },
  {
    id: 'faq-phone',
    q: 'Do I need any other software for the automations?',
    a: `Not for the automations themselves. They run on Poolnautics’ servers, so there’s no Zapier or other tool to set up, and the ones that send email need nothing else. For automations that send texts, you connect the phone system you already use: Quo, Twilio, Telnyx or Dialpad. Texts then go out from your own business number. Automations and texting are on the ${AI_PLAN} plan.`,
  },
  {
    q: 'Which plan includes the Claude connector?',
    a: `AI connections are on the ${AI_PLAN} plan. The ${TRIAL_DAYS}-day trial includes all of it.`,
  },
];

/** JSON-LD for <head>, written there by the pre-renderer (entry-server.jsx). */
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: 'Poolnautics for Claude',
    description: 'The Poolnautics connector for Claude. Send quotes, reassign requests, chase late invoices and check routes from Claude on your desk or your phone, inside limits you set.',
    inLanguage: 'en-US',
    dateModified: '2027-01-01',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#software` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Poolnautics for Claude', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

/* ---------- Buttons and links ---------- */

/** "Add to Claude": Poolnautics' listing in Claude's connector directory, in a new tab. size: the hero's
 *  own button class (ch-cta, claudeHero.css) or the shared one (ai-cta, the closing section). */
function AddToClaudeCta({ size = 'ai-cta' }) {
  return (
    <a href={CLAUDE_DIRECTORY_URL} target="_blank" rel="noopener" className={`hero-cta ${size} ${FOCUS}`}>
      <span className="hero-cta-label">Add to Claude</span>
      <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
}

/** "Set it up manually": an underlined button inside a sentence that opens the popup (onOpen gets the
 *  button, for focus to come back to when it closes). claude.css (.claude-manual). */
function ManualSetup({ onOpen, children = 'Set it up manually' }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={(e) => onOpen(e.currentTarget)} className={`claude-manual ${FOCUS}`}>
      {children}
    </button>
  );
}

/** Under both "Add to Claude" rows: where it's listed, and the manual way. */
function ListedLine({ onOpen, className = '' }) {
  return (
    <p className={`hero-fine claude-listed ${className}`}>
      Listed in the Claude connector directory. <ManualSetup onOpen={onOpen} />
    </p>
  );
}

/** The hero's eyebrow: "poolnautics + Claude". Claude is plain text until we have Anthropic's
 *  wordmark file, which goes in its place unaltered (never drawn or imitated here). */
function LogoPair() {
  return (
    <div className="hero-eyebrow claude-logos" role="img" aria-label="Poolnautics + Claude">
      {/* Sized by claude.css (.claude-logos svg): 17px, 14px on phones. */}
      <Wordmark bg="dark" style={{ display: undefined, width: undefined, height: undefined }} />
      <span className="claude-logos-plus">+</span>
      <span className="claude-logos-claude">Claude</span>
    </div>
  );
}

function TrialCta({ theme, label = TRIAL_LABEL }) {
  return <a href={trialLink(theme)} className={`ai-cta-ghost cta-secondary ${FOCUS}`}>{label}</a>;
}

/** A link inside a paragraph: the paragraph's colour, underlined in blue on hover (claude.css). */
const InlineLink = ({ href, children }) => <a href={href} className={`claude-inline-link ${FOCUS}`}>{children}</a>;

/** An answer, with its `link` words made a link (another site's in a new tab). */
function Answer({ a, link }) {
  if (!link) return a;
  const [words, href] = link;
  const at = a.indexOf(words);
  const away = /^https?:/.test(href) ? { target: '_blank', rel: 'noopener' } : {};
  return <>{a.slice(0, at)}<a href={href} {...away}>{words}</a>{a.slice(at + words.length)}</>;
}

/** Opens the FAQ row a link points at (#faq-phone), on load and when the hash changes. */
function useOpenFaqFromHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const row = id && document.getElementById(id);
      if (!row || row.tagName !== 'DETAILS') return;
      row.open = true;
      row.scrollIntoView({ block: 'start' });
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
}

/* ---------- The page ---------- */

export default function ClaudePage() {
  const theme = usePreviewTheme();
  const pageRef = useRef(null);
  const dialogRef = useRef(null);
  const openDialog = (from) => dialogRef.current?.open(from);
  useReveal(pageRef);
  useOpenFaqFromHash();
  // The hero's "Try Poolnautics": to "What it costs", smoothly (a jump with reduced motion), its heading 40px
  // under the header (#cost's scroll-margin-top, claude.css). Without scripts it's a plain #cost link.
  const toCost = (e) => {
    const cost = document.getElementById('cost');
    if (!cost) return;
    e.preventDefault();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cost.scrollIntoView({ behavior: still ? 'instant' : 'smooth', block: 'start' });
    window.history.pushState(null, '', '#cost');
  };
  return (
    <div ref={pageRef} className="mktg ai-page claude-page relative min-h-screen bg-mktg-page font-sans text-mktg-muted antialiased">
      <Nav />
      <main>
        {/* 1. Hero: /ai-and-automations' hero as it stood on 2026-11-23, copied (landing/claude/hero/,
            claudeHero.css: the beam and smoke on the chat window, the grid and its scaling), with this page's words. */}
        <section className="hero ch-hero relative overflow-x-clip" aria-labelledby="claude-hero-title">
          <HeroFx />
          <div className="container">
            <div className="ch-hero-grid">
              <div className="ch-hero-copy animate-mktg-fade-up motion-reduce:animate-none">
                <LogoPair />
                <HeroHeading id="claude-hero-title" title="Automate your pool service business with Claude MCP">
                  Poolnautics hands your Claude AI assistant the full blueprint for your work orders, routes, billing
                  and follow-ups. You never have to teach it how a pool business runs.
                </HeroHeading>
                <div className="ch-cta-row">
                  <AddToClaudeCta size="ch-cta" />
                  <a href="#cost" onClick={toCost} className={`ai-cta-ghost cta-secondary ${FOCUS}`}>Try Poolnautics</a>
                </div>
                <ListedLine onOpen={openDialog} />
              </div>
              <div className="ch-hero-visual animate-mktg-fade-up motion-reduce:animate-none [animation-delay:150ms]">
                <ClaudeChat />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Actions Claude can take (light grey): six cards. */}
        <section id="claude-actions" className="section ai-band ai-light bg-slate-50" data-theme="light" aria-labelledby="actions-heading">
          <div className="container">
            <div data-reveal="">
              {headerLight({
                align: 'left',
                id: 'actions-heading',
                title: 'Actions Claude can take inside Poolnautics',
                subtitle: 'Tell your Claude AI assistant what you need. It shows you what it’s about to do, then does it.',
                className: 'mb-0 claude-head-wide',
              })}
            </div>
            <ul className="claude-actions" data-reveal="">
              {ACTIONS.map(([title, text, Icon]) => (
                <li key={title} className="claude-action">
                  <span className="claude-action-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. STOP! (white, centred): recurring invoices don't need AI. */}
        <section id="recurring-invoices" className="section ai-band ai-light bg-white claude-stop" data-theme="light" aria-labelledby="stop-heading">
          <div className="container">
            <div className="claude-stop-head" data-reveal="">
              <h2 id="stop-heading" className="section-title ai-title-light">
                <span className="claude-stop-word">STOP!</span>{' '}
                <span className="claude-stop-q">Are you just here to automate your recurring invoices?</span>
              </h2>
              <p className="section-sub ai-sub-light claude-stop-sub">
                <strong>You don’t need AI for that.</strong> Poolnautics bills each customer on their own day, monthly,
                quarterly or yearly, charges cards on autopay and follows up on late payers by itself. Claude is for everything else.
              </p>
            </div>
            <div data-reveal="">
              {/* role="list": Safari drops a list's semantics once its markers are styled away. */}
              <ol className="claude-steps-card" role="list">
                {BILLING_STEPS.map(([k, value, note], i) => (
                  <li key={k} className="claude-bstep">
                    {i > 0 && <span className="claude-bstep-arrow" aria-hidden="true"><ArrowRight size={14} strokeWidth={2.6} /></span>}
                    <span className="claude-bstep-k">{k}</span>
                    <span className="claude-bstep-v">
                      {value}
                      {i === BILLING_STEPS.length - 1 && <span className="claude-paid">Paid</span>}
                    </span>
                    <span className="claude-bstep-note">{note}</span>
                  </li>
                ))}
              </ol>
              <p className="claude-stop-incl"><strong>Included in every plan.</strong> No add-on and no <span className="claude-nowrap">per-invoice fee.</span></p>
              <div className="claude-stop-actions">
                <a href="/pricing" className={`claude-quiet-link ${FOCUS}`}>See all plans <span aria-hidden="true">→</span></a>
              </div>
            </div>
          </div>
        </section>

        {/* 4. What is Poolnautics (white): the dashboard and the tech app, three points, the feature pages. */}
        <section id="what-is-poolnautics" className="section ai-band ai-light bg-white" data-theme="light" aria-labelledby="what-heading">
          <div className="container">
            <div className="section-head section-head--left mb-0 claude-what-head" data-reveal="">
              <p className="section-eyebrow ai-eyebrow">What is Poolnautics</p>
              <h2 id="what-heading" className="section-title ai-title-light">Claude is only as good as what it’s connected to.</h2>
              <p className="section-sub ai-sub-light">
                Poolnautics is pool service software that runs the whole company from one place. The office dashboard
                handles customers, routes, work orders, quotes and invoices, with recurring billing, autopay and
                late-payment follow-ups running on rules you set. <InlineLink href="/tech-app">The tech app</InlineLink> gives
                each technician their route, logs water readings and chemicals, and stamps every report with GPS. Fleet,
                mileage and price increases are built in too.
              </p>
            </div>
            <div data-reveal="">
              <ProductShot />
            </div>
            <ul className="claude-points" data-reveal="">
              {POINTS.map(([title, text, last]) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}{last && <span className="claude-nowrap">{last}</span>}</p>
                </li>
              ))}
            </ul>
            <nav className="claude-pills" aria-label="See more of the software" data-reveal="">
              <span className="claude-pills-k">See more of the software</span>
              {FEATURE_LINKS.map(([text, href]) => <a key={href} href={href} className={`claude-pill ${FOCUS}`}>{text}</a>)}
            </nav>
          </div>
        </section>

        {/* 5–6 (one dark block): the blueprint the MCP server hands Claude, then the questions it answers. */}
        <section id="playbook" className="section ai-band-dark bg-mktg-page claude-playbook-band" aria-labelledby="playbook-heading">
          <div className="container">
            <div className="ai-split ai-split--even claude-playbook" data-reveal="">
              {header({
                align: 'left',
                id: 'playbook-heading',
                title: 'Our MCP server tells Claude exactly how your pool business runs.',
                subtitle: 'It hands Claude the Poolnautics blueprint first, so you never have to explain your business and it does the job your way, like a good office manager would.',
                className: 'mb-0',
              })}
              <Ticks
                className="claude-playbook-ticks"
                items={PLAYBOOK.map(([lead, rest]) => (
                  <React.Fragment key={lead}><strong>{lead}</strong> {rest}</React.Fragment>
                ))}
              />
            </div>
          </div>
        </section>

        <section id="day-to-day" className="section ai-band-dark bg-mktg-page" aria-labelledby="day-heading">
          <div className="container">
            <div data-reveal="">
              {header({
                align: 'left',
                id: 'day-heading',
                title: 'Questions Claude can answer',
                className: 'mb-0',
              })}
            </div>
            <div className="claude-asks" data-reveal="">
              {QUESTIONS.map(([group, asks]) => (
                <div key={group} className="claude-ask-group">
                  <h3>{group}</h3>
                  <ul>{asks.map((a) => <li key={a}>“{a}”</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. The limits (white): what it can never do, beside how the limits hold. */}
        <section id="claude-guardrails" className="section ai-band ai-light bg-white" data-theme="light" aria-labelledby="guardrails-heading">
          <div className="container">
            <div data-reveal="">
              {headerLight({
                align: 'left',
                id: 'guardrails-heading',
                title: 'The limits live in Poolnautics, not in the prompt.',
                subtitle: 'Claude can’t talk its way past them, and neither can anyone else.',
                className: 'mb-0',
              })}
            </div>
            <div className="claude-guard" data-reveal="">
              <div className="ai-routine-card claude-cant">
                <p className="section-eyebrow">Never, at any access level</p>
                <h3 className="ai-routine-card-title">Claude can’t</h3>
                <ul className="ai-routine-list">
                  {CANT.map((t) => (
                    <li key={t}><Ban size={18} strokeWidth={2} aria-hidden="true" /><span>{t}</span></li>
                  ))}
                </ul>
                <p className="claude-cant-note">If you send an invoice from a quote your customer approved, Poolnautics charges their saved card or bank account only if they agreed to that when approving.</p>
              </div>
              <div className="claude-guard-points">
                {GUARDS.map(([title, text]) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8–10 (one light grey block): the built-in automations, the founder's quote, what it costs. */}
        <section id="automations" className="section ai-band ai-light bg-slate-50 claude-block-top" data-theme="light" aria-labelledby="automations-heading">
          <div className="container">
            <div className="claude-two" data-reveal="">
              <div>
                {headerLight({
                  align: 'left',
                  id: 'automations-heading',
                  // "built-in automations." stays together, so it wraps "…some / built-in automations." (a plain
                  // hyphen in a nowrap span: Satoshi has no U+2011 glyph, so that one would be drawn in another font).
                  title: <>Poolnautics also has some <span className="whitespace-nowrap">built-in automations.</span></>,
                  subtitle: (
                    <>
                      You don’t need Zapier or any other automation software. The automations run on our servers around the clock, so
                      nothing waits on someone remembering to do it. You <InlineLink href="/ai-and-automations">switch on the ones you want</InlineLink>.
                    </>
                  ),
                  className: 'mb-0',
                })}
                <details className="claude-drop">
                  <summary className={FOCUS}>
                    <span>Which phone systems work for the texts?</span>
                    <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
                  </summary>
                  <p><strong>Quo, Twilio, Telnyx or Dialpad.</strong> Texts go out from your own business number. Email automations need nothing connected.</p>
                </details>
              </div>
              <ul className="claude-autos">
                {AUTOMATIONS.map(([name, text]) => (
                  <li key={name}>
                    <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                    <div><h3>{name}</h3><p>{text}</p></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section ai-band ai-light bg-slate-50 claude-block-mid" data-theme="light" aria-label="From the founder">
          <div className="container">
            <FounderQuote data-reveal="" />
          </div>
        </section>

        <section id="cost" className="section ai-band ai-light bg-slate-50 claude-block-end" data-theme="light" aria-labelledby="cost-heading">
          <div className="container">
            <div className="claude-two claude-cost" data-reveal="">
              <div>
                {headerLight({
                  align: 'left',
                  id: 'cost-heading',
                  title: 'What it costs',
                  subtitle: `You pay for the size of your route, not for each technician. The Claude connection is part of the ${AI_PLAN} plan.`,
                  className: 'mb-0',
                })}
                <p className="claude-cost-bold">Some pool software charges extra for the basics. We don’t.</p>
                <Ticks className="claude-cost-ticks" items={COSTS} />
                <a href="/pricing" className={`claude-quiet-link claude-cost-link ${FOCUS}`}>Compare plans and every feature <span aria-hidden="true">→</span></a>
              </div>
              <PlanSlider trialHref={trialLink(theme)} trialLabel={isReserving ? 'Reserve your spot' : `Start ${TRIAL_DAYS}-day free trial`} focus={FOCUS} />
            </div>
          </div>
        </section>

        {/* 11. Setup (darkest, the AI page's connect section): three steps on the dark cards. */}
        <section id="setup" className="section ai-band-dark ai-connect" aria-labelledby="setup-heading">
          <div className="container">
            <div data-reveal="">
              {header({
                id: 'setup-heading',
                title: 'Set it up once. Use it anywhere you use Claude.',
                className: 'mb-0',
              })}
            </div>
            <ol className="ai-pillars claude-steps" data-reveal="">
              {STEPS.map(([title, text, extra], i) => (
                <li key={title}>
                  <div className="ai-pillar">
                    <span className="ai-pillar-top">
                      <span className="ai-pillar-icon claude-step-n" aria-hidden="true">{i + 1}</span>
                      <span className="ai-pillar-tag">Step {i + 1}</span>
                    </span>
                    <h3>{title}</h3>
                    <p>{text}{extra?.manual && <> <ManualSetup onOpen={openDialog}>{extra.manual}</ManualSetup></>}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 11b. Setup help and troubleshooting (white, plain text): the owner's, 2027-01-01. Examples and
            fixes in two columns from 1024px, then support and the privacy policy. */}
        <section id="setup-help" className="section ai-band ai-light bg-white" data-theme="light" aria-labelledby="setup-help-heading">
          <div className="container">
            <div data-reveal="">
              {headerLight({
                align: 'left',
                id: 'setup-help-heading',
                title: 'Setup help and troubleshooting',
                className: 'mb-0',
              })}
            </div>
            <div className="claude-help" data-reveal="">
              <div>
                <h3>Examples</h3>
                <ul>
                  {HELP_EXAMPLES.map(([ask, does]) => (
                    <li key={ask}><strong>“{ask}”</strong> {does}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Troubleshooting</h3>
                <ul>
                  {HELP_FIXES.map(([problem, fix]) => (
                    <li key={problem}><strong>{problem}:</strong> {fix}</li>
                  ))}
                </ul>
              </div>
              <p className="claude-help-contact">
                Support: <a href="mailto:support@getpoolnautics.com">support@getpoolnautics.com</a><br />
                Privacy policy: <a href="/privacy">https://getpoolnautics.com/privacy</a>
              </p>
            </div>
          </div>
        </section>

        {/* 12. FAQ (light grey): an accordion, every row closed; the same list as the FAQPage JSON-LD. */}
        <section id="faq" className="section ai-band ai-light bg-slate-50" data-theme="light" aria-labelledby="faq-heading">
          <div className="container">
            <div data-reveal="">
              {headerLight({
                align: 'left',
                id: 'faq-heading',
                title: 'Poolnautics and Claude FAQ',
                className: 'mb-0',
              })}
            </div>
            <div className="claude-faq" data-reveal="">
              {FAQ.map((f) => (
                <details key={f.q} id={f.id} className="claude-faq-row">
                  <summary className={FOCUS}>
                    <h3>{f.q}</h3>
                    <ChevronDown size={20} strokeWidth={2} aria-hidden="true" />
                  </summary>
                  <p><Answer a={f.a} link={f.link} /></p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 13. Closing call to action (dark): the AI page's. */}
        <section className="section ai-close" aria-labelledby="close-heading">
          <div className="container" data-reveal="">
            {header({
              id: 'close-heading',
              title: 'See what Claude does with your own customers.',
              subtitle: 'Connect it during the trial and ask it something real.',
              className: 'mb-0',
            })}
            <div className="ai-cta-row ai-cta-row--center">
              <AddToClaudeCta />
              <TrialCta theme={theme} />
            </div>
            <ListedLine onOpen={openDialog} className="claude-listed--center" />
            <p className="claude-close-from">
              With the Claude connection, plans start at {VISION_FROM} a month, billed yearly. Free for {TRIAL_DAYS} days, no credit card.
            </p>
            <p className="hero-fine claude-close-fine">The trial includes everything, and your data exports as CSV any time.</p>
          </div>
        </section>
      </main>
      <Footer />
      <AddToClaudeDialog ref={dialogRef} />
    </div>
  );
}
