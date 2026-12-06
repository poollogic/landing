import React from 'react';
import SectionHeader from './SectionHeader.jsx';
import FeatureCard from './FeatureCard.jsx';
import './one-platform.css';

// The feature panel (#platform), straight after the hero. The owner's brief (2026-12-05/06): the standard
// heading and subhead, centred, over the card of every feature in eight groups (FeatureCard.jsx). Names no
// competitor. Still: nothing here moves.

export default function OnePlatformSection() {
  return (
    <section id="platform" className="op-section" aria-labelledby="op-heading">
      <div className="op-inner">
        <SectionHeader
          id="op-heading"
          title="The pool company software that handles all of it."
          subtitle="Most pool service software still leaves a lot for you to handle. Poolnautics takes it off your plate."
        />
        <FeatureCard />
      </div>
    </section>
  );
}
