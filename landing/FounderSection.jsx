import React from 'react';
import FounderQuote from './FounderQuote.jsx';

// The founder's quote (#founder), after Fleet on the same #f8fafc, so the two read as one band: no top
// padding (Fleet's bottom padding is the gap), no heading, no line between them. The card is /claude's
// (FounderQuote.jsx), at the homepage's sizes (founder-quote.css). The owner's brief, 2026-12-05; the
// long letter that was here is gone (it's in git history before then).
export default function FounderSection() {
  return (
    <section id="founder" className="fd-section" aria-label="From the founder">
      <div className="container">
        <FounderQuote />
      </div>
    </section>
  );
}
