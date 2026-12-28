import React, { useEffect, useRef, useState } from 'react';
import AppStoreBadge from '../AppStoreBadge.jsx';
import { TRIAL_DAYS } from '../../aiFacts.js';
import './tech-app.css';

// /tech-app's content: the approved redesign (tech-app.html, 2026-12-26), its copy and layout unchanged.
// Page content only: pages/tech-app.jsx puts it in <main className="tap"> (the CSS is scoped to .tap,
// tech-app.css) between the site's header and footer. Pre-rendered (entry-server.jsx), so nothing here
// reads window or document while rendering.

// The walkthrough's one pinned phone (tech-app.css, from 700×620px) is keyed off html.tap-js, the
// reference's html.js. This script sets it in the pre-rendered page's <head> (entry-server.jsx,
// headScript), before the first paint: set by the bundle instead, the page painted six phones and then
// switched to one, 360px shorter, under the reader. <html> is outside React's root, so hydration is
// unaffected. Without scripts the class never comes, and every step keeps its own phone.
const PIN_CLASS = 'tap-js';
export const tapFirstPaintScript = `if('IntersectionObserver' in window)document.documentElement.classList.add('${PIN_CLASS}');`;

// The sign-up and App Store links, as the reference has them.
const SIGNUP_URL = 'https://app.poolnautics.app/signup';

// The six app screens (public/images, 990×2154), recreated in the app with sample customers. The route
// screen is tech-app-page-route.webp: tech-app-route.webp is the homepage's (TechniciansSection.jsx).
export const SCREENS = {
  route: '/images/tech-app-page-route.webp',
  stop: '/images/tech-app-stop.webp',
  readings: '/images/tech-app-readings.webp',
  chemicals: '/images/tech-app-chemicals.webp',
  missing: '/images/tech-app-missing.webp',
  work: '/images/tech-app-work.webp',
};
const SHOT_W = 990;
const SHOT_H = 2154;

// The hero's three phones, left to right; the middle one is the first screen's largest image.
const HERO = [
  { shot: 'readings', className: 'tap-side tap-lft', alt: 'Service report screen with at least one photo required' },
  { shot: 'route', className: 'tap-mid', alt: 'Today’s route in the Poolnautics app, with 2 of 9 stops complete', priority: true },
  { shot: 'work', className: 'tap-side tap-rgt', alt: 'Work order to replace a cartridge filter' },
];

const PROBLEMS = [
  'A tech sends a report with no chlorine reading.',
  'Filter pressure creeps up for weeks and nobody notices.',
  'A customer calls to say nobody serviced the pool.',
];

// The walkthrough. tech-app.css crops the phones below 700px by position (:nth-child(4), :nth-child(5)),
// so keep the order.
const STEPS = [
  {
    title: 'The day’s route, already in order',
    body: 'Techs open the app and see every stop, what’s done and what’s next. One tap maps the route.',
    checks: ['Addresses, gate codes and notes with each stop', 'Move a stop in the office and the route updates', 'Next Stop widget for the Home Screen'],
    shot: 'route',
    alt: 'Route screen: 2 of 9 stops complete, with a Map This Route button',
  },
  {
    title: 'Everything about the pool before they open the gate',
    body: 'The stop screen holds the address, the site notes and any repair waiting there, so nobody calls the office to ask where to park.',
    checks: ['Site notes for gate codes, pets and equipment', 'Open work orders on the same screen', 'Can’t Service, Quick Fix and Report Issue one tap away'],
    shot: 'stop',
    alt: 'Stop screen: service address, site notes and an open filter work order',
  },
  {
    title: 'No photo, no report',
    body: 'At least one photo is required, and it has to come from the in-app camera. Every report is stamped with the phone’s GPS location when it’s sent.',
    checks: ['Pool size and filter type at the top of the report', 'Last filter cleaning and replacement dates in view', 'The previous report is one tap away'],
    shot: 'readings',
    alt: 'Service report screen: at least 1 photo required to submit, with water level and temperature',
  },
  {
    title: 'Chemicals logged in taps, not typed in notes',
    body: 'Techs check off what they added and pick the amount. Dosing guidance is sized to that pool, so a new hire isn’t guessing.',
    checks: ['Measured the way techs measure, in gallons or scoops', 'Live LSI for the techs you turn it on for', 'Can be added to the customer’s next invoice with your markup'],
    shot: 'chemicals',
    alt: 'Chemicals Added screen: 1.5 gallons of liquid chlorine and a quarter scoop of baking soda',
  },
  {
    title: 'Reports can’t go out half-empty',
    body: 'You choose which readings are required. Miss one and the app names it, then takes the tech straight to it.',
    checks: ['Set your own ideal range for each reading', 'Out-of-range readings are flagged on the spot', 'A skipped reading has to be explained'],
    shot: 'missing',
    alt: 'Prompt reading 1 reading to go, with a button to add the missing pH reading',
  },
  {
    title: 'Repairs that don’t get lost in a text thread',
    body: 'Work orders land on the tech you pick, with the job written out. They post an update, ask for parts or mark it complete.',
    checks: ['A notification when new work comes in', '“Needs extra work or parts” built into the job', 'Issues reported to the office with photos'],
    shot: 'work',
    alt: 'Work order screen: replace cartridge filter, with Needs extra work or parts and Mark Complete buttons',
  },
];

