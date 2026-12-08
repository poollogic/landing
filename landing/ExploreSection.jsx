import React from 'react';
import './explore.css';

// "Hands-on or hands-off" (#explore), dark, after #autopay. The owner's brief (2026-12-05): a heading and
// six links down the page, in page order (2026-12-08: Routes first, Dashboard gone, the last to #ai), in
// one panel (3 × 2, then 2 and 1 columns). Each whole cell is
// the link: its title, an arrow straight after it (an arrow, not a chevron), and one line. The sections
// they jump to stop under the sticky header (scroll-margin-top, home-roles.css).

const LINKS = [
  ['Routes', 'Drag, drop and optimize.', '#routes'],
  ['Technician app', 'Service reports nobody has to chase.', '#technicians'],
  ['Switching', 'Bring your customers over in minutes.', '#switching'],
  ['Repairs and quotes', 'From the filter swap to the pump job.', '#repairs'],
  ['Fleet and truck management', 'Mileage logged and maintenance caught.', '#fleet'],
  ['AI assistant', 'Connect Claude, ChatGPT or Grok.', '#ai'],
];

// Non-breaking hyphens (U+2011), so neither word splits across lines.
const NBH = '‑';

export default function ExploreSection() {
  return (
    <section id="explore" className="ex-section" aria-labelledby="explore-heading">
      <div className="ex-inner">
        <div className="section-head section-head--center">
          <h2 id="explore-heading" className="section-title">
            Run your pool business as <br className="h-br" />hands{NBH}on or hands{NBH}off as you want.
          </h2>
          <p className="section-sub">Poolnautics gives you the tools for both. Switch on what you want handled and keep the rest in your own hands.</p>
        </div>
        <ul className="ex-grid" role="list">
          {LINKS.map(([title, line, href]) => (
            <li key={href}>
              <a className="ex-link" href={href}>
                <span className="ex-title">{title}<span className="ex-arrow" aria-hidden="true">→</span></span>
                <span className="ex-line">{line}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
