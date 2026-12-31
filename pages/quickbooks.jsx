import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Bell, Check as CheckIcon, CopyCheck, RefreshCw, Users } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/partners/partners.css';
import '../landing/questions.css';
import '../landing/explore.css';
import '../landing/quickbooks-page/quickbooks-page.css';
import { ctaHref } from '../landing/onboarding.js';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';
import { INTUIT_TRADEMARK_NOTICE } from '../landing/quickbooksSync.js';
import { QUICKBOOKS_PATH, QUICKBOOKS_TITLE, QUICKBOOKS_DESCRIPTION } from '../landing/quickbooks-page/quickbooksMeta.js';
// Intuit's own QuickBooks logo (landing/brands/quickbooks-logo.webp, the billing page's), unaltered.
import quickbooksLogo from '../landing/brands/quickbooks-logo.webp';

// /pool-service-software-quickbooks-integration: the QuickBooks Online integration, built from the owner's
// spec (quickbooks-page-build-prompt.md, 2026-12-31): its copy word for word, its sections in its order.
// It's drawn with /partners' system (landing/partners/partners.css, every rule under .pt-page: the
// homepage's type roles, section spacing, slate colours, cards, buttons, FAQ rows, light hero, browser
// window and closing card), the homepage's "Seven questions" rows (questions.css) and a light version of
// its "hands-on or hands-off" link grid (explore.css). What's new here is in quickbooks-page.css (.qb-*).
// No eyebrows anywhere (the spec). The ® is in the H1 only. The sample names and amounts are the spec's
// and agree across sections ($200.52 invoice, $1,203.74 payout). Pre-rendered (entry-server.jsx), so no
// window or document while rendering.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${QUICKBOOKS_PATH}`;

// ───────── shared bits ─────────

const SectionHead = ({ id, title, sub, center = true }) => (
  <div className={center ? 'pt-head' : 'pt-head pt-head--left'}>
    <h2 id={id} className="section-title">{title}</h2>
    {sub && <p className="section-sub">{sub}</p>}
  </div>
);

// The homepage's primary button, to the trial (onboarding.js).
const TrialButton = () => {
  const theme = usePreviewTheme();
  return (
    <a href={ctaHref(theme)} className="hero-cta">
      <span className="hero-cta-label">Start free trial</span>
      <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
};
const PricingButton = () => <a href="/pricing" className="cta-secondary pt-ghost">See pricing</a>;

const Tick = ({ size = 18 }) => <CheckIcon size={size} strokeWidth={2.5} aria-hidden="true" />;

// A bold title over a line, between dividers (Stripe payouts, sales tax, already on QuickBooks).
const Points = ({ items }) => (
  <ul className="qb-points" role="list">
    {items.map(([title, text]) => (
      <li key={title}>
        <h3 className="qb-point-t">{title}</h3>
        <p className="qb-point-d">{text}</p>
      </li>
    ))}
  </ul>
);

// ───────── 1. hero ─────────

const Hero = () => (
  <section className="pt-hero qb-hero" aria-labelledby="qb-title">
    <div className="container">
      <div className="pt-hero-grid">
        <div className="pt-hero-text">
          <h1 id="qb-title">Pool service software with QuickBooks<sup className="qb-reg">®</sup> Online integration</h1>
          <p className="pt-hero-intro">
            Connect once. Your customers, invoices, payments, refunds and Stripe payouts go into your books on their own, <strong>matching Poolnautics to the cent</strong>.
          </p>
          <div className="pt-actions pt-hero-actions">
            <TrialButton />
            <PricingButton />
          </div>
          <ul className="pt-hero-checks">
            <li><Tick />Included on Insight and Vision. No add-on fee.</li>
            <li><Tick />An admin sets it up in a few minutes</li>
          </ul>
        </div>
        <SyncWindow />
      </div>
    </div>
  </section>
);

// The Poolnautics QuickBooks Online page, simplified, with the spec's sample data. A picture: one image to
// assistive tech, nothing in it reachable by keyboard; "Sync now" still answers a mouse. It's drawn
// finished (every row Sent), on the server and on first render; then, and on each Sync now, it plays the
// sync: every row Waiting, then one at a time Sending and Sent, "Last sync" reading "Syncing…" and the
// count climbing to 5 of 5. Reduced motion keeps the finished state. Each row's pill sits in a fixed
// column, so the words changing move nothing.
const SAMPLE_ROWS = [
  ['Dana Whitfield', 'Customer, matched by email', null],
  ['Invoice 1042', 'With its sales tax', '$200.52'],
  ['Card payment', 'Applied to invoice 1042', '$200.52'],
  ['Partial refund', 'Sent as a refund receipt', '$45.00'],
  ['Stripe payout', 'One deposit, after Stripe’s fees', '$1,203.74'],
];
const ROW_COUNT = SAMPLE_ROWS.length;
const DONE = ROW_COUNT * 2; // step: row i is Sending at 2i + 1 and Sent from 2i + 2
const FIRST_MS = 450; // everything Waiting, before the first row starts
const SENDING_MS = 520; // a row Sending
const NEXT_MS = 180; // Sent, before the next row starts

const statusOf = (i, step) => (step >= 2 * i + 2 ? 'sent' : step === 2 * i + 1 ? 'sending' : 'waiting');
const STATUS_LABEL = { waiting: 'Waiting', sending: 'Sending', sent: 'Sent' };

function useSyncPlay() {
  const [step, setStep] = useState(DONE);
  const timer = useRef(0);
  const play = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { clearTimeout(timer.current); setStep(DONE); return; }
    clearTimeout(timer.current);
    setStep(0);
    const tick = (s) => {
      if (s >= DONE) return;
      const wait = s === 0 ? FIRST_MS : s % 2 === 1 ? SENDING_MS : NEXT_MS;
      timer.current = setTimeout(() => { setStep(s + 1); tick(s + 1); }, wait);
    };
    tick(0);
  }, []);
  useEffect(() => { play(); return () => clearTimeout(timer.current); }, [play]);
  return [step, play];
}