const GETS_BACK = [
  ['Subject lines that say what happened', 'Low water, a shock, a new filter or a cleaned salt cell shows up in the email’s subject line, set by what the tech reported.'],
  ['High filter pressure, caught at the pool', 'Each reading is checked against that pool’s own baseline. More than 8 PSI over and it’s marked High while the tech is still there.'],
  ['Filter cleanings customers can see', 'Mark a filter cleaned and it goes on the service report and into the pool’s history. The last cleaning date updates itself.'],
  ['Mileage that logs itself', 'Turn it on and the phone measures the miles between stops by GPS, ready to export for taxes and bookkeeping.'],
  ['Truck check-ins on your schedule', 'The app asks for the odometer and a photo of the oil change sticker, so you know how many miles each truck has left.'],
  ['Pool math in their pocket', 'Calculators for volume, salt, CYA dilution, pump runtime and water loss, plus a chemical cheat sheet.'],
];

const DAY = [
  ['Arrive', 'Tap the stop and start the report. The pool’s profile is right there.'],
  ['Log', 'Take the photo and enter the readings. Each one is checked against your ranges as it goes in.'],
  ['Service', 'The app suggests doses for that pool. Chemicals and filter cleanings are marked as they’re done.'],
  ['Submit', 'The report is emailed to the customer under your company’s name, and the stop is closed.'],
];

const OFFLINE = [
  ['On the phone', 'Yesterday’s route and the next 7 days, downloaded ahead of time.'],
  ['Works offline', 'Readings, chemicals, tasks, photos and problem reports. Included on Insight and Vision.'],
  ['Runs on', 'iPhones with iOS 15.1 or later. Android coming soon.'],
];

// The questions: shown below and sent as the page's one FAQPage (pages/tech-app.jsx, in the pre-rendered
// <head>), from this one list, so the two always match.
export const FAQ = [
  ['How do my techs get the app?', 'They download Poolnautics free from the App Store and sign in with an invite from your office.'],
  ['Do I pay for each technician?', 'No. Every plan includes unlimited technicians. Your price depends on how many active customers you have.'],
  ['Does it work without signal?', 'Yes, on Insight and Vision. Techs can fill in the whole service report offline, photos included, and it sends when the signal comes back.'],
  ['Can a tech fake a service report?', 'Not without you knowing. Every report is stamped with the phone’s GPS location when it’s sent, and photos can only come from the in-app camera.'],
  ['Is there an Android version?', 'Not yet. The app is on iPhone today, and Android is coming soon.'],
];

const Check = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Arrow = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** The CSS phone (tech-app.css, sized by --u) around a screen. */
function Phone({ className = '', children }) {
  return (
    <div className={className ? `tap-phone ${className}` : 'tap-phone'}>
      <i className="tap-k tap-k1" /><i className="tap-k tap-k2" /><i className="tap-k tap-k3" /><i className="tap-k tap-k4" />
      <div className="tap-rim"><div className="tap-bez"><div className="tap-scr">{children}</div></div></div>
    </div>
  );
}

/** One app screen. priority: the first screen's largest image; every other screen loads lazily. */
function Shot({ shot, alt, priority = false, className }) {
  return priority
    ? <img src={SCREENS[shot]} width={SHOT_W} height={SHOT_H} alt={alt} className={className} fetchpriority="high" />
    : <img src={SCREENS[shot]} width={SHOT_W} height={SHOT_H} alt={alt} className={className} loading="lazy" />;
}

