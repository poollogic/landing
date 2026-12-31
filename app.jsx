import React, { useEffect, lazy, Suspense } from 'react';
import { REVIEWS_ON } from './landing/reviews/config.js';
import { installReviewLinks, isOAuthReturn } from './landing/reviews/openReview.js';
import { installPartnerLinks, isPartnerLinkPath } from './landing/partners/partnerRef.js';
import { PartnerLink } from './landing/partners/PartnerLink.jsx';
import { Nav, Footer } from './components/site-chrome.jsx';
import SiteHeader from './landing/Nav.jsx';
import { payoutRange, qualifyingLine } from './partnerProgram.js';
import { BILLING_TITLE, BILLING_DESCRIPTION } from './landing/billing-page/billingMeta.js';
import { ROUTE_TITLE, ROUTE_DESCRIPTION } from './landing/route-page/routeMeta.js';
import { MILEAGE_TITLE, MILEAGE_DESCRIPTION } from './landing/mileage-page/mileageMeta.js';
import { FLEET_TITLE, FLEET_DESCRIPTION } from './landing/fleet-page/fleetMeta.js';
import { GUIDE_TITLE, GUIDE_DESCRIPTION, GUIDE_OG_TITLE, GUIDE_OG_IMAGE_ALT } from './landing/guides/raisePricesMeta.js';
import { START_GUIDE_PATH, START_GUIDE_TITLE, START_GUIDE_DESCRIPTION, START_GUIDE_OG_TITLE } from './landing/guides/startBusinessMeta.js';
import { CHOOSE_GUIDE_PATH, CHOOSE_GUIDE_TITLE, CHOOSE_GUIDE_DESCRIPTION, CHOOSE_GUIDE_OG_TITLE } from './landing/guides/chooseSoftwareMeta.js';
import { CHEM_GUIDE_PATH, CHEM_GUIDE_TITLE, CHEM_GUIDE_DESCRIPTION, CHEM_GUIDE_OG_TITLE } from './landing/guides/chemicalsMeta.js';
import { STAB_GUIDE_PATH, STAB_GUIDE_TITLE, STAB_GUIDE_DESCRIPTION, STAB_GUIDE_OG_TITLE } from './landing/guides/stabilizerMeta.js';
import { PHOS_GUIDE_PATH, PHOS_GUIDE_TITLE, PHOS_GUIDE_DESCRIPTION, PHOS_GUIDE_OG_TITLE } from './landing/guides/phosphatesMeta.js';
import { ROUTE_GUIDE_PATH, ROUTE_GUIDE_TITLE, ROUTE_GUIDE_DESCRIPTION, ROUTE_GUIDE_OG_TITLE } from './landing/guides/routeMeta.js';
import { PH_GUIDE_PATH, PH_GUIDE_TITLE, PH_GUIDE_DESCRIPTION, PH_GUIDE_OG_TITLE } from './landing/guides/phMeta.js';
import { ALK_GUIDE_PATH, ALK_GUIDE_TITLE, ALK_GUIDE_DESCRIPTION, ALK_GUIDE_OG_TITLE } from './landing/guides/alkalinityMeta.js';
import { GREEN_GUIDE_PATH, GREEN_GUIDE_TITLE, GREEN_GUIDE_DESCRIPTION, GREEN_GUIDE_OG_TITLE } from './landing/guides/greenPoolMeta.js';
import { SHOCK_GUIDE_PATH, SHOCK_GUIDE_TITLE, SHOCK_GUIDE_DESCRIPTION, SHOCK_GUIDE_OG_TITLE } from './landing/guides/shockMeta.js';
import { CLOUDY_GUIDE_PATH, CLOUDY_GUIDE_TITLE, CLOUDY_GUIDE_DESCRIPTION, CLOUDY_GUIDE_OG_TITLE } from './landing/guides/cloudyPoolMeta.js';
import { MUSTARD_GUIDE_PATH, MUSTARD_GUIDE_TITLE, MUSTARD_GUIDE_DESCRIPTION, MUSTARD_GUIDE_OG_TITLE } from './landing/guides/mustardMeta.js';
import { CPO_GUIDE_PATH, CPO_GUIDE_TITLE, CPO_GUIDE_DESCRIPTION, CPO_GUIDE_OG_TITLE } from './landing/guides/cpoMeta.js';
import { SALT_GUIDE_PATH, SALT_GUIDE_TITLE, SALT_GUIDE_DESCRIPTION, SALT_GUIDE_OG_TITLE } from './landing/guides/saltMeta.js';
import { FT_GUIDE_PATH, FT_GUIDE_TITLE, FT_GUIDE_DESCRIPTION, FT_GUIDE_OG_TITLE } from './landing/guides/freeTotalMeta.js';
import { SMELL_GUIDE_PATH, SMELL_GUIDE_TITLE, SMELL_GUIDE_DESCRIPTION, SMELL_GUIDE_OG_TITLE } from './landing/guides/smellMeta.js';
import { LEVEL_TOOL_PATH, LEVEL_TOOL_TITLE, LEVEL_TOOL_DESCRIPTION, LEVEL_TOOL_OG_TITLE } from './landing/tools-chlorine-level/chlorineLevelMeta.js';
import { CHLORINE_TOOL_PATH, CHLORINE_TOOL_TITLE, CHLORINE_TOOL_DESCRIPTION, CHLORINE_TOOL_OG_TITLE } from './landing/tools-chlorine/chlorineToolMeta.js';
import { STAB_TOOL_PATH, STAB_TOOL_TITLE, STAB_TOOL_DESCRIPTION, STAB_TOOL_OG_TITLE } from './landing/tools-stabilizer/stabToolMeta.js';
import { POOL_VOLUME_PATH, POOL_VOLUME_TITLE, POOL_VOLUME_DESCRIPTION, POOL_VOLUME_OG_TITLE } from './landing/tools/toolsMeta.js';
import { TOOLS_INDEX_PATH, TOOLS_INDEX_TITLE, TOOLS_INDEX_DESCRIPTION, TOOLS_INDEX_OG_TITLE } from './landing/tools-index/toolsIndexMeta.js';
import { WIDGET_PATH, WIDGET_TITLE, WIDGET_DESCRIPTION, WIDGET_PAGES } from './landing/calc-widget/widgetMeta.js';
import { GUIDES_PATH, GUIDES_TITLE, GUIDES_DESCRIPTION, GUIDES_OG_TITLE } from './landing/guides/guidesMeta.js';
import { SWITCH_PATH, SWITCH_TITLE, SWITCH_DESCRIPTION, SWITCH_OG_TITLE, SWITCH_OG_DESCRIPTION } from './landing/switch-page/switchMeta.js';
import { QUICKBOOKS_PATH, QUICKBOOKS_TITLE, QUICKBOOKS_DESCRIPTION } from './landing/quickbooks-page/quickbooksMeta.js';
import { PRICE_TITLE, PRICE_DESCRIPTION, PRICE_OG_TITLE, PRICE_OG_IMAGE_ALT } from './landing/price-page/priceMeta.js';
import { PAGE_PATH as GIVEAWAY_PAGE_PATH, GIVEAWAY_RULES_PATH, GIVEAWAY_TITLE, GIVEAWAY_DESCRIPTION, RULES_TITLE, RULES_DESCRIPTION } from './landing/giveaway/giveawayMeta.js';
import { shareImage } from './shareImages.js';

