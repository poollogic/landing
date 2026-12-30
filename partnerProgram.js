// Poolnautics Partner Program — every number and offer line in one place.
//
// /partners, /partners/terms and /partners/kit all read from this file, so
// changing a number here changes it everywhere on the site. Plan prices come
// from pricingPlans.js (the same list /pricing uses).
//
// The offer (owner, 2026-10-22, for the active-customer pricing): a flat amount per
// referred company, set by its plan and size (active customers) in its first paid
// month. Earned as the company pays (owner, 2026-12-28): each payment it makes earns
// up to what it paid, until the amount is reached, so a partner is never owed more
// than the company has paid us. No percentages, no per-technician amounts, no free
// Core plan, no platform fee. The app works these out from the same numbers
// (poollogic-web-app src/lib/partnerProgram.ts STANDARD_RATES, docs/partner-program.md):
// change both together.
//
// Switches to flip when the work behind them ships:
//   perkLive       the audience offer: perk.percentOff off the first paid month with a partner's
//                  link or code. While false the pages call it "coming soon". Live since
//                  2026-12-28 (the app's Checkout coupon, routes/hono/partners/audienceOffer.ts).
//   dashboardLive  the partner portal (partners.poolnautics.app, or app.poolnautics.app/partner,
//                  which forwards there; they sign in with their password or an emailed code; live since Dec 2026).
//                  While false the pages promise a monthly email of
//                  your numbers instead.
// And one to flip after the lawyer has reviewed the terms:
//   termsDraft     shows "Draft — pending legal review" on /partners/terms. Off since 2026-12-29 (the owner).

import { BRACKETS } from './pricingPlans.js';

export const PARTNER = {
  // ── Terms ────────────────────────────────────────────────────────────────
  termsVersion: '2026-12.4',
  termsUpdated: 'December 28, 2026',
  termsDraft: false,

  // ── Contact and apply ────────────────────────────────────────────────────
  email: 'partners@getpoolnautics.com',
  // The apply form, on the partner portal (owner, 2026-12-27): applications wait there for
  // approval in the console. The contact form's partner topic still works for questions.
  applyHref: 'https://partners.poolnautics.app/apply',
  // How soon we answer an application (owner, 2026-12-29: 24 hours, was 3 business days). /partners, the
  // partner tab of /contact (its note and its thank-you) and the application's confirmation email
  // (server/requestForm.js) all read it.
  replyTime: '24 hours',

  // ── What the partner earns ───────────────────────────────────────────────
  // Flat amount per referred company, by plan, one per bracket in pricingPlans.js
  // (same order: 0–50, 51–150, 151–250, 251–500, 501–1,000, 1,001–1,500, 1,501–2,500).
  // Set by the owner: about two months' price, in easy round numbers. null: no payout (the starter
  // bracket, up to 50 active customers: the owner, Nov 26, 2026).
  // The /partners share image (public/og/partners.png) shows the range: see shareImages.js if it changes.
  payouts: {
    Insight: [null, 200, 400, 750, 1250, 1750, 2750],
    Vision: [null, 300, 650, 1200, 2000, 3000, 4500],
  },
  customAbove: '2,500', // companies with more active customers are priced individually: custom terms

  // ── Take-backs ───────────────────────────────────────────────────────────
  // A payment refunded or charged back within this many days of being paid takes
  // back what it earned (later payments earn it again). Leaving takes nothing back:
  // a company that stops paying just earns no more (owner, 2026-12-28).
  takeBackWithinDays: 180,

  // ── Payouts ──────────────────────────────────────────────────────────────
  payout: {
    minimum: 50, // dollars owed before a payout is sent
    byDay: '20th', // paid monthly, by this day of the month
    // Stripe Connect Express (2026-12-26): straight to their bank; Stripe takes their bank and tax details.
    methods: 'direct deposit to your bank through Stripe',
  },
  country: 'the United States', // US only at launch

  // ── Links and codes ──────────────────────────────────────────────────────
  linkDays: 90, // how long a click on a partner's link is remembered
  pageBase: 'getpoolnautics.com/with/', // a partner's link: getpoolnautics.com/with/<handle> records them and opens the homepage

  // ── What the partner's audience gets ────────────────────────────────────
  // Everyone gets the 30-day trial; a partner's link or code adds 20% off the first paid
  // month (on yearly billing, 20% of one month's price; owner, 2026-12-28). ≈2% on top of the payout.
  // Must match the app's AUDIENCE_OFFER_PERCENT (src/lib/audienceOfferPercent.ts).
  perkLive: true,
  trial: { everyoneDays: 30 }, // everyone: everything included, no card
  // The partner picks one (owner, 2026-12-28): percentOff off the first paid month, or a trialDays trial.
  perk: { percentOff: 20, trialDays: 60 },

  // ── Partner dashboard ────────────────────────────────────────────────────
  dashboardLive: true,
  // Where a partner gets their private dashboard link emailed to them again.
  dashboardHref: 'https://app.poolnautics.app/partner',
};

