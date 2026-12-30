import React, { useState } from 'react';
import { ArrowRight, Check as CheckIcon } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/partners/partners.css';
import { I } from '../components/icons.jsx';
import {
  PARTNER, usd, payoutRows, payoutCell, payoutFrom, payoutRange, qualifyingMin, earnedLine, partsFor, listUsd,
  perkLine, trialPerkLine, trialEveryone, TRIAL_ENDS,
} from '../partnerProgram.js';
import { BRACKETS } from '../pricingPlans.js';

// /partners — the one link sent to a creator, coach or group admin.
// Every number comes from partnerProgram.js; earnings are examples, never a
// promise. While PARTNER.perkLive is false (the code's 10% off isn't built
// yet), the audience offer is "coming soon" and nothing says it's available today.

// Drawn like the homepage: Satoshi, its type and spacing roles, slate colours and its two buttons
// (landing/partners/partners.css, every rule under .pt-page).

const PartnersPage = () => (
  <main className="pt-page">
    <Hero />
    <Deal />
    <Earnings />
    <HowItWorks />
    <WhatCounts />
    <WhoFor />
    <WhatYouGet />
    <PartnerFAQ />
    <Close />
  </main>
);

// ───────── shared bits ─────────

const SectionHead = ({ eyebrow, title, children, center = true }) => (
  <div className={center ? 'pt-head' : 'pt-head pt-head--left'}>
    <div className="section-eyebrow">{eyebrow}</div>
    <h2 className="section-title">
      {title}
    </h2>
    {children && (
      <p className="section-sub">
        {children}
      </p>
    )}
  </div>
);