// Sub-pages are each split into their own chunks — only fetched when visited.
const TermsPage = lazy(() => import('./pages/terms.jsx'));
const PrivacyPage = lazy(() => import('./pages/privacy.jsx'));
const TechAppPage = lazy(() => import('./pages/tech-app.jsx'));
const ContactPage = lazy(() => import('./pages/contact.jsx'));
const PricingPage = lazy(() => import('./pages/pricing.jsx'));
const ReservePage = lazy(() => import('./pages/reserve.jsx'));
const AiIntegrationsPage = lazy(() => import('./pages/ai-integrations.jsx'));
const ClaudePage = lazy(() => import('./pages/claude.jsx'));
const PartnersPage = lazy(() => import('./pages/partners.jsx'));
const PartnerTermsPage = lazy(() => import('./pages/partner-terms.jsx'));
const TechnicianTermsPage = lazy(() => import('./pages/technician-terms.jsx'));
const DeleteAccountPage = lazy(() => import('./pages/delete-account.jsx'));
const PartnerKitPage = lazy(() => import('./pages/partner-kit.jsx'));
const WorkflowPage = lazy(() => import('./pages/workflow.jsx'));
const BillingPage = lazy(() => import('./pages/billing.jsx'));
const RouteSoftwarePage = lazy(() => import('./pages/route-software.jsx'));
const MileageTrackingPage = lazy(() => import('./pages/mileage-tracking.jsx'));
const FleetManagementPage = lazy(() => import('./pages/fleet-management.jsx'));
const PriceIncreasesPage = lazy(() => import('./pages/price-increases.jsx'));
const GuideRaisePricesPage = lazy(() => import('./pages/guide-raise-prices.jsx'));
const GuideStartBusinessPage = lazy(() => import('./pages/guide-start-business.jsx'));
const GuideChooseSoftwarePage = lazy(() => import('./pages/guide-choose-software.jsx'));
const GuideChemicalsPage = lazy(() => import('./pages/guide-chemicals.jsx'));
const GuideStabilizerPage = lazy(() => import('./pages/guide-stabilizer.jsx'));
const GuidePhosphatesPage = lazy(() => import('./pages/guide-phosphates.jsx'));
const GuideRoutePage = lazy(() => import('./pages/guide-route.jsx'));
const GuidePhPage = lazy(() => import('./pages/guide-ph.jsx'));
const GuideAlkalinityPage = lazy(() => import('./pages/guide-alkalinity.jsx'));
const GuideGreenPoolPage = lazy(() => import('./pages/guide-green-pool.jsx'));
const GuideShockPage = lazy(() => import('./pages/guide-shock.jsx'));
const GuideCloudyPoolPage = lazy(() => import('./pages/guide-cloudy-pool.jsx'));
const GuideMustardPage = lazy(() => import('./pages/guide-mustard.jsx'));
const GuideCpoPage = lazy(() => import('./pages/guide-cpo.jsx'));
const GuideSaltPage = lazy(() => import('./pages/guide-salt.jsx'));
const GuideFreeTotalPage = lazy(() => import('./pages/guide-free-total.jsx'));
const GuideSmellPage = lazy(() => import('./pages/guide-smell.jsx'));
const ToolPoolVolumePage = lazy(() => import('./pages/tool-pool-volume.jsx'));
const ToolsPage = lazy(() => import('./pages/tools.jsx'));
const ToolWidgetPage = lazy(() => import('./pages/tool-widget.jsx'));
const ToolWidgetVolumePage = lazy(() => import('./pages/tool-widget-volume.jsx'));
const ToolWidgetStabilizerPage = lazy(() => import('./pages/tool-widget-stabilizer.jsx'));
const ToolWidgetShockPage = lazy(() => import('./pages/tool-widget-shock.jsx'));
const ToolStabilizerPage = lazy(() => import('./pages/tool-stabilizer.jsx'));
const ToolChlorinePage = lazy(() => import('./pages/tool-chlorine.jsx'));
const ToolChlorineLevelPage = lazy(() => import('./pages/tool-chlorine-level.jsx'));
const GuidesPage = lazy(() => import('./pages/guides.jsx'));
const SwitchSoftwarePage = lazy(() => import('./pages/switch-software.jsx'));
const QuickBooksPage = lazy(() => import('./pages/quickbooks.jsx'));
const GiveawayPage = lazy(() => import('./pages/giveaway.jsx'));
const GiveawayRulesPage = lazy(() => import('./pages/giveaway-rules.jsx'));
const LandingPage = lazy(() => import('./pages/landing.jsx'));
// Customer reviews: only with VITE_REVIEWS=1 (landing/reviews/config.js). Off, both addresses show the
// homepage, marked noindex, like any unknown address, and none of it is built. On, writing a review is a
// popup over any page (landing/reviews/openReview.js); /reviews/write is the reviews page with it open.
const ReviewsPage = REVIEWS_ON ? lazy(() => import('./pages/reviews.jsx')) : null;
const ReviewOAuthReturn = REVIEWS_ON ? lazy(() => import('./landing/reviews/ReviewDialog.jsx').then((m) => ({ default: m.OAuthReturn }))) : null;

// Page defaults — accent color, hero layout, density, theme.
// EDITMODE markers are preserved so the external prototype editor can still patch this object.
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#3B82F6",
  "heroLayout": "stacked",
  "headline": "Pool service software your techs can run on day one",
  "subhead": "Pool service software for routes, chemistry tracking, repairs, and billing — all in one app your techs can use day one.",
  "density": "default",
  "theme": "light"
}/*EDITMODE-END*/;