// ── Derived lines (so pages never restate a number by hand) ────────────────

// "$250", "$237.60" (cents only when there are any; rounding hides float noise).
export const usd = (value) => {
  const n = Math.round(value * 100) / 100;
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
};

// The rate table: one row per bracket — { customers, insight, vision } in dollars (null: no payout).
export const payoutCell = (amount) => (amount == null ? 'No payout' : usd(amount));
export const payoutRows = () =>
  BRACKETS.map(([customers], i) => ({ customers, insight: PARTNER.payouts.Insight[i], vision: PARTNER.payouts.Vision[i] }));

// Lowest amount on a plan ("from $200"), and the whole range ("$200–$4,450"), of the brackets that pay.
const paid = (amounts) => amounts.filter((a) => a != null);
export const payoutFrom = (plan) => usd(Math.min(...paid(PARTNER.payouts[plan])));
export const payoutRange = () => {
  const all = paid([...PARTNER.payouts.Insight, ...PARTNER.payouts.Vision]);
  return `${usd(Math.min(...all))}–${usd(Math.max(...all))}`;
};

// The smallest company that earns a payout ("51"): the first bracket with an amount. Companies below it
// (the starter bracket) earn nothing, so the range is never "for every company you refer" (owner, 2026-12-29).
export const qualifyingMin = () => BRACKETS[PARTNER.payouts.Insight.findIndex((a) => a != null)][0].split('–')[0];
// "each qualifying company (51+ active customers)"
export const qualifyingLine = () => `each qualifying company (${qualifyingMin()}+ active customers)`;

// How a company's amount is earned, in words.
export const earnedLine = () => 'each payment the company makes earns you up to what it paid, until its amount is reached';

// A worked example from the real prices: how a plan size's amount is earned, payment by payment.
// partsFor('Vision', 6) → { price: 2079, amount: 4500, parts: [2079, 2079, 342] }.
export const partsFor = (plan, bracket) => {
  const price = BRACKETS[bracket][plan === 'Insight' ? 1 : 2];
  const amount = PARTNER.payouts[plan][bracket];
  const parts = [];
  for (let left = amount; left > 0; left = Math.round((left - Math.min(price, left)) * 100) / 100) parts.push(Math.min(price, left));
  return { price, amount, parts };
};

// "$2,079, $2,079 and $342".
export const listUsd = (xs) => (xs.length < 2 ? xs.map(usd).join('') : `${xs.slice(0, -1).map(usd).join(', ')} and ${usd(xs[xs.length - 1])}`);

// The audience trial, in words.
export const perkLine = () => `${PARTNER.perk.percentOff}% off their first paid month`;
// The other offer a partner can choose: a longer free trial.
export const trialPerkLine = () => `a ${PARTNER.perk.trialDays}-day free trial instead of ${PARTNER.trial.everyoneDays}`;
// The choice, in one phrase.
export const perkChoiceLine = () => `2 months free, or ${PARTNER.perk.percentOff}% off their first paid month (your pick)`;
export const trialEveryone = () =>
  `${PARTNER.trial.everyoneDays} days free, everything included (routes, the tech app, unlimited technicians)`;
export const TRIAL_ENDS =
  'No credit card, so nothing is charged when it ends: to keep going, they choose a plan.';
