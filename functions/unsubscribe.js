// /unsubscribe: the page behind the unsubscribe link in the site's emails, and Gmail's one-click
// Unsubscribe. All the logic lives in server/unsubscribe.js.
import { handleUnsubscribe } from '../server/unsubscribe.js';

export const onRequest = ({ request, env }) => handleUnsubscribe(request, env);
