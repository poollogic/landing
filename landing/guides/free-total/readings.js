// The free vs total chlorine guide's readings checker (landing/guides/free-total/ReadingsCheck.jsx), from the owner's
// brief of 2026-11-29: combined chlorine = total − free, rounded to 0.1 ppm, and what it means.
//   either box empty                 → no result, "Enter both readings."
//   total lower than free            → no result, "Testing error"
//   0 to 0.2 ppm                     → "Good"
//   above 0.2, up to 0.5 ppm         → "Keep an eye on it"
//   above 0.5 ppm                    → "Needs attention" (the shock guide's threshold, the owner's figure): add about ten times the combined reading in free chlorine
// Used by the page only: it shares nothing with the other guides or the tool pages.

export const GOOD_UP_TO = 0.2;
export const ACTION_ABOVE = 0.5;
export const BREAKPOINT_TIMES = 10;

/** A box's reading: a number of 0 or more, or null when it is empty or not a number. */
function reading(v) {
  if (v == null || String(v).trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** One decimal, without a trailing ".0" ("8", "8.5"). */
const short = (n) => String(Math.round(n * 10) / 10);

/**
 * { state: 'empty' | 'error' | 'good' | 'watch' | 'act', combined (number or null), text ("0.8" or "—"),
 *   verdict, line }
 */
export function checkReadings(freeValue, totalValue) {
  const free = reading(freeValue);
  const total = reading(totalValue);
  if (free == null || total == null) return { state: 'empty', combined: null, text: '—', verdict: '', line: 'Enter both readings.' };
  if (total < free - 1e-9) {
    return { state: 'error', combined: null, text: '—', verdict: 'Testing error', line: 'Total cannot be lower than free. Rinse the tube and retest.' };
  }
  // Tenths, worked in whole numbers so 2.3 − 1.5 is 0.8 and not 0.7999….
  const tenths = Math.round(total * 10) - Math.round(free * 10);
  const combined = Math.max(0, tenths) / 10;
  const text = combined.toFixed(1);
  if (combined <= GOOD_UP_TO + 1e-9) return { state: 'good', combined, text, verdict: 'Good', line: 'Almost all of your chlorine is working.' };
  if (combined <= ACTION_ABOVE + 1e-9) return { state: 'watch', combined, text, verdict: 'Keep an eye on it', line: 'Not a problem yet. Check it again next visit.' };
  return { state: 'act', combined, text, verdict: 'Needs attention', line: `Add about ${short(combined * BREAKPOINT_TIMES)} ppm of free chlorine to break it down.` };
}
