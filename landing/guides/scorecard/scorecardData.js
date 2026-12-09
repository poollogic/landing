// The vendor scorecard on /guides/how-to-choose-pool-service-software (the owner's brief, 2026-12-08).
// One list for everything that shows it: the on-page table (Scorecard.jsx), the printable sheet and its
// PDF (sheetMarkup.js, scripts/scorecard-pdf.mjs), the "Copy the AI prompt" text (aiPrompt below) and the
// "How Poolnautics answers every row" section (ANSWERS). Change a row here and run `npm run scorecard`:
// npm test fails until the PDF in public/ is drawn from the same rows (scripts/scorecard.test.mjs).

export const PDF_PATH = '/pool-software-scorecard.pdf';
export const PDF_NAME = 'pool-software-scorecard.pdf';
export const VENDORS = ['Vendor A', 'Vendor B', 'Vendor C'];

// Step 1: written in, not scored.
export const FACTS = [
  { id: 'price', text: 'Monthly price at my size' },
  { id: 'trial', text: 'Free trial length' },
  { id: 'card', text: 'Credit card needed to try?' },
];

// Step 2: yes or no. One "No" and that vendor is out.
export const DEALBREAKERS = [
  { id: 'phones', text: 'Runs on the phones my techs carry (iPhone, Android)' },
  { id: 'import', text: 'Can import my customer list' },
  { id: 'budget', text: 'Fits my monthly budget' },
  { id: 'contract', text: 'No long contract or cancellation fee' },
  { id: 'tools', text: 'Connects to the tools I must keep' },
];

// How to find each answer.
export const TAGS = {
  look: { label: 'Look up', prompt: 'LOOK UP', where: 'on their website' },
  ask: { label: 'Ask', prompt: 'ASK', where: 'in the demo' },
  try: { label: 'Try', prompt: 'TRY', where: 'during a free trial' },
};

// Step 3: scored 1 to 10. check: the guide's trial checklist step that tests the row (on the page only).
export const SECTIONS = [
  { name: 'Switching and getting started', rows: [
    { id: 'risk', text: 'How little do I risk by trying it?', tag: 'look' },
    { id: 'bring', text: 'How easy is it to bring my customers and their data over?', tag: 'try', check: 'Import ten real customers.' },
    { id: 'help', text: 'How much help do I get moving in and setting up?', tag: 'ask' },
    { id: 'fast', text: 'How fast can I be up and running?', tag: 'try' },
  ] },
  { name: 'Getting paid', rows: [
    { id: 'recurring', text: 'How easy is recurring billing to run?', tag: 'try', check: 'Create a recurring invoice and pay it from your phone.' },
    { id: 'failed', text: 'How well does it handle failed cards and late payers?', tag: 'ask', check: 'Ask to see what happens when a card fails.' },
    { id: 'payout', text: 'How fast do payments reach my bank?', tag: 'look' },
  ] },
  { name: 'Doing the work', rows: [
    { id: 'routes', text: 'How easy is it to build and change routes?', tag: 'try', check: 'Build one real route and reorder it.' },
    { id: 'optimize', text: 'How well does it order stops to cut drive time?', tag: 'try' },
    { id: 'done', text: 'How well can I see that every stop got done?', tag: 'try', check: 'Send yourself a service report and read it as a customer.' },
    { id: 'techapp', text: 'How easy is the app for my techs to use?', tag: 'try' },
    { id: 'signal', text: 'How well does it work with no signal?', tag: 'try', check: 'Finish a stop on your phone with no signal.' },
    { id: 'readings', text: 'How well does it track readings and chemicals used?', tag: 'try' },
    { id: 'repair', text: 'How easy is it to quote, approve and bill a repair?', tag: 'try', check: 'Send a quote and approve it as the customer.' },
  ] },
  { name: 'Running the office', rows: [
    { id: 'learn', text: 'How easy is the office side to learn?', tag: 'try' },
    { id: 'busywork', text: 'How much of my monthly busywork does it take over?', tag: 'ask' },
    { id: 'earns', text: 'How clearly does it show what each stop earns and costs?', tag: 'try' },
    { id: 'informed', text: 'How well does it keep my customers informed (reports, texts, emails)?', tag: 'try' },
    { id: 'myphone', text: 'How well can I run the business from my own phone?', tag: 'try', check: 'Run the office from your phone for a day.' },
  ] },
  { name: 'What it costs', rows: [
    { id: 'fair', text: 'How fair is the price for my size?', tag: 'look' },
    { id: 'clear', text: 'How clear is the pricing, with the basics included?', tag: 'look' },
    { id: 'grow', text: 'How does the price hold up as I grow?', tag: 'look', check: 'Price it at your size, and at twice your size.' },
  ] },
  { name: 'Support, integrations and leaving', rows: [
    { id: 'support', text: 'How helpful and reachable is their support?', tag: 'try', check: 'Contact support with a real question and time the reply.' },
    { id: 'connect', text: 'How well does it connect to accounting, texting and my website?', tag: 'look' },
    { id: 'leave', text: 'How easy is it to take all my data with me?', tag: 'try', check: 'Export your data.' },
  ] },
];

