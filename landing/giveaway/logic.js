// The giveaway's small rules as plain functions (no React, no browser), tested in logic.test.mjs.
import { BATCH_SIZE, SHARE_SUBJECT, shareMessage } from './giveawayMeta.js';

/** Entries still needed before the next draw, with `count` (0–99) already in the batch. */
export const toGo = (count) => BATCH_SIZE - clampCount(count);

/** The number the next entry would take: "You'd be entry {n} of 100". */
export const nextNumber = (count) => clampCount(count) + 1;

/** After entry `number` (1–100), the entries left before a winner is drawn. Entry 100 is the draw
 *  itself, so its entrant is told about the next one: a full 100. */
export const remainingAfter = (number) => (number >= BATCH_SIZE ? BATCH_SIZE : BATCH_SIZE - number);

/** "1 more entry", "37 more entries". */
export const entries = (n) => (n === 1 ? 'entry' : 'entries');

/** A count from the server, kept to 0–99 whole numbers. */
export function clampCount(n) {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) ? Math.min(BATCH_SIZE - 1, Math.max(0, v)) : 0;
}

/** An email as stored and compared: trimmed and lower-cased. */
export const normalizeEmail = (email) => String(email ?? '').trim().toLowerCase();

/** A company name for spotting likely duplicates ("Beachside Pool Care, LLC" = "beachside pool care"):
 *  lower-cased, "&" read as "and", punctuation and a trailing company type dropped, spaces collapsed.
 *  Only used to flag an entry for a look, never to refuse one. */
export function normalizeCompany(name) {
  let s = String(name ?? '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  s = s.replace(/\s+(llc|l l c|inc|incorporated|co|corp|corporation|company|ltd|pllc|lp)$/, '');
  return s.replace(/^the\s+/, '').replace(/\s+/g, ' ').trim();
}

/** Text, Email and Facebook links for sharing `url`. */
export function shareLinks(url) {
  const body = shareMessage(url);
  return {
    // "sms:?&body=" opens the message app with the text filled in on both iPhone and Android.
    sms: `sms:?&body=${encodeURIComponent(body)}`,
    email: `mailto:?subject=${encodeURIComponent(SHARE_SUBJECT)}&body=${encodeURIComponent(body)}`,
    // Facebook's share dialog takes only the link; it shows the page's own title and image.
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  };
}
