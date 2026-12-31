// Each page's share image (og:image and twitter:image), 1200 × 630, keyed like app.jsx's ROUTE_META, which
// takes `ogImage` and `ogImageAlt` from here (scripts/prerender.mjs writes them into the served <head>).
//
// The PNGs in public/og/ are drawn from these entries by one shared template: `npm run og` (scripts/
// share-images.mjs) renders every one in headless Chrome with the site's Satoshi and the Poolnautics
// wordmark, and stops if any text is clipped. Change an entry here, then run it again and commit the PNGs.
// From the share-image reference (poolnautics-share-images-v3.html, Nov 25, 2026): its layout, copy and
// numbers. The headlines are the images' own, not the pages' titles or og:titles.
//
// Not here: /pool-service-price-increases and /guides/how-to-raise-prices, which have their own images
// (app.jsx), and pages without an entry, which keep the site's /og-image.png (index.html).
//
// An entry: `file` (public/og/<file>.png), `alt` (og:image:alt: what the image says), `headline` and `sub`
// (left), and either `label` (a text-only image: a small label above a bigger headline, no card) or
// `card`, a list of parts drawn top to bottom in the white card on the right:
//   { k }                      small grey heading           { n, mid }   big figure (mid: a size smaller)
//   { sub }                    grey line under the figure   { bar, green } progress bar, % full
//   { row: { icon, text, small, b, pill } }  a line; icon 'tick' or a number chip; ends in bold b or a pill
//   { foot: [left, right] }    the line under a divider     { btn }      a dark button
//   { who, right }             who's speaking               { bubble, from: 'you' | 'ai' }  a chat bubble

