import React, { useState } from 'react';
import { PARTNER } from '../partnerProgram.js';
import '../landing/landing.css';
import '../landing/partners/partners.css';

// /partners/kit — the disclosure kit: the exact words partners use, where they
// go, and what they can and can't say. The same wording goes in the invitation
// email and (later) the partner dashboard.

// Drawn like /partners and the homepage (landing/partners/partners.css, "/partners/kit and /partners/terms").
// The columns of a card grid: as many as fit at `min` px each.
const cols = (min) => ({ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` });

const EXAMPLE_PAGE = `${PARTNER.pageBase}yourname`;
const EXAMPLE_CODE = 'YOURCODE';

const PLATFORMS = [
  {
    where: 'YouTube and video',
    say: 'At the start of the mention, out loud:',
    copy: 'I get paid if you sign up with my link or code.',
    also: [
      <>On screen at the same time: <strong>Paid partnership with Poolnautics</strong></>,
      'First line of the description, above "more": the paid-link line below',
      'Tick YouTube\'s paid-promotion box too (it isn\'t enough on its own)',
    ],
  },
  {
    where: 'Instagram and TikTok',
    say: 'Turn on the platform\'s paid-partnership label, and start the caption with:',
    copy: `#ad I get paid if you sign up with my link or code: ${EXAMPLE_PAGE} (code ${EXAMPLE_CODE})`,
    also: ['Say it out loud at the start of the video as well'],
  },
  {
    where: 'Facebook groups and newsletters',
    say: 'Start the post or the mention with:',
    copy: `Ad: I earn a commission if you sign up with my link or code: ${EXAMPLE_PAGE} (code ${EXAMPLE_CODE})`,
    also: ['Put it before anything else you say about Poolnautics'],
  },
  {
    where: 'Podcasts',
    say: 'Spoken at the start of the mention, before you talk about Poolnautics:',
    copy: 'I get paid if you sign up with my link or code.',
    also: ['Put the paid-link line in the show notes too'],
  },
];

// The kit files (public/downloads, owner 2026-12-29): the logo from the brand files and the site's product
// screenshots, all of the demo company. There are no screen recordings yet: those are on request.
const FILES = [
  { t: 'Logo', d: 'SVG and PNG, for light and dark backgrounds', href: '/downloads/poolnautics-logo.zip', size: '1.9 MB' },
  { t: 'Screenshots', d: '10 PNGs of the app, all demo data', href: '/downloads/poolnautics-screenshots.zip', size: '3.2 MB' },
];

const DESCRIPTION_LINE = `Paid link: I earn a commission if you sign up → ${EXAMPLE_PAGE} (code ${EXAMPLE_CODE})`;

const NOT_ENOUGH = [
  '"Affiliate link" on its own',
  '#partner, #sp or #affiliate',
  'A disclosure only in the comments',
  'A disclosure only at the end, or only below "more"',
  'The platform\'s paid-partnership label without saying it yourself',
];

// The code's offer appears only once it's live (PARTNER.perkLive).
const OK_TO_SAY = [
  ...(PARTNER.perkLive ? [
    `"2 months free with my link or code" (if that's the offer you chose)`,
    `"${PARTNER.perk.percentOff}% off your first month with my link or code" (if you chose the discount)`,
  ] : []),
  'Nothing is charged when the trial ends; you choose a plan to keep going',
  `A ${PARTNER.trial.everyoneDays}-day free trial, no credit card`,
  'Priced by your active customers, with unlimited technicians on every plan',
  'They import your customers for you',
  'What you actually like about it, if you use it',
];

const NEEDS_APPROVAL = [
  ...(PARTNER.perkLive ? [] : ['Any discount or sign-up offer, until we tell you it\'s live']),
  '"Free processing" (Stripe\'s fees still apply)',
  'Savings figures or "you\'ll save $X"',
  'Comparisons that name a competitor',
  'Anything implying you work for or speak for Poolnautics',
  'Saying you use Poolnautics, if you don\'t',
];

