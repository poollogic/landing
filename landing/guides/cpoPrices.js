// /guides/cpo-certification's prices: every dollar figure on the page, in one place. The hero card, the short
// version, the cost table (Part 3), the FAQ and the Sources line read them from here (pages/guide-cpo.jsx,
// landing/guides/cpoPathCard.js); the share image's card (shareImages.js guideCpo) draws the same card.
//
// TODO-PRICES: typical 2026 figures gathered from several instructors' published class schedules (the owner's
// brief of 2026-11-29). PHTA doesn't set one price; each instructor sets their own. Re-check them, and the year,
// once a year. Part 3's pull quote ("less than two dollars a week") is worked out from CPO_PRICES.typical's top
// figure over five years: scripts/cpo-prices.test.mjs fails if a new price breaks it.
export const CPO_PRICE_YEAR = 2026;
export const CPO_PRICES = {
  typical: [350, 475], // most people: the hero card, short version, Part 3's lead and the FAQ
  twoDay: [350, 425], // the cost table: two-day class
  blended: [350, 475], // the cost table: blended (online course plus one day)
  recert: 350, // the cost table: recertification ("About $350")
  handbook: 80, // the handbook bought on its own ("about $80")
  lateFee: 25, // late registration, inside two weeks of the class ("$25 or so")
};

/** "$350 to $475" */
export const priceRange = ([low, high]) => `$${low} to $${high}`;
export const CPO_TYPICAL = priceRange(CPO_PRICES.typical);
/** The typical top price spread over the five years the certificate lasts, per week (the pull quote). */
export const CPO_PER_WEEK = CPO_PRICES.typical[1] / (5 * 52);
