import React from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from './SectionHeader.jsx';
import FlowCard from './FlowCard.jsx';
import './repairs.css';

// "Repairs on autopilot" (#repairs), white, after #technicians. The owner's brief (2026-12-05): a repair
// in the flow card (FlowCard.jsx, the same as #billing's), from the tech's report to the job billed, each
// step's strip saying who acts or where it's set; then the Vision note, the closing lines and the link to
// /workflow. Still: nothing here moves.

// The feature page for requests, diagnostics and work orders.
const WORK_ORDERS_HREF = '/workflow';

const STEPS = [
  { label: 'Reported', value: 'Worn filter', line: 'Your tech sends it in from the pool.', caption: 'Your tech', control: { kind: 'bold', text: 'From the tech app' } },
  { label: 'Priced', value: '$125', line: 'Sent as a quote or an invoice, whichever you chose.', control: { kind: 'select', text: 'Invoice first' } },
  { label: 'Approved or paid', value: 'One tap', line: 'From their phone. Either one schedules the work.', caption: 'Your customer', control: { kind: 'bold', text: 'No login, no call' } },
  { label: 'Assigned', value: 'To Gabriel', line: 'The work order lands on the tech you picked.', caption: 'Set per job', tone: 'customer', control: { kind: 'select', text: 'Gabriel' } },
  { label: 'Billed', value: 'Job done', line: 'Quoted jobs are invoiced now. Invoiced jobs are already paid.', control: { kind: 'switch', text: 'On' } },
];

export default function RepairsSection() {
  return (
    <section id="repairs" className="rp-section" aria-labelledby="repairs-heading">
      <div className="rp-inner">
        <SectionHeader
          id="repairs-heading"
          eyebrow="Repairs on autopilot"
          title={<>Invoice the $125 filter. <br className="h-br" />Quote the $2,500 pump.</>}
          subtitle="Choose whether you quote or invoice before work is scheduled, and do it differently on any job you like. An approved quote or a paid invoice sends the job straight to your tech."
        />
        <FlowCard steps={STEPS} className="hf-card--repairs" />
        <p className="rp-fine">Sending the invoice when a job is done is on the Vision plan.</p>

        <div className="rp-close">
          <p className="rp-close-1">A finished job that never gets billed is the easiest way for a pool company to lose money.</p>
          <p className="rp-close-2">Here, billing it doesn’t depend on anyone remembering.</p>
          <a href={WORK_ORDERS_HREF} className="home-link rp-link">
            Learn more about work orders
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
