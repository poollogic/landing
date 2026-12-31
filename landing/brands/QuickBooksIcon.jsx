import React from 'react';
// Intuit's approved QuickBooks Logo Icon (qb_logo_icon.zip; the web app's
// sbseg-logo-qb-ball-50-50-gwp-wr-us.svg), unaltered. Intuit allows it only to show that
// Poolnautics works with QuickBooks; never under 16px, with clear space of half its height
// around it (callers leave that room).
import quickbooksIcon from './quickbooks-icon.svg';

/** The QuickBooks mark beside "QuickBooks Online integration" (homepage card, /pricing). */
export const QUICKBOOKS_FEATURE = 'QuickBooks Online integration';

export default function QuickBooksIcon({ size = 16, className = '' }) {
  return (
    <img
      className={`qb-icon ${className}`.trim()}
      src={quickbooksIcon}
      width={Math.max(16, size)}
      height={Math.max(16, size)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
    />
  );
}
