import React from 'react';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import '../landing.css';
import '../hero.css';
import './calc-widget-page.css';
import Nav from '../Nav.jsx';
import { Footer } from '../../components/site-chrome.jsx';
import WpBuilder from './WpBuilder.jsx';
import { CONTENT } from './content.jsx';
import { useWidgetBuilder } from '../widget-code/useWidgetBuilder.js';
import { CALCS, CALC_ORDER, HOW_TO_ID, WIDGET_MAIN_PATH } from '../widget-code/embedCode.js';
import { WIDGET_PAGES } from '../calc-widget/widgetMeta.js';
import { TRIAL_DAYS } from '../../aiFacts.js';

// The three pool calculator widget pages' one layout (Part 4 of the owner's brief of 2026-11-29): the back link, the
// h1 and its line, the builder for this page's calculator (./WpBuilder.jsx), what it works out and where pool
// companies use it, how to add it (the five builders' steps stay on the main page), the questions, more widgets and
// the pool pro band. Its own classes (wp-). pages/tool-widget-*.jsx each render it for one calculator.

const ORIGIN = 'https://getpoolnautics.com';
const SIGNUP = 'https://app.poolnautics.app/signup?theme=dark';

/** The page's structured data: WebPage, the breadcrumb (Home > Tools > Pool calculator widget > this page), FAQPage. */
export function widgetPageData(calc) {
  const meta = WIDGET_PAGES[calc];
  const url = `${ORIGIN}${meta.path}`;
  return [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, name: meta.h1, description: meta.description, inLanguage: 'en-US', isPartOf: { '@id': `${ORIGIN}/#website` } },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${ORIGIN}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Pool calculator widget', item: `${ORIGIN}${WIDGET_MAIN_PATH}` },
        { '@type': 'ListItem', position: 4, name: meta.crumb, item: url },
      ],
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: CONTENT[calc].faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
}

const List = ({ rows }) => <ul className="wp-list">{rows.map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}</ul>;

export default function WidgetPage({ calc }) {
  const meta = WIDGET_PAGES[calc];
  const c = CONTENT[calc];
  const b = useWidgetBuilder(calc);
  const useLink = (e) => {
    e.preventDefault();
    b.setMode('link');
    document.getElementById('builder')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };
  const others = CALC_ORDER.filter((k) => k !== calc);

  return (
    <div className="mktg wp-page relative min-h-screen font-sans antialiased">
      <Nav tone="light" overlay current={meta.path} />
      <main>
        <section className="wp-top">
          <a className="wp-backlink" href={WIDGET_MAIN_PATH}><ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />All calculator widgets</a>
          <h1>{meta.h1}</h1>
          <p className="wp-lede">{meta.lede}</p>
          <WpBuilder b={b} />
        </section>

        <section className="wp-sec wp-two">
          <div>
            <h2>What the widget works out</h2>
            <List rows={c.works} />
          </div>
          <div>
            <h2>Where pool companies use it</h2>
            <List rows={c.uses} />
          </div>
        </section>

        <section className="wp-sec" aria-labelledby="wp-how">
          <h2 id="wp-how">{`How to add the ${c.noun} to your site`}</h2>
          <p className="wp-how-p">Copy the code above and paste it into an HTML or embed block where you want the calculator to appear. It is a few lines of standard HTML, so there is no plugin to install. <a href={`${WIDGET_MAIN_PATH}#${HOW_TO_ID}`}>See the steps for WordPress, Wix, Squarespace and GoDaddy.</a></p>
          <p className="wp-fallback">Can&apos;t add code on your plan? <a href="#builder" onClick={useLink}>Link to the calculator instead.</a> It opens on our site with nothing to install.</p>
        </section>

        <section className="wp-sec" aria-labelledby="wp-faq">
          <h2 id="wp-faq">{c.faqH2}</h2>
          <div className="wp-faq">
            {c.faq.map(([q, a, node]) => <details key={q}><summary>{q}</summary><p>{node || a}</p></details>)}
          </div>
        </section>

        <section className="wp-sec" aria-labelledby="wp-more">
          <h2 id="wp-more">More pool calculator widgets</h2>
          <ul className="wp-more">
            {others.map((k) => <li key={k}><a href={WIDGET_PAGES[k].path}><b>{WIDGET_PAGES[k].crumb}</b><span>{CALCS[k].line}</span></a></li>)}
            <li><a href={WIDGET_MAIN_PATH}><b>All widgets and how to add them</b><span>Steps for WordPress, Wix, Squarespace and GoDaddy</span></a></li>
          </ul>
        </section>

        <div className="wp-pro-wrap">
          <aside className="wp-pro" aria-labelledby="wp-pro-k">
            <div>
              <p className="wp-pro-k" id="wp-pro-k">Are you a pool pro?</p>
              {/* TODO(owner): confirm this line describes the product accurately (landing/calc-widget-page/content.jsx). */}
              <p className="wp-pro-line">{c.pro}</p>
            </div>
            <div className="wp-pro-act">
              <a className="wp-pro-btn" href="/">See how it works<ArrowRight size={16} strokeWidth={2} aria-hidden="true" /></a>
              <a className="wp-pro-link" href={SIGNUP}>{`Get ${TRIAL_DAYS} days free`}</a>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
