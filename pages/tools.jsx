import React from 'react';
import { ArrowRight, Box, Droplets, FlaskConical } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/tools/tools.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { POOL_VOLUME_PATH, SHOCK_CALC_PATH, TOOLS_DESCRIPTION, TOOLS_PATH } from '../landing/tools/toolsMeta.js';
import { STAB_TOOL_PATH } from '../landing/tools-stabilizer/stabToolMeta.js';

// /tools: the tools' index, from the owner's brief of 2026-11-29, kept minimal: the h1 and a card per tool. The
// shock calculator has no page of its own; its card goes to the one in the shock guide's hero.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${TOOLS_PATH}`;

const TOOLS = [
  [POOL_VOLUME_PATH, 'Pool volume calculator', 'How many gallons your pool holds, for any shape.', Box],
  [STAB_TOOL_PATH, 'Pool stabilizer calculator', 'How much CYA to add, or how much water to replace.', FlaskConical],
  [`${SHOCK_CALC_PATH}#calculator`, 'Pool shock calculator', 'How much shock to add, by gallons and stabilizer.', Droplets],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: 'Tools',
    description: TOOLS_DESCRIPTION,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    hasPart: [{ '@id': `${ORIGIN}${POOL_VOLUME_PATH}#app` }, { '@id': `${ORIGIN}${STAB_TOOL_PATH}#app` }],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: PAGE_URL },
    ],
  },
];

export default function ToolsPage() {
  return (
    <div className="mktg tools-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay current={TOOLS_PATH} />
      <main>
        <section className="tl-top">
          <h1>Tools</h1>
          <ul className="tl-cards">
            {TOOLS.map(([href, title, line, Icon]) => (
              <li key={href}>
                <a href={href}>
                  <span className="tl-ico" aria-hidden="true"><Icon size={20} strokeWidth={1.7} /></span>
                  <span className="tl-txt"><b>{title}</b><span>{line}</span></span>
                  <ArrowRight className="tl-go" size={18} strokeWidth={1.8} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
