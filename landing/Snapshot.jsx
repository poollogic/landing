import React, { useEffect, useState } from 'react';
import Deferred from './Deferred.jsx';

// A picture of the real product, made from the web app's own code by scripts/product-snapshots.mjs
// (landing/snapshots/: its markup, and only the CSS it uses, scoped under its own class). Never in the
// pre-rendered HTML: its box (sized by the caller) is empty until its section comes near (Deferred.jsx),
// then its markup and CSS load together. A picture: hidden from screen readers, nothing in it can be
// clicked or focused.

const PICTURES = {
  'invoice-desktop': { scope: 'pn-inv-d', load: () => Promise.all([import('./snapshots/invoice-desktop.js'), import('./snapshots/invoice-desktop.css')]) },
  'invoice-mobile': { scope: 'pn-inv-m', load: () => Promise.all([import('./snapshots/invoice-mobile.js'), import('./snapshots/invoice-mobile.css')]) },
  'invoice-email': { scope: 'pn-mail', load: () => Promise.all([import('./snapshots/invoice-email.js'), import('./snapshots/invoice-email.css')]) },
};

function Picture({ name, width }) {
  const [html, setHtml] = useState(null);
  useEffect(() => {
    let live = true;
    PICTURES[name].load().then(([m]) => { if (live) setHtml(m.default); });
    return () => { live = false; };
  }, [name]);
  return (
    <div
      className={PICTURES[name].scope}
      style={{ width }}
      inert=""
      dangerouslySetInnerHTML={html ? { __html: html } : undefined}
    />
  );
}

/** name: 'invoice-desktop' | 'invoice-mobile' | 'invoice-email'. width: the width it's laid out at. */
export default function Snapshot({ name, width, className }) {
  return (
    <Deferred className={className} style={{ width }}>
      {() => <Picture name={name} width={width} />}
    </Deferred>
  );
}
