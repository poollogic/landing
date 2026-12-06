import React from 'react';
import { ArrowRight } from 'lucide-react';
import ImportDemo from './ImportDemo.jsx';
import Deferred from './Deferred.jsx';
import SectionHeader from './SectionHeader.jsx';
import './import.css';

// Instant migration (#switching), light (#f8fafc) since the owner's brief (2026-12-05). Copy, the looping
// import demo (a white card with the homepage's card border and shadow), two closing lines and a link to
// the switching page.

export default function ImportSection() {
  return (
    <section id="switching" className="im-section" aria-labelledby="import-heading">
      <div className="container text-center">
        <SectionHeader
          id="import-heading"
          eyebrow="Instant migration"
          title="The fastest way to switch pool software."
          subtitle="Switching pool service software shouldn’t take weeks. Drop in your Skimmer or QuickBooks export and your whole customer list is in, mapped and billing-ready in under 2 minutes. No migration calls. No waiting on support. And once you’re here, adding a new customer takes seconds."
        />

        <div className="im-demo-slot">
          {/* An empty box of the demo's shape until it mounts (Deferred.jsx, import.css .im-demo-ph). */}
          <Deferred className="im-demo-ph">{() => <ImportDemo />}</Deferred>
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
