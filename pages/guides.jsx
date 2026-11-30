import React from 'react';
import { ArrowRight, Briefcase, Droplet, Users } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/guides/guide.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { GUIDES_PATH, GUIDES_DESCRIPTION } from '../landing/guides/guidesMeta.js';
import { START_GUIDE_PATH, START_GUIDE_H1, START_GUIDE_LEDE } from '../landing/guides/startBusinessMeta.js';
import { CHOOSE_GUIDE_PATH, CHOOSE_GUIDE_H1, CHOOSE_GUIDE_LEDE } from '../landing/guides/chooseSoftwareMeta.js';
import { CHEM_GUIDE_PATH, CHEM_GUIDE_H1, CHEM_GUIDE_LEDE } from '../landing/guides/chemicalsMeta.js';
import { STAB_GUIDE_PATH, STAB_GUIDE_H1, STAB_GUIDE_LEDE } from '../landing/guides/stabilizerMeta.js';
import { PHOS_GUIDE_PATH, PHOS_GUIDE_H1, PHOS_GUIDE_LEDE } from '../landing/guides/phosphatesMeta.js';
import { ROUTE_GUIDE_PATH, ROUTE_GUIDE_H1, ROUTE_GUIDE_LEDE } from '../landing/guides/routeMeta.js';
import { PH_GUIDE_PATH, PH_GUIDE_H1, PH_GUIDE_LEDE } from '../landing/guides/phMeta.js';
import { ALK_GUIDE_PATH, ALK_GUIDE_H1, ALK_GUIDE_LEDE } from '../landing/guides/alkalinityMeta.js';
import { GREEN_GUIDE_PATH, GREEN_GUIDE_H1, GREEN_GUIDE_LEDE } from '../landing/guides/greenPoolMeta.js';
import { SHOCK_GUIDE_PATH, SHOCK_GUIDE_H1, SHOCK_GUIDE_LEDE } from '../landing/guides/shockMeta.js';
import { CLOUDY_GUIDE_PATH, CLOUDY_GUIDE_H1, CLOUDY_GUIDE_LEDE } from '../landing/guides/cloudyPoolMeta.js';
import { MUSTARD_GUIDE_PATH, MUSTARD_GUIDE_H1, MUSTARD_GUIDE_BLURB } from '../landing/guides/mustardMeta.js';
import { CPO_GUIDE_PATH, CPO_GUIDE_H1, CPO_GUIDE_BLURB } from '../landing/guides/cpoMeta.js';
import { SALT_GUIDE_PATH, SALT_GUIDE_H1, SALT_GUIDE_LEDE } from '../landing/guides/saltMeta.js';
import { FT_GUIDE_PATH, FT_GUIDE_H1, FT_GUIDE_LEDE } from '../landing/guides/freeTotalMeta.js';
import { SMELL_GUIDE_PATH, SMELL_GUIDE_H1, SMELL_GUIDE_LEDE } from '../landing/guides/smellMeta.js';
import { GUIDE_H1, GUIDE_LEDE } from '../landing/guides/raisePricesMeta.js';

// /guides: the guides' index. Redesigned from the owner's brief of 2026-11-28 (guides-redesign-prompt.md,
// approved in a live preview): a light hero with a dark "Browse by topic" card linking to each section, then
// one section per topic (icon tile, title, blurb, count) with a numbered row per guide. Its styles are
// guide.css's "gx-" rules, apart from the articles' "gd-" ones. Each row is its guide's title and the paragraph
// under its h1, read from the guide's meta file, so a row always says what its guide does; the whole row is the
// link. The page is drawn from SECTIONS: a new guide or topic is a data change. Counts come from the data, and
// a topic with no guides isn't shown. Structured data: the page as a collection of the guides' Articles, and
// its breadcrumb (Home, Guides), which the guides extend.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${GUIDES_PATH}`;

