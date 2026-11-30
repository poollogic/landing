import React, { useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Lock, Mail, PanelLeft, Plus, RotateCw, Share } from 'lucide-react';
import { CALCS, HOW_TO_ID, SWATCHES, WIDGET_MAIN_PATH } from '../widget-code/embedCode.js';
import { useFrameHeight } from '../widget-code/useWidgetBuilder.js';

// The main widget page's builder (/tools/pool-calculator-widget, section 3a of the owner's brief of 2026-11-29):
// four numbered steps on the left, and on the right a stand-in Safari window showing a made-up pool company site with
// the real pasted code in it (the live widget, from this site's own /embed route). Its own markup and classes (wp-,
// calc-widget.css). State: landing/widget-code/useWidgetBuilder.js, held by the page so the cards below can pick a
// calculator. Desktop: the two boxes share their top and bottom edges (the window fills the height of the steps).

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

/** A two-way choice: a radio group of two buttons; the arrow keys move and pick. */
function Pair({ label, options, value, onPick, className = '' }) {
  const btns = useRef([]);
  const at = options.findIndex(([v]) => v === value);
  const keys = (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const next = (at + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + options.length) % options.length;
    onPick(options[next][0]);
    btns.current[next]?.focus();
  };
  return (
    <div className={`wp-pair ${className}`} role="radiogroup" aria-label={label} onKeyDown={keys}>
      {options.map(([v, text], i) => (
        <button key={v} ref={(el) => { btns.current[i] = el; }} type="button" role="radio" aria-checked={v === value} tabIndex={v === value ? 0 : -1}
          className={v === value ? 'is-on' : undefined} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  );
}

/** The stand-in Safari window and the made-up site, with the real pasted code in the middle. */
function Preview({ b }) {
  const host = useRef(null);
  useFrameHeight(host, [b.previewCode]);
  const phone = b.view === 'phone';
  return (
    <div className={`wp-win${phone ? ' is-phone' : ''}${b.theme === 'dark' ? ' is-dark' : ''}`}>
      <div className="wp-bar" aria-hidden="true">
        <span className="wp-dots"><i /><i /><i /></span>
        <span className="wp-tools is-left"><PanelLeft size={16} strokeWidth={1.7} /><ChevronLeft size={17} strokeWidth={1.7} /><ChevronRight size={17} strokeWidth={1.7} /></span>
        <span className="wp-addr"><Lock size={11} strokeWidth={2.2} /><span>yourpoolcompany.com</span><RotateCw size={12} strokeWidth={2} className="wp-reload" /></span>
        <span className="wp-tools is-right"><Share size={15} strokeWidth={1.7} /><Plus size={17} strokeWidth={1.7} /><Copy size={15} strokeWidth={1.7} /></span>
      </div>
      <div className="wp-site">
        <div className="wp-site-head" aria-hidden="true"><b>Your Pool Company</b><span><i /><i /><i /></span></div>
        <p className="wp-site-h" aria-hidden="true">{CALCS[b.calc].heading}</p>
        <span className="wp-site-lines" aria-hidden="true"><i /><i /></span>
        {/* The code exactly as pasted (pointing at this site's /embed route): the preview is the real widget. */}
        <div className="wp-site-embed" ref={host} dangerouslySetInnerHTML={{ __html: b.previewCode }} />
        {/* The rest of the made-up page: a heading, three lines and three cards, showing as much as fits (clipped, no fade). */}
        <span className="wp-site-fill" aria-hidden="true">
          <span className="wp-fill-in">
            <i className="is-h" />
            <span className="wp-fill-lines"><i /><i /><i /></span>
            <span className="wp-fill-cards">{[0, 1, 2].map((k) => <span key={k}><i className="is-block" /><i /><i /></span>)}</span>
          </span>
        </span>
        <span className="wp-site-foot" aria-hidden="true">{[0, 1, 2, 3].map((k) => <span key={k}><i className="is-h" /><i /><i /></span>)}</span>
      </div>
    </div>
  );
}

export default function WpBuilder({ b }) {
  const link = b.mode === 'link';
  return (
    <div className="wp-builder" id="builder" data-calc={b.calc}>
      <div className="wp-col">
        <div className="wp-colk"><p>Set it up</p></div>
        <div className="wp-box">
          <ol className="wp-steps">
            <li>
              <p className="wp-step-t">Match your color</p>
              <div className="wp-colors">
                <div className="wp-swatches" role="group" aria-label="Accent color">
                  {SWATCHES.map((h) => (
                    <button key={h} type="button" aria-label={`#${h}`} aria-pressed={b.color === h} className={b.color === h ? 'is-on' : undefined}
                      style={{ '--sw': `#${h}` }} onClick={() => b.pickSwatch(h)} />
                  ))}
                </div>
                <label className="wp-hex">
                  <span className="wp-sr">Accent color, 6-digit hex</span>
                  <i aria-hidden="true">#</i>
                  <input type="text" inputMode="text" autoComplete="off" spellCheck="false" maxLength={7} value={b.hexText} onChange={(e) => b.typeHex(e.target.value)} />
                </label>
              </div>
              <p className="wp-sub" id="wp-bg-k">My site&apos;s background</p>
              <Pair label="My site's background" options={[['light', 'Light'], ['dark', 'Dark']]} value={b.theme} onPick={b.setTheme} />
            </li>
            <li>
              <p className="wp-sub">Starting units</p>
              <Pair label="Starting units" options={[['gallons', 'Gallons'], ['liters', 'Liters']]} value={b.units} onPick={b.setUnits} />
            </li>
            <li>
              <p className="wp-step-t">{link ? 'Copy the link' : 'Copy the embed code'}</p>
              <p className="wp-help">
                {link ? 'Put this link on your site, in an email or on your Google Business Profile. ' : 'Paste it into an HTML block on your page. '}
                <a href={`${WIDGET_MAIN_PATH}#${HOW_TO_ID}`}>Steps for WordPress, Wix, Squarespace and GoDaddy</a>
              </p>
              <pre className={`wp-code${link ? ' is-link' : ''}`} id="widget-code-text" tabIndex={0} aria-label={link ? 'The link' : 'The embed code'}>{b.shown}</pre>
              <button type="button" className="wp-btn" onClick={b.copy}>
                {b.copied ? <><Check size={16} strokeWidth={2.4} aria-hidden="true" />Copied</> : link ? 'Copy link' : 'Copy code'}
              </button>
              <span className="wp-sr" role="status">{b.copied ? 'Copied' : ''}</span>
              <a className="wp-btn is-out" href={b.mailto}><Mail size={16} strokeWidth={1.9} aria-hidden="true" />Email it to my web person</a>
              {link && <button type="button" className="wp-back" onClick={() => b.setMode('code')}>Use the embed code instead</button>}
              <p className="wp-free"><Check size={15} strokeWidth={2.6} aria-hidden="true" />Free to use. No sign-up.</p>
            </li>
          </ol>
        </div>
      </div>
      <div className="wp-col">
        <div className="wp-colk">
          <p>Preview on your site</p>
          <Pair className="wp-view" label="Preview size" options={[['desktop', 'Desktop'], ['phone', 'Phone']]} value={b.view} onPick={b.setView} />
        </div>
        <div className="wp-box is-preview"><Preview b={b} /></div>
      </div>
    </div>
  );
}
