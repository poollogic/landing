import React, { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, Sun, Zap } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/calc-widget/calc-widget.css';
import Nav from '../landing/Nav.jsx';
import { Footer } from '../components/site-chrome.jsx';
import CwBuilder from '../landing/calc-widget/CwBuilder.jsx';
import { useWidgetBuilder } from '../landing/widget-code/useWidgetBuilder.js';
import { HOW_TO_ID } from '../landing/widget-code/embedCode.js';
import { WIDGET_DESCRIPTION, WIDGET_H1, WIDGET_LEDE, WIDGET_PAGES, WIDGET_PATH } from '../landing/calc-widget/widgetMeta.js';
import { TRIAL_DAYS } from '../aiFacts.js';

// /tools/pool-calculator-widget: the pool calculator widgets' main page, from the owner's brief of 2026-11-29. The
// builder first (landing/calc-widget/CwBuilder.jsx), then the three widgets, how to add one on each website builder
// (all five panels in the served HTML; the tabs only show and hide), why, the questions and the pool pro band. Its
// own classes (cw-, landing/calc-widget/calc-widget.css): nothing from the tool pages. Structured data: WebPage, the
// breadcrumb (Home > Tools > Pool calculator widget) and FAQPage.
//
// Owner TODO (search for TODO(owner)): the pool pro band's line.

const ORIGIN = 'https://getpoolnautics.com';
const PAGE_URL = `${ORIGIN}${WIDGET_PATH}`;
const SIGNUP = 'https://app.poolnautics.app/signup?theme=dark';

// Each card's icon: plain line drawings, 22px, 1.7px stroke, navy. The volume one is the pool outline of the volume
// widget's Rectangle tab (embed/VolumeEmbed.jsx).
const ICONS = {
  volume: <svg width="22" height="22" viewBox="0 0 22 21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="16" height="11" rx="1.5" /></svg>,
  stabilizer: <Sun size={22} strokeWidth={1.7} aria-hidden="true" />,
  shock: <Zap size={22} strokeWidth={1.7} aria-hidden="true" />,
};

const CARDS = [
  ['volume', 'Pool volume calculator widget', 'Works out how many gallons or liters a pool holds. Rectangle, round, oval, L-shape and kidney pools, with an attached spa if there is one.'],
  ['stabilizer', 'Pool stabilizer calculator widget', 'Shows how much stabilizer (cyanuric acid) to add to reach a target level, or how much water to replace when the level is too high.'],
  ['shock', 'Pool shock calculator widget', "Gives the shock dose for a pool's size and stabilizer level, in liquid chlorine or cal hypo."],
];

// The five website builders: [tab, h3, steps, good to know]. All five are in the served HTML.
const BUILDERS = [
  ['WordPress', 'How to add a pool calculator to WordPress (no plugin needed)', [
    'Open the page or post where you want the calculator and click Edit.',
    'Click the + button where it should appear.',
    'Search for HTML and choose the Custom HTML block.',
    'Paste the embed code into the block.',
    'Click Update or Publish.',
  ], 'You do not need a plugin. This works on any self-hosted WordPress site. On WordPress.com, the lower plans remove embedded code when you publish, so you need a plan that allows it.'],
  ['Wix', 'How to add a pool calculator to a Wix site', [
    'Open your site in the Wix editor and go to the page.',
    'Click Add Elements (the + on the left).',
    'Choose Embed Code, then Embed HTML.',
    'Click Enter Code, paste the embed code and click Update.',
    'Drag the box so the whole calculator shows, then Publish.',
  ], 'Wix puts the calculator in a box you size yourself. Make it tall enough that nothing is cut off, and check it in the mobile editor too.'],
  ['Squarespace', 'How to add a pool calculator to Squarespace', [
    'Open the page and click Edit.',
    'Click + (or Add Block) where the calculator should go.',
    'Choose the Code block.',
    'Delete the sample text, paste the embed code, and leave the type set to HTML.',
    'Click Save.',
  ], 'Pasting this kind of code into a Code block needs a Core, Plus or Advanced plan (older names: Business and Commerce). It is not available on Basic or Personal.'],
  ['GoDaddy', 'How to add a pool calculator to a GoDaddy website', [
    'In Websites + Marketing, open your site and go to the page.',
    'Add a section where the calculator should go.',
    'Search for HTML and click Add.',
    'Paste the embed code into the Custom Code box.',
    'Leave Forced Height blank, preview it, then Publish.',
  ], 'Changes save as you go. If the calculator looks cut off, type a height into Forced Height, such as 600.'],
  ['Other', 'How to add it on Webflow, Shopify or any other website', [
    'Look for a block called HTML, Embed, Code or Custom code in your page editor.',
    'Paste the embed code into it and save.',
    'If someone else looks after your website, send them the code. It is a few lines of standard HTML and takes a couple of minutes.',
  ], 'Webflow, Shopify, Weebly, Duda and most other builders have an HTML or embed block. The name varies, the step is the same.'],
];

