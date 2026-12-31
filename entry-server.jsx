import React from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import App, { ROUTE_META } from './app.jsx';
import { structuredData as aiIntegrationsData } from './pages/ai-integrations.jsx';
import { structuredData as claudeData } from './pages/claude.jsx';
import { structuredData as pricingData } from './pages/pricing.jsx';
import { structuredData as workflowData } from './pages/workflow.jsx';
import { structuredData as billingData } from './pages/billing.jsx';
import { structuredData as routeSoftwareData } from './pages/route-software.jsx';
import { structuredData as mileageData } from './pages/mileage-tracking.jsx';
import { structuredData as fleetData } from './pages/fleet-management.jsx';
import { structuredData as priceData } from './pages/price-increases.jsx';
import { structuredData as guideRaisePricesData } from './pages/guide-raise-prices.jsx';
import { structuredData as guideStartBusinessData } from './pages/guide-start-business.jsx';
import { structuredData as guideChooseSoftwareData } from './pages/guide-choose-software.jsx';
import { structuredData as guideChemicalsData } from './pages/guide-chemicals.jsx';
import { structuredData as guideStabilizerData } from './pages/guide-stabilizer.jsx';
import { structuredData as guidePhosphatesData } from './pages/guide-phosphates.jsx';
import { structuredData as guideRouteData } from './pages/guide-route.jsx';
import { structuredData as guidePhData } from './pages/guide-ph.jsx';
import { structuredData as guideAlkalinityData } from './pages/guide-alkalinity.jsx';
import { structuredData as guideGreenPoolData } from './pages/guide-green-pool.jsx';
import { structuredData as guideShockData } from './pages/guide-shock.jsx';
import { structuredData as guideCloudyData } from './pages/guide-cloudy-pool.jsx';
import { structuredData as guideMustardData } from './pages/guide-mustard.jsx';
import { structuredData as guideCpoData } from './pages/guide-cpo.jsx';
import { structuredData as guideSaltData, CELL_PHOTOS as saltPhotos, PHOTO_DIR as saltPhotoDir } from './pages/guide-salt.jsx';
import { structuredData as guideFreeTotalData, DPD_PHOTO as freeTotalPhoto } from './pages/guide-free-total.jsx';
import { structuredData as guideSmellData } from './pages/guide-smell.jsx';
import { structuredData as toolPoolVolumeData } from './pages/tool-pool-volume.jsx';
import { structuredData as toolsData } from './pages/tools.jsx';
import { structuredData as widgetData } from './pages/tool-widget.jsx';
import { structuredData as widgetVolumeData } from './pages/tool-widget-volume.jsx';
import { structuredData as widgetStabilizerData } from './pages/tool-widget-stabilizer.jsx';
import { structuredData as widgetShockData } from './pages/tool-widget-shock.jsx';
import { structuredData as toolStabilizerData } from './pages/tool-stabilizer.jsx';
import { structuredData as toolChlorineData } from './pages/tool-chlorine.jsx';
import { structuredData as toolChlorineLevelData } from './pages/tool-chlorine-level.jsx';
import { structuredData as guidesData } from './pages/guides.jsx';
import { structuredData as switchSoftwareData } from './pages/switch-software.jsx';
import { structuredData as quickbooksData } from './pages/quickbooks.jsx';
import { structuredData as giveawayData } from './pages/giveaway.jsx';
import { structuredData as techAppData, appBanner, firstPaintScript as techAppFirstPaintScript } from './pages/tech-app.jsx';
import { homeFirstPaintScript } from './landing/firstPaint.js';
import { FAQS } from './landing/FaqSection.jsx';
import { QUESTIONS, questionAnswerText } from './landing/QuestionsSection.jsx';

// The homepage's one FAQPage: "Before you choose" (#questions) first, in page order, then the FAQ at the foot.
const homeFaq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    ...QUESTIONS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: questionAnswerText(f) } })),
    ...FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  ],
};

