import React from 'react';
import '../landing/landing.css';
import '../landing/giveaway/giveaway.css';
import GiveawayTop from '../landing/giveaway/GiveawayTop.jsx';

// /giveaway/rules: a stub until the owner supplies the official rules text (the brief, 2026-12-21). The
// giveaway's header row and a heading, marked noindex (ROUTE_META.giveawayRules) until the text is in.
// Pre-rendered (entry-server.jsx).
export default function GiveawayRulesPage() {
  return (
    <div className="gw-rules">
      <div className="container">
        <GiveawayTop tone="light" />
      </div>
      <main className="container gw-rules-main">
        <header>
          <h1>Official rules</h1>
        </header>
        <p>[OFFICIAL RULES TEXT]</p>
      </main>
    </div>
  );
}
