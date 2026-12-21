// /giveaway (pages/giveaway.jsx) and its rules page (pages/giveaway-rules.jsx): addresses, titles and the
// giveaway's numbers, in one place for the router (app.jsx), the pre-render (entry-server.jsx) and the pages.
import { BRACKETS } from '../../pricingPlans.js';

export const ORIGIN = 'https://getpoolnautics.com';
export const GIVEAWAY_PATH = '/giveaway';
export const GIVEAWAY_RULES_PATH = '/giveaway/rules';
export const GIVEAWAY_URL = `${ORIGIN}${GIVEAWAY_PATH}`;

export const GIVEAWAY_TITLE = 'Win a free year of pool service software | Poolnautics';
export const GIVEAWAY_DESCRIPTION = 'Every 100 entries, one pool service company wins 12 months of Poolnautics. Free to enter, one entry per company.';
export const RULES_TITLE = 'Giveaway official rules | Poolnautics';
export const RULES_DESCRIPTION = 'The official rules of the Poolnautics giveaway: who can enter, how each winner is drawn, and the prize.';

// The rules the page describes (the owner's brief, 2026-12-21). An entry counts the moment it's saved,
// with no confirmation step (the owner, 2026-12-21).
export const BATCH_SIZE = 100; // a winner is drawn at every 100th entry
export const PRIZE_MONTHS = 12; // of Vision, credited to the winner's account
export const NEW_ACCOUNT_DAYS = 60; // a customer whose account is this new or newer may enter

// The owner's answers (2026-12-21): open to legal US residents 18 or older; it ends with the 10th winner
// (so entries close at the 1,000th); and the monthly credit is capped at Vision's 251–500 price.
export const MAX_WINNERS = 10;
export const MAX_ENTRIES = BATCH_SIZE * MAX_WINNERS;
// The day entries open, as the official rules state it. Set to the day the page goes live.
export const GIVEAWAY_STARTS = 'December 21, 2026';

// "$948+ per winner": a year of Vision at the smallest size's monthly price (pricingPlans.js). "+"
// because Vision is priced by active customers, up to the cap below. The official rules state these
// values, so a price change in pricingPlans.js fails logic.test.mjs until the rules are looked at.
const CAP_BRACKET = BRACKETS[3]; // ['251–500', 349, 559]
export const PRIZE_VALUE = BRACKETS[0][2] * PRIZE_MONTHS;
export const PRIZE_CAP_CUSTOMERS = 500;
export const PRIZE_CAP_MONTHLY = CAP_BRACKET[2];
export const PRIZE_MAX_VALUE = PRIZE_CAP_MONTHLY * PRIZE_MONTHS;

// The answers the server's answers endpoint accepts (server/giveaway.js), worded as the brief listed
// them. The popup no longer asks these questions (the owner, 2026-12-21); kept so they can come back
// without a database change.
export const POOL_OPTIONS = ['Up to 50', '51 to 150', '151 to 250', '251 to 500', 'More than 500'];
export const SOFTWARE_OPTIONS = ['None or spreadsheets', 'Skimmer', 'Pool Brain', 'QuickBooks', 'Something else'];

// Sharing: the pre-written message ({url} is the page's or the entrant's own link) and the email subject.
export const SHARE_SUBJECT = 'A free year of pool service software';
export const shareMessage = (url) => `Poolnautics is giving a free year of pool service software to one company in every 100 that enter. Takes a minute: ${url}`;
