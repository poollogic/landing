// The QuickBooks Online sync on the marketing pages. Hidden 2026-11-22 while it waited on Intuit's
// production approval; Intuit approved it 2026-12-31 and the sync is live, so it's shown as
// available (no "coming soon"). Every mention of the sync checks this: the billing page's section,
// plans-table row and two FAQ answers, /pricing's card and comparison row, and the homepage feature
// card (which also feeds the JSON-LD featureList). index.html's Insight offer description and
// public/llms.txt are plain text: if this is ever turned off, take "QuickBooks Online integration"
// out of both by hand.
//
// Intuit's terms: wherever the site names Intuit or QuickBooks, its notice "Intuit and QuickBooks
// are registered trademarks of Intuit Inc. Used with permission." is shown (INTUIT_TRADEMARK_NOTICE,
// in the footer, the Terms and the Privacy Policy). Write "QuickBooks" exactly so, never "QB" or
// "QBO", and never call us an Intuit partner ("Member of the Intuit Developer Program" is the only
// approved phrase).
//
// Importing customers from a QuickBooks export isn't the sync: it works today and stays everywhere.
// The Terms and Privacy Policy describe the integration either way.
export const QUICKBOOKS_SYNC_SHOWN = true;

/** Intuit's required notice, word for word (Intuit Developer marketing requirements). */
export const INTUIT_TRADEMARK_NOTICE = 'Intuit and QuickBooks are registered trademarks of Intuit Inc. Used with permission.';