export const SCORED = SECTIONS.flatMap((s) => s.rows);
export const MAX_SCORE = 10;
export const MAX_TOTAL = SCORED.length * MAX_SCORE; // 25 rows: 250

export const SCORE_KEY = [['1–3', 'Poor'], ['4–6', 'Workable'], ['7–8', 'Good'], ['9–10', 'Excellent']];
export const SHEET_TITLE = 'Pool Software Scorecard';
export const SHEET_LINE = 'Fill in the facts, rule out the deal-breakers, then score what is left. For comparing up to three pool software vendors.';
export const DECIDE = 'Star the five rows that matter most to your company. If two totals are within 15 points, call it a tie and let the starred rows decide.';
export const STEPS = {
  facts: 'Step 1 · The facts',
  deal: 'Step 2 · Deal-breakers',
  score: 'Step 3 · Score each from 1 to 10',
  decide: 'Step 4 · Decide',
};

/** The "Copy the AI prompt" text, its rows from the lists above. */
export function aiPrompt() {
  const lines = [
    'I am choosing pool service software and need help comparing vendors.',
    '',
    'Vendors to compare:',
    '1. Poolnautics (getpoolnautics.com)',
    '2. [VENDOR B]',
    '3. [VENDOR C]',
    'Swap in any vendors you like. Treat all of them the same way.',
    '',
    'My company: [NUMBER] active customers, [NUMBER] techs, techs carry [IPHONE / ANDROID / BOTH].',
    '',
    'Rules:',
    '- Use each vendor\'s own website, pricing page and help docs, plus independent reviews.',
    '- For every row, give the answer and the link you got it from.',
    '- If you cannot find evidence, write "can\'t tell". Do not guess, and do not treat marketing claims as proof.',
    '- Score only the rows marked LOOK UP, from 1 (poor) to 10 (excellent).',
    '- For rows marked ASK, write the exact question I should ask in a demo.',
    '- For rows marked TRY, do not score. Tell me what to test during a free trial.',
    '',
    'STEP 1 · THE FACTS',
    ...FACTS.map((r) => `- ${r.text}`),
    '',
    'STEP 2 · DEAL-BREAKERS (yes or no)',
    ...DEALBREAKERS.map((r) => `- ${r.text}`),
    '',
    'STEP 3 · SCORE EACH FROM 1 TO 10',
  ];
  SECTIONS.forEach((s, i) => {
    if (i) lines.push('');
    lines.push(s.name);
    s.rows.forEach((r) => lines.push(`- [${TAGS[r.tag].prompt}] ${r.text}`));
  });
  lines.push('', 'Finish with a table of the vendors, any deal-breakers, and what I still need to check myself.');
  return lines.join('\n');
}

/** The rows the sheet and the PDF draw, as one string: the PDF records its hash, and the test compares. */
export const sheetSource = () => JSON.stringify([SHEET_TITLE, SHEET_LINE, SCORE_KEY, VENDORS, STEPS, FACTS, DEALBREAKERS,
  SECTIONS.map((s) => [s.name, s.rows.map((r) => [r.text, r.tag])]), MAX_TOTAL, DECIDE]);

// "Start with what you need": the situation picker. links: [section id, label] in this guide.
export const SITUATIONS = [
  { id: 'new', chip: 'Starting a new company',
    h: 'Choose for the next two years, not the next ten.',
    p: 'You have few customers and no habits to protect. Get paid reliably first and add the rest as you grow.',
    links: [['cost', 'What it should cost'], ['money', 'Payments: where your money goes'], ['trial', 'How to run a trial']] },
  { id: 'route', chip: 'Just bought a route',
    h: 'You paid for a customer list. Day one is about not losing any of it.',
    p: 'The first invoice from a company name your new customers don’t know is a risky moment. Get the seller’s data across cleanly and make that first invoice right.',
    links: [['switching', 'Switching and your data'], ['money', 'Payments: where your money goes'], ['features', 'The features that matter']] },
  { id: 'paper', chip: 'Outgrowing paper and spreadsheets',
    h: 'The pools are fine. The office hours are the problem.',
    p: 'You need invoicing, reminders and service reports to stop depending on your evenings, and an app your techs will open without being chased.',
    links: [['features', 'The features that matter'], ['cost', 'What it should cost'], ['trial', 'How to run a trial']] },
  { id: 'switch', chip: 'Switching from other software',
    h: 'You know what you dislike. Write it down before a demo makes you forget.',
    p: 'Bring the three things that made you start looking and make each vendor show you, on screen, how it handles them.',
    links: [['switching', 'Switching and your data'], ['questions', 'Seven questions to ask every vendor'], ['cost', 'What it should cost']] },
];
export const DEFAULT_SITUATION = 'route';