// Pre-rendering: the build renders these routes to real HTML (scripts/prerender.mjs), so search
// engines and AI crawlers that don't run JavaScript still get the whole page. The browser then
// hydrates it (main.jsx). Every other route still ships an empty #root and renders in the browser.
// To pre-render another route: add it here with its ROUTE_META entry, any JSON-LD for <head> and
// any script that must run before the page paints (headScript). Its components must render the same
// on the server as on first render in the browser: no window or document while rendering (effects
// are fine). The homepage goes in dist/index.html itself; the other addresses get an empty page.
export const PRERENDERED = {
  '/': { meta: ROUTE_META.home, headScript: homeFirstPaintScript, jsonLd: [homeFaq] }, // Organization, WebSite, software: index.html
  '/ai-and-automations': { meta: ROUTE_META.aiIntegrations, jsonLd: aiIntegrationsData },
  '/claude': { meta: ROUTE_META.claude, jsonLd: claudeData },
  '/pricing': { meta: ROUTE_META.pricing, jsonLd: pricingData },
  '/workflow': { meta: ROUTE_META.workflow, jsonLd: workflowData },
  '/pool-service-billing': { meta: ROUTE_META.billing, jsonLd: billingData },
  '/pool-route-software': { meta: ROUTE_META.routeSoftware, jsonLd: routeSoftwareData },
  '/pool-service-mileage-tracking': { meta: ROUTE_META.mileage, jsonLd: mileageData },
  '/pool-service-fleet-management': { meta: ROUTE_META.fleet, jsonLd: fleetData },
  '/pool-service-price-increases': { meta: ROUTE_META.priceIncreases, jsonLd: priceData },
  // The Article's image is its share image (ROUTE_META's ogImage).
  '/guides/how-to-raise-prices': {
    meta: ROUTE_META.guideRaisePrices,
    jsonLd: guideRaisePricesData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideRaisePrices.ogImage}` } : d)),
  },
  '/guides/how-to-start-a-pool-cleaning-business': {
    meta: ROUTE_META.guideStartBusiness,
    jsonLd: guideStartBusinessData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideStartBusiness.ogImage}` } : d)),
  },
  '/guides/how-to-choose-pool-service-software': {
    meta: ROUTE_META.guideChooseSoftware,
    jsonLd: guideChooseSoftwareData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideChooseSoftware.ogImage}` } : d)),
  },
  '/guides/how-to-find-out-if-a-pool-tech-is-stealing-chemicals': {
    meta: ROUTE_META.guideChemicals,
    jsonLd: guideChemicalsData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideChemicals.ogImage}` } : d)),
  },
  '/guides/pool-stabilizer-cyanuric-acid': {
    meta: ROUTE_META.guideStabilizer,
    jsonLd: guideStabilizerData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideStabilizer.ogImage}` } : d)),
  },
  '/guides/phosphates-in-pool': {
    meta: ROUTE_META.guidePhosphates,
    jsonLd: guidePhosphatesData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guidePhosphates.ogImage}` } : d)),
  },
  '/guides/buying-a-pool-route': {
    meta: ROUTE_META.guideRoute,
    jsonLd: guideRouteData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideRoute.ogImage}` } : d)),
  },
  '/guides/pool-ph': {
    meta: ROUTE_META.guidePh,
    jsonLd: guidePhData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guidePh.ogImage}` } : d)),
  },
  '/guides/pool-alkalinity': {
    meta: ROUTE_META.guideAlkalinity,
    jsonLd: guideAlkalinityData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideAlkalinity.ogImage}` } : d)),
  },
  '/guides/green-pool': {
    meta: ROUTE_META.guideGreenPool,
    jsonLd: guideGreenPoolData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideGreenPool.ogImage}` } : d)),
  },
  '/guides/how-to-shock-a-pool': {
    meta: ROUTE_META.guideShock,
    jsonLd: guideShockData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideShock.ogImage}` } : d)),
  },
  '/guides/cloudy-pool-water': {
    meta: ROUTE_META.guideCloudy,
    jsonLd: guideCloudyData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideCloudy.ogImage}` } : d)),
  },
  '/guides/mustard-algae': {
    meta: ROUTE_META.guideMustard,
    jsonLd: guideMustardData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideMustard.ogImage}` } : d)),
  },
  '/guides/cpo-certification': {
    meta: ROUTE_META.guideCpo,
    jsonLd: guideCpoData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideCpo.ogImage}` } : d)),
  },
  '/guides/how-to-adjust-a-salt-chlorine-generator': {
    meta: ROUTE_META.guideSalt,
    // The Article's images: the share image, then Part 7's before and after photos (the JPGs).
    jsonLd: guideSaltData.map((d) => (d['@type'] === 'Article' ? { ...d, image: [`https://getpoolnautics.com${ROUTE_META.guideSalt.ogImage}`, ...saltPhotos.map(([file]) => `https://getpoolnautics.com${saltPhotoDir}/${file}.jpg`)] } : d)),
  },
  '/guides/free-chlorine-vs-total-chlorine': {
    meta: ROUTE_META.guideFreeTotal,
    // The Article's images: the share image, then Part 3's DPD kit photo (the JPG).
    jsonLd: guideFreeTotalData.map((d) => (d['@type'] === 'Article' ? { ...d, image: [`https://getpoolnautics.com${ROUTE_META.guideFreeTotal.ogImage}`, `https://getpoolnautics.com${freeTotalPhoto}.jpg`] } : d)),
  },
  '/guides/why-does-my-pool-smell-like-chlorine': {
    meta: ROUTE_META.guideSmell,
    jsonLd: guideSmellData.map((d) => (d['@type'] === 'Article' ? { ...d, image: `https://getpoolnautics.com${ROUTE_META.guideSmell.ogImage}` } : d)),
  },
  '/tools/pool-volume-calculator': { meta: ROUTE_META.toolPoolVolume, jsonLd: toolPoolVolumeData },
  '/tools': { meta: ROUTE_META.tools, jsonLd: toolsData },
  '/tools/pool-calculator-widget': { meta: ROUTE_META.widget, jsonLd: widgetData },
  '/tools/pool-volume-calculator-widget': { meta: ROUTE_META.widgetVolume, jsonLd: widgetVolumeData },
  '/tools/pool-stabilizer-calculator-widget': { meta: ROUTE_META.widgetStabilizer, jsonLd: widgetStabilizerData },
  '/tools/pool-shock-calculator-widget': { meta: ROUTE_META.widgetShock, jsonLd: widgetShockData },
  '/tools/pool-stabilizer-calculator': { meta: ROUTE_META.toolStabilizer, jsonLd: toolStabilizerData },
  '/tools/pool-chlorine-calculator': { meta: ROUTE_META.toolChlorine, jsonLd: toolChlorineData },
  '/tools/pool-chlorine-level': { meta: ROUTE_META.toolChlorineLevel, jsonLd: toolChlorineLevelData },
  '/guides': { meta: ROUTE_META.guides, jsonLd: guidesData },
  '/switch-pool-service-software': { meta: ROUTE_META.switchSoftware, jsonLd: switchSoftwareData },
  '/pool-service-software-quickbooks-integration': { meta: ROUTE_META.quickbooks, jsonLd: quickbooksData },
  '/free-pool-service-software': { meta: ROUTE_META.giveaway, jsonLd: giveawayData }, // was /giveaway (it 301s here)
  '/giveaway/rules': { meta: ROUTE_META.giveawayRules }, // a stub, noindex until the rules text is in
  // The rest of the indexable pages: their own <head> and text in the served HTML, not the empty page
  // (whose head was the homepage's, canonical included, until JavaScript ran).
  '/contact': { meta: ROUTE_META.contact },
  '/tech-app': { meta: ROUTE_META.techApp, headScript: techAppFirstPaintScript, jsonLd: techAppData, headTags: [appBanner] },
  '/partners': { meta: ROUTE_META.partners },
  '/partners/kit': { meta: ROUTE_META.partnerKit },
  '/partners/terms': { meta: ROUTE_META.partnerTerms },
  '/terms': { meta: ROUTE_META.terms },
  '/privacy': { meta: ROUTE_META.privacy },
  '/technician-terms': { meta: ROUTE_META.technicianTerms },
  '/delete-account': { meta: ROUTE_META.deleteAccount },
};

/** The route's markup for #root, once every lazy part has loaded (the same tree main.jsx hydrates). */
export function render(path) {
  return new Promise((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, done) { html += chunk; done(); },
      final(done) { resolve(html); done(); },
    });
    const stream = renderToPipeableStream(
      <React.StrictMode>
        <App path={path} />
      </React.StrictMode>,
      {
        onAllReady() { stream.pipe(sink); },
        onShellError: reject,
        onError: reject,
      },
    );
  });
}
