import React from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import FlowCard from './FlowCard.jsx';
import './repairs.css';

// Repairs (#repairs), white, after #technicians. The owner's brief (2026-12-05/06): a repair as a dot
// timeline (FlowCard.jsx, the same as #billing's), from the tech's report to the job billed; then two
// lines of body text, the link to /workflow and, last, the Vision note. Still: nothing here moves.

// The feature page for requests, diagnostics and work orders.
const WORK_ORDERS_HREF = '/workflow';

const BLUE = '#2e85ff';
const STEPS = [
  { label: 'Reported', value: 'Worn filter', line: 'Your tech sends it in from the pool.', dot: BLUE },
  { label: 'Priced', value: '$125', line: 'Sent as a quote or an invoice. You choose which.', dot: BLUE },
  { label: 'Approved or paid', value: 'One tap', line: 'From their phone, with no login and no call.', dot: BLUE },
  { label: 'Assigned', value: 'To Gabriel', line: 'The work order lands on the tech you pick.', dot: BLUE },
  { label: 'Billed', value: 'Job done', line: 'Invoiced on completion, or already paid.', dot: '#10b981', ink: '#047857' },
];

export default function RepairsSection() {
  return (
    <section id="repairs" className="rp-section" aria-labelledby="repairs-heading">
      <div className="rp-inner">
        <SectionHeader
          id="repairs-heading"
          title={<>Send the quote or the invoice. <br className="h-br" />The rest happens quietly, without you.</>}
          subtitle="Invoice the $125 filter up front, or quote the $2,500 pump. Once it’s paid or approved, the job goes to your tech. A quoted job is invoiced when the work is done."
        />
        <FlowCard steps={STEPS} />

        <div className="rp-close">
          {/* Body text in the subhead's style: one heading per section, and it's at the top. */}
          <p className="section-sub">A finished job that never gets billed is the easiest way for a pool company to lose money.</p>
          <p className="section-sub">Here, billing doesn’t depend on anyone remembering.</p>
          <a href={WORK_ORDERS_HREF} className="home-link rp-link">
            Learn more about work orders
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
        <p className="rp-fine">Sending the invoice when a job is done is on the Vision plan.</p>
      </div>
    </section>
  );
}
