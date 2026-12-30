import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import '../landing/landing.css';
import '../landing/hero.css';
import '../landing/reserve.css';
import '../landing/contact.css';
import Nav from '../landing/Nav.jsx';
import Turnstile from '../landing/Turnstile.jsx';
import { submitForm } from '../landing/forms.js';
import { TURNSTILE_SITE_KEY } from '../landing/onboarding.js';
import { CheckDot, FOCUS } from '../landing/ReserveSize.jsx';
import { Footer } from '../components/site-chrome.jsx';
import { CUSTOMER_OPTIONS } from '../formOptions.js';
import { PARTNER, payoutRange } from '../partnerProgram.js';
import { SupportPhoneRow, useSupportLine } from '../landing/contact/SupportLine.jsx';

// /contact: a short heading, the form (a demo, a question or a Partner Program application, picked
// with the switch at its top), then the other ways to reach us. Kept deliberately sparse. The form posts
// to /api/request (server/requestForm.js) as the form kind of the same name: the owner gets an
// email, the person a confirmation. It opens on "Ask a question"; /contact?topic=demo|partner opens on
// that topic (the pricing page's "Talk to us" is ?topic=demo, the Partner Program's Apply button
// ?topic=partner). The card and fields are /reserve's
// (reserve.css); the rest is contact.css.

const APP_URL = 'https://app.poolnautics.app/';
const CONTACT_EMAIL = 'contact@getpoolnautics.com';

// In the switch's order; the first is the one the page opens on.
const TOPICS = {
  question: { tab: 'Ask a question', submit: 'Send message', done: 'We’ll reply within one business day.' },
  demo: { tab: 'Get a demo', submit: 'Request a demo', done: 'We’ll reply within one business day to set up a time.' },
  partner: {
    tab: 'Partner program',
    submit: 'Apply',
    fine: <>We reply to applications within {PARTNER.replyTime}. <a href="/partners" className="ct-inline">How the program works</a></>,
    done: `We’ll reply within ${PARTNER.replyTime}.`,
  },
};
const isTopic = (t) => Object.hasOwn(TOPICS, t);
const DEFAULT_TOPIC = 'question';

// The direct support phone line for customers, trials included (the owner, Nov 26, 2026). The number and
// hours live only on the server (server/supportLine.js, Cloudflare secrets SUPPORT_PHONE and SUPPORT_HOURS):
// this page and its code never have them. The "Customer support" card shows a blurred dummy number and
// "Sign in to view", which opens the review popup's sign-in; once signed in (kept in this browser), the
// page asks /api/support-line for the number (landing/contact/SupportLine.jsx).
// Off until the number is set on the server: then turn this on, which also shows the hero bullet and the
// line under "Other ways to reach us". While it's off, nothing on the page mentions the line.
const SUPPORT_LINE_LIVE = true;

