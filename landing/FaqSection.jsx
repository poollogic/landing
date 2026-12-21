import React, { useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import { BRACKETS } from '../pricingPlans.js';
import './faq.css';

// The homepage FAQ. Every answer is confirmed against the app (October 2026).
// Pricing and fees are left out on purpose until the new plans are live. The
// same list feeds the homepage's FAQPage data, written into its pre-rendered
// <head> (entry-server.jsx), so crawlers that don't run scripts get it too.
// An item's `a` is its answer as plain text (the structured data); `node`, when there is one, is the same
// words with a link in them, for the page.

// The lowest price: Insight, up to 50 active customers, billed yearly, worked out as /pricing does (a year
// costs 9 months' price, shown per month), and the same plan month to month, from the same list
// (pricingPlans.js). Both are said (the owner's brief, 2026-12-08), as the structured data and llms.txt do.
const LOWEST = `$${(Math.round(BRACKETS[0][1] * 75) / 100).toFixed(2)}`;
const MONTHLY = `$${BRACKETS[0][1]}`;

export const FAQS = [
  {
    q: 'How much does Poolnautics cost?',
    a: `Plans start at ${LOWEST} a month billed yearly, or ${MONTHLY} month to month, for up to 50 active customers, with unlimited technicians on every plan. Your price depends on how many active customers you have. See pricing for your exact rate.`,
    node: <>Plans start at {LOWEST} a month billed yearly, or {MONTHLY} month to month, for up to 50 active customers, with unlimited technicians on every plan. Your price depends on how many active customers you have. <a className="home-inline" href="/pricing">See pricing</a> for your exact rate.</>,
  },
  {
    q: 'How long does it take to switch?',
    a: 'Migration is free, and we can import your customers for you. If you’d rather do it yourself, a typical customer list imports in a couple of minutes. Exports from Jobber and QuickBooks are recognized automatically; files from Skimmer, Pool Brain, Pooltrackr or any spreadsheet work too: Poolnautics suggests a match for each column and you confirm it. You set prices, billing cycles and the first invoice date as you import, and invoices go out automatically on the date you choose.',
  },
  {
    q: 'What comes over when I import?',
    a: 'Customers and their contact details, service and billing addresses, pool and equipment details, price and billing cycle, and the next invoice date. Routes come over too: technician, service day, stop order, and weekly or every-other-week service. Service history, balances and saved cards don’t.',
  },
  {
    q: 'Can you set it up for me?',
    a: 'Yes, on every plan. Send us a spreadsheet, a PDF or photos of your route sheets (up to 20 files) and our team loads it in for you.',
  },
  {
    q: 'Is there a free trial? Do I need a credit card?',
    a: 'Yes: 30 days with everything in Vision and unlimited technicians, and they don’t start until you add your first customer. No credit card required.',
  },
  {
    q: 'Is there a contract or a setup fee?',
    a: 'Neither. Cancel any time from Settings › Plan, and your plan runs to the end of the period you’ve paid for. Every plan can export customers, invoices, payments, a tax summary and routes as CSV files.',
  },
  {
    q: 'Who processes payments?',
    a: 'Stripe. Each company has its own Stripe account, and payouts go straight to it.',
  },
  {
    q: 'What happens when an autopay payment fails?',
    a: 'Poolnautics retries once, 2 days later, unless the card was expired, lost or stolen. The customer is emailed both times. If the retry fails too, autopay switches off for that customer, you’re told, and the payment shows under “Payments to fix” on your dashboard.',
  },
  {
    q: 'Can I pass card fees on to customers?',
    a: 'Yes, on Insight and Vision. You set the surcharge, up to 3% and lower where state law requires it (2% in Colorado and Oklahoma, 2.9% in New York and New Jersey). It’s switched off where card fees aren’t allowed: Connecticut, Massachusetts, Maine, Puerto Rico and California. Poolnautics takes credit cards only; customers with a debit card pay by bank transfer (ACH).',
  },
  {
    q: 'Does it chase late payments?',
    a: 'Yes. Overdue reminders are automatic on every plan, starting the day after an invoice is due. You can also have late fees added automatically after a grace period, never twice. On Vision, Poolnautics can pause service for overdue accounts, with a warning to the customer 3 days before. Service doesn’t restart by itself: you’re told when they pay, and you resume them when you’re ready.',
  },
  {
    // Checked in the web app (origin/main 5a7a89cc, 2026-12-08): Optimize starts at the technician's start
    // address or a stop and ends wherever is quickest, back at the start or at a chosen stop; the new order
    // shows on the map until Apply or Discard; on every plan.
    q: 'Does Poolnautics optimize routes?',
    a: 'Yes. Choose where each tech’s day starts and ends, at their home address or at any pool, and Poolnautics puts every stop in between in the most efficient order. You review the new order before it is applied.',
  },
  {
    q: 'Does the technician app work without signal?',
    a: 'Yes, on Insight and Vision. Techs can fill in the whole service report offline, including readings, chemicals, tasks and photos, mark the stop done, and report a problem or a quick repair. Everything sends when the signal comes back, and the route for yesterday and the next 7 days is downloaded ahead of time.',
  },
  {
    q: 'Can I bill customers for chemicals?',
    a: 'Yes, on every plan. Turn on “Charge chemicals” for a customer and their next regular invoice gets a Chemicals line: the chemical cost of their visits plus your own markup.',
  },
  {
    q: 'Can customers see their payment history?',
    a: 'Yes, with no login needed. Every invoice link shows the customer’s balance, open invoices and full payment history, with a receipt for each payment.',
  },
  {
    q: 'Can I text my customers?',
    a: 'Yes, on Vision, from your own business number through Quo, Twilio, Telnyx or Dialpad. That covers bulk texts and automatic texts, like replying to a new lead.',
  },
  {
    q: 'How does selling a route work?',
    a: 'Send the customers to the buyer’s Poolnautics account and give them the 8-character transfer code, which works for 7 days. They get each customer’s details, equipment, notes, price, service days and every visit report. Billing history, saved cards, bank accounts and photos stay with you.',
  },
];

/**
 * The FAQ layout: header on the left, questions on the right. Defaults are the
 * homepage's; /pricing passes its own items, title and background. Only the
 * homepage publishes the questions as Google FAQ data. align="center" stacks it:
 * the header centred over the questions (/pool-service-billing; faq.css .fq--center).
 * An item's optional `more` shows on its own line under the answer (a link).
 */
export default function FaqSection({
  items = FAQS,
  id = 'faq',
  eyebrow = 'FAQ',
  title = 'Questions, answered.',
  subtitle = <>Can’t find yours? <a href="/contact">Ask us anything</a>.</>,
  background,
  structuredData = true,
  // The homepage colours the eyebrow and subhead from its tokens (home-roles.css); /pricing keeps these.
  headColors = true,
  align = 'left',
}) {
  // Google's FAQ data, matching the questions on the page, only while it shows.
  useEffect(() => {
    if (!structuredData) return undefined;
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'faq-ld';
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [items, structuredData]);

  return (
    <section id={id} className={`fq section${align === 'center' ? ' fq--center' : ''}`} style={background ? { background } : undefined} aria-labelledby={`${id}-heading`}>
      <div className="fq-inner container">
        <div className="fq-intro">
          {/* The grid's gap separates header and questions, so no header margin. */}
          <SectionHeader
            align={align}
            className="mb-0"
            id={`${id}-heading`}
            eyebrow={eyebrow}
            title={title}
            subtitle={subtitle}
            eyebrowClassName={headColors ? 'text-[#86868b]' : ''}
            titleClassName="text-[#1d1d1f]"
            subtitleClassName={headColors ? 'fq-sub text-[#6e6e73]' : 'fq-sub'}
          />
        </div>
        <div className="fq-list">
          {items.map((f, i) => (
            <details key={f.q} className="fq-item" open={i === 0}>
              <summary>
                <span>{f.q}</span>
                <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
              </summary>
              <p>{f.node ?? f.a}{f.more && <><br /><span className="fq-more">{f.more}</span></>}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
