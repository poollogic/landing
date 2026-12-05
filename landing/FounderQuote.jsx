import React from 'react';
import './founder-quote.css';

// The founder's quote card: Jonathan Timms, his two results at his own pool company, and the quote. One
// component for /claude (pages/claude.jsx, its section 6) and the homepage (#founder, FounderSection.jsx),
// so the words can't drift apart. Styles: founder-quote.css (the homepage's sizes at its end).

// [before, after, what]
export const RESULTS = [
  ['30%', '3%', 'customers paying late'],
  ['30+', 'under 2', 'hours a week'],
];
export const QUOTE = [
  'My background is web development, so I know what good software looks like. I tried to get by with a few of the big names and a handful of Zapier automations, and it was obvious there was a massive gap. Nobody was automating the monotony.',
  'We shouldn’t be sending the exact same invoices by hand every single month, asking techs to log their truck’s mileage, or putting together a long email list because a tech has to shift his route by a day and you don’t want him chased out of the yard by your customer’s crazy wolf hybrid.',
  'So any time something was eating up our admin hours and we could come up with a scalable solution, we built it into Poolnautics. Every piece was built out around my own pool company or somebody else’s, so it’s not only tested, it’s proven.',
];

/** Extra props (data-reveal on /claude) go on the card. */
export default function FounderQuote(props) {
  return (
    <figure className="claude-founder" {...props}>
      <figcaption className="claude-founder-side">
        <span className="claude-founder-mark" aria-hidden="true">“</span>
        <span className="claude-founder-who">
          <b>Jonathan Timms</b>
          <span>Founder of Poolnautics, owner of a pool service company</span>
        </span>
        <span className="claude-founder-results">
          {RESULTS.map(([before, after, what]) => (
            <span key={what} className="claude-founder-result">
              <span className="claude-founder-fig"><span className="is-before">{before} →</span> {after}</span>
              <span className="claude-founder-what">{what}</span>
            </span>
          ))}
        </span>
      </figcaption>
      <blockquote className="claude-founder-quote">
        {QUOTE.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
      </blockquote>
    </figure>
  );
}
