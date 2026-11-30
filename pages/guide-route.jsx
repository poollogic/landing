import React from 'react';
import { ArrowRight, Calculator, Scale, SquareCheck, TriangleAlert } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import GuideToc from '../landing/guides/GuideToc.jsx';
import RoutePriceCard from '../landing/guides/RoutePriceCard.jsx';
import { usePreviewTheme } from '../landing/preview/previewTheme.js';
import { ctaHref } from '../landing/onboarding.js';
import { Footer } from '../components/site-chrome.jsx';
import {
  ROUTE_GUIDE_PATH, ROUTE_GUIDE_DESCRIPTION, ROUTE_GUIDE_H1, ROUTE_GUIDE_H1_LEAD, ROUTE_GUIDE_H1_SOFT, ROUTE_GUIDE_LEDE, ROUTE_GUIDE_PUBLISHED, ROUTE_GUIDE_MODIFIED,
} from '../landing/guides/routeMeta.js';

// /guides/buying-a-pool-route: the seventh guide, a buyer's guide, from the owner's brief of 2026-11-28
// (route-guide-ide-prompt.md): its copy, order, ids and new pieces, on the first guide's template
// (pages/guide-raise-prices.jsx, landing/guides/guide.css). One h1 (two tones), an h2 per part, h3s for the
// sub-headings and the FAQ's questions. The hero's right column is the price range card
// (landing/guides/RoutePriceCard.jsx); the math strip and this page's table rules are guide.css's "seventh guide"
// rules (the article carries .gd-art--route for them); the tables, warning box, sub-headings and FAQ are the
// other guides'. Poolnautics appears in the body only in the Part 3 tip and the closing panel, as the brief asks,
// so there is no byline. Everything is in the pre-rendered markup, the card included.
//
// Figures checked against their sources on 2026-11-28; four were corrected from the brief to what the sources say:
// PoolDial's valuation guide ("About 80% sold between 8x and 12x"; routes over 150 accounts have a median of about
// 22x), the 10 to 12 times broker figure (PoolDial credits it to Superior Pool Routes; the brief's Pool & Spa News
// row and its private-seller 6 to 8 times weren't on any cited page), the broker fee (PoolDial: 10% to 20%) and
// training (PoolDial: 2 to 4 weeks of ride-alongs). The panel's handover copy matches the app's file pack (help topic
// "Handing over a route": details, service, readings and billing history, a route sheet PDF; cards and bank accounts
// never transfer). A direct transfer to another Poolnautics account leaves billing history behind (Terms 8).

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${ROUTE_GUIDE_PATH}`;

// Its image (the share image) is added in entry-server.jsx from ROUTE_META, where the PNG's path lives.
// The FAQ's questions and answers: drawn on the page and listed in the FAQPage, so the two always match.
const FAQ = [
  ["What is a pool route?", "A pool route is a list of customers who pay a pool company for regular service, usually every week. When a route is sold, the buyer takes over those accounts: the names, addresses, monthly rates and service days."],
  ["How much does a pool route cost?", "Most are priced at about 6 to 12 times the route's monthly service billing. A route that bills $7,000 a month would usually be offered between $42,000 and $84,000."],
  ["How is a pool route valued?", "By multiplying the monthly recurring service billing by a multiple. Repairs and one-time jobs are normally left out. Pool condition, customer tenure, how customers pay and how close the stops are decide where in the range it lands."],
  ["Is buying a pool route worth it?", "It can be. You get paying customers on day one instead of building one account at a time. It is worth it when the billing is real, the pools are in good shape, and what is left after your costs pays the price back in a time you are comfortable with."],
  ["Is buying a pool company different from buying a pool route?", "A route is only the customer accounts. A pool business for sale can also include trucks, equipment, employees, the company name and repair work. The route is priced the same way either way, and everything else is valued separately."],
  ["How many pools are in a route?", "It varies. Sale data from 2026 puts the median route for sale at about 50 accounts."],
  ["Do customers leave when a route is sold?", "Some do. That is what the guarantee period is for. Long-time customers, a proper introduction from the seller and no sudden changes keep the number low."],
  ["Should I use a pool route broker?", "A broker adds a contract, a guarantee and a process, and usually a higher price. A private sale can cost less, and you take on more of the checking yourself."],
  ["What is a guarantee period?", "A set time after the sale, often around 90 days, when the seller replaces or refunds accounts that cancel."],
  ["Are repairs included in the price?", "Normally no. The price is based on recurring service only."],
  ["Is it better to buy a route or build one?", "Buying costs money and saves time. Building costs time and saves money. Many owners do both: buy a tight base, then add pools in the same neighborhoods."],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${PAGE_URL}#article`,
    headline: ROUTE_GUIDE_H1,
    description: ROUTE_GUIDE_DESCRIPTION,
    url: PAGE_URL,
    mainEntityOfPage: PAGE_URL,
    datePublished: ROUTE_GUIDE_PUBLISHED,
    dateModified: ROUTE_GUIDE_MODIFIED,
    author: { '@id': `${ORIGIN}/#organization` },
    inLanguage: 'en-US',
    publisher: { '@id': `${ORIGIN}/#organization` },
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${ORIGIN}/guides` },
      { '@type': 'ListItem', position: 3, name: 'Buying a pool route', item: PAGE_URL },
    ],
  },
];

const SHORTCUTS = [
  ['price', 'How routes are priced', Calculator],
  ['value', 'What changes the price', Scale],
  ['check', 'What to check', SquareCheck],
];

const TOC = [
  ['price', 'How routes are priced'],
  ['value', 'What changes the price'],
  ['check', 'What to check before you buy'],
  ['deal', 'Terms that protect you'],
  ['first', 'Your first 30 days'],
  ['questions', 'Common questions'],
];

const Part = ({ n }) => <span className="gd-num"><i>{n}</i>Part {n}</span>;

/** A stacked table (guide.css .gd-table.is-stack) in its frame. Every cell carries its column's name (data-l),
 *  which phones print in front of the value. */
function Table({ cols, rows }) {
  return (
    <div className="gd-table-wrap">
      <table className="gd-table is-stack">
        <thead><tr>{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>{r.map((c, i) => <td key={i} data-l={cols[i]}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GuideRoutePage() {
  const theme = usePreviewTheme();
  return (
    <div className="mktg guide-page guide-route relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay />
      <main>
        <header className="gd-hero gd-hero--route">
          <div className="container">
            <div className="gd-hero-grid">
              <div>
                <p className="gd-eyebrow">Guide for pool route buyers</p>
                <h1>{ROUTE_GUIDE_H1_LEAD} <span className="gd-h1-soft">{ROUTE_GUIDE_H1_SOFT}</span></h1>
                <p className="gd-lede">{ROUTE_GUIDE_LEDE}</p>
                <ul className="gd-in">
                  {SHORTCUTS.map(([id, label, Icon]) => (
                    <li key={id}>
                      <a href={`#${id}`}>
                        <Icon strokeWidth={1.9} aria-hidden="true" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <RoutePriceCard />
            </div>
          </div>
        </header>

        <div className="container">
          <div className="gd-body">
            <GuideToc items={TOC} articleId="gd-art" />

            <article className="gd-art gd-art--route" id="gd-art">
              <div className="gd-short">
                <h2>The short version</h2>
                <ol>
                  <li>Pool routes are priced as a multiple of monthly service billing. Published ranges run from about 6 to 12 times.</li>
                  <li>The multiple is only the starting point. The pools, the customers and the drive decide whether the price is fair.</li>
                  <li>Six things move the price: pool condition, how long customers have stayed, how they pay, how tight the stops are, screened or open pools, and the salt and chlorine mix.</li>
                  <li>Check the billing against real records, and see the pools in person, before you agree to a number.</li>
                  <li>Put a guarantee period, training, a non-compete and the full account list in the contract.</li>
                  <li>Change as little as you can in the first month.</li>
                </ol>
              </div>

              <section id="price" aria-labelledby="price-title">
                <Part n={1} />
                <h2 id="price-title">How pool routes are priced</h2>
                <p>A pool route sells for a multiple of what it bills each month for regular service. If a route bills $7,000 a month and the multiple is 10, the price is $70,000.</p>
                <div className="rx-math">
                  <div><b>$7,000</b><span>Monthly service billing</span></div><em>×</em>
                  <div><b>10</b><span>The multiple</span></div><em>=</em>
                  <div><b>$70,000</b><span>The price</span></div>
                </div>
                <p>Only recurring service counts. Repairs, filter cleans and one-time jobs are normally left out of the number, because nobody can promise they will happen again.</p>
                <h3 className="gd-sub">What the published numbers say</h3>
                <Table
                  cols={['Source', 'Published multiple']}
                  rows={[
                    ['PoolDial valuation guide', 'About 8 in 10 sales between 8 and 12 times'],
                    ["Skimmer buyer's guide", 'About 6 to 12 times, repairs excluded'],
                    ['PoolDial 2026 sale data (2,893 sales)', 'Median 10 times for small and medium routes'],
                    ['Superior Pool Routes, quoted by PoolDial', 'Brokers have traditionally used 10 to 12 times'],
                  ]}
                />
                <h3 className="gd-sub">The multiple is on billing, not profit</h3>
                <p>At 12 times you pay a full year of billing up front. Chemicals, fuel, insurance and your own time still come out of every month after that. Work out what the route leaves you after costs before you decide what a fair multiple is.</p>
                <div className="gd-note"><p><b>Large and commercial routes are different.</b> Sale data shows a much higher median multiple for routes over 150 accounts. Do not use those figures for a 40-pool residential route.</p></div>
              </section>

              <section id="value" aria-labelledby="value-title">
                <Part n={2} />
                <h2 id="value-title">What makes a route worth more or less</h2>
                <p>The multiple treats every dollar of billing the same. They are not the same. These are the things that decide where in the range a route belongs.</p>
                <Table
                  cols={['Factor', 'Worth more', 'Worth less']}
                  rows={[
                    ['Pool condition', 'Clear water, working equipment', 'Neglected pools, old equipment'],
                    ['Customer tenure', 'Years with the company', 'Signed in the last few months'],
                    ['How they pay', 'Autopay through software', 'Checks, cash, late payers'],
                    ['Stop density', 'Stops close together', 'Long drives between pools'],
                    ['Screened or open', 'Screened (caged) pools', 'Open pools under trees'],
                    ['Salt or chlorine', 'You know the mix and the cost', 'Nobody can tell you'],
                  ]}
                />
                <h3 className="gd-sub">Pool condition</h3>
                <p>You are taking over the pools as they are. A route of clean, balanced pools with working equipment runs on a normal stop from the first week. A route of neglected pools costs you extra hours and extra chemicals right away, and those customers are often already unhappy. See the pools yourself.</p>
                <h3 className="gd-sub">How long the customers have stayed</h3>
                <p>A customer who has paid the same company for five years is likely to keep paying you. A customer who signed up two months ago at a discount has not proven anything yet. Ask for the start date of every account, and be careful with a route that grew quickly just before it went up for sale.</p>
                <h3 className="gd-sub">How they pay</h3>
                <p>A route where customers are on autopay through pool service software is worth more. The money arrives without anyone chasing it, and the software holds a real record of what was billed and what was paid. A route paid by check or cash is slower to collect and harder to verify.</p>
                <div className="gd-note"><p><b>Plan for this.</b> Saved cards usually do not move to a new owner. Customers will have to enter their payment details again, so make that easy in the first week.</p></div>
                <h3 className="gd-sub">How tight the stops are</h3>
                <p>Drive time is unpaid time. Twenty pools in two neighborhoods is a better day than twenty pools across a county. Put every address on a map before you talk about price, and look at each service day separately.</p>
                <h3 className="gd-sub">Screened or open pools</h3>
                <p>A screened (caged) pool keeps most leaves and debris out. The stop is faster and the water holds up better between visits. An open pool under trees takes longer and uses more chemicals. If both pay the same monthly rate, the screened pool is the better account.</p>
                <h3 className="gd-sub">Saltwater or liquid chlorine</h3>
                <p>The mix changes what each stop costs you. A salt pool makes its own chlorine, so you carry and pour less. It also has a salt cell that needs cleaning and will need replacing. A liquid chlorine pool costs more in chemicals at every visit. Neither is bad. What matters is that you know the mix and can compare the monthly rate to the chemical cost for each type.</p>
                <h3 className="gd-sub">Also worth asking</h3>
                <ul className="gd-list">
                  <li><b>Are the rates at market?</b> Underpriced accounts mean you will have to raise prices later, with customers who do not know you yet.</li>
                  <li><b>Who do the customers know?</b> If the owner services every pool, the relationship leaves with the owner. If a technician does, find out if that technician is staying.</li>
                  <li><b>What is included?</b> Chemicals-only service and full service are very different amounts of work for the monthly rate.</li>
                </ul>
                <div className="gd-pull"><p>Two routes can bill the same and be worth very different money.</p></div>
              </section>

              <section id="check" aria-labelledby="check-title">
                <Part n={3} />
                <h2 id="check-title">What to check before you buy</h2>
                <div className="gd-warn" role="note">
                  <span className="gd-warn-k"><TriangleAlert strokeWidth={2.2} aria-hidden="true" />Warning</span>
                  <p className="gd-warn-h">Do not pay for accounts you have not seen on paper and in person.</p>
                  <p>A list of names and rates is a claim. Records and a ride along the route are proof.</p>
                </div>
                <ol className="gd-steps">
                  <li><b>Get the full account list.</b> For every pool: address, monthly rate, service day, start date, how they pay, salt or chlorine, screened or open.</li>
                  <li><b>Match the billing to money received.</b> Ask for 12 months of invoices and the bank deposits or payment reports that go with them. The list says what is billed. The deposits say what is paid.</li>
                  <li><b>See the pools.</b> Ride the route with the seller for a full week if you can. If you cannot see them all, pick the sample yourself.</li>
                  <li><b>Test the water at a handful.</b> Check chlorine and stabilizer with a drop test. You want pools that have been kept up, not pools cleaned up for your visit.</li>
                  <li><b>Map every stop.</b> Look at each service day by itself and count the driving.</li>
                  <li><b>Ask about cancellations.</b> How many customers left in the last 12 months, and why is the seller selling?</li>
                  <li><b>Compare the rates to your area.</b> Know what the same pool would pay a new company today.</li>
                </ol>
                <div className="gd-note"><p><b>Ask what software the route runs on.</b> If the seller uses pool service software, ask for the exports. Service history, readings and billing history for every customer tell you more than a spreadsheet typed up for the sale. We cannot speak for other software, but Poolnautics gives you the exact details on every pool: the filter type, the sanitation, and even the pool size in gallons, if that was recorded. Those details are only as reliable as the technician who took the measurements.</p></div>
              </section>

              <section id="deal" aria-labelledby="deal-title">
                <Part n={4} />
                <h2 id="deal-title">The deal: terms that protect you</h2>
                <p>The price is one part of the deal. These terms decide what happens if the route is not what you were told.</p>
                <Table
                  cols={['Term', 'What it does', 'What is common']}
                  rows={[
                    ['Guarantee period', 'The seller replaces or refunds accounts that cancel soon after the sale', 'Around 90 days'],
                    ['Training and handover', 'The seller rides with you and introduces you to customers', 'Two to four weeks'],
                    ['Non-compete', 'The seller cannot service or take back the same customers', 'Written into the contract'],
                    ['Account list', 'Every pool, address and rate is attached to the contract', 'Always ask for it'],
                    ['Escrow or holdback', 'Part of the price is held until the guarantee period ends', 'Negotiated'],
                    ['Broker fee', 'Usually paid by the seller, and built into the asking price', 'About 10 to 20 percent'],
                  ]}
                />
                <h3 className="gd-sub">Broker or private seller?</h3>
                <p>A broker gives you a contract, a guarantee and a process, and routes sold that way tend to ask for a higher multiple. A private seller is often cheaper, and you have to build the protections yourself. Either way, have a lawyer read the contract before you sign. This guide is not legal advice.</p>
                <div className="gd-pull"><p>A guarantee only helps if the contract says what happens when a customer cancels.</p></div>
              </section>

              <section id="first" aria-labelledby="first-title">
                <Part n={5} />
                <h2 id="first-title">Your first 30 days</h2>
                <p>Customers leave when a lot changes at once. Keep things steady.</p>
                <ul className="gd-list">
                  <li><b>Keep the same service day.</b> And the same technician, if there is one and they are staying.</li>
                  <li><b>Be introduced, do not just show up.</b> A note or a visit from the seller, with you beside them, does most of the work.</li>
                  <li><b>Collect payment details early.</b> Get customers set up on autopay with you in the first week.</li>
                  <li><b>Hold your prices.</b> Most advice says to wait about six months before any increase.</li>
                  <li><b>Fix the worst pools first.</b> The customers closest to leaving are the ones with problems.</li>
                  <li><b>Write down every pool.</b> Equipment, gate codes, dogs, and what the customer cares about.</li>
                </ul>
              </section>

              <div className="gd-proof">
                <span className="gd-num">Selling a route?</span>
                <h2>Hand a buyer everything in one step</h2>
                <p>A buyer pays more for a route they can verify. In Poolnautics, you filter customers by technician, city or price, select them, and hand the route over. The buyer gets every customer's details, service history, readings and billing history, plus a route sheet. The only things that do not transfer are credit cards and other saved private information.</p>
                <div className="gd-proof-row">
                  <a className="hero-cta gd-cta" href={ctaHref(theme)} target="_blank" rel="noopener">Try Poolnautics free<ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" /></a>
                  <a className="gd-ghost" href="/">See how it works</a>
                </div>
              </div>

              <section id="questions" className="gd-faq" aria-labelledby="questions-title">
                <h2 id="questions-title">Common questions about buying a pool route</h2>
                {FAQ.map(([q, a]) => (
                  <React.Fragment key={q}>
                    <h3>{q}</h3>
                    <p>{a}</p>
                  </React.Fragment>
                ))}
              </section>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
