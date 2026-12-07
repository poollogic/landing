import React from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { headerLight } from './shared.jsx';
import { Wordmark } from '../../components/brand-logo.jsx';
import { SMS_PROVIDERS } from '../../aiFacts.js';

// /ai-and-automations' sections between the automations tabs and "Connect Claude, ChatGPT or Grok" (owner's
// brief, 2026-12-06), in page order: recurring invoices (light grey), ignored invoices (white), then the
// page puts its trial band (dark), then fleet (white), customer texts (light grey) and what it works with
// (white). Each is a .container section on the page's padding (ai.css, "Rework 2026-12-06").

/** A blue gradient circle with a white tick (the primary button's blue). */
const BlueTick = () => (
  <span className="ai-rw-tick" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
);

/* ---------- Recurring invoices ---------- */

const LEGACY = ['Remember it’s billing day.', 'Open the batch, check it, press run.', 'Chase the ones that didn’t go through.'];
const OURS = ['Set the rate and billing day once.', 'Every invoice sends itself on that day.', 'Autopay customers are charged and get a paid receipt.'];

export function RecurringSection({ focus = '' }) {
  return (
    <section id="recurring" className="section ai-light ai-rw-recurring bg-slate-50" data-theme="light" aria-labelledby="recurring-heading">
      <div className="container">
        <div className="ai-rw-rec-grid">
          <div>
            {headerLight({
              align: 'left',
              id: 'recurring-heading',
              title: 'Just here to automate your recurring invoices?',
              subtitle: 'That’s what Poolnautics was built around. There are no billing batches and no “run billing” button. Each customer has a known rate, frequency and invoicing date. Why should you have to remember it every time?',
              className: 'mb-0',
            })}
            <a href="/pool-service-billing" className={`ai-link ai-rw-link ${focus}`}>
              See pool service billing <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
          <div className="ai-rw-compare">
            <div className="ai-rw-card ai-rw-card--legacy">
              <h3 className="ai-rw-card-title">Legacy software</h3>
              <ul className="ai-rw-items">
                {LEGACY.map((t) => (
                  <li key={t}><span className="ai-rw-x" aria-hidden="true"><X size={11} strokeWidth={3} /></span>{t}</li>
                ))}
              </ul>
            </div>
            <div className="ai-rw-card ai-rw-card--ours">
              <h3 className="ai-rw-card-title ai-rw-card-logo">
                <Wordmark height={24} />
                <span className="sr-only">Poolnautics</span>
              </h3>
              <ul className="ai-rw-items">
                {OURS.map((t) => <li key={t}><BlueTick />{t}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Ignored invoices ---------- */

const IGNORED = [
  ['1 day late', 'Reminder goes out', 'By email, automatically.'],
  ['After your wait', 'Late fee is added', 'And the customer is told.'],
  ['Still unpaid', 'Account is paused', 'Service stops until they pay, if you turn that rule on.'],
  ['Only then', 'Now it needs you', 'It’s on your dashboard, with the history.'],
];

export function IgnoredSection() {
  return (
    <section id="ignored-invoices" className="section ai-light ai-rw-ignored bg-white" data-theme="light" aria-labelledby="ignored-heading">
      <div className="container">
        {headerLight({
          id: 'ignored-heading',
          title: 'If invoices go out by themselves, what happens when they get ignored?',
          className: 'ai-rw-head',
        })}
        <div className="ai-rw-tl">
          {/* Who handles each step: Poolnautics over the first three, you over the last (hidden when stacked). */}
          <div className="ai-rw-tl-who" aria-hidden="true">
            <span className="ai-rw-tl-who-us">Poolnautics handles it</span>
            <span className="ai-rw-tl-who-you">You</span>
          </div>
          <ol className="ai-rw-tl-steps">
            {IGNORED.map(([label, title, detail], i) => (
              <li key={title} className={`ai-rw-tl-step${i === IGNORED.length - 1 ? ' is-you' : ''}`}>
                <span className="ai-rw-tl-dot" aria-hidden="true" />
                <p className="ai-rw-tl-label">{label}</p>
                <p className="ai-rw-tl-title">{title}</p>
                <p className="ai-rw-tl-detail">{detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Fleet ---------- */

const FRUSTRATIONS = ['Sending the same invoices', 'Chasing late payers', 'Calling about declined cards', 'Following up on quotes'];
// The homepage's fleet card's trucks (landing/FleetSection.jsx).
const TRUCKS = [
  ['Michael', 'Nissan Frontier', '70,612 miles', '388 miles left', true],
  ['Gabriel', 'Chevy Silverado', '48,930 miles', '3,070 miles left', false],
  ['Justin', 'Toyota Tacoma', '112,404 miles', '1,596 miles left', false],
];
const FLEET_POINTS = ['Check-ins on your schedule', 'Odometer and oil sticker, logged', 'Miles left on every truck'];

export function FleetAutoSection() {
  return (
    <section id="fleet-costs" className="section ai-light ai-rw-fleet bg-white" data-theme="light" aria-labelledby="fleet-costs-heading">
      <div className="container">
        {headerLight({
          id: 'fleet-costs-heading',
          title: 'Most owners automate what frustrates them and never even think about what is costing them the most.',
          className: 'ai-rw-head',
        })}
        <div className="ai-rw-fleet-grid">
          <div>
            <p className="ai-rw-kicker">What frustrates you</p>
            <h3 className="ai-rw-fleet-sub">It nags you every week, so it gets automated first.</h3>
            <ul className="ai-rw-struck">
              {FRUSTRATIONS.map((t) => <li key={t}><s>{t}</s></li>)}
            </ul>
          </div>
          <div className="ai-rw-table-wrap">
            <table className="ai-rw-table">
              <caption className="sr-only">Trucks, their mileage and the miles left before each oil change</caption>
              <thead>
                <tr>
                  <th scope="col">Tech</th>
                  <th scope="col" className="ai-rw-col-truck">Truck</th>
                  <th scope="col">Mileage</th>
                  <th scope="col">Oil change</th>
                </tr>
              </thead>
              <tbody>
                {TRUCKS.map(([tech, truck, miles, left, soon]) => (
                  <tr key={tech}>
                    <th scope="row">{tech}</th>
                    <td className="ai-rw-col-truck">{truck}</td>
                    <td>{miles}</td>
                    <td><span className={`ai-rw-tag${soon ? ' is-soon' : ''}`}>{left}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <ul className="ai-rw-points">
          {FLEET_POINTS.map((t) => <li key={t}><BlueTick />{t}</li>)}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Customer texts ---------- */

const TEXTS = [
  {
    label: 'When',
    trigger: 'A tech marks the pool as shocked',
    message: 'Hi Kim, Michael shocked your pool today. Please keep everyone out of the water until tomorrow morning.',
    time: '2:14 PM',
  },
  {
    label: 'After',
    trigger: 'The fourth service visit',
    message: 'Hi Kim, that’s four visits in the books. If you’re happy with how your pool looks, would you leave us a quick review?',
    // Part of the sample message, not a link.
    link: 'Leave a review →',
    time: '10:02 AM',
  },
];

export function TextsSection() {
  return (
    <section id="customer-texts" className="section ai-light ai-rw-texts bg-slate-50" data-theme="light" aria-labelledby="texts-heading">
      <div className="container">
        {headerLight({
          id: 'texts-heading',
          title: 'Your customers hear from you at the right moment, without you sending a thing.',
          className: 'ai-rw-head',
        })}
        <div className="ai-rw-texts-grid">
          {TEXTS.map((t) => (
            <div key={t.trigger} className="ai-rw-text">
              <p className="ai-rw-kicker">{t.label}</p>
              <p className="ai-rw-trigger">{t.trigger}</p>
              <p className="ai-rw-sender">Beachside Pool Care</p>
              <p className="ai-rw-bubble">
                {t.message}
                {t.link && <> <span className="ai-rw-bubble-link">{t.link}</span></>}
              </p>
              <p className="ai-rw-sent">Sent automatically · {t.time}</p>
            </div>
          ))}
        </div>
        <p className="ai-rw-texts-foot">Both are built in. You write the wording once, and they send from your own business number.</p>
        <p className="ai-rw-texts-fine">
          Texts need a connected phone system: {SMS_PROVIDERS.slice(0, -1).join(', ')} or {SMS_PROVIDERS[SMS_PROVIDERS.length - 1]}.
        </p>
      </div>
    </section>
  );
}

/* ---------- Works with ---------- */

const WORKS_WITH = [
  ['Texting', [<>Quo <span className="ai-rw-aka">(OpenPhone)</span></>, 'Twilio', 'Telnyx', 'Dialpad']],
  ['Payments', ['Stripe']],
  ['AI assistants', ['Claude', 'ChatGPT', 'Grok']],
  ['Lead forms', ['Jotform', 'Typeform', 'Webflow', 'Google Ads']],
  ['Build your own', ['API', 'Webhooks']],
];

export function WorksWithSection() {
  return (
    <section id="works-with" className="section ai-light ai-rw-works bg-white" data-theme="light" aria-labelledby="works-with-heading">
      <div className="container">
        {headerLight({
          id: 'works-with-heading',
          title: 'Connects to the tools you already run on.',
          className: 'ai-rw-head',
        })}
        <div className="ai-rw-works-grid">
          {WORKS_WITH.map(([label, names]) => (
            <div key={label}>
              <p className="ai-rw-kicker">{label}</p>
              <ul className="ai-rw-names">
                {names.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