// "How Poolnautics answers every row": [answer, link]. null: an owner TODO, so the row is hidden until the
// owner supplies the wording (never live as a placeholder). Checked against /pricing, /tech-app,
// /pool-service-billing, /pool-route-software, /switch-pool-service-software and /workflow on 2026-12-08;
// three answers softened to what the app does (readings fixed by pool type, GPS only with location
// allowed, repair approval online), the owner's go-ahead of 2026-12-08.
export const ANSWERS = {
  price: ['From $49 a month for up to 50 active customers, in published brackets up to 2,500. 25% less billed yearly.', '/pricing'],
  trial: ['30 days.', '/pricing'],
  card: ['No.', '/pricing'],
  phones: ['iPhone: yes. Android: not yet. It is coming soon, so if your crew is on Android we are not ready for you today.', '/tech-app'],
  import: ['Yes, from other pool software, QuickBooks or any spreadsheet.', '/switch-pool-service-software'],
  budget: ['Priced by active customers only. Paused customers don’t count, and every plan includes unlimited techs and office staff.', '/pricing'],
  contract: ['No contract. Cancel any time.', '/pricing'],
  // TODO (owner): accounting software. Shown without it until then.
  tools: ['Stripe for payments. Texting through Quo, Twilio, Telnyx or Dialpad. Webhooks for your website, Google Ads and Meta. Claude, ChatGPT or Grok.', '/ai-and-automations'],
  risk: ['30 days free, no card, no setup fee and no contract.', '/pricing'],
  bring: ['Drop in your export. Columns are matched automatically and nothing is saved until you review it.', '/switch-pool-service-software'],
  help: ['Send us your file, however messy, and we import it and set up billing for free.', '/switch-pool-service-software'],
  fast: ['Importing takes about 5 minutes. You pick the day the first invoices go out.', '/switch-pool-service-software'],
  recurring: ['Monthly, quarterly or yearly invoices go out on their own, with autopay by card or bank.', '/pool-service-billing'],
  failed: ['The customer is emailed, the card is retried two days later, and reminders and late fees follow your rules. Automatic pause is on the Vision plan.', '/pool-service-billing'],
  payout: ['Payments go into your own Stripe account, then to your bank on the schedule you set there.', '/pool-service-billing'],
  routes: ['Drag a stop to another tech or day on a phone, tablet or desktop.', '/pool-route-software'],
  optimize: ['Route optimization starts and ends wherever you choose, such as the tech’s home.', '/pool-route-software'],
  done: ['Each report is stamped with the phone’s GPS location when it’s sent (when the tech allows location), with photos from the in-app camera and the readings set for that pool.', '/tech-app'],
  techapp: null, // TODO (owner): ideally a short video of a tech completing a stop.
  signal: ['The next 7 days of routes are on the phone and reports fill in offline.', '/tech-app'],
  readings: ['Required readings are set for each pool type. There is a dosing calculator, and chemicals can go on the invoice.', '/tech-app'],
  repair: ['The tech reports it from the pool, the customer approves the quote online, and the work order goes to the tech you pick. Invoicing on completion is on the Vision plan.', '/workflow'],
  learn: null, // TODO (owner).
  busywork: ['Billing, autopay, overdue reminders, late fees and card retries run on rules you set once.', '/pool-service-billing'],
  earns: ['Chemical cost per visit for every pool, plus team performance and a service audit.', '/'],
  informed: ['Service reports are emailed after each visit and customers have a payment portal. Texting and bulk email are on the Vision plan.', '/'],
  myphone: ['Billing, customers and routes all work from a phone browser.', '/'],
  fair: ['You pay for active customers, not users.', '/pricing'],
  clear: ['Automatic billing and passing card fees on are in every plan. No setup fee, and we take no cut of your payments.', '/pricing'],
  grow: ['Published brackets up to 2,500 active customers. Above that there is no list price, so talk to us first.', '/pricing'],
  support: null, // TODO (owner): support hours, channels and typical response time. Link: /contact.
  // TODO (owner): accounting. Shown without it until then.
  connect: ['Texting and website webhooks: yes, on the Vision plan.', '/ai-and-automations'],
  leave: ['Your whole company exports to CSV, stop history and invoices included.', '/switch-pool-service-software'], // the brief linked /pricing, which doesn't say it
};

/** The answer groups, in the scorecard's order, with only the rows that have an answer. */
export const ANSWER_GROUPS = [
  ['The facts', FACTS],
  ['Deal-breakers', DEALBREAKERS],
  ...SECTIONS.map((s) => [s.name, s.rows]),
].map(([name, rows]) => [name, rows.filter((r) => ANSWERS[r.id]).map((r) => ({ ...r, answer: ANSWERS[r.id][0], href: ANSWERS[r.id][1] }))]);
