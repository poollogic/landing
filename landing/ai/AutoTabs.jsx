import React, { useRef, useState } from 'react';
import { Check } from 'lucide-react';

// /ai-and-automations' second section (owner's briefs, 2026-12-05 and 12-06): seven built-in automations,
// one tab each, each shown as its steps ("When", "Wait", "Then") in a row of cards and the result under them.
// Every panel is in the pre-rendered HTML (the inactive ones `hidden`), so search engines read all seven.
// Changing tabs slides the new panel's cards in from the left one after another, then its result
// (ai.css, "Automations tabs"); the first panel is drawn in place, and reduced motion moves nothing.

export const AUTOMATION_TABS = [
  {
    id: 'invoices',
    name: 'Recurring invoices',
    steps: [
      ['When', 'It’s their billing day', 'Monthly, quarterly or yearly, on each customer’s own day.'],
      ['Then', 'The invoice is created', 'From the rate you set once.'],
      ['Then', 'It’s emailed to them', 'With a link to pay, or a receipt if they’re on autopay.'],
    ],
    result: 'Nobody pressed send.',
  },
  {
    id: 'autopay',
    name: 'Autopay',
    steps: [
      ['When', 'It’s their billing day', 'And the customer is on autopay.'],
      ['Then', 'The card is charged', 'Straight to your own Stripe account.'],
      ['Then', 'They get a paid receipt', 'The invoice arrives already marked paid.'],
    ],
    result: 'Paid, with nobody in the office involved.',
  },
  {
    id: 'late',
    name: 'Late payers',
    steps: [
      ['When', 'An invoice goes overdue', 'No one has to keep a list.'],
      ['Then', 'A reminder goes out', 'By email, the next day.'],
      ['Wait', 'The days you set', 'The same for every customer.'],
      ['Then', 'The late fee is added', 'And the customer is told.'],
    ],
    result: 'You didn’t chase anyone.',
  },
  {
    id: 'failed',
    name: 'Failed cards',
    steps: [
      ['When', 'A card is declined', 'On an autopay charge.'],
      ['Then', 'They get an update link', 'And fix it themselves.'],
      ['Then', 'The office is told', 'So you know without checking.'],
    ],
    result: 'You didn’t pick up the phone.',
  },
  {
    id: 'quotes',
    name: 'Approved quotes',
    steps: [
      ['When', 'A quote is approved', 'By the customer, online.'],
      ['Then', 'It becomes a work order', 'In the tech’s app.'],
      ['Then', 'The invoice goes out', 'When the job is marked complete.'],
    ],
    result: 'Nobody typed it in twice.',
  },
  {
    id: 'leads',
    name: 'New leads',
    steps: [
      ['When', 'A new lead comes in', 'From any form or lead source.'],
      ['Then', 'The office is notified', 'Right away.'],
      ['Wait', '90 seconds', 'You choose the delay.'],
      ['Then', 'They get your text', 'The message you wrote, from your own business number.'],
    ],
    result: 'They heard back before they called someone else.',
  },
  {
    id: 'checkins',
    name: 'Truck check-ins',
    steps: [
      ['When', 'A truck check-in is due', 'Weekly, every two weeks or monthly. You choose.'],
      ['Then', 'It shows up in the tech’s app', 'They enter the odometer and snap the oil change sticker.'],
      ['Then', 'The truck’s record updates', 'Mileage logged, and you’re told when an oil change is coming up.'],
    ],
    result: 'Nobody chased a tech for an odometer reading.',
  },
];

/** The thin arrow between two steps: across the gap, or down it once the steps stack (CSS turns it). */
function StepArrow() {
  return (
    <span className="ai-at-arrow" aria-hidden="true">
      <svg viewBox="0 0 20 10" width="20" height="10" fill="none">
        <path d="M0 5H18.5M14.5 1.5L18.5 5L14.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function AutoTabs({ focus = '' }) {
  const [current, setCurrent] = useState(0);
  const [moved, setMoved] = useState(false); // a tab has been changed: panels animate in from now on
  const tabsRef = useRef([]);

  const select = (i, focusTab) => {
    if (i !== current) { setCurrent(i); setMoved(true); }
    if (focusTab) tabsRef.current[i]?.focus();
  };
  const onKeyDown = (e) => {
    const n = AUTOMATION_TABS.length;
    const to = {
      ArrowRight: (current + 1) % n,
      ArrowDown: (current + 1) % n,
      ArrowLeft: (current - 1 + n) % n,
      ArrowUp: (current - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to, true);
  };

  return (
    <div className={`ai-at${moved ? ' is-moved' : ''}`}>
      <div className="ai-at-tabs" role="tablist" aria-label="Built-in automations" onKeyDown={onKeyDown}>
        {AUTOMATION_TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { tabsRef.current[i] = el; }}
            type="button"
            role="tab"
            id={`ai-at-tab-${t.id}`}
            aria-controls={`ai-at-panel-${t.id}`}
            aria-selected={i === current}
            tabIndex={i === current ? 0 : -1}
            className={`ai-at-tab ${focus}`}
            onClick={() => select(i)}
          >
            {t.name}
          </button>
        ))}
      </div>
      {AUTOMATION_TABS.map((t, i) => (
        <div
          key={t.id}
          id={`ai-at-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`ai-at-tab-${t.id}`}
          aria-live="polite"
          hidden={i !== current}
          className="ai-at-panel"
        >
          <h3 className="sr-only">{t.name}</h3>
          <ol className="ai-at-steps" style={{ '--n': t.steps.length }}>
            {t.steps.map(([label, title, detail], s) => (
              <li key={title} className={`ai-at-step is-${label.toLowerCase()}`} style={{ '--i': s }}>
                {s > 0 && <StepArrow />}
                <p className="ai-at-label">{label}</p>
                <p className="ai-at-title">{title}</p>
                <p className="ai-at-detail">{detail}</p>
              </li>
            ))}
          </ol>
          <p className="ai-at-result" style={{ '--i': t.steps.length }}>
            <span className="ai-at-check" aria-hidden="true"><Check size={13} strokeWidth={3} /></span>
            {t.result}
          </p>
        </div>
      ))}
    </div>
  );
}
