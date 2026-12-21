import React from 'react';
import { Wordmark } from '../../components/brand-logo.jsx';

// The giveaway's header row, in place of the site's navigation: the logo, and a quiet way to the rest of
// the site. tone: 'dark' over the hero, 'light' on the rules page.
export default function GiveawayTop({ tone = 'dark' }) {
  return (
    <div className={`gw-top gw-top--${tone}`}>
      <a href="/" className="lp-nav-wordmark gw-logo" aria-label="Poolnautics — home"><Wordmark bg={tone} /></a>
      <a href="/" className="gw-fullsite">See the full site <span aria-hidden="true">→</span></a>
    </div>
  );
}