const WINDOW_LABEL = 'Poolnautics QuickBooks Online settings showing a customer, invoice, payment, refund and Stripe payout sent to QuickBooks.';

const SyncWindow = () => {
  const [step, play] = useSyncPlay();
  const running = step < DONE;
  const sent = Math.floor(step / 2);
  return (
    <div className="pt-portal-fig qb-window-fig">
      <div className="pt-portal qb-window" role="img" aria-label={WINDOW_LABEL}>
        <div className="pt-portal-bar" aria-hidden="true">
          <span className="pt-portal-dots"><i /><i /><i /></span>
          <span className="pt-portal-url">app.poolnautics.app</span>
        </div>
        <div className="pt-portal-body" aria-hidden="true">
          <div className="qb-win-head">
            <span className="qb-win-title">QuickBooks Online</span>
            <span className="qb-pill qb-pill--sent qb-win-connected">Connected</span>
            <button type="button" tabIndex={-1} className="qb-win-sync" onClick={play}>
              <RefreshCw size={13} strokeWidth={2.2} className={running ? 'is-spinning' : undefined} aria-hidden="true" />
              Sync now
            </button>
          </div>
          <div className="pt-portal-card qb-win-strip">
            <span className="qb-win-cell qb-win-logo">
              <img src={quickbooksLogo} width={234} height={60} alt="" fetchpriority="high" decoding="async" />
            </span>
            <span className="qb-win-cell"><span>Last sync</span><b>{running ? 'Syncing…' : 'Just now'}</b></span>
            <span className="qb-win-cell"><span>Next sync</span><b>Tonight</b></span>
            <span className="qb-win-cell"><span>Sent</span><b>{sent} of {ROW_COUNT}</b></span>
          </div>
          <div className="pt-portal-card pt-portal-list qb-win-list">
            <span className="pt-portal-label">Sent to your books</span>
            {SAMPLE_ROWS.map(([title, detail, amount], i) => {
              const status = statusOf(i, step);
              return (
                <div key={title} className="pt-portal-co">
                  <span className="pt-portal-co-who">
                    <span className="pt-portal-co-name">{title}</span>
                    <span className="pt-portal-co-detail">{detail}</span>
                  </span>
                  <span className={`pt-portal-pill qb-pill qb-pill--${status}`}>{STATUS_LABEL[status]}</span>
                  <span className="pt-portal-amount">{amount}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ───────── 2. how it works ─────────

const FACTS = [
  ['Works with', 'QuickBooks Online', 'Simple Start, Essentials, Plus or Advanced, for US companies. Not QuickBooks Desktop.'],
  ['Direction', 'One way', 'From Poolnautics to QuickBooks. Poolnautics is the record.'],
  ['Timing', 'Every night', 'And any time you press Sync now.'],
  ['Cost', 'Included', 'On both plans, Insight and Vision. No add-on fee.'],
];

const HowItWorks = () => (
  <section className="pt-grey" aria-labelledby="qb-how">
    <div className="container">
      <SectionHead
        id="qb-how"
        title="How Poolnautics works with QuickBooks Online"
        sub="Poolnautics is pool service software: a dashboard the office runs the company from and an app technicians use at every stop. Its QuickBooks Online integration sends your customers, invoices, payments, refunds and Stripe payouts into your books every night, so nobody types them in twice."
      />
      <dl className="qb-facts">
        {FACTS.map(([label, value, detail]) => (
          <div key={label} className="qb-fact">
            <dt className="qb-fact-k">{label}</dt>
            <dd className="qb-fact-v">{value}</dd>
            <dd className="qb-fact-d">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

// ───────── 3. an invoice's way into QuickBooks ─────────

const TIMELINE = [
  ['In Poolnautics', 'You issue the invoice', 'Nothing changes in how you bill your customers.'],
  ['That night', 'It’s in your books', 'The invoice goes to QuickBooks with every line and the same sales tax. A new customer is added along with it.'],
  ['After they pay', 'The payment is applied', 'At the next sync, QuickBooks shows the invoice paid. The money waits in Undeposited Funds, the account for money you’ve received but not yet deposited.'],
  ['At payout, if you turn it on', 'The deposit matches your bank', 'Stripe’s payout is recorded as one deposit, with Stripe’s fees as an expense.'],
];

const Timeline = () => (
  <section aria-labelledby="qb-follow">
    <div className="container">
      <SectionHead
        id="qb-follow"
        center={false}
        title="Follow a pool service invoice into QuickBooks Online"
        sub="You bill the way you always do. Here’s what happens next, without anyone touching your books."
      />
      <ol className="qb-timeline" role="list">
        {TIMELINE.map(([label, title, text]) => (
          <li key={title} className="qb-tl-step">
            <span className="qb-tl-dot" aria-hidden="true" />
            <p className="pt-label qb-tl-label">{label}</p>
            <h3 className="pt-card-title">{title}</h3>
            <p className="pt-body">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

// ───────── 4. what syncs: tabs ─────────

const SYNC_TABS = [
  {
    id: 'customers', name: 'Customers', intro: 'Sent when their first invoice goes.',
    rows: [
      ['Already there', 'Matched by email, then by name and address, so nobody is doubled. Customers who share an email, like a property manager’s accounts, each stay their own.'],
      ['New', 'Created with their name, company, email, phone, billing address and service address.'],
      ['Details change', 'Changes you make in Poolnautics go across with their next invoice.'],
    ],
  },
  {
    id: 'invoices', name: 'Invoices', intro: 'Every invoice, once it’s issued.',
    rows: [
      ['What’s on it', 'Number, date, due date, every line with its quantity and price, discount, credits, late fee, the card processing fee when the customer’s card paid that invoice, and the same sales tax.'],
      ['Edited later', 'The invoice is updated in QuickBooks to match.'],
      ['Paying it', 'QuickBooks’ own pay links are turned off on these invoices, so customers keep paying through Poolnautics.'],
    ],
  },
  {
    id: 'payments', name: 'Payments', intro: 'Card, bank (ACH), check, cash and part payments.',
    rows: [
      ['Applied for you', 'Each payment goes against its own invoice, so QuickBooks shows what’s paid and what’s still open.'],
      ['Where it waits', 'In Undeposited Funds, the QuickBooks account that holds money you’ve received until its payout is recorded.'],
      ['Voided later', 'Removed in QuickBooks. If it’s already in a bank deposit there, QuickBooks won’t allow that, so it stays and Poolnautics tells you what to do.'],
    ],
  },
  {
    id: 'refunds', name: 'Refunds', intro: 'Sent as refund receipts, QuickBooks’ record of money you gave back.',
    rows: [
      ['Sales tax', 'Each refund gives back its share of the tax.'],
      ['Partial refunds', 'They count too, and so does every refund when there are several.'],
      ['Chargebacks', 'The payment stays in QuickBooks. With Stripe payouts turned on, the money the bank takes back (and returns, if you win) is a line on that payout’s deposit. Without them, a chargeback you lose becomes a refund receipt.'],
    ],
  },
  {
    id: 'payouts', name: 'Stripe payouts', intro: 'Optional. Each payout goes in as one deposit.',
    rows: [
      ['The deposit', 'Into the bank account you choose, for the exact amount that reached your bank.'],
      ['Stripe’s fees', 'An expense line on that deposit, booked to the account you choose.'],
      ['Your bank feed', 'The deposit matches the transaction your bank shows.'],
    ],
  },
];

// Real tabs: the arrow keys (either axis), Home and End move between them and select; Tab goes on into
// the panel. Every panel is in the page (the ones not chosen are hidden), so all of it is in the HTML.
const WhatSyncs = () => {
  const [tab, setTab] = useState(0);
  const tabs = useRef([]);
  const go = (i) => {
    const next = (i + SYNC_TABS.length) % SYNC_TABS.length;
    setTab(next);
    tabs.current[next]?.focus();
  };
  const onKey = (e) => {
    const keys = { ArrowDown: tab + 1, ArrowRight: tab + 1, ArrowUp: tab - 1, ArrowLeft: tab - 1, Home: 0, End: SYNC_TABS.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key]);
  };
  return (
    <section className="pt-grey" aria-labelledby="qb-what">
      <div className="container">
        <SectionHead
          id="qb-what"
          title="What goes into QuickBooks Online"
          sub="You keep working in Poolnautics. These five things show up in your books without anyone typing them again."
        />
        <div className="qb-tabs">
          <div className="qb-tablist" role="tablist" aria-label="What syncs" aria-orientation="vertical" onKeyDown={onKey}>
            {SYNC_TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`qb-tab-${t.id}`}
                aria-selected={tab === i}
                aria-controls={`qb-panel-${t.id}`}
                tabIndex={tab === i ? 0 : -1}
                className={tab === i ? 'qb-tab is-on' : 'qb-tab'}
                onClick={() => setTab(i)}
              >
                {t.name}
              </button>
            ))}
          </div>
          {SYNC_TABS.map((t, i) => (
            <div
              key={t.id}
              role="tabpanel"
              id={`qb-panel-${t.id}`}
              aria-labelledby={`qb-tab-${t.id}`}
              tabIndex={0}
              hidden={tab !== i}
              className="qb-panel"
            >
              <h3 className="pt-card-title">{t.name}</h3>
              <p className="qb-panel-intro">{t.intro}</p>
              <dl className="qb-panel-rows">
                {t.rows.map(([k, v]) => (
                  <div key={k} className="qb-panel-row">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ───────── 5. Stripe payouts ─────────

const Ledger = ({ caption, rows, dark = false, children }) => (
  <div className={dark ? 'qb-ledger qb-ledger--dark' : 'qb-ledger'}>
    <p className="qb-ledger-cap">{caption}</p>
    <dl className="qb-ledger-rows">
      {rows.map(([label, amount, note, total]) => (
        <div key={label} className={total ? 'qb-ledger-row is-total' : 'qb-ledger-row'}>
          <dt>{label}{note && <small>{note}</small>}</dt>
          <dd className="pt-num">{amount}</dd>
        </div>
      ))}
    </dl>
    {children}
  </div>
);

const Payouts = () => (
  <section aria-labelledby="qb-payouts">
    <div className="container">
      <div className="pt-split qb-split">
        <div>
          <SectionHead
            id="qb-payouts"
            center={false}
            title="Stripe deposits that match your bank"
            sub="Stripe takes its fee before the money reaches you, so the deposit is never the total your customers paid. Poolnautics records both sides."
          />
          <Points
            items={[
              ['One payout, one deposit', 'For the exact amount that landed in your bank account.'],
              ['Fees booked as an expense', 'To the expense account you choose, so nothing is left to explain.'],
            ]}
          />
        </div>
        <Ledger
          caption="Example payout"
          rows={[
            ['Customer payments', '$1,240.00'],
            ['Stripe’s processing fees', '−$36.26'],
            ['Deposit in QuickBooks', '$1,203.74', null, true],
          ]}
        >
          <p className="qb-ledger-bank"><Tick size={16} />Your bank shows <b className="pt-num">$1,203.74</b></p>
        </Ledger>
      </div>
    </div>
  </section>
);

// ───────── 6. sales tax (the page's one dark section) ─────────

const SalesTax = () => (
  <section className="qb-dark" aria-labelledby="qb-tax">
    <div className="container">
      <div className="pt-split qb-split qb-split--tax">
        <Ledger
          dark
          caption="Example invoice, 10% off everything, 7% sales tax"
          rows={[
            ['Monthly pool service', '$180.00', 'Not taxed'],
            ['Pump seal', '$40.00', 'Taxed'],
            ['Discount, untaxed part', '−$18.00'],
            ['Discount, taxable part', '−$4.00'],
            ['Sales tax on $36.00', '$2.52'],
            ['Total in both places', '$200.52', null, true],
          ]}
        />
        <div>
          <SectionHead
            id="qb-tax"
            center={false}
            title="The sales tax you charged is the sales tax in your books"
            sub="QuickBooks keeps the tax from your Poolnautics invoice. It doesn’t work it out again."
          />
          <Points
            items={[
              ['Taxable sales match too', 'A discount or credit that covers taxed and untaxed items is split into its taxable part and the rest.'],
              ['Works with your tax setup', 'Use QuickBooks’ Automated Sales Tax or your own rates. If you charge sales tax, it has to be turned on in QuickBooks, and Poolnautics tells you if it isn’t.'],
              ['Filing stays with you', 'Poolnautics sends the records. You or your accountant still file the return.'],
            ]}
          />
          <div className="pt-actions qb-actions-left">
            <TrialButton />
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ───────── 7. safeguards ─────────

const SAFEGUARDS = [
  [Users, 'Customers are matched first', 'Before creating a customer, Poolnautics looks in QuickBooks by email, then by name and address. Each customer is created once.'],
  [CopyCheck, 'A repeated send is recognized', 'Every record is tracked, and QuickBooks recognizes a repeat, so a dropped connection doesn’t send anything twice.'],
  [RefreshCw, 'It keeps trying', 'If QuickBooks is down, Poolnautics retries on its own for about a week.'],
  [Bell, 'You’re told what’s stuck', 'Anything that still can’t go is listed on the QuickBooks page with the reason, shows at the top of your dashboard, and the notification bell tells you.'],
];

const Safeguards = () => (
  <section aria-labelledby="qb-safe">
    <div className="container">
      <SectionHead
        id="qb-safe"
        center={false}
        title="Nothing doubled, nothing lost"
        sub="The first things a bookkeeper asks about any sync, and how this one handles them."
      />
      <ul className="qb-safe-grid" role="list">
        {SAFEGUARDS.map(([Icon, title, text]) => (
          <li key={title} className="pt-card qb-safe-card">
            <span className="pt-icon qb-safe-icon" aria-hidden="true"><Icon size={18} strokeWidth={2} /></span>
            <div>
              <h3 className="pt-card-title">{title}</h3>
              <p className="pt-body">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

// ───────── 8. who does what ─────────

const SENT = <span className="pt-portal-pill qb-pill qb-pill--sent">Sent to QuickBooks</span>;

const WhoDoesWhat = () => (
  <section className="pt-grey" aria-labelledby="qb-who">
    <div className="container">
      <SectionHead
        id="qb-who"
        title="Do you still need QuickBooks with pool service software?"
        sub="Yes. Poolnautics runs the work and the billing. QuickBooks Online stays your accounting system, and the sync keeps your books up to date."
      />
      <div className="qb-who">
        <div className="pt-card qb-who-card">
          <h3 className="pt-card-title">Runs in Poolnautics</h3>
          <ul className="qb-who-list" role="list">
            <li><span>Customers</span>{SENT}</li>
            <li><span>Invoices and billing</span>{SENT}</li>
            <li><span>Payments and refunds</span>{SENT}</li>
            <li><span>Routes, work orders and service reports</span></li>
          </ul>
        </div>
        <div className="qb-who-arrow">
          <ArrowRight size={22} strokeWidth={2} aria-hidden="true" />
          <span>One way</span>
        </div>
        <div className="pt-card qb-who-card">
          <h3 className="pt-card-title">Stays in QuickBooks Online</h3>
          <ul className="qb-who-list" role="list">
            <li><span>Expenses and bills</span></li>
            <li><span>Payroll</span></li>
            <li><span>Filing your sales tax return</span></li>
          </ul>
        </div>
      </div>
    </div>
  </section>
);

// ───────── 9. setup ─────────

const SETUP = [
  ['Connect', 'In Settings, open Integrations, then QuickBooks Online. Sign in on Intuit’s own page as an admin of your QuickBooks company, and choose the company. Nothing is sent yet.'],
  ['Pick a start date', 'Invoices issued from that date go. Anything earlier is left alone. You’ll see how many invoices that date will send.'],
  ['Choose where things go', 'The product or service your invoices are booked to, which sets the income account. Your sales tax rate, if you don’t use Automated Sales Tax. If you want payouts too, a bank account and an expense account for Stripe’s fees.'],
  ['Press Start sending', 'The first catch-up runs while the page is open. After that it runs every night.'],
];

const Setup = () => (
  <section aria-labelledby="qb-setup">
    <div className="container">
      <SectionHead
        id="qb-setup"
        center={false}
        title="Connect QuickBooks Online in a few minutes"
        sub="Works with Simple Start, Essentials, Plus and Advanced, for US companies."
      />
      <ol className="qb-steps" role="list">
        {SETUP.map(([title, text], i) => (
          <li key={title} className="qb-step">
            <p className="pt-label qb-step-n">Step {i + 1}</p>
            <h3 className="pt-card-title">{title}</h3>
            <p className="pt-body">{text}</p>
          </li>
        ))}
      </ol>
      <div className="pt-actions qb-actions-left">
        <TrialButton />
      </div>
    </div>
  </section>
);

// ───────── 10. already on QuickBooks ─────────

const AlreadyOnQuickBooks = () => (
  <section className="pt-grey" aria-labelledby="qb-already">
    <div className="container">
      <div className="pt-split qb-split qb-split--top">
        <div>
          <SectionHead
            id="qb-already"
            center={false}
            title="Already keep your books in QuickBooks Online?"
            sub="You can switch pool service software without redoing your books or doubling what’s already in them."
          />
          <p className="qb-more">
            <a href="/switch-pool-service-software">See how switching works<span aria-hidden="true"> →</span></a>
          </p>
        </div>
        <Points
          items={[
            ['Bring your customer list', 'Poolnautics’ customer import reads a QuickBooks customer export as it is.'],
            ['Pick a start date', 'Choose one after the last invoice you entered yourself. Nothing earlier is sent or changed.'],
            ['Invoices already there are linked', 'If QuickBooks has an invoice with the same number, total and customer, it’s linked instead of sent again.'],
            ['Then stop entering invoices', 'From your start date, Poolnautics sends them.'],
          ]}
        />
      </div>
    </div>
  </section>
);

// ───────── 11. what doesn't sync ─────────

const NOT_SYNCED = [
  ['Anything from QuickBooks', 'It’s one way. Expenses, bills and edits made in QuickBooks don’t come back into Poolnautics.'],
  ['Field and office records', 'Quotes and estimates, work orders, routes, service reports, technicians and their time, chemicals used, payroll, mileage, attachments and PDFs.'],
  ['Your products and services list', 'Every line is booked to the one QuickBooks product or service you choose, so all income goes to one income account. Separate accounts per item aren’t available yet.'],
  ['Credit memos', 'That’s an invoice that comes to less than $0. The QuickBooks page lists them for you to enter yourself.'],
  ['Classes, locations and other currencies', 'US dollars only.'],
  ['Anything before your start date', 'Older invoices are never sent or changed.'],
];

const NotSynced = () => (
  <section aria-labelledby="qb-not">
    <div className="container">
      <SectionHead
        id="qb-not"
        center={false}
        title="What doesn’t sync to QuickBooks Online"
        sub="Better to know before you switch, so here’s the full list."
      />
      <ul className="qb-not" role="list">
        {NOT_SYNCED.map(([title, text]) => (
          <li key={title}>
            <h3 className="qb-point-t">{title}</h3>
            <p className="qb-point-d">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

// ───────── 12. what to look for: the homepage's "Seven questions" rows ─────────

const LOOK_FOR = [
  ['Does it sync one way or both ways?', 'One way.', 'Poolnautics is the record, and changes made in QuickBooks don’t come back. Make your edits in Poolnautics.'],
  ['Will the sales tax match?', 'Yes, to the cent.', 'QuickBooks keeps the tax Poolnautics charged rather than working it out again.'],
  ['Will deposits match my bank feed?', 'Yes, with Stripe payouts turned on.', 'Each payout is one deposit for the exact amount that reached your bank, with Stripe’s fees as an expense line.'],
  ['What happens when a sync fails?', 'It retries, then tells you.', 'Poolnautics keeps trying for about a week. Anything that still can’t go is listed with the reason.'],
];

const LookFor = () => (
  <section className="pt-grey" aria-labelledby="qb-look">
    <div className="container qb-look">
      <SectionHead
        id="qb-look"
        title="What to look for in a pool software QuickBooks integration"
        sub="Four questions to ask any pool service software, including us."
      />
      <ol className="qa-list" role="list">
        {LOOK_FOR.map(([q, lead, body]) => (
          <li key={q} className="qa-item">
            <h3 className="qa-q">{q}</h3>
            <p className="qa-a"><strong className="qa-lead">{lead}</strong> {body}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

// ───────── 13. FAQ: four groups, word for word on the page and in the FAQPage JSON-LD ─────────

export const FAQ_GROUPS = [
  ['Getting started', [
    ['What does it cost?', 'It’s included on both plans, Insight and Vision.'],
    ['Does it work with QuickBooks Desktop?', 'No, only QuickBooks Online. Desktop would need software installed on a Windows computer.'],
    ['Does it work outside the US?', 'Not yet. It’s for US QuickBooks Online companies, because other countries’ QuickBooks handles sales tax differently.'],
    ['Who can set it up?', 'An admin in Poolnautics, signing in with a QuickBooks login that’s an admin of the QuickBooks company. Office managers can see how it’s going.'],
    ['Can I connect more than one QuickBooks company?', 'One QuickBooks Online company per Poolnautics account, and each QuickBooks company connects to only one Poolnautics account.'],
    ['Can I bring my QuickBooks customer list over when I switch?', 'Yes, separately from the sync. Poolnautics’ customer import reads a QuickBooks customer export as it is.'],
  ]],
  ['Avoiding duplicates', [
    ['I’ve been entering invoices in QuickBooks myself. Will they be doubled?', 'Pick a start date after the last one you entered and nothing earlier is touched. If QuickBooks already has an invoice with the same number, total and customer, it’s linked instead of sent again, and if QuickBooks shows it paid, its payment isn’t sent twice. If the number is the same but the total is different, it’s held and shown to you to sort out.'],
    ['Should I stop entering invoices in QuickBooks?', 'Yes, from your start date. Poolnautics sends them.'],
    ['Will it create duplicate customers?', 'No. Before creating a customer it looks in QuickBooks by email, then by name. A customer with the same name only counts as the same person when their email and street don’t say otherwise. A different person with the same name gets their street added to their name in QuickBooks. Customers who share an email, like a property manager’s accounts, each stay their own. Each customer is created once.'],
    ['Can anything be sent twice if the internet drops or QuickBooks is down?', 'No. Every record is tracked, and QuickBooks recognizes a repeated send. If QuickBooks is down, Poolnautics keeps retrying on its own for about a week. Anything that still can’t go is listed on the QuickBooks page with the reason, shows at the top of your dashboard, and the notification bell tells you.'],
  ]],
  ['Invoices and payments', [
    ['How often does it sync?', 'Every night, and any time you press Sync now.'],
    ['What if I edit an invoice after it’s been sent?', 'QuickBooks is updated to match, usually that night. Make your changes in Poolnautics: an edit made only in QuickBooks is replaced the next time that invoice changes in Poolnautics.'],
    ['What happens when I cancel an invoice?', 'It’s voided in QuickBooks, after any payments on it are taken off. QuickBooks keeps it as a voided $0 invoice, so your records show what happened. The same goes for an invoice moved back to draft or folded into a monthly invoice. If its payment is already in a bank deposit in QuickBooks, QuickBooks won’t let it be taken off, so Poolnautics leaves the invoice as it is and tells you what to do there.'],
    ['How are refunds handled?', 'Each refund, full or partial, becomes a refund receipt in QuickBooks with its share of the sales tax given back. A chargeback doesn’t change the payment in QuickBooks: with Stripe payouts turned on, the money the bank takes back, and returns if you win, is a line on that payout’s deposit. Without them, a chargeback you lose becomes a refund receipt.'],
    ['How do card processing fees show up?', 'When a customer’s card paid one invoice with a card fee, the fee is a line on that QuickBooks invoice, so it matches their receipt. With Stripe payouts turned on, a fee on a payment that covered several invoices is on the payout’s deposit instead, as card fees paid by customers. Stripe’s own fees appear on each payout’s deposit as an expense, so the deposit equals what reached your bank.'],
    ['What about a Stripe payout that includes payments from before my start date?', 'It’s held and shown to you. Record that one deposit in QuickBooks yourself, then mark it as recorded.'],
    ['Can my customers pay through QuickBooks?', 'Not on these invoices. QuickBooks’ pay links are turned off, so every payment comes through Poolnautics and nothing is split across two systems.'],
    ['Does it send mileage to QuickBooks?', 'No. QuickBooks doesn’t let other apps add mileage trips.'],
  ]],
  ['Security', [
    ['Is it secure?', 'You sign in on Intuit’s own page, so Poolnautics never sees your QuickBooks password. Poolnautics asks only for access to accounting, not payroll or payments. Its access keys are stored encrypted. You can disconnect at any time, in Poolnautics or in QuickBooks.'],
    ['What happens if I disconnect?', 'Sending stops. Everything already in QuickBooks stays.'],
  ]],
];

const FaqIcon = () => (
  <span className="pt-faq-icon" aria-hidden="true">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
  </span>
);

// /partners' FAQ rows (pt-faq-*), as <details> so every answer is in the HTML and the keyboard opens them.
const Faq = () => (
  <section aria-labelledby="qb-faq">
    <div className="container">
      <SectionHead id="qb-faq" center={false} title="QuickBooks Online integration questions" />
      <div className="qb-faq">
        {FAQ_GROUPS.map(([group, items], g) => (
          <div key={group} className="qb-faq-group" role="group" aria-labelledby={`qb-faq-g${g}`}>
            <h3 id={`qb-faq-g${g}`} className="qb-faq-label">{group}</h3>
            <div className="pt-faq-list">
              {items.map(([q, a]) => (
                <details key={q} className="pt-faq-item qb-faq-item">
                  <summary className="pt-faq-q"><span>{q}</span><FaqIcon /></summary>
                  <p className="pt-faq-a">{a}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ───────── 14. related links: a light version of the homepage's link grid (explore.css) ─────────

const RELATED = [
  ['Billing on autopilot', '/pool-service-billing', 'Invoices go out and cards get charged without you lifting a finger.'],
  ['Routes & scheduling', '/pool-route-software', 'Drag, drop and optimize.'],
  ['Technician app', '/tech-app', 'Service reports nobody has to chase.'],
  ['Switching to Poolnautics', '/switch-pool-service-software', 'Bring your customers over in minutes.'],
  ['AI & automations', '/ai-and-automations', 'Connect Claude, ChatGPT or Grok.'],
  ['Pricing', '/pricing', 'Unlimited technicians on every plan.'],
];

const Related = () => (
  <section className="pt-grey" aria-labelledby="qb-related">
    <div className="container">
      <SectionHead id="qb-related" center={false} title="The rest of your pool service software" />
      <ul className="ex-grid ex-grid--light" role="list">
        {RELATED.map(([title, href, line]) => (
          <li key={href}>
            <a className="ex-link" href={href}>
              <span className="ex-title">{title}<span className="ex-arrow" aria-hidden="true">→</span></span>
              <span className="ex-line">{line}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

// ───────── 15. close ─────────

const Close = () => (
  <section className="pt-close qb-close" aria-labelledby="qb-close">
    <div className="container">
      <div className="pt-close-card">
        <h2 id="qb-close">Stop typing invoices into your books</h2>
        <p className="section-sub">Run your pool company in Poolnautics and let it fill in QuickBooks Online every night.</p>
        <div className="pt-actions">
          <TrialButton />
          <PricingButton />
        </div>
      </div>
      <p className="pt-disclosure">{INTUIT_TRADEMARK_NOTICE}</p>
    </div>
  </section>
);

// ───────── structured data (entry-server.jsx writes it into the pre-rendered <head>) ─────────

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: QUICKBOOKS_TITLE,
    description: QUICKBOOKS_DESCRIPTION,
    inLanguage: 'en-US',
    dateModified: '2026-12-31',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: { '@id': `${ORIGIN}/#software` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'QuickBooks Online integration', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap(([, items]) => items).map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  },
];

export default function QuickBooksPage() {
  return (
    <main className="pt-page qb-page">
      <Hero />
      <HowItWorks />
      <Timeline />
      <WhatSyncs />
      <Payouts />
      <SalesTax />
      <Safeguards />
      <WhoDoesWhat />
      <Setup />
      <AlreadyOnQuickBooks />
      <NotSynced />
      <LookFor />
      <Faq />
      <Related />
      <Close />
    </main>
  );
}
