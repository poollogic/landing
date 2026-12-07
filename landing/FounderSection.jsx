import React from 'react';
import FounderQuote from './FounderQuote.jsx';

// The founder's quote (#founder), after the seven questions (#questions) on the same white, so the two
// read as one band: no top padding (the questions' bottom padding is the gap), no heading, no line between
// them (the order since the owner's brief of 2026-12-06). The card is /claude's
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