const Check = ({ muted = false }) => (
  <span className={muted ? 'pt-check pt-check--muted' : 'pt-check'}>
    {muted
      ? <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
  </span>
);

const Badge = ({ children, tone = 'neutral' }) => (
  <span className={tone === 'accent' ? 'pt-label pt-badge pt-badge--accent' : 'pt-label pt-badge'}>{children}</span>
);

// The columns of a card grid: as many as fit at `min` px each.
const cols = (min) => ({ gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}px), 1fr))` });

// The homepage's primary button (.hero-cta with its arrow).
const ApplyButton = ({ children = 'Apply to partner' }) => (
  <a href={PARTNER.applyHref} className="hero-cta">
    <span className="hero-cta-label">{children}</span>
    <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
  </a>
);

const Mail = () => (
  <a href={`mailto:${PARTNER.email}`} className="pt-link">{PARTNER.email}</a>
);

const Strong = ({ children }) => <strong>{children}</strong>;

// ───────── 1. hero ─────────
// The owner's hero spec (2026-12-30): the pitch on the left, a picture of the partner portal on the right
// (one column below 941px). Styles: landing/partners/partners.css, "Hero".

const Tick = ({ size = 18 }) => <CheckIcon size={size} strokeWidth={2.5} aria-hidden="true" />;

const Hero = () => (
  <section className="pt-hero">
    <div className="container">
      <div className="pt-hero-grid">
        <div className="pt-hero-text">
          <div className="section-eyebrow">Poolnautics Partner Program</div>
          <h1>
            Get paid when pool pros switch to Poolnautics.
          </h1>
          <p className="pt-hero-intro">
            Earn <strong>a flat {payoutRange()}</strong> for each qualifying company you refer{' '}
            <span className="pt-nowrap">({qualifyingMin()}+ active customers).</span>
          </p>
          <div className="pt-actions pt-hero-actions">
            <ApplyButton />
            <a href="#how-it-works" className="cta-secondary pt-ghost">How it works</a>
          </div>
          <ul className="pt-hero-checks">
            {PARTNER.perkLive && <li><Tick />Your audience gets 2 months free or {PARTNER.perk.percentOff}% off their first paid month</li>}
            <li><Tick />Free to join, paid monthly (US only for now)</li>
          </ul>
        </div>
        <PortalPicture />
      </div>
    </div>
  </section>
);

// The partner portal (partners.poolnautics.app), simplified, with sample data. A picture: one image to
// assistive tech, nothing in it focusable. Its amounts are the program's real Vision payouts for those
// sizes (partnerProgram.js, pricingPlans.js), so it never shows a figure the program doesn't pay.
const SAMPLE_PAYING = [
  { name: 'Company A', bracket: 3 },
  { name: 'Company B', bracket: 2 },
].map((c) => ({ ...c, size: BRACKETS[c.bracket][0], amount: PARTNER.payouts.Vision[c.bracket] }));
const SAMPLE_EARNED = SAMPLE_PAYING.reduce((sum, c) => sum + c.amount, 0);
const SAMPLE_NEXT_PAYOUT = SAMPLE_PAYING[1].amount;

const PortalPicture = () => (
  <figure className="pt-portal-fig">
    <div className="pt-portal" role="img" aria-label="Example partner dashboard with sample data">
      <div className="pt-portal-bar" aria-hidden="true">
        <span className="pt-portal-dots"><i /><i /><i /></span>
        <span className="pt-portal-url">partners.poolnautics.app</span>
      </div>
      <div className="pt-portal-body" aria-hidden="true">
        <div className="pt-portal-head">
          <span className="pt-portal-hi">Hi Alex</span>
          <span className="pt-portal-tag">Partner program</span>
        </div>
        <div className="pt-portal-card pt-portal-stats">
          <div className="pt-portal-stat pt-portal-stat--visits"><span>Link visits</span><b>186</b></div>
          <div className="pt-portal-stat"><span>Sign-ups</span><b>3</b></div>
          <div className="pt-portal-stat"><span>Paying</span><b>{SAMPLE_PAYING.length}</b></div>
          <div className="pt-portal-stat"><span>Earned</span><b>{usd(SAMPLE_EARNED)}</b></div>
        </div>
        <div className="pt-portal-row">
          <div className="pt-portal-card pt-portal-payout">
            <span className="pt-portal-label">Your next payout</span>
            <span className="pt-portal-big">{usd(SAMPLE_NEXT_PAYOUT)}</span>
            <span className="pt-portal-ok"><Tick size={15} />To your bank by the {PARTNER.payout.byDay}</span>
          </div>
          <div className="pt-portal-card pt-portal-link">
            <span className="pt-portal-label">Your link and code</span>
            <span className="pt-portal-fields">
              <span className="pt-portal-field"><span className="pt-nowrap">{PARTNER.pageBase}</span><wbr />alex</span>
              <span className="pt-portal-field">Code <b>ALEXPOOLS</b></span>
            </span>
          </div>
        </div>
        <div className="pt-portal-card pt-portal-list">
          <span className="pt-portal-label">Your companies</span>
          {SAMPLE_PAYING.map((c) => (
            <div key={c.name} className="pt-portal-co">
              <span className="pt-portal-co-who"><span className="pt-portal-co-name">{c.name}</span><span className="pt-portal-co-detail">Vision · {c.size}<span className="pt-portal-long"> customers</span></span></span>
              <span className="pt-portal-pill pt-portal-pill--paying">Paying</span>
              <span className="pt-portal-amount">{usd(c.amount)}</span>
            </div>
          ))}
          <div className="pt-portal-co">
            <span className="pt-portal-co-who"><span className="pt-portal-co-name">Company C</span><span className="pt-portal-co-detail">Used your code</span></span>
            <span className="pt-portal-pill pt-portal-pill--trial">On trial</span>
            <span className="pt-portal-amount pt-portal-amount--none">$0 so far</span>
          </div>
        </div>
      </div>
    </div>
    <figcaption className="pt-portal-cap">Partner dashboard, shown with sample data</figcaption>
  </figure>
);

// ───────── 2. the deal in three cards ─────────

const Deal = () => {
  const cards = [
    {
      badge: 'For your audience',
      big: `2 months free or ${PARTNER.perk.percentOff}% off`,
      sub: 'with your link or code, your pick',
      body: PARTNER.perkLive
        ? <>A {PARTNER.perk.trialDays}-day free trial instead of {PARTNER.trial.everyoneDays}, or {PARTNER.perk.percentOff}% off their first paid month. With the discount you're paid sooner; with 2 months free your first earnings come about a month later. Switch any time.</>
        : <>On top of the {PARTNER.trial.everyoneDays}-day free trial everyone gets. It isn't live yet; we'll tell you before it is, so you can mention it once it's real.</>,
      soon: !PARTNER.perkLive,
    },
    {
      badge: 'Insight company',
      big: <><span className="pt-big-from">from </span>{payoutFrom('Insight')}</>,
      sub: 'per company, earned as it pays',
      body: <>The amount depends on the company's size: its active customers in its first paid month. Each month it pays us, you earn up to what it paid, until it's all earned.</>,
      accent: true,
    },
    {
      badge: 'Vision company',
      big: <><span className="pt-big-from">from </span>{payoutFrom('Vision')}</>,
      sub: 'per company, earned as it pays',
      body: <>More for companies on Vision, up to {usd(Math.max(...PARTNER.payouts.Vision))} for the biggest. Companies above {PARTNER.customAbove} active customers are a custom deal.</>,
    },
  ];
  return (
    <section>
      <div className="container">
        <SectionHead eyebrow="The deal" title="A flat amount per company. No math required." />
        <div className="pt-grid" style={cols(260)}>
          {cards.map((c) => (
            <div key={c.badge} className={c.accent ? 'pt-card pt-deal--accent' : 'pt-card'}>
              <div className="pt-badges">
                <Badge>{c.badge}</Badge>
                {c.soon && <Badge tone="accent">Coming soon</Badge>}
              </div>
              <div className={c.soon ? 'pt-big pt-num pt-big--soon' : 'pt-big pt-num'}>{c.big}</div>
              <div className="pt-deal-sub">{c.sub}</div>
              <p className="pt-body pt-deal-body">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ───────── 3. what you could earn ─────────

const Earnings = () => {
  return (
    <section className="pt-grey">
      <div className="container">
        <div className="pt-split" style={{ ...cols(340), alignItems: 'start' }}>
          <div>
            <SectionHead eyebrow="What you earn" title="One flat amount per company, earned as it pays." center={false}>
              Find the company's plan and its active customers in its first paid month; that's what you earn.
              No percentages to work out, and nothing that depends on how much the company bills its customers.
            </SectionHead>
          </div>

          <div className="pt-card" style={{ padding: '24px 24px 18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Badge>Per referred company</Badge>
              <span className="pt-note">Set in its first paid month</span>
            </div>
            <table className="pt-table">
              <thead>
                <tr>
                  <th className="pt-label">Active customers</th>
                  <th className="pt-label">Insight</th>
                  <th className="pt-label">Vision</th>
                </tr>
              </thead>
              <tbody>
                {payoutRows().map((r) => (
                  <tr key={r.customers}>
                    <td className="pt-num">{r.customers}</td>
                    <td className="pt-num pt-money">{payoutCell(r.insight)}</td>
                    <td className="pt-num pt-money">{payoutCell(r.vision)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="pt-num">More than {PARTNER.customAbove}</td>
                  <td colSpan={2} className="pt-custom">Custom deal</td>
                </tr>
              </tbody>
            </table>
            <p className="pt-note" style={{ marginTop: 12 }}>
              Monthly or yearly billing, the amount is the same, and {earnedLine()}. A Vision company with up to 2,500 active customers pays {usd(partsFor('Vision', 6).price)} a month,
              so its {usd(partsFor('Vision', 6).amount)} is earned over {partsFor('Vision', 6).parts.length} payments: {listUsd(partsFor('Vision', 6).parts)}.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

// ───────── 4. how it works ─────────

const HowItWorks = () => {
  const steps = [
    {
      t: 'Apply',
      d: `Five minutes. Tell us who you reach and how you'd share Poolnautics. We reply within ${PARTNER.replyTime}.`,
      icon: <I.userPlus />,
    },
    {
      t: 'Get your link and code',
      d: <>Your own link, <span className="pt-code">{PARTNER.pageBase}<span className="pt-wbr" />yourname</span>, which opens our site and records you as the one who sent them, and a code your audience can say out loud, like <span className="pt-code">YOURNAME</span>.</>,
      icon: <I.qr />,
    },
    {
      t: 'Share it your way',
      d: <>Videos, podcasts, groups, conversations at the supply house. Say you're paid at the start of every mention; the <a href="/partners/kit" className="pt-link">partner kit</a> has the exact words.
        Send us your first piece of content before it's published, and we'll check the disclosure and the claims.</>,
      icon: <I.sparkle />,
    },
    {
      t: 'Get paid monthly',
      d: <>Each payment a company makes earns you part of its amount, up to what it paid, and what you've earned goes into your next payout, by the {PARTNER.payout.byDay}, once you're owed {usd(PARTNER.payout.minimum)}.{' '}
        {PARTNER.dashboardLive ? 'Watch it all on your private dashboard.' : 'We email you your numbers each month.'}</>,
      icon: <I.billing />,
    },
  ];
  return (
    <section id="how-it-works">
      <div className="container">
        <div className="pt-split" style={cols(320)}>
          <div className="pt-head pt-head--left">
            <div className="section-eyebrow">How it works</div>
            <h2 className="section-title">
              Apply once. Share the way you already do.
            </h2>
            <p className="section-sub" style={{ maxWidth: 460 }}>
              No quotas and no scripts. You talk to pool pros already; when one of them is fed up with their software, send them your link.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {steps.map((s, i) => (
              <div key={s.t} className="pt-step">
                <span className="pt-num pt-step-num">0{i + 1}</span>
                <div>
                  <div className="pt-step-head">
                    <span className="pt-icon" style={{ width: 28, height: 28, borderRadius: 7 }}>{s.icon}</span>
                    <h3 className="pt-card-title">{s.t}</h3>
                  </div>
                  <p className="pt-body" style={{ marginTop: 8 }}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// ───────── 5. what counts: a company that pays for a plan ─────────

const WhatCounts = () => {
  const timeline = [
    ['Signs up', 'with your link or code'],
    PARTNER.perkLive
      ? [`${PARTNER.trial.everyoneDays}- or ${PARTNER.perk.trialDays}-day trial`, `free, no credit card; ${PARTNER.perk.trialDays} days if you chose 2 months free`]
      : [`${PARTNER.trial.everyoneDays}-day trial`, 'free, no credit card'],
    ['Chooses a plan', 'Insight or Vision, priced by active customers'],
    // Not "its amount in your next payout": the amount is earned as the company pays (the box below).
    ['First month paid', 'its plan and size set your amount'],
  ];
  return (
    <section id="what-counts" className="pt-grey">
      <div className="container">
        <SectionHead eyebrow="What counts" title="A company that pays for a plan.">
          A company you referred counts once it has paid for its first month on a Poolnautics plan, after its trial.
          Its plan and active customers at that point set your amount. That's usually two to three months after sign-up.
        </SectionHead>
        <div className="pt-grid" style={cols(220)}>
          {timeline.map(([big, sub], i) => (
            <div key={big} className="pt-card" style={{ padding: '22px 22px' }}>
              <span className="pt-num pt-step-num">0{i + 1}</span>
              <div className="pt-card-title" style={{ marginTop: 10 }}>{big}</div>
              <div className="pt-note" style={{ marginTop: 4 }}>{sub}</div>
            </div>
          ))}
        </div>
        <div className="pt-card" style={{ marginTop: 16, padding: '20px 24px' }}>
          <div className="pt-label" style={{ color: 'var(--pt-muted)', marginBottom: 8 }}>Earned as it pays</div>
          <p className="pt-body">
            You earn a company's amount as it pays us: {earnedLine()}. If it stops paying, you keep what it earned you.
            If a payment is refunded or reversed within <Strong>{PARTNER.takeBackWithinDays} days</Strong>, what it earned beyond what's left of it comes off your next payout, and the company's later payments can earn that again.
          </p>
        </div>
        {/* Who a company is credited to (terms §5): the sales team's earlier claim first. */}
        <div className="pt-card" style={{ marginTop: 16, padding: '20px 24px' }}>
          <div className="pt-label" style={{ color: 'var(--pt-muted)', marginBottom: 8 }}>Who gets the credit</div>
          <p className="pt-body">
            Only new companies count, and each one is credited to one partner, ever. If someone on our sales team sent the company a link or confirmed a deal with it before your referral, it's theirs, not yours.
            When claims conflict, we review them and decide; the <a href="/partners/terms#referrals" className="pt-link">program terms</a> have the rules.
          </p>
        </div>
      </div>
    </section>
  );
};

// ───────── 6. who it's for ─────────

const WhoFor = () => {
  const yes = [
    'Pool-business YouTubers and podcasters',
    'Route coaches and trainers',
    'Facebook group and forum admins',
    'Supply-house reps',
    'Accountants and bookkeepers for pool companies',
  ];
  const no = [
    'Coupon and deal sites',
    'Paid ads on the Poolnautics name',
    'Cold email or text lists',
    'Audiences of homeowners rather than pool companies',
  ];
  const List = ({ items, muted }) => (
    <div className={muted ? 'pt-list pt-list--muted' : 'pt-list'}>
      {items.map((t) => (
        <div key={t}>
          <Check muted={muted} />{t}
        </div>
      ))}
    </div>
  );
  return (
    <section>
      <div className="container">
        <SectionHead eyebrow="Who it's for" title="People pool pros already listen to." />
        <div className="pt-grid" style={cols(300)}>
          <div className="pt-card">
            <h3 className="pt-card-title">A good fit</h3>
            <List items={yes} />
          </div>
          <div className="pt-card" style={{ background: 'var(--pt-grey)' }}>
            <h3 className="pt-card-title">Not a fit</h3>
            <List items={no} muted />
          </div>
        </div>
      </div>
    </section>
  );
};

// ───────── 7. what you get ─────────

const WhatYouGet = () => {
  const items = [
    { t: 'Your own link', d: <><span className="pt-code">{PARTNER.pageBase}yourname</span> opens our site and remembers you for {PARTNER.linkDays} days, so a sign-up from anywhere on it is yours.</>, icon: <I.dashboard /> },
    { t: 'A code', d: 'One your audience can say out loud and type at sign-up, plus one per video if you want to see what each brings in.', icon: <I.qr /> },
    PARTNER.dashboardLive
      ? { t: 'A private dashboard', d: 'Clicks, sign-ups, paying companies and what you\'ve earned, at partners.poolnautics.app with your own password.', icon: <I.chart /> }
      : { t: 'Your numbers', d: 'Sign-ups, paying companies and what you\'ve earned, by email each month. A private dashboard is coming.', icon: <I.chart /> },
    { t: 'A partner kit', d: 'The logo and screenshots to download, and screen recordings on request, so you never need to film real customer data.', icon: <I.estimate /> },
    { t: 'A direct line to the founder', d: 'Questions from your audience, feature requests, a demo for a viewer: you talk to the person who builds it.', icon: <I.phone /> },
  ];
  return (
    <section className="pt-grey">
      <div className="container">
        <SectionHead eyebrow="What you get" title="Everything you need to mention it well." />
        <div className="pt-grid" style={cols(300)}>
          {items.map((it) => (
            <div key={it.t} className="pt-card" style={{ padding: '22px 22px' }}>
              <span className="pt-icon" style={{ width: 32, height: 32, borderRadius: 8 }}>{it.icon}</span>
              <h3 className="pt-card-title" style={{ marginTop: 14 }}>{it.t}</h3>
              <p className="pt-body" style={{ marginTop: 6 }}>{it.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ───────── 8. FAQ ─────────

const FAQ_ITEMS = [
  {
    q: 'When am I paid?',
    a: <>Monthly, by the {PARTNER.payout.byDay}, once you're owed at least {usd(PARTNER.payout.minimum)} and you've set up payouts with Stripe (it takes a few minutes, and if you already use Stripe you can sign in and reuse your details). Each payment a company makes goes into the next month's payout, until its amount is earned. We pay by {PARTNER.payout.methods}.</>,
  },
  {
    q: 'What does my audience get?',
    a: PARTNER.perkLive
      ? <>Everyone gets {trialEveryone()}. {TRIAL_ENDS} With your link or code they get the offer you choose: {trialPerkLine()}, or {perkLine()}. You earn as the company pays, so with the longer trial your first earnings from it come about a month later. You can switch on your dashboard; each company keeps the offer it signed up with.</>
      : <>Everyone gets {trialEveryone()}. With your code, they'll also get {perkLine()}. That's coming soon; we'll tell you before it's live so you only ever mention what's real.</>,

  },
  {
    q: 'Why is a company\'s amount earned as it pays?',
    a: <>So nobody is ever paid more than a company has paid us. Each amount is about two months of the company's price, so most companies earn theirs within two or three monthly payments, and a yearly plan usually earns it all at once.</>,
  },
  {
    q: 'What about very large companies?',
    a: <>Companies with more than {PARTNER.customAbove} active customers are priced individually, so the standard offer doesn't apply. If you're bringing in an operation that size, talk to us first and we'll agree your terms: <Mail />.</>,
  },
  {
    q: 'How long does my link last?',
    a: <>A click on your link is remembered for {PARTNER.linkDays} days on that device. Your code works any time: if someone signs up months later and types it in, the company is yours.</>,
  },
  {
    q: 'Do existing Poolnautics customers count?',
    a: 'No. Only new companies count, and not your own company, your employees, or a company that already has or recently closed a Poolnautics account.',
  },
  {
    q: 'Do I have to say I\'m paid?',
    a: <>Yes, every time, at the start of the mention. It's the law (the FTC's Endorsement Guides) and it's in the terms. We give you the exact words for each platform in the <a href="/partners/kit" className="pt-link">partner kit</a>.</>,
  },
  {
    q: 'What about taxes?',
    a: 'You\'re an independent contractor. Stripe collects your tax details when you set up payouts, and you get a 1099-NEC where the law requires one. Ask your own tax advisor how to report it.',
  },
  {
    q: 'Can I run ads?',
    a: 'Not on the Poolnautics name: no bidding on "Poolnautics" or close variations in search ads, and no Poolnautics in your domain, handle or social names. Promoting your own content that mentions Poolnautics is fine.',
  },
  {
    q: 'Who can join?',
    a: <>Partners in {PARTNER.country} only, for now, aged 18 or over. Your audience should be people who run or work at pool service companies.</>,
  },
  {
    q: 'What happens if I stop posting?',
    a: <>Nothing changes for companies you've already referred: each one keeps earning you its amount as it pays, even if either of us ends the partnership without cause. Only a breach of the terms forfeits earnings.</>,
  },
];

const PartnerFAQ = () => (
  <section>
    <div className="container">
    <div className="pt-faq">
      <div className="pt-head">
        <h2 className="section-title">
          Partner questions, answered.
        </h2>
        <p className="section-sub">
          The full rules are in the <a href="/partners/terms" className="pt-link">program terms</a>. Anything else: <Mail />.
        </p>
      </div>
      <div className="pt-faq-list">
        {FAQ_ITEMS.map((item, i) => <FAQItem key={item.q} item={item} defaultOpen={i === 0} />)}
      </div>
    </div>
    </div>
  </section>
);

// An accordion row, drawn like the homepage's questions (faq.css).
const FAQItem = ({ item, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={open ? 'pt-faq-item is-open' : 'pt-faq-item'}>
      <button
        type="button"
        className="pt-faq-q"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{item.q}</span>
        <span className="pt-faq-icon" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
        </span>
      </button>
      {open && (
        <div className="pt-faq-a">
          {item.a}
        </div>
      )}
    </div>
  );
};

// ───────── 9. close ─────────

const Close = () => (
  <section className="pt-close">
    <div className="container">
      <div className="pt-close-card">
        <h2>
          Know pool pros who are fed up with their software?
        </h2>
        <p className="section-sub">
          Apply in five minutes. We reply within {PARTNER.replyTime}.
        </p>
        <div className="pt-actions">
          <ApplyButton />
        </div>
        <p className="pt-note">
          {PARTNER.dashboardLive
            ? <>Already a partner? <a href={PARTNER.dashboardHref} className="pt-link">Sign in to your partner dashboard</a> or email <Mail /></>
            : <>Already a partner? <Mail /></>}
        </p>
      </div>

      {/* Disclosure */}
      <p className="pt-disclosure">
        Poolnautics partners are independent: they aren't Poolnautics employees, and they earn a referral payment when a company they refer pays for a Poolnautics plan.
        See the <a href="/partners/terms">program terms</a> and the{' '}
        <a href="/partners/kit">disclosure kit</a>.
      </p>
    </div>
  </section>
);

export default PartnersPage;