function Actions({ priority = false }) {
  return (
    <div className="tap-actions">
      <a className="tap-btn tap-primary" href={SIGNUP_URL}>Start free trial <Arrow /></a>
      <AppStoreBadge height={48} priority={priority} className="tap-store" />
    </div>
  );
}

export default function TechApp() {
  // active: the step at the middle of the screen, the pinned phone's screen (the first until one is).
  const [active, setActive] = useState(0);
  const steps = useRef([]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const els = steps.current;
    // Already set by the head script in the built page; `npm run dev` doesn't pre-render, so set it here too.
    document.documentElement.classList.add(PIN_CLASS);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(els.indexOf(e.target)); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <section className="tap-hero"><div className="tap-wrap">
        <h1><span>The pool service technician app,</span> <span>built for the truck</span></h1>
        <p className="tap-sub">Your techs get one simple app. You get proof every pool was serviced.</p>
        <Actions priority />
        <p className="tap-fine">{`Free for ${TRIAL_DAYS} days, no credit card. On iPhone today, Android coming soon.`}</p>
        <div className="tap-trio">
          {HERO.map((h) => (
            <Phone key={h.shot} className={h.className}><Shot shot={h.shot} alt={h.alt} priority={h.priority} /></Phone>
          ))}
        </div>
      </div></section>

      <section className="tap-band"><div className="tap-wrap"><div className="tap-card">
        <h2>What goes wrong without it</h2>
        {PROBLEMS.map((p) => <p key={p}>{p}</p>)}
      </div></div></section>

      <section className="tap-soft" id="tour"><div className="tap-wrap">
        <div className="tap-center"><h2>One stop, from the driveway to the sent report</h2><p>What your tech sees at every pool.</p></div>
        <div className="tap-tour">
          <div className="tap-steps">
            {STEPS.map((s, i) => (
              <article key={s.shot} ref={(el) => { steps.current[i] = el; }} className={i === active ? 'tap-step is-on' : 'tap-step'}>
                <div className="tap-copy">
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <ul className="tap-checks" role="list">{s.checks.map((c) => <li key={c}><Check />{c}</li>)}</ul>
                </div>
                <Phone><Shot shot={s.shot} alt={s.alt} /></Phone>
              </article>
            ))}
          </div>
          <div className="tap-stage" aria-hidden="true">
            <Phone>
              <div className="tap-screens">
                {STEPS.map((s, i) => <Shot key={s.shot} shot={s.shot} alt="" className={i === active ? 'is-on' : undefined} />)}
              </div>
            </Phone>
          </div>
        </div>
      </div></section>

      <section><div className="tap-wrap">
        <div className="tap-center"><h2>What your office and your customers get back</h2><p>One report from the tech answers the questions that used to become phone calls.</p></div>
        <ul className="tap-grid" role="list">
          {GETS_BACK.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
        </ul>
      </div></section>

      <section className="tap-dark" id="day-on-the-truck"><div className="tap-wrap">
        <div className="tap-center"><h2>A day on the truck</h2><p>From pulling into the driveway to the report landing in the customer’s inbox.</p></div>
        <ol className="tap-day" role="list">
          {DAY.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </div></section>

      <section><div className="tap-wrap tap-offline">
        <div><h2>Built to keep working when the bars drop</h2><p>Routes are already on the phone before the tech leaves the shop. If a backyard has no signal, they finish the whole report anyway and it sends when they’re back online.</p></div>
        <dl>
          {OFFLINE.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
        </dl>
      </div></section>

      <section className="tap-soft"><div className="tap-wrap">
        <div className="tap-center"><h2>Technician app questions</h2></div>
        <div className="tap-faq">
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div></section>

      <section className="tap-close tap-dark"><div className="tap-wrap">
        <h2>Put it in front of a tech today</h2>
        <p>{`Bring your customers over, invite a tech and let them run a real route. The first ${TRIAL_DAYS} days are free, and we don’t ask for a card.`}</p>
        <Actions />
        <a className="tap-more" href="/pool-route-software">See how routes are built and scheduled <span aria-hidden="true">→</span></a>
      </div></section>
    </>
  );
}
