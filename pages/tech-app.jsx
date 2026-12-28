import React from 'react';
import '../landing/landing.css';
import '../landing/hero.css';
import Nav from '../landing/Nav.jsx';
import TechApp, { FAQ } from '../landing/tech-app/TechApp.jsx';

// The page's first script, in the pre-rendered <head> (entry-server.jsx): see TechApp.jsx.
export { tapFirstPaintScript as firstPaintScript } from '../landing/tech-app/TechApp.jsx';
import { APP_STORE_ID, APP_STORE_URL } from '../landing/AppStoreBadge.jsx';
import { Footer } from '../components/site-chrome.jsx';

// /tech-app: the technician app in depth. The site's dark header over the page's dark hero, the page's
// content (landing/tech-app/TechApp.jsx, styled under .tap by tech-app.css), then the site footer.
// Pre-rendered (entry-server.jsx), so no window or document while rendering.

// Structured data, in the pre-rendered page's <head> (entry-server.jsx): the technician app on the App
// Store (free, iOS 15.1 or later, as its listing says), published by Poolnautics (index.html's
// Organization), and the questions as the page shows them (TechApp.jsx's FAQ).
const ORIGIN = 'https://getpoolnautics.com';
export const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    '@id': `${ORIGIN}/tech-app#app`,
    name: 'Poolnautics',
    description: 'The field app for pool service technicians: the day’s route, service reports with readings, chemicals and photos, and work orders, working offline. Technicians sign in with an invite from their pool service company.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'iOS 15.1 or later',
    downloadUrl: APP_STORE_URL,
    sameAs: APP_STORE_URL,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@id': `${ORIGIN}/#organization` },
    url: `${ORIGIN}/tech-app`,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  },
];
// Safari on iPhone: Apple's "Open in the App Store" banner, on this page only (entry-server.jsx).
export const appBanner = `<meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}">`;

export default function TechAppPage() {
  return (
    <>
      <Nav current="/tech-app" />
      <main className="tap">
        <TechApp />
      </main>
      <Footer />
    </>
  );
}
