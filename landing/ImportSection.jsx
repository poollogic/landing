import React from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import { TRIAL_DAYS } from '../aiFacts.js';
import './import.css';

// Switching (#switching), white, after #explore. The owner's brief (2026-12-06): the heading in two lines,
// the intro, then two cards side by side (stacked on phones), the two ways a company gets its customers
// in, each a label, a title and three numbered steps; then the two closing lines and the link to the
// switching page. The looping import demo that was here (ImportDemo.jsx) is still on
// /switch-pool-service-software and /pool-route-software. Styles: import.css.

const WAYS = [
  {
    label: 'About 5 minutes',
    title: 'Do it yourself',
    steps: [
      'Export your customers from Skimmer, Pool Brain, QuickBooks or any spreadsheet.',
      'Drop the file in. Your columns are matched automatically and nothing is saved until you review it.',
      'Set prices and billing cycles, then pick the day the first invoices go out.',
    ],
  },
  {
    label: 'No extra cost',
    title: 'We do it for you',
    steps: [
      'Send us your export or spreadsheet, however messy.',
      'We import your customers and set up their billing.',
      'You review it and pick the day the first invoices go out.',
    ],
  },
];

export default function ImportSection() {
  return (
    <section id="switching" className="im-section" aria-labelledby="import-heading">
      <div className="container text-center">
        <SectionHeader
          id="import-heading"
          title={<>Switching pool software usually takes weeks. <br className="h-br" />Switching to Poolnautics takes 5 minutes.</>}
          subtitle={`Switching is effortless and costs nothing for the first ${TRIAL_DAYS} days. We don’t even ask for your credit card. If Poolnautics doesn’t change how you run your company, walk away and you’ll never hear from us again. We’ve removed every reason not to try it, because once you do, we’re confident you won’t want to leave.`}
        />

        <div className="im-ways">
          <h3 className="im-ways-title">Two ways to get your customers set up</h3>
          <div className="im-ways-grid">
            {WAYS.map((w) => (
              <div key={w.title} className="im-way">
                <p className="im-way-label">{w.label}</p>
                <h4 className="im-way-title">{w.title}</h4>
                <ol className="im-steps">
                  {w.steps.map((s) => <li key={s}>{s}</li>)}
                </ol>
              </div>
            ))}
          </div>
        </div>

        <div className="im-closing">
          <p className="im-closing-a">You set prices, billing cycles and the first invoice date as you import.</p>
          <p className="im-closing-b">The first invoices go out on the day you choose.</p>
          <a href="/switch-pool-service-software" className="home-link im-closing-link">
            See how switching works
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
