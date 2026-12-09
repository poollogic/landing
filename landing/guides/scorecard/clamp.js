import { MAX_SCORE } from './scorecardData.js';

/** A score as typed: '' stays empty; anything else becomes a whole number from 1 to 10 (a 15 is a 10). */
export function clampScore(v) {
  if (v === '' || v === null || v === undefined) return '';
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return '';
  return String(Math.min(MAX_SCORE, Math.max(1, n)));
}