const START = { href: START_GUIDE_PATH, title: START_GUIDE_H1, lede: START_GUIDE_LEDE };
const CHOOSE = { href: CHOOSE_GUIDE_PATH, title: CHOOSE_GUIDE_H1, lede: CHOOSE_GUIDE_LEDE };
const CHEM = { href: CHEM_GUIDE_PATH, title: CHEM_GUIDE_H1, lede: CHEM_GUIDE_LEDE };
const STAB = { href: STAB_GUIDE_PATH, title: STAB_GUIDE_H1, lede: STAB_GUIDE_LEDE };
const PHOS = { href: PHOS_GUIDE_PATH, title: PHOS_GUIDE_H1, lede: PHOS_GUIDE_LEDE };
const ROUTE = { href: ROUTE_GUIDE_PATH, title: ROUTE_GUIDE_H1, lede: ROUTE_GUIDE_LEDE };
const PH = { href: PH_GUIDE_PATH, title: PH_GUIDE_H1, lede: PH_GUIDE_LEDE };
const ALK = { href: ALK_GUIDE_PATH, title: ALK_GUIDE_H1, lede: ALK_GUIDE_LEDE };
const GREEN = { href: GREEN_GUIDE_PATH, title: GREEN_GUIDE_H1, lede: GREEN_GUIDE_LEDE };
const SHOCK = { href: SHOCK_GUIDE_PATH, title: SHOCK_GUIDE_H1, lede: SHOCK_GUIDE_LEDE };
const CLOUDY = { href: CLOUDY_GUIDE_PATH, title: CLOUDY_GUIDE_H1, lede: CLOUDY_GUIDE_LEDE };
// Its row uses the owner's own blurb, shorter than the page's lede.
const MUSTARD = { href: MUSTARD_GUIDE_PATH, title: MUSTARD_GUIDE_H1, lede: MUSTARD_GUIDE_BLURB };
// Its row uses the owner's own blurb, shorter than the page's lede.
const CPO = { href: CPO_GUIDE_PATH, title: CPO_GUIDE_H1, lede: CPO_GUIDE_BLURB };
const SALT = { href: SALT_GUIDE_PATH, title: SALT_GUIDE_H1, lede: SALT_GUIDE_LEDE };
const FREE_TOTAL = { href: FT_GUIDE_PATH, title: FT_GUIDE_H1, lede: FT_GUIDE_LEDE };
const SMELL = { href: SMELL_GUIDE_PATH, title: SMELL_GUIDE_H1, lede: SMELL_GUIDE_LEDE };
const PRICES = { href: '/guides/how-to-raise-prices', title: GUIDE_H1, lede: GUIDE_LEDE };

export const SECTIONS = [
  { id: 'business', title: 'Running your pool business', blurb: 'Starting out, choosing software and keeping your crew honest.', Icon: Briefcase, guides: [START, CHOOSE, CHEM, ROUTE, CPO] },
  { id: 'water', title: 'Water chemistry', blurb: 'Explained for the people who balance pools every day.', Icon: Droplet, guides: [STAB, PHOS, PH, ALK, GREEN, SHOCK, CLOUDY, MUSTARD, SALT, FREE_TOTAL, SMELL] },
  { id: 'customers', title: 'Customers', blurb: 'Winning, keeping and communicating with the people who pay you.', Icon: Users, guides: [PRICES] },
].filter((s) => s.guides.length > 0);

export const GUIDES = SECTIONS.flatMap((s) => s.guides);

const count = (n) => `${n} ${n === 1 ? 'guide' : 'guides'}`;
const num = (i) => String(i + 1).padStart(2, '0');
const Arrow = () => <ArrowRight size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />;

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: 'Guides',
    description: GUIDES_DESCRIPTION,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    hasPart: GUIDES.map((g) => ({ '@id': `${ORIGIN}${g.href}#article` })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: PAGE_URL },
    ],
  },
];

export default function GuidesPage() {
  return (
    <div className="mktg guide-page gx-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay current={GUIDES_PATH} />
      <main>
        <header className="gx-hero">
          <div className="container">
            <div>
              <p className="gx-eyebrow">Guides for pool companies</p>
              {/* The spaces keep the words apart in the page's text (search results, screen readers); on screen
                  each line is its own block, so they don't show. */}
              <h1>Guides <span>Run the business. <br />Balance the water.</span></h1>
              <p className="gx-lede">
                Practical guides for running a pool service company, from starting your first route to choosing software and raising your
                prices.
              </p>
            </div>

            <nav className="gx-index" aria-label="Guide sections">
              <p className="gx-k">Browse by topic<i>{count(GUIDES.length)}</i></p>
              <ul>
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>
                      <span>
                        <b>{s.title}</b>{' '}
                        <em>{s.blurb}</em>
                      </span>
                      <small>{s.guides.length}</small>
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>

        {SECTIONS.map(({ id, title, blurb, Icon, guides }) => (
          <section className="gx-section" id={id} key={id}>
            <div className="container">
              <div className="gx-head">
                <span className="gx-tile" aria-hidden="true"><Icon size={24} strokeWidth={1.6} /></span>
                <div>
                  <h2>{title}</h2>
                  <p className="gx-blurb">{blurb}</p>
                </div>
                <span className="gx-pill">{count(guides.length)}</span>
              </div>

              <ul className="gx-list">
                {guides.map((g, i) => (
                  <li key={g.href}>
                    <a className="gx-row" href={g.href}>
                      <span className="gx-i">{num(i)}</span>
                      <h3>{g.title}</h3>
                      <p>{g.lede}</p>
                      <span className="gx-go"><Arrow /></span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
