import React from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from '../SectionHeader.jsx';
import { Tick } from '../BillingSection.jsx';
import { DragCard, OptimizeCard } from './RouteCards.jsx';
import '../billing-section.css'; // the tick row (.hb-points)
import './routes.css';

// Routes (#routes), white, after #explore and before #technicians (the owner's brief, 2026-12-08): the
// heading, the two route cards side by side (stacked on phones; RouteCards.jsx), then the homepage's tick
// row and a link, with this section's own classes (not #billing-setup's .bs-points/.bs-link, which carry
// that section's spacing). Styles: routes/routes.css.

const POINTS = ['Phone, tablet and desktop', 'Start at home or at any pool', 'End wherever the day should finish'];

export default function RoutesSection() {
  return (
    <section id="routes" className="rt-section" aria-labelledby="routes-heading">
      <div className="rt-inner">
        <SectionHeader
          id="routes-heading"
          title="Drag-and-drop pool routes with built-in route optimization."
          subtitle="Move stops between techs and days from your phone, tablet or computer. When you want the best order, choose where the day starts and ends and every stop in between falls into place."
          titleClassName="text-slate-900"
        />
        <div className="rt-grid">
          <DragCard />
          <OptimizeCard />
        </div>
        <ul className="hb-points rt-points" role="list">
          {POINTS.map((p) => <li key={p}><Tick /><span>{p}</span></li>)}
        </ul>
        <a href="/pool-route-software" className="home-link rt-link">
          See the route software
          <ArrowRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