const WHY = [
  ['It answers the first question', '"How many gallons is my pool?" comes before almost every chemical question. Your visitors get the answer on your site, with your name and phone number beside it.'],
  ['It brings people back', 'Pool owners reach for a calculator each time they add chemicals. A page they return to all season is a page that keeps your company in front of them.'],
  ['It gives you something to share', 'Link to it from your Google Business Profile, your emails and your service reports. It is more useful to a customer than another photo of a clean pool.'],
];

const FAQ = [
  ['Is the pool calculator widget free?', 'Yes. There is no account and no sign-up. Copy the embed code and use it.'],
  ['Is there a pool volume calculator widget for my website?', 'Yes. Choose Pool volume above and copy the code. It handles rectangle, round, oval, L-shape and kidney pools, in gallons or liters.'],
  ['Do I need a WordPress plugin?', 'No. The calculator is a few lines of HTML that go in a Custom HTML block. There is nothing to install or update.'],
  ['Can I add a pool calculator to Wix or Squarespace?', 'Yes. Wix uses the Embed HTML element and Squarespace uses a Code block. The steps for both are above. Some Squarespace and WordPress.com plans do not allow embedded code.'],
  ['Does it work on phones?', 'Yes. The calculator resizes to fit the space you give it, and the fields are large enough to tap.'],
  ['Can I match it to my brand?', 'You can set one accent color and choose a light or dark version to suit your site. The rest stays neutral so it sits well on any page.'],
  ['Can I remove the Poolnautics credit?', 'The credit is how we keep the calculators free, so it stays.'],
  ['Will it slow my website down?', 'No. It loads after the rest of your page, and only when a visitor scrolls near it.'],
  ["Do you collect my visitors' information?", 'No names, emails or phone numbers. The calculator asks for pool measurements only. We count anonymous page loads so we know the widget is working, with no cookies.'],
  ['Can I use it on more than one page?', 'Yes. Use it on as many pages as you like, and add more than one calculator.'],
];

export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${PAGE_URL}#webpage`,
    url: PAGE_URL,
    name: WIDGET_H1,
    description: WIDGET_DESCRIPTION,
    inLanguage: 'en-US',
    isPartOf: { '@id': `${ORIGIN}/#website` },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Tools', item: `${ORIGIN}/tools` },
      { '@type': 'ListItem', position: 3, name: 'Pool calculator widget', item: PAGE_URL },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${PAGE_URL}#faq`,
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];