export const SHARE_IMAGES = {
  home: {
    file: 'home',
    headline: 'Software to run and grow your pool business.',
    sub: 'Billing, routes and service reports on autopilot.',
    card: [
      { row: { icon: 'tick', text: 'Billing on autopilot' } },
      { row: { icon: 'tick', text: 'Routes & scheduling' } },
      { row: { icon: 'tick', text: 'Service reports with GPS' } },
      { row: { icon: 'tick', text: 'Repairs on autopilot' } },
    ],
    alt: 'Poolnautics. Software to run and grow your pool business. Billing, routes and service reports on autopilot. Billing on autopilot, routes and scheduling, service reports with GPS, repairs on autopilot.',
  },
  // The plan prices (pricingPlans.js BRACKETS, first row) are drawn into this image: when they change,
  // change them here too and run `npm run og` again to regenerate public/og/pricing.png. A test
  // (scripts/share-images.test.mjs) fails while these and BRACKETS disagree.
  pricing: {
    file: 'pricing',
    headline: 'Scale your route, not your overhead.',
    sub: 'Unlimited technicians on every plan.',
    card: [
      { k: 'Plans' },
      { row: { text: 'Insight', small: 'from', b: '$49/mo' } },
      { row: { text: 'Vision', small: 'from', b: '$79/mo' } },
      { foot: ['Free for 30 days', 'No credit card'] },
    ],
    prices: { insight: 49, vision: 79 }, // what the card shows, for the test above
    alt: 'Poolnautics pricing. Scale your route, not your overhead. Unlimited technicians on every plan. Insight from $49 a month, Vision from $79 a month. Free for 30 days, no credit card.',
  },
  workflow: {
    file: 'workflow',
    headline: 'Repairs that run from request to paid.',
    sub: 'The work order writes itself.',
    card: [
      { row: { icon: 1, text: 'You send', b: '$125 invoice' } },
      { row: { icon: 2, text: 'Customer pays', pill: 'Paid' } },
      { row: { icon: 3, text: 'Work order', b: 'To Gabriel' } },
      { row: { icon: 4, text: 'Job complete', pill: 'Done' } },
    ],
    alt: 'Repairs that run from request to paid. The work order writes itself. 1, you send a $125 invoice. 2, the customer pays. 3, the work order goes to Gabriel. 4, job complete.',
  },
  billing: {
    file: 'pool-service-billing',
    headline: 'Pool service billing that runs itself.',
    sub: 'Invoices, autopay and late payers, handled.',
    card: [
      { k: 'December invoice' },
      { n: '$140.00' },
      { sub: 'Sent on their billing day. Card charged on autopay.' },
      { foot: ['Dana Whitfield', { pill: 'Paid' }] },
    ],
    alt: 'Pool service billing that runs itself. Invoices, autopay and late payers, handled. A December invoice for $140.00, sent on the customer’s billing day and charged on autopay: Dana Whitfield, paid.',
  },
  // The QuickBooks Online integration (owner's spec, 2026-12-31). The footer's logo is Intuit's (landing/brands/
  // quickbooks-logo.webp), unaltered, 34px tall: smaller than the Poolnautics wordmark (44px) above it.
  quickbooks: {
    file: 'pool-service-software-quickbooks-integration',
    lines: true,
    headline: 'Pool service software\nthat works with\nQuickBooks Online.',
    sub: 'Invoices, payments and payouts,\nin your books every night.',
    card: [
      { k: 'Sent to your books' },
      { row: { text: 'Invoice 1042', small: 'With its sales tax', b: '$200.52' } },
      { row: { text: 'Stripe payout', small: 'After Stripe’s fees', b: '$1,203.74' } },
      { foot: [{ img: { file: 'landing/brands/quickbooks-logo.webp', w: 133, h: 34 } }, { pill: 'Sent' }] },
    ],
    alt: 'Pool service software that works with QuickBooks Online. Invoices, payments and payouts, in your books every night. Sent to your books: invoice 1042 for $200.52 and a Stripe payout of $1,203.74.',
  },
  routeSoftware: {
    file: 'pool-route-software',
    headline: 'Routes that keep every stop on schedule.',
    sub: 'A technician, a day and a place in the route for every pool.',
    card: [
      { k: 'Justin’s route, Friday' },
      { row: { icon: 'tick', text: 'Elena Ortiz', small: 'Reported' } },
      { row: { icon: 4, text: 'Sam Whitaker', small: 'Next stop' } },
      { row: { icon: 5, text: 'Nora Castillo' } },
      { foot: ['3 of 17 stops done'] },
    ],
    alt: 'Routes that keep every stop on schedule. A technician, a day and a place in the route for every pool. Justin’s route on Friday: Elena Ortiz reported, Sam Whitaker the next stop, then Nora Castillo. 3 of 17 stops done.',
  },
  mileage: {
    file: 'pool-service-mileage-tracking',
    headline: 'Mileage tracking that logs itself.',
    sub: 'Every mile between stops, measured by GPS.',
    card: [
      { k: 'This week' },
      { n: '327.6 mi' },
      { sub: 'Justin’s route, logged stop by stop.' },
      { foot: ['Today', '64.6 mi'] },
    ],
    alt: 'Mileage tracking that logs itself. Every mile between stops, measured by GPS. This week: 327.6 miles on Justin’s route, logged stop by stop. Today: 64.6 miles.',
  },
  fleet: {
    file: 'pool-service-fleet-management',
    headline: 'A fleet that keeps itself up to date.',
    sub: 'Oil changes, odometers and documents from one check-in.',
    card: [
      { k: 'Next oil change' },
      { n: '888 mi left' },
      { bar: 83.9 },
      { foot: ['Odometer', '70,612'] },
    ],
    alt: 'A fleet that keeps itself up to date. Oil changes, odometers and documents from one check-in. Next oil change: 888 miles left. Odometer 70,612.',
  },
  aiIntegrations: {
    file: 'ai-and-automations',
    headline: 'Automation that handles the routine.',
    sub: 'Lead follow-ups, overdue reminders and failed-payment links.',
    card: [
      { k: 'DE filter clean, $185.00' },
      { row: { icon: 'tick', text: 'Quote approved', small: '9:02 AM, by the customer' } },
      { row: { icon: 'tick', text: 'Work order created', small: '9:02 AM, automatic' } },
    ],
    alt: 'Automation that handles the routine. Lead follow-ups, overdue reminders and failed-payment links. A $185.00 DE filter clean: quote approved by the customer at 9:02 AM, work order created automatically at 9:02 AM.',
  },
  claude: {
    file: 'claude',
    headline: 'The Poolnautics connector for Claude.',
    sub: 'Send quotes, chase late invoices and check routes, inside limits you set.',
    card: [
      { who: 'You', right: true },
      { bubble: 'Who’s overdue this month?', from: 'you' },
      { who: 'Claude' },
      { bubble: '3 customers. Want me to send reminders?', from: 'ai' },
    ],
    alt: 'The Poolnautics connector for Claude. Send quotes, chase late invoices and check routes, inside limits you set. You ask: who’s overdue this month? Claude answers: 3 customers. Want me to send reminders?',
  },
  techApp: {
    file: 'tech-app',
    headline: 'The technician app, built for the truck.',
    sub: 'Routes, chemistry logging and GPS-verified reports.',
    card: [
      { k: 'Hey, Justin' },
      { n: '3/17' },
      { sub: 'stops done today' },
      { bar: 18, green: true },
      { btn: 'Map This Route' },
    ],
    alt: 'The Poolnautics technician app, built for the truck. Routes, chemistry logging and GPS-verified reports. Hey, Justin: 3 of 17 stops done today, with a Map This Route button.',
  },
  partners: {
    file: 'partners',
    headline: 'Get paid when pool pros switch.',
    sub: 'The Poolnautics Partner Program.',
    card: [
      { k: 'For each qualifying company' },
      { n: '$200–$4,500', mid: true },
      { sub: '51+ active customers. A flat amount, set by its plan and size.' },
    ],
    alt: 'Get paid when pool pros switch. The Poolnautics Partner Program. For each qualifying company (51+ active customers): $200 to $4,500, a flat amount set by its plan and size.',
  },
  contact: {
    file: 'contact',
    label: 'Contact',
    headline: 'Talk to our team.',
    sub: 'Questions about Poolnautics? We’re here to help.',
    alt: 'Contact Poolnautics. Talk to our team. Questions about Poolnautics? We’re here to help.',
  },
  partnerKit: {
    file: 'partners-kit',
    label: 'Partner program',
    headline: 'Partner kit',
    sub: 'The exact words to use on each platform.',
    alt: 'Poolnautics Partner Program: partner kit. The exact words to use on each platform.',
  },
  partnerTerms: {
    file: 'partners-terms',
    label: 'Partner program',
    headline: 'Partner Program Terms',
    alt: 'Poolnautics Partner Program Terms.',
  },
  // The second guide (/guides/how-to-start-a-pool-cleaning-business, Nov 27, 2026), laid out as the first
  // guide's own image (/og/how-to-raise-prices.png): the guide's title and a figure from its calculator, at
  // the page's defaults (50 pools at $160, $65 a pool in costs).
  guideStartBusiness: {
    file: 'how-to-start-a-pool-cleaning-business',
    headline: 'How to start a pool cleaning business.',
    sub: 'A free guide for new pool pros.',
    card: [
      { k: 'Left for you' },
      { n: '$4,750' },
      { sub: 'a month, from $8,000 in billing.' },
      { foot: ['50 pools', '$160 a month each'] },
    ],
    alt: 'How to start a pool cleaning business. A free guide for new pool pros. Left for you: $4,750 a month, from $8,000 in billing. 50 pools at $160 a month each.',
  },
  // The third guide (/guides/how-to-choose-pool-service-software, Nov 27, 2026), laid out as the first
  // guide's own image: the guide's title and its rule of thumb, from the hero's small card.
  guideChooseSoftware: {
    file: 'how-to-choose-pool-service-software',
    headline: 'How to choose pool service software.',
    sub: 'A free buyer’s guide for pool companies.',
    card: [
      { k: 'Software budget' },
      { n: 'About 1%' },
      { sub: 'of your monthly recurring billing.' },
      { foot: ['7 questions to ask', 'Trial checklist'] },
    ],
    alt: 'How to choose pool service software. A free buyer’s guide for pool companies. Software budget: about 1% of your monthly recurring billing. Seven questions to ask and a trial checklist.',
  },
  // The fourth guide (/guides/how-to-find-out-if-a-pool-tech-is-stealing-chemicals, Nov 28, 2026), laid out
  // as the other guides': its question and the hero card's example (240 gal bought, 148 logged).
  guideChemicals: {
    file: 'how-to-find-out-if-a-pool-tech-is-stealing-chemicals',
    headline: 'Is your pool tech stealing chemicals?',
    sub: 'A free 5-step guide for pool companies.',
    card: [
      { k: 'Not on any report' },
      { n: '92 gal' },
      { sub: 'of liquid chlorine in 4 weeks.' },
      { foot: ['240 gal bought', '148 gal logged'] },
    ],
    alt: 'Is your pool tech stealing chemicals? A free 5-step guide for pool companies. Not on any report: 92 gallons of liquid chlorine in 4 weeks. 240 gallons bought, 148 gallons logged.',
  },
  // The fifth guide (/guides/pool-stabilizer-cyanuric-acid, Nov 28, 2026), laid out as the other guides': its
  // topic and the page's target range (Part 2).
  guideStabilizer: {
    file: 'pool-stabilizer-cyanuric-acid',
    headline: 'Pool stabilizer: the right level.',
    sub: 'How to test it, raise it and lower it.',
    card: [
      { k: 'Ideal for outdoor pools' },
      { n: '40 to 50 ppm', mid: true },
      { sub: 'of stabilizer (cyanuric acid).' },
      { foot: ['30 is acceptable', 'Salt: 60 to 80'] },
    ],
    alt: 'Pool stabilizer: the right level. How to test it, raise it and lower it. Ideal for outdoor pools: 40 to 50 ppm of stabilizer (cyanuric acid). 30 is acceptable, salt pools 60 to 80.',
  },
  // The sixth guide (/guides/phosphates-in-pool, Nov 28, 2026), laid out as the other guides': its topic and
  // the usual target (Part 3).
  guidePhosphates: {
    file: 'phosphates-in-pool',
    headline: 'Phosphates in pools: when they matter.',
    sub: 'What level is worth treating, and how to remove them.',
    card: [
      { k: 'The usual target' },
      { n: 'Under 500 ppb', mid: true },
      { sub: 'of phosphate. Chlorine still kills the algae.' },
      { foot: ['1,000 ppb = 1 ppm', 'High: 1,000+'] },
    ],
    alt: 'Phosphates in pools: when they matter. What level is worth treating, and how to remove them. The usual target: under 500 ppb of phosphate. 1,000 ppb equals 1 ppm; over 1,000 ppb is high.',
  },
  // The seventh guide (/guides/buying-a-pool-route, Nov 28, 2026), laid out as the other guides': its topic and
  // the published range (Part 1).
  guideRoute: {
    file: 'buying-a-pool-route',
    headline: "Buying a pool route: what it's worth.",
    sub: 'How routes are priced, and what to check first.',
    card: [
      { k: 'Published range' },
      { n: '6 to 12 times', mid: true },
      { sub: 'monthly service billing.' },
      { foot: ['At $7,000 a month', '$42k to $84k'] },
    ],
    alt: "Buying a pool route: what it's worth. How routes are priced, and what to check first. Published range: 6 to 12 times monthly service billing. A route billing $7,000 a month: $42,000 to $84,000.",
  },
  // The eighth guide (/guides/pool-ph, Nov 28, 2026), drawn as the owner's brief describes it: the page's hero
  // kit (scripts/share-images.mjs kitHtml) with the ideal pair ringed and three tags. TODO-COLORS: the swatch
  // colours are the page's (landing/guides/PhScale.jsx), sampled from a photo and still to check against a kit.
  guidePh: {
    file: 'pool-ph',
    headline: 'Pool pH:\nthe right level.',
    sub: 'How to test it, raise it and lower it.',
    kit: {
      x: 728,
      swatches: [
        { v: '8.0', c: 'rgb(229,104,147)' },
        { v: '7.8', c: 'rgb(230,108,135)' },
        { v: '7.6', c: 'rgb(231,133,137)' },
        { v: '7.4', c: 'rgb(231,149,129)' },
        { v: '7.2', c: 'rgb(229,159,114)' },
        { v: '7.0', c: 'rgb(221,167,118)' },
      ],
      ring: [2, 3],
      tags: [
        { at: 0, label: 'Too high', tone: 'red' },
        { at: 2.5, label: 'Ideal', tone: 'green' },
        { at: 5, label: 'Too low', tone: 'red' },
      ],
    },
    alt: 'Pool pH: the right level. How to test it, raise it and lower it. Ideal is 7.4 to 7.6, and 7.2 to 7.8 is acceptable.',
  },
  // The ninth guide (/guides/pool-alkalinity, Nov 29, 2026), set with the pH guide's: its big headline, and a
  // simplified hero card (scripts/share-images.mjs phWeekSvg). TODO-SHARE-IMAGE: the owner hasn't reviewed
  // this design yet.
  guideAlkalinity: {
    file: 'pool-alkalinity',
    big: true,
    headline: 'Pool alkalinity:\nthe right level.',
    sub: 'How to test it, raise it and lower it.',
    card: [
      { k: 'Total alkalinity' },
      { valuePill: ['100', 'ppm', 'Ideal'] },
      { phWeek: true },
      { note: 'Ideal: 80 to 120 ppm' },
    ],
    alt: 'Pool alkalinity: the right level. How to test it, raise it and lower it. Ideal is 80 to 120 ppm.',
  },
  // The tenth guide (/guides/green-pool, Nov 29, 2026), set with the pH and alkalinity guides': their big
  // headline, and the page's green pool illustration as a still (landing/guides/greenPoolSvg.js greenPoolStill:
  // leaf 1 floating where it lands, leaf 2 on the deck). No tags or cards.
  guideGreenPool: {
    file: 'green-pool',
    pool: true,
    headline: 'Green pool:\nhow to clear it.',
    sub: 'Why it happens, how much shock,\nand how long it takes.',
    alt: 'Green pool: how to clear it. Why it happens, how much shock, and how long it takes. A green, algae-filled pool seen from above.',
  },
  // The eleventh guide (/guides/how-to-shock-a-pool, Nov 29, 2026), set with the other water chemistry guides':
  // their big headline, and the page's shock calculator as a still in its default state (scripts/share-images.mjs
  // calcHtml, from landing/guides/ShockCalculator.css and shockMath.js).
  guideShock: {
    file: 'how-to-shock-a-pool',
    calc: { gallons: 15000, stab: 40, product: 'liquid' },
    headline: 'How to shock\na pool.',
    sub: 'How much to use, which kind,\nand when you can swim.',
    alt: 'How to shock a pool. How much to use, which kind, and when you can swim. A pool shock calculator showing 2 gallons of liquid chlorine for a 15,000 gallon pool.',
  },
  // The twelfth guide (/guides/cloudy-pool-water, Nov 29, 2026), the green pool image's companion: the same
  // layout with the page's cloudy pool illustration as a still (landing/guides/cloudyPoolSvg.js). No labels.
  guideCloudy: {
    file: 'cloudy-pool-water',
    pool: 'cloudy',
    headline: 'Cloudy pool:\nhow to clear it.',
    sub: 'Find the cause, fix it,\nand get the water clear.',
    alt: 'Cloudy pool: how to clear it. Find the cause, fix it, and get the water clear. A cloudy pool seen from above with an alligator float.',
  },
  // The thirteenth guide (/guides/mustard-algae, Nov 29, 2026), set with the green and cloudy pool images: the
  // page's pool corner illustration as a still (landing/guides/mustardSvg.js), a smaller headline for the longer
  // phrase. No labels.
  guideMustard: {
    file: 'mustard-algae',
    pool: 'mustard',
    headline: 'Mustard algae:\nhow to get rid of it.',
    sub: 'Tell it from pollen, kill it,\nand stop it coming back.',
    alt: 'Mustard algae: how to get rid of it. Tell it from pollen, kill it, and stop it coming back. The corner of a pool with yellow algae on the steps.',
  },
  // The fourteenth guide (/guides/cpo-certification, Nov 29, 2026), from the owner's brief (not yet reviewed by the
  // owner): the page's hero card, "How you get certified" (landing/guides/cpoPathCard.js), as a still in its
  // finished state. No booking wording beyond the card's own first step.
  guideCpo: {
    file: 'cpo-certification',
    cpo: true,
    headline: 'CPO certification:\nis it worth it?',
    sub: 'What it costs, what it teaches,\nand how to get it.',
    alt: 'CPO certification: is it worth it? The steps to getting certified: sign up for a class, take the course, pass the exam.',
  },
  // The pool volume calculator (/tools/pool-volume-calculator, Nov 29, 2026). TODO(owner): not yet reviewed. The
  // brief's headline and sub, in the guides' style, with the calculator's starting answer in the card (the numbers
  // are landing/tools/poolVolume.js's: a 32 × 16 ft pool, 3.5 to 6 ft deep).
  toolPoolVolume: {
    file: 'pool-volume-calculator',
    big: true,
    headline: 'Pool volume\ncalculator',
    sub: 'How many gallons\nis my pool?',
    card: [
      { k: 'Pool volume' },
      { n: '18,200 gallons', mid: true },
      { sub: '32 × 16 ft, 3.5 to 6 ft deep' },
      { foot: ['Average depth', { b: '4.75 ft' }] },
    ],
    alt: 'Pool volume calculator: how many gallons is my pool? A 32 by 16 foot pool, 3.5 to 6 feet deep, holds about 18,200 gallons.',
  },
  // The pool stabilizer calculator (/tools/pool-stabilizer-calculator, Nov 29, 2026). TODO(owner): not yet reviewed.
  // The brief's headline, in the guides' style, with the calculator's starting answer in the card (the numbers are
  // landing/tools-stabilizer/stabCalc.js's: 15,000 gallons, 20 to 30 ppm).
  toolStabilizer: {
    file: 'pool-stabilizer-calculator',
    big: true,
    headline: 'Pool stabilizer\ncalculator',
    sub: 'How much CYA to add.',
    card: [
      { k: 'Add stabilizer' },
      { n: '1 lb 4 oz', mid: true },
      { sub: '15,000 gallons, 20 to 30 ppm' },
      { foot: ['Increase needed', { b: '+10 ppm' }] },
    ],
    alt: 'Pool stabilizer calculator: how much CYA to add. For a 15,000 gallon pool going from 20 to 30 ppm, add 1 lb 4 oz of granular stabilizer.',
  },
  // The pool chlorine calculator (/tools/pool-chlorine-calculator, Nov 29, 2026). TODO(owner): not yet reviewed.
  // The brief's headline, in the guides' style, with the calculator's starting answer in the card (the numbers are
  // landing/tools-chlorine/chlorineMath.js's: 15,000 gallons, 1 ppm, stabilizer 40, 7 days, liquid chlorine).
  toolChlorine: {
    file: 'pool-chlorine-calculator',
    big: true,
    headline: 'Pool chlorine\ncalculator',
    sub: 'How much chlorine to add.',
    card: [
      { k: 'Add liquid chlorine 12.5%' },
      { n: '1 gal', mid: true },
      { sub: '15,000 gallons at 1 ppm, stabilizer 40' },
      { foot: ['Lasts about', { b: '7 days' }] },
    ],
    alt: 'Pool chlorine calculator: how much chlorine to add. For a 15,000 gallon pool at 1 ppm with 40 ppm of stabilizer, add 1 gallon of 12.5% liquid chlorine to last about 7 days.',
  },
  // The fifteenth guide (/guides/how-to-adjust-a-salt-chlorine-generator, the owner's brief of Nov 29, 2026): the
  // light layout on the guides' hero background (#f8fafc), with the hero's output card at share-image scale
  // (landing/guides/SaltOutputCard.jsx's figures).
  guideSalt: {
    file: 'how-to-adjust-a-salt-chlorine-generator',
    light: true,
    headline: 'How to adjust a salt chlorine generator',
    sub: 'and where to set the output\u00a0%',
    url: 'getpoolnautics.com',
    output: {
      k: 'Output setting', n: '40', of: ["of the pump's", 'run time'], on: 4, key: ['Making chlorine', 'Resting'],
      rows: [['low', 'Chlorine reads low', 'Nudge it up'], ['ok', 'Chlorine is in range', 'Leave it alone'], ['high', 'Chlorine reads high', 'Nudge it down']],
    },
    alt: 'Salt chlorine generator output setting at 40 percent',
  },
  // The sixteenth guide (/guides/free-chlorine-vs-total-chlorine, the owner's brief of Nov 29, 2026): the light layout on
  // the guides' hero background (#f8fafc), 60px from every edge, with the hero's two-pool card at share-image scale
  // (landing/guides/free-total/TwoPoolsCard.jsx's figures), its small lines and footer left out.
  guideFreeTotal: {
    file: 'free-chlorine-vs-total-chlorine',
    light: true,
    headline: 'Free chlorine vs\ntotal chlorine',
    sub: 'and what the gap tells you',
    url: 'getpoolnautics.com',
    pools: {
      k: 'Same test result, two different pools',
      same: ['Both read', '3.0 ppm', 'total chlorine'],
      pools: [
        { name: 'Pool A', tone: 'ok', pill: 'Clean and safe', freeShare: 100, free: '3.0', total: '3.0' },
        { name: 'Pool B', tone: 'bad', pill: 'Not sanitized', freeShare: 17, free: '0.5', total: '3.0' },
      ],
    },
    alt: 'Two pools with the same total chlorine and very different free chlorine',
  },
  // The seventeenth guide (/guides/why-does-my-pool-smell-like-chlorine, the owner's brief of Nov 29, 2026): the light
  // layout on the guides' hero background (#f8fafc), 60px from every edge, with the hero's myth-and-truth card at
  // share-image scale (landing/guides/smell/SmellCard.jsx's words), its tags and footer left out.
  guideSmell: {
    file: 'why-does-my-pool-smell-like-chlorine',
    light: true,
    headline: 'Why does my\npool smell\nlike chlorine?',
    sub: 'It needs more, not less',
    url: 'getpoolnautics.com',
    myth: { k: 'The chlorine smell', myth: ['What most people think', 'Too much chlorine'], truth: ['What it really is', 'Chlorine that is used up'] },
    alt: 'The chlorine smell is used-up chlorine, not too much chlorine',
  },
  // The pool calculator widgets (/tools/pool-calculator-widget and the three widget pages, the owner's brief of Nov 29,
  // 2026): white, the wordmark, the heading and "For pool company websites" on the left, and on the right that page's
  // calculator card, flat, with a soft shadow (scripts/share-images.mjs, is-widget). The figures are each embed's
  // default answer (the tools' own math: 32 × 16 ft at 3.5 to 6 ft; 15,000 gal from 20 to 30 ppm; 15,000 gal at 40 ppm).
  widget: {
    file: 'pool-calculator-widget',
    headline: 'Free pool calculator widget',
    sub: 'For pool company websites',
    widget: { title: 'Pool volume calculator', tabs: ['Rectangle', 'Round', 'Oval', 'L-shape', 'Kidney'], fields: [['Length', '32', 'ft'], ['Width', '16', 'ft']], result: { k: 'Pool volume', n: '18,200', u: 'gallons', line: 'About 68,900 liters' } },
    alt: 'A pool volume calculator widget on a pool company website',
  },
  widgetVolume: {
    file: 'pool-volume-calculator-widget',
    headline: 'Free pool volume calculator widget',
    sub: 'For pool company websites',
    widget: { title: 'Pool volume calculator', tabs: ['Rectangle', 'Round', 'Oval', 'L-shape', 'Kidney'], fields: [['Length', '32', 'ft'], ['Width', '16', 'ft']], result: { k: 'Pool volume', n: '18,200', u: 'gallons', line: 'About 68,900 liters' } },
    alt: 'Pool volume calculator widget showing 18,200 gallons for a 32 by 16 foot pool',
  },
  widgetStabilizer: {
    file: 'pool-stabilizer-calculator-widget',
    headline: 'Free pool stabilizer calculator widget',
    sub: 'For pool company websites',
    widget: { title: 'Pool stabilizer calculator', fields: [['Pool size', '15,000', 'gal'], ['Stabilizer now', '20', 'ppm'], ['Target', '30', 'ppm']], result: { k: 'Add stabilizer', n: '1', u: 'lb', n2: '4', u2: 'oz', line: 'Raises stabilizer from 20 to 30 ppm' } },
    alt: 'Pool stabilizer calculator widget showing 1 lb 4 oz to add',
  },
  widgetShock: {
    file: 'pool-shock-calculator-widget',
    headline: 'Free pool shock calculator widget',
    sub: 'For pool company websites',
    widget: { title: 'Pool shock calculator', fields: [['Pool size', '15,000', 'gal'], ['Stabilizer level', '40', 'ppm']], result: { k: 'Shock level', n: '16', u: 'ppm', rows: [['Liquid chlorine (12.5%)', '2 gallons'], ['Cal hypo (65%)', '3 pounds']] } },
    alt: 'Pool shock calculator widget showing a 16 ppm shock level',
  },
  // The chlorine level tool (/tools/pool-chlorine-level, the owner's brief of Nov 29, 2026): the light layout, with the
  // page's answer panel (landing/tools-chlorine-level/levelMath.js's figures at 40 ppm of stabilizer).
  toolChlorineLevel: {
    file: 'pool-chlorine-level',
    light: true,
    headline: 'What should my pool chlorine level be?',
    sub: 'It depends on your stabilizer',
    url: 'getpoolnautics.com',
    level: { k: 'Hold free chlorine at', n: '3', u: 'ppm', line: 'at 40 ppm of stabilizer', rows: [['30 ppm', '2.5 ppm'], ['40 ppm', '3 ppm', true], ['60 ppm', '4.5 ppm']] },
    alt: 'Pool chlorine level chart by stabilizer',
  },
  // The tools' index (/tools, the owner's brief of Nov 29, 2026): the light layout (scripts/share-images.mjs, is-light),
  // matching the page: #f6f8fb, the navy wordmark, the headline and a line, the address, and a white card with the
  // volume calculator's sample answer (landing/tools/poolVolume.js's defaults: 32 × 16 ft, 3.5 to 6 ft deep).
  tools: {
    file: 'tools',
    light: true,
    headline: 'Pool calculators',
    sub: 'Volume, chlorine, stabilizer and shock',
    url: 'getpoolnautics.com/tools',
    sample: { k: '16 × 32 ft pool', n: '18,200', u: 'gallons', rows: [['Surface area', '512 sq ft'], ['Average depth', '4.75 ft']] },
    alt: 'Poolnautics pool calculators',
  },
  // The guides' index (/guides, Nov 27, 2026): text only, like the legal pages'.
  guides: {
    file: 'guides',
    label: 'Guides',
    headline: 'Guides for pool service companies',
    sub: 'Starting a pool cleaning business, choosing software and raising prices.',
    alt: 'Poolnautics guides: guides for pool service companies. Starting a pool cleaning business, choosing software and raising prices.',
  },
  technicianTerms: {
    file: 'technician-terms',
    label: 'Legal',
    headline: 'Technician App Terms',
    alt: 'Poolnautics legal: Technician App Terms.',
  },
  terms: {
    file: 'terms',
    label: 'Legal',
    headline: 'Terms of Service',
    alt: 'Poolnautics legal: Terms of Service.',
  },
  privacy: {
    file: 'privacy',
    label: 'Legal',
    headline: 'Privacy Policy',
    alt: 'Poolnautics legal: Privacy Policy.',
  },
  deleteAccount: {
    file: 'delete-account',
    label: 'Account',
    headline: 'Delete your Poolnautics account',
    alt: 'Poolnautics account: delete your Poolnautics account.',
  },
  // /giveaway: the page's headline and facts (Claude's layout, 2026-12-21; not from the share-image reference).
  giveaway: {
    file: 'giveaway',
    headline: 'Win a free year of pool service software.',
    sub: 'Every 100 entries, one pool service company wins 12 months of Poolnautics.',
    card: [
      { k: 'Every 100 entries' },
      { n: '1 winner' },
      { sub: '12 months of Vision, credited' },
      { foot: ['Free to enter', 'One per company'] },
      { btn: 'Enter to win' },
    ],
    alt: 'Win a free year of pool service software. Every 100 entries, one pool service company wins 12 months of Poolnautics: 1 winner in every 100 entries, 12 months of Vision credited. Free to enter, one per company.',
  },
  giveawayRules: {
    file: 'giveaway-rules',
    label: 'Giveaway',
    headline: 'Official rules',
    alt: 'Poolnautics giveaway: official rules.',
  },
};

/** ROUTE_META's share-image fields for a page with an entry here. */
export const shareImage = (key) => ({ ogImage: `/og/${SHARE_IMAGES[key].file}.png`, ogImageAlt: SHARE_IMAGES[key].alt });
