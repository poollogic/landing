import React from 'react';
import Automations from './Automations.jsx';
import { headerLight } from './shared.jsx';

// The tap-to-try follow-ups demo (#automations, white): pick a built-in follow-up on the left, see it run
// on the right (Automations.jsx). On /ai-and-automations until 2026-12-05, when the owner's brief put the
// six-tab section (AutoTabs.jsx) in its place; kept here, not rendered.
export default function FollowUpsDemo({ focus = '' }) {
  return (
    <section id="automations" className="section ai-light bg-white" data-theme="light" aria-labelledby="automations-heading">
      <div className="container">
        <Automations
          focus={focus}
          header={headerLight({
            align: 'left',
            id: 'automations-heading',
            eyebrow: 'Automations',
            // "follow-up" never breaks across lines.
            title: <>Pool service billing and <span className="whitespace-nowrap">follow-up</span> automations, built in.</>,
            // "pool service payment automation": the phrase Search Console already matches this page to
            // (owner, 2026-12-04), linked to the billing page.
            subtitle: [
              <>
                <a href="/pool-service-billing" className={`ai-sub-link-light ${focus}`}>Pool service payment automation</a> is
                built in too: recurring invoices, autopay, overdue reminders and late fees run on their own. If a text
                fails, it’s sent again. Nothing goes out twice. Nothing goes out during quiet hours. You don’t set any
                of that up.
              </>,
              'An automation here is just a process that’s been standardized: lead follow-up, onboarding, turning estimates into jobs, recurring invoices, fleet.',
            ],
            className: 'mb-0',
          })}
        />
      </div>
    </section>
  );
}
