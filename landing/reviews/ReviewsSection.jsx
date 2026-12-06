import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SectionHeader from '../SectionHeader.jsx';

// "Live from pool pros": between Fleet on autopilot (#fleet) and Instant Migration (#switching), only
// with VITE_REVIEWS=1 (BelowFold.jsx). The three newest published reviews, or nothing at all while
// there are fewer than three. Nothing is in the pre-rendered homepage: it renders nothing on the server
// and on the first render, then loads the reviews (one plain request, data.js), their cards and their
// stylesheet after the page has loaded, so the flag-off build ships none of it. Styles: reviews.css;
// type and spacing: home-roles.css.
//
// It appears above the rest of the page, so someone already below it (arrived at #faq, or scrolled
// fast) would see everything jump down by its height. The page is moved by exactly that much before
// it paints, whether or not the browser's own scroll anchoring already did (Safari has none).

export default function ReviewsSection() {
  const [loaded, setLoaded] = useState(null); // { reviews, ReviewCard }
  const marker = useRef(null); // where the section goes
  const before = useRef(null); // { next, top }: what followed it, and where, just before it went in

  // The reviews (their code, stylesheet and the public_reviews request) load once the section's place
  // comes within 600px of the window, not with the page (performance pass, 2026-12-05).
  useEffect(() => {
    let live = true;
    const load = () => Promise.all([import('./data.js'), import('./ReviewCard.jsx'), import('./reviews.css')])
      .then(([data, card]) => data.newestReviews(3).then((reviews) => {
        if (!live || reviews.length < 3) return;
        const next = marker.current?.nextElementSibling;
        before.current = marker.current && marker.current.getBoundingClientRect().top < 0 && next
          ? { next, top: next.getBoundingClientRect().top }
          : null;
        setLoaded({ reviews, ReviewCard: card.default });
      }))
      .catch(() => {}); // no reviews section rather than a broken one
    const el = marker.current;
    if (!el || !('IntersectionObserver' in window)) { load(); return () => { live = false; }; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      load();
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => { live = false; io.disconnect(); };
  }, []);

  useLayoutEffect(() => {
    if (!loaded || !before.current) return;
    const { next, top } = before.current;
    before.current = null;
    const moved = next.getBoundingClientRect().top - top;
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
  }, [loaded]);

  if (!loaded) return <div ref={marker} aria-hidden="true" />; // zero height, but measurable
  const { reviews, ReviewCard } = loaded;
  return (
    <section id="reviews" ref={marker} className="lr-section" aria-labelledby="reviews-heading">
      <div className="lr-inner">
        <SectionHeader
          id="reviews-heading"
          eyebrow="Live from pool pros"
          title="Use Poolnautics? Tell the industry what you think."
          subtitle="Share your honest review and it goes live right here, with your company name and a link to your website. Show customers and other pool pros that you run your business seriously."
          titleClassName="lr-title"
        />
        <div className="lr-head-cta">
          <a href="/reviews/write" className="hero-cta focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400">
            <span className="hero-cta-label">Write a review</span>
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <p className="lr-fine">Reviews from verified Poolnautics accounts publish instantly. Every reviewer gets a featured listing, whatever the rating.</p>
        </div>

        <div className="lr-grid">
          {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
        </div>
        <p className="lr-all"><a href="/reviews">See all reviews</a></p>
      </div>
    </section>
  );
}
