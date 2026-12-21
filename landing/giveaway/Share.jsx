import React, { useEffect, useId, useRef, useState } from 'react';
import { Mail, MessageSquare, Share2 } from 'lucide-react';
import { copyText, selectText } from '../copyText.js';
import useHydrated from '../useHydrated.js';
import { SHARE_SUBJECT, shareMessage } from './giveawayMeta.js';
import { shareLinks } from './logic.js';

// Sharing a giveaway link: the page's own (the "Pass it on" section) or an entrant's referral link (the
// popup's second step). tone: 'light' on the white card, 'dark' in the popup.

const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.5v3.7h2.8V22H14v-9.8h2.8l.4-3.7H14z" />
  </svg>
);

/** A read-only field with the link, and a "Copy link" button that says "Copied" for a moment. */
export function CopyLink({ url, tone, label, ariaLabel }) {
  const id = useId();
  const field = useRef(null);
  const timer = useRef(0);
  const [copied, setCopied] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!(await copyText(url))) { selectText(field.current); return; } // not allowed: selected, to copy by hand
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className={`gw-copy gw-copy--${tone}`}>
      {label && <label htmlFor={id} className="gw-copy-label">{label}</label>}
      <div className="gw-copy-row">
        <input
          ref={field}
          id={id}
          className="gw-copy-field"
          type="text"
          value={url}
          readOnly
          aria-label={label ? undefined : ariaLabel}
          onFocus={(e) => e.target.select()}
        />
        <button type="button" className="gw-copy-btn" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button>
      </div>
      <span className="sr-only" role="status">{copied ? 'Link copied' : ''}</span>
    </div>
  );
}

/** Text, Email and Facebook. On phones (640px and below) whose browser has a share sheet, one Share
 *  button opens it instead (drawn once the page is running: the server doesn't know the device). */
export function ShareButtons({ url, tone }) {
  const hydrated = useHydrated();
  const native = hydrated && typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const links = shareLinks(url);
  const share = async () => {
    try { await navigator.share({ title: SHARE_SUBJECT, text: shareMessage('').trim(), url }); } catch { /* closed */ }
  };
  return (
    <div className={`gw-share gw-share--${tone}${native ? ' has-native' : ''}`}>
      <a className="gw-share-btn" href={links.sms}><MessageSquare size={16} strokeWidth={1.9} aria-hidden="true" />Text</a>
      <a className="gw-share-btn" href={links.email}><Mail size={16} strokeWidth={1.9} aria-hidden="true" />Email</a>
      <a className="gw-share-btn" href={links.facebook} target="_blank" rel="noopener noreferrer"><FacebookIcon />Facebook<span className="sr-only"> (opens in a new tab)</span></a>
      {native && <button type="button" className="gw-share-btn gw-share-native" onClick={share}><Share2 size={16} strokeWidth={1.9} aria-hidden="true" />Share</button>}
    </div>
  );
}