/** The five builders' tabs: every panel in the HTML, the tabs show one and hide the rest. */
function HowTabs() {
  const [on, setOn] = useState(0);
  const tabs = useRef([]);
  const keys = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? BUILDERS.length - 1 : (on + (e.key === 'ArrowLeft' ? -1 : 1) + BUILDERS.length) % BUILDERS.length;
    setOn(next);
    tabs.current[next]?.focus();
  };
  return (
    <>
      <div className="cw-tabs" role="tablist" aria-label="Website builder" onKeyDown={keys}>
        {BUILDERS.map(([tab], i) => (
          <button key={tab} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`cw-tab-${i}`} aria-controls={`cw-panel-${i}`}
            aria-selected={i === on} tabIndex={i === on ? 0 : -1} className={i === on ? 'is-on' : undefined} onClick={() => setOn(i)}>{tab}</button>
        ))}
      </div>
      {BUILDERS.map(([tab, h3, steps, good], i) => (
        <div key={tab} className="cw-panel" role="tabpanel" id={`cw-panel-${i}`} aria-labelledby={`cw-tab-${i}`} hidden={i !== on}>
          <div className="cw-panel-main">
            <h3>{h3}</h3>
            <ol className="cw-howsteps">{steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </div>
          <aside className="cw-good" aria-label="Good to know">
            <p className="cw-good-k">Good to know</p>
            <p>{good}</p>
          </aside>
        </div>
      ))}
    </>
  );
}

function PoolProBand() {
  return (
    <aside className="cw-pro" aria-labelledby="cw-pro-k">
      <div>
        <p className="cw-pro-k" id="cw-pro-k">Are you a pool pro?</p>
        {/* TODO(owner): confirm this line describes the product accurately. */}
        <p className="cw-pro-line">The same math runs inside Poolnautics, with each customer&apos;s pool size and readings already filled in.</p>
      </div>
      <div className="cw-pro-act">
        <a className="cw-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
        <a className="cw-pro-link" href={SIGNUP}>{`Get ${TRIAL_DAYS} days free`}</a>
      </div>
    </aside>
  );
}

export default function ToolWidgetPage() {
  const b = useWidgetBuilder('volume');
  const toBuilder = () => document.getElementById('builder')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const getCode = (calc) => (e) => { e.preventDefault(); b.setCalc(calc); b.setMode('code'); toBuilder(); };
  const useLink = (e) => { e.preventDefault(); b.setMode('link'); toBuilder(); };

  return (
    <div className="mktg cw-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay current={WIDGET_PATH} />
      <main>
        <section className="cw-top">
          <a className="cw-backlink" href="/tools"><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />More tools</a>
          <h1>{WIDGET_H1}</h1>
          <p className="cw-lede">{WIDGET_LEDE}</p>
          <CwBuilder b={b} />
        </section>

        <section className="cw-sec" aria-labelledby="cw-three">
          <h2 id="cw-three">Three pool calculator widgets</h2>
          <ul className="cw-cards">
            {CARDS.map(([k, h3, p]) => (
              <li key={k}>
                <span className="cw-card-icon">{ICONS[k]}</span>
                <h3><a href={WIDGET_PAGES[k].path}>{h3}</a></h3>
                <p>{p}</p>
                <a className="cw-getcode" href="#builder" onClick={getCode(k)}>Get the code ↑</a>
              </li>
            ))}
          </ul>
        </section>

        <section className="cw-sec" id={HOW_TO_ID} aria-labelledby="cw-how">
          <h2 id="cw-how">How to add the calculator to your website</h2>
          <p className="cw-sec-lede">Copy the embed code above, then follow the steps for the website builder you use.</p>
          <HowTabs />
          <p className="cw-fallback">Can&apos;t add code on your plan? <a href="#builder" onClick={useLink}>Link to the calculator instead.</a> It opens on our site with nothing to install.</p>
        </section>

        <section className="cw-sec" aria-labelledby="cw-why">
          <h2 id="cw-why">Why put a pool calculator on your website</h2>
          <div className="cw-why">
            {WHY.map(([h3, p]) => <div key={h3}><h3>{h3}</h3><p>{p}</p></div>)}
          </div>
        </section>

        <section className="cw-sec" aria-labelledby="cw-faq">
          <h2 id="cw-faq">Common questions</h2>
          <div className="cw-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </section>

        <div className="cw-pro-wrap"><PoolProBand /></div>
      </main>
      <Footer />
    </div>
  );
}