const PartnerKitPage = () => (
  <main className="pt-page">
    <div className="container pt-doc">
      {/* Header */}
      <header className="pt-doc-head">
        <a href="/partners" className="pt-back">
          ← Partner Program
        </a>
        <h1 className="pt-title">
          Partner kit
        </h1>
        <p className="pt-lead">
          The exact words to use, where they go, and what you can say about Poolnautics. Every time you mention Poolnautics, say you're paid, at the start, in words. It's the law, and your audience trusts you more for it.
        </p>
      </header>

      {/* The one rule */}
      <div className="pt-card pt-deal--accent pt-rule">
        <div className="pt-label pt-label--accent">The one rule</div>
        <p className="pt-body pt-rule-text">
          Say it at the start of the mention, in words your audience will hear or see before anything else about Poolnautics:
        </p>
        <CopyLine text="I get paid if you sign up with my link or code." big />
        <p className="pt-note pt-rule-note">
          This is for commission partners. Use "Sponsored" only when Poolnautics pays you a flat fee for a specific piece of content.
        </p>
      </div>

      {/* Description line */}
      <section className="pt-block">
        <KitHead title="Your description line">
          The first line of any description, caption or show notes, above the "more" cut-off. Swap in your own link and code.
        </KitHead>
        <CopyLine text={DESCRIPTION_LINE} />
      </section>

      {/* Per platform */}
      <section className="pt-block">
        <KitHead title="Platform by platform" />
        <div className="pt-grid" style={cols(420)}>
          {PLATFORMS.map((p) => (
            <div key={p.where} className="pt-card">
              <h3 className="pt-card-title">{p.where}</h3>
              <p className="pt-body" style={{ marginTop: 10 }}>{p.say}</p>
              <CopyLine text={p.copy} />
              <ul className="pt-bullets">
                {p.also.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Never enough alone */}
      <section className="pt-block">
        <KitHead title="Never enough on its own">
          These can sit alongside the words above, but they don't count as disclosure by themselves.
        </KitHead>
        <div className="pt-card pt-card--grey">
          <List items={NOT_ENOUGH} tone="no" flush />
        </div>
      </section>

      {/* What you can say */}
      <section className="pt-block">
        <KitHead title="What you can say" />
        <div className="pt-grid" style={cols(320)}>
          <div className="pt-card">
            <div className="pt-label pt-label--accent">OK to say</div>
            <List items={OK_TO_SAY} tone="yes" />
          </div>
          <div className="pt-card pt-card--grey">
            <div className="pt-label pt-label--muted">Not without our approval</div>
            <List items={NEEDS_APPROVAL} tone="no" />
          </div>
        </div>
        <div className="pt-card pt-never">
          <span className="pt-never-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M5.6 5.6l12.8 12.8" /></svg>
          </span>
          <p>
            Never film real customer data.
            <span> Use the screenshots in the kit, or ask us for screen recordings.</span>
          </p>
        </div>
      </section>

      {/* Downloads */}
      <section className="pt-block">
        <KitHead title="Logo, screenshots and recordings" />
        <div className="pt-grid" style={cols(220)}>
          {FILES.map((f) => (
            <a key={f.t} href={f.href} download className="pt-card pt-file pt-file--download">
              <div className="pt-file-name">{f.t}</div>
              <div className="pt-file-state">{f.d}</div>
              <div className="pt-file-get">Download .zip <span className="pt-file-size">· {f.size}</span></div>
            </a>
          ))}
          <div className="pt-card pt-file">
            <div className="pt-file-name">Screen recordings</div>
            <div className="pt-file-state">On request</div>
            <a href={`mailto:${PARTNER.email}`} className="pt-file-get pt-link">Email us</a>
          </div>
        </div>
        <p className="pt-ask">
          Ask <a href={`mailto:${PARTNER.email}`} className="pt-link">{PARTNER.email}</a> for screen recordings. Send us your first piece of content before it goes live and we'll check the disclosure and the claims.
        </p>
      </section>

      <p className="pt-doc-foot">
        This kit summarizes the disclosure and claims sections of the <a href="/partners/terms">program terms</a>, which follow the FTC's Endorsement Guides (16 CFR Part 255). Where they differ, the terms apply.
      </p>
    </div>
  </main>
);

const KitHead = ({ title, children }) => (
  <div className="pt-head pt-head--left">
    <h2 className="section-title">{title}</h2>
    {children && <p className="section-sub">{children}</p>}
  </div>
);

const List = ({ items, tone, flush = false }) => (
  <div className={['pt-list', tone === 'yes' ? '' : 'pt-list--muted', flush ? 'pt-list--flush' : ''].filter(Boolean).join(' ')}>
    {items.map((t) => (
      <div key={t}>
        <span className={tone === 'yes' ? 'pt-check' : 'pt-check pt-check--muted'}>
          {tone === 'yes'
            ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
            : <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>}
        </span>
        {t}
      </div>
    ))}
  </div>
);

// A line of wording with a Copy button.
const CopyLine = ({ text, big = false }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard blocked: the text is still selectable */ }
  };
  return (
    <div className={big ? 'pt-copy pt-copy--big' : 'pt-copy'}>
      <span className="pt-copy-text">
        {text}
      </span>
      <button type="button" onClick={copy} className="pt-copy-btn" aria-label={`Copy: ${text}`}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

export default PartnerKitPage;
