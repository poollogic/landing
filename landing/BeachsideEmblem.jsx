import React from 'react';

// Beachside Pool Care's emblem (a sun over three waves in a navy ring): the demo company on the homepage
// and /pool-service-billing. The full logo, emblem and wordmark, is public/images/beachside-logo*.svg.
// id: unique on the page (its clip path and gradient are named from it).
export default function BeachsideEmblem({ id, size = 58, className }) {
  return (
    <svg className={className} viewBox="0 0 60 60" width={size} height={size} aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}><circle cx="30" cy="30" r="27" /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8f4ff" /><stop offset="1" stopColor="#bfe0fb" />
        </linearGradient>
      </defs>
      <circle cx="30" cy="30" r="29" fill="#0e2a4d" />
      <g clipPath={`url(#${id}c)`}>
        <rect width="60" height="60" fill={`url(#${id}s)`} />
        <circle cx="30" cy="27" r="9" fill="#f6b73c" />
        <path d="M-2 30c5.3-4 10.7-4 16 0s10.7 4 16 0 10.7-4 16 0 10.7 4 16 0V62H-2z" fill="#49a6ee" />
        <path d="M-10 38c5.3-4 10.7-4 16 0s10.7 4 16 0 10.7-4 16 0 10.7 4 16 0 10.7-4 16 0V62h-80z" fill="#1f6fc4" />
        <path d="M-2 46c5.3-4 10.7-4 16 0s10.7 4 16 0 10.7-4 16 0 10.7 4 16 0V62H-2z" fill="#0e2a4d" />
      </g>
    </svg>
  );
}
