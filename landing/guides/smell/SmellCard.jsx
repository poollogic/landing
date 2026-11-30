import React from 'react';

// The chlorine smell guide's hero card (/guides/why-does-my-pool-smell-like-chlorine), from the owner's brief of
// 2026-11-29: what most people think the smell is (struck through) above what it really is, then the signs that
// usually come with it. Static, all of it in the served HTML. Its own markup, classes (smc-) and styles (smell.css):
// it shares nothing with the other guides or the tool pages. scripts/share-images.mjs draws the first part of it for
// the share image (its own markup, at that scale).

export const SMELL_TAGS = ['Red eyes', 'Itchy skin', 'Dull water'];

export default function SmellCard() {
  return (
    <div className="smc-card">
      <p className="smc-k">The chlorine smell</p>
      <div className="smc-box is-myth">
        <p className="smc-box-k"><i aria-hidden="true">×</i>What most people think</p>
        <p className="smc-box-v"><s>Too much chlorine</s></p>
      </div>
      <div className="smc-box is-truth">
        <p className="smc-box-k"><i aria-hidden="true">✓</i>What it really is</p>
        <p className="smc-box-v">Chlorine that is used up</p>
      </div>
      <div className="smc-with">
        <p className="smc-with-k">It usually comes with</p>
        <ul className="smc-tags">{SMELL_TAGS.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
      <p className="smc-foot">A healthy pool has almost no smell at all.</p>
    </div>
  );
}