const isTermsPath = (p) => p === '/terms' || p === '/terms/';
const isPrivacyPath = (p) => p === '/privacy' || p === '/privacy/';
const isTechAppPath = (p) => p === '/tech-app' || p === '/tech-app/';
const isContactPath = (p) => p === '/contact' || p === '/contact/';
const isPricingPath = (p) => p === '/pricing' || p === '/pricing/';
const isReservePath = (p) => p === '/reserve' || p === '/reserve/';
export const isAiIntegrationsPath = (p) => p === '/ai-and-automations' || p === '/ai-and-automations/';
const isClaudePath = (p) => p === '/claude' || p === '/claude/';
const isPartnersPath = (p) => p === '/partners' || p === '/partners/';
const isPartnerTermsPath = (p) => p === '/partners/terms' || p === '/partners/terms/';
// The phone app's sign-in links here (the box on its location screen).
const isTechnicianTermsPath = (p) => p === '/technician-terms' || p === '/technician-terms/';
// Google Play's account deletion page: the URL is in the Play Console listing, so it stays exactly this.
const isDeleteAccountPath = (p) => p === '/delete-account' || p === '/delete-account/';
const isPartnerKitPath = (p) => p === '/partners/kit' || p === '/partners/kit/';
const isWorkflowPath = (p) => p === '/workflow' || p === '/workflow/';
const isBillingPath = (p) => p === '/pool-service-billing' || p === '/pool-service-billing/'; // /billing 301s here (public/_redirects)
const isRouteSoftwarePath = (p) => p === '/pool-route-software' || p === '/pool-route-software/';
// Exactly this address (Cloudflare 308s the trailing-slash and .html forms to it).
const isMileagePath = (p) => p === '/pool-service-mileage-tracking';
const isFleetPath = (p) => p === '/pool-service-fleet-management';
const isPricePath = (p) => p === '/pool-service-price-increases';
const isGuideRaisePricesPath = (p) => p === '/guides/how-to-raise-prices';
const isGuideStartBusinessPath = (p) => p === START_GUIDE_PATH;
const isGuideChooseSoftwarePath = (p) => p === CHOOSE_GUIDE_PATH;
const isGuideChemicalsPath = (p) => p === CHEM_GUIDE_PATH;
const isGuideStabilizerPath = (p) => p === STAB_GUIDE_PATH;
const isGuidePhosphatesPath = (p) => p === PHOS_GUIDE_PATH;
const isGuideRoutePath = (p) => p === ROUTE_GUIDE_PATH;
const isGuidePhPath = (p) => p === PH_GUIDE_PATH;
const isGuideAlkalinityPath = (p) => p === ALK_GUIDE_PATH;
const isGuideGreenPoolPath = (p) => p === GREEN_GUIDE_PATH;
const isGuideShockPath = (p) => p === SHOCK_GUIDE_PATH;
const isGuideCloudyPath = (p) => p === CLOUDY_GUIDE_PATH;
const isGuideMustardPath = (p) => p === MUSTARD_GUIDE_PATH;
const isGuideCpoPath = (p) => p === CPO_GUIDE_PATH;
const isGuideSaltPath = (p) => p === SALT_GUIDE_PATH;
const isGuideFreeTotalPath = (p) => p === FT_GUIDE_PATH;
const isGuideSmellPath = (p) => p === SMELL_GUIDE_PATH;
const isToolPoolVolumePath = (p) => p === POOL_VOLUME_PATH;
const isToolsPath = (p) => p === TOOLS_INDEX_PATH;
const isWidgetPath = (p) => p === WIDGET_PATH;
const isWidgetVolumePath = (p) => p === WIDGET_PAGES.volume.path;
const isWidgetStabilizerPath = (p) => p === WIDGET_PAGES.stabilizer.path;
const isWidgetShockPath = (p) => p === WIDGET_PAGES.shock.path;
const isToolStabilizerPath = (p) => p === STAB_TOOL_PATH;
const isToolChlorinePath = (p) => p === CHLORINE_TOOL_PATH;
const isToolChlorineLevelPath = (p) => p === LEVEL_TOOL_PATH;
const isGuidesPath = (p) => p === GUIDES_PATH;
const isSwitchPath = (p) => p === SWITCH_PATH;
const isQuickBooksPath = (p) => p === QUICKBOOKS_PATH;
// The giveaway page (/free-pool-service-software since 2026-12-22; /giveaway 301s to it, public/_redirects)
// and its rules: exactly these addresses (Cloudflare 308s the trailing-slash and .html forms).
const isGiveawayPath = (p) => p === GIVEAWAY_PAGE_PATH;
const isGiveawayRulesPath = (p) => p === GIVEAWAY_RULES_PATH;
const isReviewsPath = (p) => REVIEWS_ON && (p === '/reviews' || p === '/reviews/');
const isReviewWritePath = (p) => REVIEWS_ON && (p === '/reviews/write' || p === '/reviews/write/');

const SITE_ORIGIN = 'https://getpoolnautics.com';
// The site's share image and its alt text, as in index.html.
const SITE_OG_IMAGE = '/og-image.png';
const SITE_OG_IMAGE_ALT = 'Poolnautics: Run your pool route. Don’t let it run you.';

