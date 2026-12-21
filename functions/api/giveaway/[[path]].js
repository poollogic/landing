// /api/giveaway/*: the giveaway's count, entries and optional answers (/giveaway). All the logic, the
// endpoints and the setup live in server/giveaway.js.
import { handleGiveaway } from '../../../server/giveaway.js';

export const onRequest = (context) => handleGiveaway(context.request, context.env, {
  waitUntil: (promise) => context.waitUntil(promise),
});