// "Book a demo" (Sales): scrolls up to the form and switches it to "Get a demo" (ContactCard listens for
// this event). Without JavaScript the link itself does the same with a page load.
const DEMO_EVENT = 'ct-pick-topic';
const DEMO_HREF = '/contact?topic=demo#contact-heading';
function goToDemo(e) {
  e.preventDefault();
  window.dispatchEvent(new CustomEvent(DEMO_EVENT, { detail: 'demo' }));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Up to the heading or the form card, whichever starts higher (on wide screens the card sits above the
  // heading, so its "Get a demo" tab stays in view), with a little room above; near the top of the page,
  // all the way up (the header isn't fixed, so it comes back into view too).
  const tops = ['contact-heading', 'ct-form-card'].map((id) => document.getElementById(id)?.getBoundingClientRect().top).filter((t) => t != null);
  const target = Math.min(...tops) + window.scrollY - 24;
  window.scrollTo({ top: target < 240 ? 0 : target, behavior: reduce ? 'auto' : 'smooth' });
  // The keyboard lands on the demo tab too, without a second jump.
  window.setTimeout(() => document.querySelector('.ct-topic[aria-pressed="true"]')?.focus({ preventScroll: true }), 0);
}

const WAYS = [
  {
    title: 'Sales',
    body: 'Evaluating Poolnautics? Book a demo on your own routes or ask about pricing.',
    links: [['Book a demo', DEMO_HREF, false, goToDemo]],
  },
  SUPPORT_LINE_LIVE ? {
    title: 'Customer support',
    body: 'Already using Poolnautics? Sign in or email us for help.',
    bodySignedIn: 'Call our direct line or email us, and we’ll help you sort it out.',
    phone: true,
    links: [['support@getpoolnautics.com', 'mailto:support@getpoolnautics.com']],
  } : {
    title: 'Customer support',
    body: 'Already using Poolnautics? Email us and we’ll help you sort it out.',
    links: [['support@getpoolnautics.com', 'mailto:support@getpoolnautics.com'], ['Sign in to Poolnautics', APP_URL, true]],
  },
  {
    title: 'Partner program',
    body: `Earn a flat ${payoutRange()} for each qualifying pool company.`,
    links: [['partners@getpoolnautics.com', 'mailto:partners@getpoolnautics.com'], ['How the program works', '/partners']],
  },
  {
    title: 'Developers',
    body: 'Connect Claude, Grok, ChatGPT or your own AI, or build on the Poolnautics API.',
    links: [['AI & automations', '/ai-and-automations']],
  },
  {
    title: 'Legal and privacy',
    body: 'Contracts, your data, and requests about either.',
    links: [['legal@getpoolnautics.com', 'mailto:legal@getpoolnautics.com'], ['privacy@getpoolnautics.com', 'mailto:privacy@getpoolnautics.com']],
  },
  {
    title: 'Company',
    body: <>Poolnautics LLC<br />Headquartered in St. Petersburg, Florida</>,
    links: [],
  },
];

function Field({ label, name, error, optional, children }) {
  return (
    <label className="rsv-field">
      <span className="rsv-label">{label}{optional && <span> (optional)</span>}</span>
      {children}
      {error && <span id={`${name}-error`} className="rsv-error">{error}</span>}
    </label>
  );
}

const Input = ({ name, error, ...props }) => (
  <input name={name} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className="rsv-input" {...props} />
);

const Select = ({ name, options, error }) => (
  <select name={name} defaultValue="" aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className="rsv-input rsv-select">
    <option value="" disabled>Choose one</option>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

const Textarea = ({ name, error, ...props }) => (
  <textarea name={name} rows={3} maxLength={2000} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} className="rsv-input rsv-textarea" {...props} />
);

function Success({ topic, name, already, onReset }) {
  const first = (name || '').trim().split(' ')[0];
  return (
    <div className="rsv-success" role="status">
      <CheckDot size={48} />
      <h2>{already ? 'We already have it.' : `Thanks${first ? `, ${first}` : ''}. Got it.`}</h2>
      <p>
        {already ? 'We’ll be in touch soon.' : `${TOPICS[topic].done} A confirmation is on its way to your inbox.`}
        {' '}Need us sooner? Email <a href={`mailto:${CONTACT_EMAIL}`} className="ct-inline">{CONTACT_EMAIL}</a>.
      </p>
      <button type="button" className={`ct-again ${FOCUS}`} onClick={onReset}>Send another message</button>
    </div>
  );
}

function ContactCard() {
  // Starts on "Ask a question" everywhere (the pre-rendered page has no address to read), then opens the
  // topic in ?topic= once the page is in the browser.
  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('topic');
    if (isTopic(t)) setTopic(t);
  }, []);
  const startedAt = useRef(Date.now());
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [error, setError] = useState('');
  const [fields, setFields] = useState({});
  const [result, setResult] = useState({});
  const [token, setToken] = useState(null);
  const onToken = useCallback((t) => setToken(t), []);
  const [checkKey, setCheckKey] = useState(0); // remounts the bot check for a fresh one-time token
  const t = TOPICS[topic];

  // Switching topic keeps what's typed in the shared fields, clears any errors, and puts the topic
  // in the address (so it can be shared, and the owner's email shows which one it was).
  const pick = (next) => {
    setTopic(next);
    setStatus('idle');
    setError('');
    setFields({});
    window.history.replaceState(null, '', next === DEFAULT_TOPIC ? '/contact' : `/contact?topic=${next}`);
  };
  // The Sales card's "Book a demo" (goToDemo).
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useEffect(() => {
    const on = (e) => { if (isTopic(e.detail)) pickRef.current(e.detail); };
    window.addEventListener(DEMO_EVENT, on);
    return () => window.removeEventListener(DEMO_EVENT, on);
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (TURNSTILE_SITE_KEY && !token) {
      setError('Please finish the quick security check above (tick the box if you see one), then try again.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError('');
    setFields({});
    const out = await submitForm(topic, form, { startedAt: startedAt.current, turnstileToken: token });
    if (out.ok) {
      setResult({ name: form.elements.name.value, already: out.already });
      setStatus('done');
    } else {
      setError(out.error);
      setFields(out.fields);
      setStatus('error');
      setToken(null);
      setCheckKey((k) => k + 1);
    }
  };

  const reset = () => {
    startedAt.current = Date.now();
    setStatus('idle');
    setResult({});
  };

  return (
    <div id="ct-form-card" className="rsv-card ct-card-form">
      {status === 'done' ? (
        <Success topic={topic} {...result} onReset={reset} />
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <div className="ct-topics" role="group" aria-label="What can we help with?">
            {Object.entries(TOPICS).map(([key, { tab }]) => (
              <button key={key} type="button" className={`ct-topic ${FOCUS}`} aria-pressed={topic === key} onClick={() => pick(key)}>
                {tab}
              </button>
            ))}
          </div>

          <div className="rsv-fields">
            <div className="rsv-row">
              <Field label="Name" name="name" error={fields.name}>
                <Input name="name" error={fields.name} required autoComplete="name" maxLength={100} />
              </Field>
              <Field label="Email" name="email" error={fields.email}>
                <Input name="email" error={fields.email} type="email" required autoComplete="email" maxLength={254} />
              </Field>
            </div>
            <div className="rsv-row">
              <Field label={topic === 'partner' ? 'Channel, group or business' : 'Business'} name="business" optional={topic === 'question'} error={fields.business}>
                <Input name="business" error={fields.business} required={topic !== 'question'} autoComplete="organization" maxLength={150} />
              </Field>
              {topic === 'demo' ? (
                <Field label="Active customers" name="customers" error={fields.customers}>
                  <Select name="customers" options={CUSTOMER_OPTIONS} error={fields.customers} />
                </Field>
              ) : (
                <Field label="Phone" name="phone" optional error={fields.phone}>
                  <Input name="phone" error={fields.phone} type="tel" autoComplete="tel" maxLength={40} />
                </Field>
              )}
            </div>

            {/* Each topic's message field: keyed, so switching topic starts it empty */}
            {topic === 'demo' && (
              <Field key="demo" label="Anything we should know?" name="message" optional error={fields.message}>
                <Textarea name="message" error={fields.message} />
              </Field>
            )}
            {topic === 'question' && (
              <Field key="question" label="Your question" name="message" error={fields.message}>
                <Textarea name="message" error={fields.message} required />
              </Field>
            )}
            {topic === 'partner' && (
              <Field key="partner" label="Where do you reach pool pros?" name="message" error={fields.message}>
                <Textarea name="message" error={fields.message} required placeholder="Links to your channel, group or podcast, and roughly how many people you reach." />
              </Field>
            )}
          </div>

          {/* Honeypot: off-screen and out of the tab order; people never fill it in */}
          <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
            <label>Company website<input type="text" name="company_website" tabIndex={-1} autoComplete="off" /></label>
          </div>

          <Turnstile key={checkKey} onToken={onToken} theme="dark" appearance="interaction-only" />

          {status === 'error' && (
            <p role="alert" className="rsv-alert">
              {error} You can also email us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          )}

          <button type="submit" className={`hero-cta rsv-cta ${FOCUS}`} disabled={status === 'sending'}>
            <span className="hero-cta-label">{status === 'sending' ? 'Sending…' : t.submit}</span>
            <ArrowRight size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
          <p className="ct-form-note">We use your details only to respond to your request. <a href="/privacy" className="ct-inline">Privacy Policy</a></p>
          {t.fine && <p className="rsv-fine">{t.fine}</p>}
        </form>
      )}
    </div>
  );
}

export default function ContactPage() {
  const support = useSupportLine(SUPPORT_LINE_LIVE);
  return (
    <div className="mktg ct-page relative flex min-h-screen flex-col font-sans text-mktg-muted antialiased">
      <Nav current="/contact" />
      <main className="flex-1">
        <section className="hero ct-hero relative overflow-x-clip" aria-labelledby="contact-heading">
          <div className="container">
            <div className="ct-grid">
              <div className="ct-intro">
                <span className="ct-eyebrow">Contact</span>
                <h1 id="contact-heading" className="hero-title">Talk to our team.</h1>
                <p className="hero-sub">
                  Get a demo on your own routes, ask a question, or apply to the Partner Program. Our team replies
                  within one business day.
                </p>
                <ul className="ct-perks">
                  <li><Check strokeWidth={2.5} />A live walkthrough on your own routes</li>
                  <li><Check strokeWidth={2.5} />Answers from our product specialists</li>
                  <li><Check strokeWidth={2.5} />No bots, no sales pressure</li>
                  {SUPPORT_LINE_LIVE && <li><Check strokeWidth={2.5} />Phone support for every customer</li>}
                </ul>
                <p className="ct-direct">Prefer email? <a href={`mailto:${CONTACT_EMAIL}`} className="ct-inline">{CONTACT_EMAIL}</a></p>
              </div>
              <ContactCard />
            </div>
          </div>
        </section>

        <section className="ct-more" aria-labelledby="ct-more-heading">
          <div className="container">
            <h2 id="ct-more-heading" className="ct-more-title">Other ways to reach us</h2>
            <p className="ct-more-sub">
              Each team has its own inbox
              {SUPPORT_LINE_LIVE ? ', and every customer gets phone support. Sign in to see the support line.' : '.'}
            </p>
            <ul className="ct-ways">
              {WAYS.map(({ title, body, bodySignedIn, phone, links }) => (
                <li key={title} className="ct-way">
                  <h3>{title}</h3>
                  {/* In the corner, out of the flow, so it doesn't change the card's size. */}
                  {phone && support.line && <button type="button" className={`ct-signout ${FOCUS}`} onClick={support.signOut}>Sign out</button>}
                  <p>{phone && support.line ? bodySignedIn : body}</p>
                  {(phone || links.length > 0) && (
                  <div className="ct-way-links">
                    {phone && <SupportPhoneRow line={support.line} numberRef={support.numberRef} openSignIn={support.openSignIn} fallbackUrl={APP_URL} />}
                    {links.map(([label, href, external, onClick]) => (
                      <a key={href} href={href} className={FOCUS} onClick={onClick}>
                        {label}
                        {external ? <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" /> : !href.startsWith('mailto:') && <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />}
                      </a>
                    ))}
                  </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      {support.dialog}
    </div>
  );
}