// ogImage / ogImageAlt: the page's own share image (shareImage, from shareImages.js), written into og:image,
// twitter:image and og:image:alt by scripts/prerender.mjs. A page without one keeps the site's /og-image.png.
export const ROUTE_META = {
  home: {
    title: 'Poolnautics: All-in-One Pool Service Software',
    description: "Automated recurring billing and late notices. Eliminate overdue accounts. Unlimited techs, and an app they'll like. Built how a pool company runs.",
    ogTitle: 'Poolnautics: All-in-One Pool Service Software', // the same as the title (owner, 2026-12-05)
    ...shareImage('home'),
    path: '/',
  },
  pricing: {
    title: 'Pool Service Software Pricing — Poolnautics',
    description: 'Insight from $49/mo and Vision from $79/mo, priced by active customers, with unlimited technicians and office staff. 25% off yearly. 30-day free trial.',
    ...shareImage('pricing'),
    path: '/pricing',
  },
  reserve: {
    title: 'Reserve your spot — Poolnautics',
    description: 'Poolnautics brings on new pool companies in small groups, so every route is set up right. Reserve your spot in the next group.',
    path: '/reserve',
  },
  // Pre-rendered at build time (entry-server.jsx), so this is also what the served HTML carries.
  aiIntegrations: {
    title: 'All-in-One Pool Service Automation Software | Poolnautics',
    description: 'Imagine a pool business where recurring billing, late notices, late fees and so much more quietly run without you doing anything. Start your free trial.',
    ...shareImage('aiIntegrations'),
    path: '/ai-and-automations',
  },
  // The Claude connector (pages/claude.jsx). Pre-rendered.
  claude: {
    // No " | Poolnautics" on purpose (owner, 2026-12-04).
    title: 'Automate Your Pool Service Business with Claude AI',
    description: 'Poolnautics + Claude MCP automates quotes, invoices, late-payment reminders and route checks. Put an end to the monotony of running a pool company.',
    ...shareImage('claude'),
    path: '/claude',
  },
  techApp: {
    title: 'Pool Service Technician App | Poolnautics',
    description: 'The pool service technician app for routes, water readings, required photos and work orders. GPS-stamped reports, and it keeps working with no signal.',
    ...shareImage('techApp'),
    path: '/tech-app',
  },
  contact: {
    title: 'Contact Poolnautics — Get a Demo or Ask a Question',
    description: 'Get a demo on your own routes, ask a question, or reach Poolnautics support, partnerships and legal. Our team replies within one business day.',
    ...shareImage('contact'),
    path: '/contact',
  },
  terms: {
    title: 'Terms of Service — Poolnautics',
    description: 'The terms for using Poolnautics pool service software: accounts, payments through Stripe, your responsibilities as a subscriber, the technician app, and more.',
    ...shareImage('terms'),
    path: '/terms',
  },
  privacy: {
    title: 'Privacy Policy — Poolnautics',
    description: 'How Poolnautics collects, uses and protects information from pool service companies, their customers, and the technicians who use the Poolnautics app.',
    ...shareImage('privacy'),
    path: '/privacy',
  },
  partners: {
    title: 'Partner Program — Poolnautics',
    description: `Get paid when pool pros switch to Poolnautics: a flat ${payoutRange()} for ${qualifyingLine()}, set by its plan and size.`,
    ...shareImage('partners'),
    path: '/partners',
  },
  technicianTerms: {
    title: 'Technician App Terms — Poolnautics',
    description: 'What a pool technician agrees to when they first sign in to the Poolnautics app: location on service reports, mileage logging, route review during work hours, and changing location access.',
    ...shareImage('technicianTerms'),
    path: '/technician-terms',
  },
  deleteAccount: {
    title: 'Delete your account — Poolnautics',
    description: 'How to delete your Poolnautics account, in the app or without it, and what is deleted and what is kept, for technicians using the Poolnautics app and for pool service companies.',
    ...shareImage('deleteAccount'),
    path: '/delete-account',
  },
  partnerTerms: {
    title: 'Partner Program Terms — Poolnautics',
    description: 'The terms of the Poolnautics Partner Program: referrals, what you earn per paying technician, payouts, disclosure and what partners may not do.',
    ...shareImage('partnerTerms'),
    path: '/partners/terms',
  },
  partnerKit: {
    title: 'Partner kit — Poolnautics',
    description: 'The Poolnautics partner disclosure kit: the exact words to use on each platform, and what partners can and can\'t say.',
    ...shareImage('partnerKit'),
    path: '/partners/kit',
  },
  reviews: {
    title: 'Poolnautics reviews from pool service pros',
    description: 'Reviews of Poolnautics pool service software from verified pool companies, newest first, whatever the rating.',
    path: '/reviews',
  },
  reviewWrite: {
    title: 'Write a review — Poolnautics',
    description: 'Tell other pool pros what you think of Poolnautics.',
    path: '/reviews/write',
    robots: 'noindex,follow',
  },
  // Pre-rendered at build time (entry-server.jsx).
  workflow: {
    title: 'Pool Repair & Work Order Software | Poolnautics',
    description: 'Repair requests, quotes, work orders and invoices for pool service companies. Poolnautics takes every repair from the tech’s request to a paid invoice.',
    ...shareImage('workflow'),
    path: '/workflow',
  },
  // Pre-rendered at build time (entry-server.jsx). Indexed from Nov 19, 2026 (in the sitemap, linked
  // from the nav's Features menu). It was /billing, then /recurring-billing until Nov 22, 2026.
  billing: {
    title: BILLING_TITLE, // landing/billing-page/billingMeta.js, shared with the page's WebPage JSON-LD
    description: BILLING_DESCRIPTION,
    ...shareImage('billing'),
    path: '/pool-service-billing',
  },
  // Pre-rendered at build time (entry-server.jsx). Indexed from Nov 21, 2026: "pool route software".
  routeSoftware: {
    title: ROUTE_TITLE, // landing/route-page/routeMeta.js, shared with the page's WebPage JSON-LD
    description: ROUTE_DESCRIPTION,
    ...shareImage('routeSoftware'),
    path: '/pool-route-software',
  },
  // Pre-rendered at build time (entry-server.jsx). Mileage tracking, from Nov 25, 2026.
  mileage: {
    title: MILEAGE_TITLE, // landing/mileage-page/mileageMeta.js, shared with the page's WebPage JSON-LD
    description: MILEAGE_DESCRIPTION,
    ...shareImage('mileage'),
    path: '/pool-service-mileage-tracking',
  },
  // Pre-rendered at build time (entry-server.jsx). Fleet management, from Nov 25, 2026.
  fleet: {
    title: FLEET_TITLE, // landing/fleet-page/fleetMeta.js, shared with the page's WebPage JSON-LD
    description: FLEET_DESCRIPTION,
    ...shareImage('fleet'),
    path: '/pool-service-fleet-management',
  },
  // Pre-rendered at build time (entry-server.jsx). Raising prices, from Nov 25, 2026. Its own share title
  // and image (scripts/prerender.mjs writes ogImage into og:image and twitter:image).
  priceIncreases: {
    title: PRICE_TITLE, // landing/price-page/priceMeta.js, shared with the page's WebPage JSON-LD
    description: PRICE_DESCRIPTION,
    ogTitle: PRICE_OG_TITLE,
    ogImage: '/og/pool-service-price-increases.png', // 1200 × 630, this page's own (public/og/)
    ogImageAlt: PRICE_OG_IMAGE_ALT,
    path: '/pool-service-price-increases',
  },
  // Pre-rendered at build time (entry-server.jsx). The first guide, from Nov 25, 2026: an article (og:type),
  // its own share title and image.
  guideRaisePrices: {
    title: GUIDE_TITLE, // landing/guides/raisePricesMeta.js, shared with the page's Article JSON-LD
    description: GUIDE_DESCRIPTION,
    ogTitle: GUIDE_OG_TITLE,
    ogType: 'article',
    ogImage: '/og/how-to-raise-prices.png', // 1200 × 630, this page's own (public/og/)
    ogImageAlt: GUIDE_OG_IMAGE_ALT,
    path: '/guides/how-to-raise-prices',
  },
  // Pre-rendered at build time (entry-server.jsx). The second guide, from Nov 27, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideStartBusiness: {
    title: START_GUIDE_TITLE, // landing/guides/startBusinessMeta.js, shared with the page's Article JSON-LD
    description: START_GUIDE_DESCRIPTION,
    ogTitle: START_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideStartBusiness'),
    path: START_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The third guide, from Nov 27, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideChooseSoftware: {
    title: CHOOSE_GUIDE_TITLE, // landing/guides/chooseSoftwareMeta.js, shared with the page's Article JSON-LD
    description: CHOOSE_GUIDE_DESCRIPTION,
    ogTitle: CHOOSE_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideChooseSoftware'),
    path: CHOOSE_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The fourth guide, from Nov 28, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideChemicals: {
    title: CHEM_GUIDE_TITLE, // landing/guides/chemicalsMeta.js, shared with the page's Article JSON-LD
    description: CHEM_GUIDE_DESCRIPTION,
    ogTitle: CHEM_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideChemicals'),
    path: CHEM_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The fifth guide, from Nov 28, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideStabilizer: {
    title: STAB_GUIDE_TITLE, // landing/guides/stabilizerMeta.js, shared with the page's Article JSON-LD
    description: STAB_GUIDE_DESCRIPTION,
    ogTitle: STAB_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideStabilizer'),
    path: STAB_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The sixth guide, from Nov 28, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guidePhosphates: {
    title: PHOS_GUIDE_TITLE, // landing/guides/phosphatesMeta.js, shared with the page's Article JSON-LD
    description: PHOS_GUIDE_DESCRIPTION,
    ogTitle: PHOS_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guidePhosphates'),
    path: PHOS_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The seventh guide, from Nov 28, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideRoute: {
    title: ROUTE_GUIDE_TITLE, // landing/guides/routeMeta.js, shared with the page's Article JSON-LD
    description: ROUTE_GUIDE_DESCRIPTION,
    ogTitle: ROUTE_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideRoute'),
    path: ROUTE_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The eighth guide, from Nov 28, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guidePh: {
    title: PH_GUIDE_TITLE, // landing/guides/phMeta.js, shared with the page's Article JSON-LD
    description: PH_GUIDE_DESCRIPTION,
    ogTitle: PH_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guidePh'),
    path: PH_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The ninth guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideAlkalinity: {
    title: ALK_GUIDE_TITLE, // landing/guides/alkalinityMeta.js, shared with the page's Article JSON-LD
    description: ALK_GUIDE_DESCRIPTION,
    ogTitle: ALK_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideAlkalinity'),
    path: ALK_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The tenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideGreenPool: {
    title: GREEN_GUIDE_TITLE, // landing/guides/greenPoolMeta.js, shared with the page's Article JSON-LD
    description: GREEN_GUIDE_DESCRIPTION,
    ogTitle: GREEN_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideGreenPool'),
    path: GREEN_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The eleventh guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideShock: {
    title: SHOCK_GUIDE_TITLE, // landing/guides/shockMeta.js, shared with the page's Article JSON-LD
    description: SHOCK_GUIDE_DESCRIPTION,
    ogTitle: SHOCK_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideShock'),
    path: SHOCK_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The twelfth guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideCloudy: {
    title: CLOUDY_GUIDE_TITLE, // landing/guides/cloudyPoolMeta.js, shared with the page's Article JSON-LD
    description: CLOUDY_GUIDE_DESCRIPTION,
    ogTitle: CLOUDY_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideCloudy'),
    path: CLOUDY_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The thirteenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideMustard: {
    title: MUSTARD_GUIDE_TITLE, // landing/guides/mustardMeta.js, shared with the page's Article JSON-LD
    description: MUSTARD_GUIDE_DESCRIPTION,
    ogTitle: MUSTARD_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideMustard'),
    path: MUSTARD_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The fourteenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title (the page's title without the brand) and image (shareImages.js).
  guideCpo: {
    title: CPO_GUIDE_TITLE, // landing/guides/cpoMeta.js, shared with the page's Article JSON-LD
    description: CPO_GUIDE_DESCRIPTION,
    ogTitle: CPO_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideCpo'),
    path: CPO_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The fifteenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title and image (shareImages.js).
  guideSalt: {
    title: SALT_GUIDE_TITLE, // landing/guides/saltMeta.js, shared with the page's Article JSON-LD
    description: SALT_GUIDE_DESCRIPTION,
    ogTitle: SALT_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideSalt'),
    path: SALT_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The sixteenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title and image (shareImages.js).
  guideFreeTotal: {
    title: FT_GUIDE_TITLE, // landing/guides/freeTotalMeta.js, shared with the page's Article JSON-LD
    description: FT_GUIDE_DESCRIPTION,
    ogTitle: FT_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideFreeTotal'),
    path: FT_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The seventeenth guide, from Nov 29, 2026: an article (og:type),
  // its own share title and image (shareImages.js). Its title has no " | Poolnautics" ending (the brief).
  guideSmell: {
    title: SMELL_GUIDE_TITLE, // landing/guides/smellMeta.js, shared with the page's Article JSON-LD
    description: SMELL_GUIDE_DESCRIPTION,
    ogTitle: SMELL_GUIDE_OG_TITLE,
    ogType: 'article',
    ...shareImage('guideSmell'),
    path: SMELL_GUIDE_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The first tool, from Nov 29, 2026: its own share title (the
  // page's title without the brand) and image (shareImages.js).
  toolPoolVolume: {
    title: POOL_VOLUME_TITLE, // landing/tools/toolsMeta.js
    description: POOL_VOLUME_DESCRIPTION,
    ogTitle: POOL_VOLUME_OG_TITLE,
    ...shareImage('toolPoolVolume'),
    path: POOL_VOLUME_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The second tool, from Nov 29, 2026: its own share title and image.
  toolStabilizer: {
    title: STAB_TOOL_TITLE, // landing/tools-stabilizer/stabToolMeta.js
    description: STAB_TOOL_DESCRIPTION,
    ogTitle: STAB_TOOL_OG_TITLE,
    ...shareImage('toolStabilizer'),
    path: STAB_TOOL_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The third tool, from Nov 29, 2026: its own share title and image.
  toolChlorine: {
    title: CHLORINE_TOOL_TITLE, // landing/tools-chlorine/chlorineToolMeta.js
    description: CHLORINE_TOOL_DESCRIPTION,
    ogTitle: CHLORINE_TOOL_OG_TITLE,
    ...shareImage('toolChlorine'),
    path: CHLORINE_TOOL_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The chlorine level tool, from Nov 29, 2026: its own share title and image.
  toolChlorineLevel: {
    title: LEVEL_TOOL_TITLE, // landing/tools-chlorine-level/chlorineLevelMeta.js
    description: LEVEL_TOOL_DESCRIPTION,
    ogTitle: LEVEL_TOOL_OG_TITLE,
    ...shareImage('toolChlorineLevel'),
    path: LEVEL_TOOL_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The tools' index, from Nov 29, 2026: its own share title and
  // image (shareImages.js).
  tools: {
    title: TOOLS_INDEX_TITLE, // landing/tools-index/toolsIndexMeta.js
    description: TOOLS_INDEX_DESCRIPTION,
    ogTitle: TOOLS_INDEX_OG_TITLE,
    ...shareImage('tools'),
    path: TOOLS_INDEX_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The pool calculator widgets' main page and the three widget pages,
  // from Nov 29, 2026 (landing/calc-widget/widgetMeta.js): no brand in the title, like the other tools.
  widget: {
    title: WIDGET_TITLE,
    description: WIDGET_DESCRIPTION,
    ogTitle: WIDGET_TITLE,
    ...shareImage('widget'),
    path: WIDGET_PATH,
  },
  widgetVolume: {
    title: WIDGET_PAGES.volume.title,
    description: WIDGET_PAGES.volume.description,
    ogTitle: WIDGET_PAGES.volume.title,
    ...shareImage('widgetVolume'),
    path: WIDGET_PAGES.volume.path,
  },
  widgetStabilizer: {
    title: WIDGET_PAGES.stabilizer.title,
    description: WIDGET_PAGES.stabilizer.description,
    ogTitle: WIDGET_PAGES.stabilizer.title,
    ...shareImage('widgetStabilizer'),
    path: WIDGET_PAGES.stabilizer.path,
  },
  widgetShock: {
    title: WIDGET_PAGES.shock.title,
    description: WIDGET_PAGES.shock.description,
    ogTitle: WIDGET_PAGES.shock.title,
    ...shareImage('widgetShock'),
    path: WIDGET_PAGES.shock.path,
  },
  // Pre-rendered at build time (entry-server.jsx). The guides' index, from Nov 27, 2026: its own share
  // title (the page's title without the brand) and image (shareImages.js).
  guides: {
    title: GUIDES_TITLE, // landing/guides/guidesMeta.js, shared with the page's JSON-LD
    description: GUIDES_DESCRIPTION,
    ogTitle: GUIDES_OG_TITLE,
    ...shareImage('guides'),
    path: GUIDES_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). Switching from other pool software, from Nov 25, 2026:
  // its own share title and description.
  // Pre-rendered at build time (entry-server.jsx). The QuickBooks Online integration (owner's spec, Dec 31,
  // 2026): its share title and description are the page's own.
  quickbooks: {
    title: QUICKBOOKS_TITLE, // landing/quickbooks-page/quickbooksMeta.js, shared with the page's WebPage JSON-LD
    description: QUICKBOOKS_DESCRIPTION,
    ...shareImage('quickbooks'),
    path: QUICKBOOKS_PATH,
  },
  switchSoftware: {
    title: SWITCH_TITLE, // landing/switch-page/switchMeta.js, shared with the page's WebPage JSON-LD
    description: SWITCH_DESCRIPTION,
    ogTitle: SWITCH_OG_TITLE,
    ogDescription: SWITCH_OG_DESCRIPTION,
    path: SWITCH_PATH,
  },
  // Pre-rendered at build time (entry-server.jsx). The giveaway page (Dec 2026): in the sitemap, not the menu.
  giveaway: {
    title: GIVEAWAY_TITLE, // landing/giveaway/giveawayMeta.js, shared with the page's WebPage JSON-LD
    description: GIVEAWAY_DESCRIPTION,
    ...shareImage('giveaway'),
    path: GIVEAWAY_PAGE_PATH,
  },
  // Its official rules.
  giveawayRules: {
    title: RULES_TITLE,
    description: RULES_DESCRIPTION,
    ...shareImage('giveawayRules'),
    path: GIVEAWAY_RULES_PATH,
  },
};

const setMeta = (selector, attr, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    const [, key, name] = selector.match(/^meta\[(name|property)="([^"]+)"\]$/) || [];
    if (key && name) el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
};

const applyRouteMeta = (meta) => {
  const url = SITE_ORIGIN + meta.path;
  document.title = meta.title;
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[name="robots"]', 'content', meta.robots || 'index,follow,max-image-preview:large');
  setMeta('meta[property="og:title"]', 'content', meta.ogTitle || meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.ogDescription || meta.description);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[name="twitter:title"]', 'content', meta.ogTitle || meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.ogDescription || meta.description);
  // The share image follows the page too (the served HTML already has it; this keeps it right after moving
  // between pages in the browser). index.html's is the site's, for pages without their own.
  setMeta('meta[property="og:image"]', 'content', SITE_ORIGIN + (meta.ogImage || SITE_OG_IMAGE));
  setMeta('meta[name="twitter:image"]', 'content', SITE_ORIGIN + (meta.ogImage || SITE_OG_IMAGE));
  setMeta('meta[property="og:image:alt"]', 'content', meta.ogImageAlt || SITE_OG_IMAGE_ALT);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);
};

// path: the route to render. The browser reads its own; the build's pre-renderer passes it (entry-server.jsx).
const App = ({ path: pathProp }) => {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', TWEAK_DEFAULTS.accent);
    root.style.setProperty('--accent-ink', `color-mix(in oklab, ${TWEAK_DEFAULTS.accent} 80%, black)`);
    document.body.dataset.density = TWEAK_DEFAULTS.density;
    document.body.dataset.theme = TWEAK_DEFAULTS.theme;
  }, []);

  useEffect(() => { if (REVIEWS_ON) installReviewLinks(); }, []);
  // A partner's page visited in the last 90 days: every link into the app carries their code.
  useEffect(() => installPartnerLinks(), []);

  const path = pathProp ?? (typeof window !== 'undefined' ? window.location.pathname : '/');

  useEffect(() => {
    let meta = ROUTE_META.home;
    if (isTermsPath(path)) meta = ROUTE_META.terms;
    else if (isPrivacyPath(path)) meta = ROUTE_META.privacy;
    else if (isTechAppPath(path)) meta = ROUTE_META.techApp;
    else if (isContactPath(path)) meta = ROUTE_META.contact;
    else if (isPricingPath(path)) meta = ROUTE_META.pricing;
    else if (isReservePath(path)) meta = ROUTE_META.reserve;
    else if (isAiIntegrationsPath(path)) meta = ROUTE_META.aiIntegrations;
    else if (isClaudePath(path)) meta = ROUTE_META.claude;
    else if (isPartnersPath(path)) meta = ROUTE_META.partners;
    else if (isPartnerTermsPath(path)) meta = ROUTE_META.partnerTerms;
    else if (isTechnicianTermsPath(path)) meta = ROUTE_META.technicianTerms;
    else if (isDeleteAccountPath(path)) meta = ROUTE_META.deleteAccount;
    else if (isPartnerKitPath(path)) meta = ROUTE_META.partnerKit;
    else if (isWorkflowPath(path)) meta = ROUTE_META.workflow;
    else if (isBillingPath(path)) meta = ROUTE_META.billing;
    else if (isRouteSoftwarePath(path)) meta = ROUTE_META.routeSoftware;
    else if (isMileagePath(path)) meta = ROUTE_META.mileage;
    else if (isFleetPath(path)) meta = ROUTE_META.fleet;
    else if (isPricePath(path)) meta = ROUTE_META.priceIncreases;
    else if (isGuideRaisePricesPath(path)) meta = ROUTE_META.guideRaisePrices;
    else if (isGuideStartBusinessPath(path)) meta = ROUTE_META.guideStartBusiness;
    else if (isGuideChooseSoftwarePath(path)) meta = ROUTE_META.guideChooseSoftware;
    else if (isGuideChemicalsPath(path)) meta = ROUTE_META.guideChemicals;
    else if (isGuideStabilizerPath(path)) meta = ROUTE_META.guideStabilizer;
    else if (isGuidePhosphatesPath(path)) meta = ROUTE_META.guidePhosphates;
    else if (isGuideRoutePath(path)) meta = ROUTE_META.guideRoute;
    else if (isGuidePhPath(path)) meta = ROUTE_META.guidePh;
    else if (isGuideAlkalinityPath(path)) meta = ROUTE_META.guideAlkalinity;
    else if (isGuideGreenPoolPath(path)) meta = ROUTE_META.guideGreenPool;
    else if (isGuideShockPath(path)) meta = ROUTE_META.guideShock;
    else if (isGuideCloudyPath(path)) meta = ROUTE_META.guideCloudy;
    else if (isGuideMustardPath(path)) meta = ROUTE_META.guideMustard;
    else if (isGuideCpoPath(path)) meta = ROUTE_META.guideCpo;
    else if (isGuideSaltPath(path)) meta = ROUTE_META.guideSalt;
    else if (isGuideFreeTotalPath(path)) meta = ROUTE_META.guideFreeTotal;
    else if (isGuideSmellPath(path)) meta = ROUTE_META.guideSmell;
    else if (isToolPoolVolumePath(path)) meta = ROUTE_META.toolPoolVolume;
    else if (isToolsPath(path)) meta = ROUTE_META.tools;
    else if (isWidgetPath(path)) meta = ROUTE_META.widget;
    else if (isWidgetVolumePath(path)) meta = ROUTE_META.widgetVolume;
    else if (isWidgetStabilizerPath(path)) meta = ROUTE_META.widgetStabilizer;
    else if (isWidgetShockPath(path)) meta = ROUTE_META.widgetShock;
    else if (isToolStabilizerPath(path)) meta = ROUTE_META.toolStabilizer;
    else if (isToolChlorinePath(path)) meta = ROUTE_META.toolChlorine;
    else if (isToolChlorineLevelPath(path)) meta = ROUTE_META.toolChlorineLevel;
    else if (isGuidesPath(path)) meta = ROUTE_META.guides;
    else if (isSwitchPath(path)) meta = ROUTE_META.switchSoftware;
    else if (isQuickBooksPath(path)) meta = ROUTE_META.quickbooks;
    else if (isGiveawayPath(path)) meta = ROUTE_META.giveaway;
    else if (isGiveawayRulesPath(path)) meta = ROUTE_META.giveawayRules;
    else if (isReviewsPath(path)) meta = ROUTE_META.reviews;
    else if (isReviewWritePath(path)) meta = ROUTE_META.reviewWrite;
    // Any other address shows the homepage; keep those copies out of search results.
    else if (path !== '/') meta = { ...ROUTE_META.home, robots: 'noindex,follow' };
    applyRouteMeta(meta);
  }, [path]);

  // The small Google / Apple sign-in window the review popup opens: only "Signing you in…", then it closes.
  if (REVIEWS_ON && typeof window !== 'undefined' && isOAuthReturn()) {
    return <Suspense fallback={null}><ReviewOAuthReturn /></Suspense>;
  }

  if (isTermsPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <TermsPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  if (isPrivacyPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <PrivacyPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  // Brings the homepage's dark nav and the footer itself, like the AI page. Pre-rendered.
  if (isTechAppPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <TechAppPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Contact brings its own dark nav and the footer, like pricing.
  if (isContactPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <ContactPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The reviews page brings its own dark nav and the footer, like contact. At /reviews/write the
  // review popup opens over it (installReviewLinks).
  if (isReviewsPath(path) || isReviewWritePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#08090c' }} />}>
          <ReviewsPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Pricing brings its own dark nav and the footer, like the homepage.
  if (isPricingPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0F172A' }} />}>
          <PricingPage />
        </Suspense>
      </ErrorBoundary>
    );
  }
  if (isReservePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0F172A' }} />}>
          <ReservePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Pre-rendered: the served HTML already holds this page, and main.jsx hydrates it. Keep the
  // tree here the same as entry-server.jsx renders it.
  if (isAiIntegrationsPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <AiIntegrationsPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The Claude connector: the AI page's design, so it brings the same dark nav and the footer itself.
  // Pre-rendered: keep the tree here the same as entry-server.jsx renders it.
  if (isClaudePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <ClaudePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Billing: the AI page's design, so it brings the same dark nav and the footer itself. Pre-rendered.
  if (isBillingPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <BillingPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Route software: /pool-service-billing's design. Pre-rendered.
  if (isRouteSoftwarePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <RouteSoftwarePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Mileage tracking: /ai-and-automations' light hero and nav, its own sections. Pre-rendered.
  if (isMileagePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <MileageTrackingPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Fleet management: the mileage page's sibling (landing/feature-page/), its own sections. Pre-rendered.
  if (isFleetPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <FleetManagementPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Raising prices: the billing page's dark hero without buttons, the feature pages' sections. Pre-rendered.
  if (isPricePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0E1117' }} />}>
          <PriceIncreasesPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The first guide: a long-form article under the light nav. Pre-rendered.
  if (isGuideRaisePricesPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideRaisePricesPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The second guide: the first one's template. Pre-rendered.
  if (isGuideStartBusinessPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideStartBusinessPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The third guide: the first one's template. Pre-rendered.
  if (isGuideChooseSoftwarePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideChooseSoftwarePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The fourth guide: the first one's template. Pre-rendered.
  if (isGuideChemicalsPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideChemicalsPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The fifth guide: the first one's template, with a chart in its hero. Pre-rendered.
  if (isGuideStabilizerPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideStabilizerPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The sixth guide: the first one's template, with a dial in its hero. Pre-rendered.
  if (isGuidePhosphatesPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuidePhosphatesPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The seventh guide: the first one's template, with a price range card in its hero. Pre-rendered.
  if (isGuideRoutePath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideRoutePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The eighth guide: the stabilizer guide's template, with a pH colour scale in its hero. Pre-rendered.
  if (isGuidePhPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuidePhPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The ninth guide: the pH guide's template, with a "your pH over a week" card in its hero. Pre-rendered.
  if (isGuideAlkalinityPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideAlkalinityPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The tenth guide: the pH guide's template, with a green pool illustration in its hero. Pre-rendered.
  if (isGuideGreenPoolPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideGreenPoolPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The eleventh guide: the water chemistry guides' template, with a shock calculator in its hero. Pre-rendered.
  if (isGuideShockPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideShockPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The twelfth guide: the green pool guide's companion, with a cloudy pool illustration in its hero. Pre-rendered.
  if (isGuideCloudyPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideCloudyPoolPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The thirteenth guide: mustard algae, with a pool corner illustration in its hero. Pre-rendered.
  if (isGuideMustardPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideMustardPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The fourteenth guide: CPO certification, with the "How you get certified" card in its hero. Pre-rendered.
  if (isGuideCpoPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideCpoPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The fifteenth guide: adjusting a salt chlorine generator, with the output card in its hero. Pre-rendered.
  if (isGuideSaltPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideSaltPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The sixteenth guide: free chlorine vs total chlorine, with the two-pool card in its hero. Pre-rendered.
  if (isGuideFreeTotalPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideFreeTotalPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The seventeenth guide: why a pool smells like chlorine, with the myth-and-truth card in its hero. Pre-rendered.
  if (isGuideSmellPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuideSmellPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The tools: the pool volume, stabilizer, chlorine and chlorine level calculators, and their index. Pre-rendered.
  if (isToolPoolVolumePath(path) || isToolStabilizerPath(path) || isToolChlorinePath(path) || isToolChlorineLevelPath(path) || isToolsPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fff' }} />}>
          {isToolsPath(path) ? <ToolsPage /> : isToolStabilizerPath(path) ? <ToolStabilizerPage /> : isToolChlorinePath(path) ? <ToolChlorinePage /> : isToolChlorineLevelPath(path) ? <ToolChlorineLevelPage /> : <ToolPoolVolumePage />}
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The pool calculator widgets: the main page and the three widget pages. Pre-rendered.
  if (isWidgetPath(path) || isWidgetVolumePath(path) || isWidgetStabilizerPath(path) || isWidgetShockPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fff' }} />}>
          {isWidgetPath(path) ? <ToolWidgetPage /> : isWidgetVolumePath(path) ? <ToolWidgetVolumePage /> : isWidgetStabilizerPath(path) ? <ToolWidgetStabilizerPage /> : <ToolWidgetShockPage />}
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The guides' index: the guides' hero and a card per guide. Pre-rendered.
  if (isGuidesPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#F8FAFC' }} />}>
          <GuidesPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Switching from other pool software: a light hero under the light nav, the homepage's import demo. Pre-rendered.
  if (isSwitchPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#FFFFFF' }} />}>
          <SwitchSoftwarePage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The giveaway page: the site's nav and footer, inside the page (pages/giveaway.jsx). Pre-rendered.
  if (isGiveawayPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0e1015' }} />}>
          <GiveawayPage />
        </Suspense>
      </ErrorBoundary>
    );
  }
  if (isGiveawayRulesPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#FFFFFF' }} />}>
          <GiveawayRulesPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // The QuickBooks Online integration: /partners' light page under the light header. Pre-rendered.
  if (isQuickBooksPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <QuickBooksPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  if (isPartnersPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <PartnersPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  if (isTechnicianTermsPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <TechnicianTermsPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  if (isDeleteAccountPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <DeleteAccountPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  if (isPartnerTermsPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <PartnerTermsPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  // Pre-rendered, like /ai-and-automations: keep the tree here the same as entry-server.jsx renders it.
  // Brings its own dark nav and the footer.
  if (isWorkflowPath(path)) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <WorkflowPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (isPartnerKitPath(path)) {
    return (
      <>
        <SiteHeader tone="light" />
        <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
            <PartnerKitPage />
          </Suspense>
        </ErrorBoundary>
        <Footer />
      </>
    );
  }

  // The homepage: its own design, nav and styles (pages/landing.jsx). Lazy, so
  // its Tailwind CSS only ever loads here, never on the site's other pages;
  // the fallback holds the hero's colour so nothing flashes white. A partner's
  // link (/with/<handle>) is the homepage too, with PartnerLink recording them
  // (it draws nothing, so the pre-rendered homepage hydrates as it is).
  return (
    <>
      {isPartnerLinkPath(path) && <PartnerLink path={path} />}
      <ErrorBoundary>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#111318' }} />}>
          <LandingPage />
        </Suspense>
      </ErrorBoundary>
    </>
  );
};

// Minimal class-based error boundary so a failed lazy import or runtime error
// inside a route renders a graceful fallback instead of a blank white page.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    // Keep this lightweight — wired for an external logger later if needed.
    console.error('Route error:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ maxWidth: 640, margin: '120px auto', padding: '0 24px', textAlign: 'center', color: 'var(--ink-3)' }}>
          <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-5)' }}>
            Something went wrong
          </div>
          <h1 style={{ marginTop: 12, fontSize: 32, letterSpacing: '-0.02em', color: 'var(--ink)' }}>
            This page failed to load.
          </h1>
          <p style={{ marginTop: 14, fontSize: 16, lineHeight: 1.6 }}>
            Try refreshing. If the problem persists, head back to{' '}
            <a href="/" style={{ color: 'var(--accent)' }}>the home page</a>.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

const RouteFallback = () => (
  <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-5)', fontSize: 14 }}>
    <span style={{
      display: 'inline-block',
      width: 18, height: 18, borderRadius: '50%',
      border: '2px solid var(--line)',
      borderTopColor: 'var(--accent)',
      animation: 'spin 0.8s linear infinite',
    }}/>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

export default App;
