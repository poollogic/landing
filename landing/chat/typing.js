// How the chat demos type a question into the composer: uneven, the way people type. Shared by /claude's
// hero chat (landing/claude/hero/useChatDemo.js) and the homepage's AI assistant chat (useChatPlayer.js).

export const rnd = (min, max) => min + Math.random() * (max - min);

/** The wait (ms) after typing `ch`, before `next`. */
export function keyDelay(ch, next) {
  let ms = rnd(48, 92);
  if (ch === ' ') ms += rnd(30, 80);
  if (/[,.?]/.test(ch)) ms += rnd(150, 280);
  if (/[\d$']/.test(ch) || /[\d$']/.test(next)) ms += rnd(30, 70); // numbers and symbols take a look at the keys
  if (Math.random() < 0.04) ms += rnd(200, 420); // a thinking pause
  if (Math.random() < 0.2) ms *= 0.55; // a quick burst
  return ms;
}
