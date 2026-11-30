import React, { useRef } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Lock, Mail, PanelLeft, Plus, RotateCw, Share } from 'lucide-react';
import { CALCS, CALC_ORDER, HOW_TO_ID, SWATCHES } from '../widget-code/embedCode.js';
import { useFrameHeight } from '../widget-code/useWidgetBuilder.js';

// The main widget page's builder (/tools/pool-calculator-widget, section 3a of the owner's brief of 2026-11-29):
// four numbered steps on the left, and on the right a stand-in Safari window showing a made-up pool company site with
// the real pasted code in it (the live widget, from this site's own /embed route). Its own markup and classes (cw-,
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
    <div className={`cw-pair ${className}`} role="radiogroup" aria-label={label} onKeyDown={keys}>
      {options.map(([v, text], i) => (
        <button key={v} ref={(el) => { btns.current[i] = el; }} type="button" role="radio" aria-checked={v === value} tabIndex={v === value ? 0 : -1}
          className={v === value ? 'is-on' : undefined} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  );
}

/** Step 1: the three calculators, one selectable row each. */
function CalcPicker({ value, onPick }) {
  const btns = useRef([]);
  const at = CALC_ORDER.indexOf(value);
  const keys = (e) => {
    if (!ARROWS.includes(e.key)) return;
    e.preventDefault();
    const next = (at + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + CALC_ORDER.length) % CALC_ORDER.length;
    onPick(CALC_ORDER[next]);
    btns.current[next]?.focus();
  };
  return (
    <div className="cw-calcs" role="radiogroup" aria-label="Choose a calculator" onKeyDown={keys}>
      {CALC_ORDER.map((k, i) => (
        <button key={k} ref={(el) => { btns.current[i] = el; }} type="button" role="radio" aria-checked={k === value} tabIndex={k === value ? 0 : -1}
          className={k === value ? 'is-on' : undefined} onClick={() => onPick(k)}>
          <i aria-hidden="true" />
          <span><b>{CALCS[k].name}</b><small>{CALCS[k].line}</small></span>
        </button>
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
    <div className={`cw-win${phone ? ' is-phone' : ''}${b.theme === 'dark' ? ' is-dark' : ''}`}>
      <div className="cw-bar" aria-hidden="true">
        <span className="cw-dots"><i /><i /><i /></span>
        <span className="cw-tools is-left"><PanelLeft size={16} strokeWidth={1.7} /><ChevronLeft size={17} strokeWidth={1.7} /><ChevronRight size={17} strokeWidth={1.7} /></span>
        <span className="cw-addr"><Lock size={11} strokeWidth={2.2} /><span>yourpoolcompany.com</span><RotateCw size={12} strokeWidth={2} className="cw-reload" /></span>
        <span className="cw-tools is-right"><Share size={15} strokeWidth={1.7} /><Plus size={17} strokeWidth={1.7} /><Copy size={15} strokeWidth={1.7} /></span>
      </div>
      <div className="cw-site">
        <div className="cw-site-head" aria-hidden="true"><b>Your Pool Company</b><span><i /><i /><i /></span></div>
        <p className="cw-site-h" aria-hidden="true">{CALCS[b.calc].heading}</p>
        <span className="cw-site-lines" aria-hidden="true"><i /><i /></span>
        {/* The code exactly as pasted (pointing at this site's /embed route): the preview is the real widget. */}
        <div className="cw-site-embed" ref={host} dangerouslySetInnerHTML={{ __html: b.previewCode }} />
        {/* The rest of the made-up page: a heading, three lines and three cards, showing as much as fits (clipped, no fade). */}
        <span className="cw-site-fill" aria-hidden="true">
          <span className="cw-fill-in">
            <i className="is-h" />
            <span className="cw-fill-lines"><i /><i /><i /></span>
            <span className="cw-fill-cards">{[0, 1, 2].map((k) => <span key={k}><i className="is-block" /><i /><i /></span>)}</span>
          </span>
        </span>
        <span className="cw-site-foot" aria-hidden="true">{[0, 1, 2, 3].map((k) => <span key={k}><i className="is-h" /><i /><i /></span>)}</span>
      </div>
    </div>
  );
}

export default function CwBuilder({ b }) {
  const link = b.mode === 'link';
  return (
    <div className="cw-builder" id="builder">
      <div className="cw-col">
        <div className="cw-colk"><p>Build your widget</p></div>
        <div className="cw-box">
          <ol className="cw-steps">
            <li>
              <p className="cw-step-t" id="cw-step-1">Choose a calculator</p>
              <CalcPicker value={b.calc} onPick={b.setCalc} />
            </li>
            <li>
              <p className="cw-step-t">Match your color</p>
              <div className="cw-colors">
                <div className="cw-swatches" role="group" aria-label="Accent color">
                  {SWATCHES.map((h) => (
                    <button key={h} type="button" aria-label={`#${h}`} aria-pressed={b.color === h} className={b.color === h ? 'is-on' : undefined}
                      style={{ '--sw': `#${h}` }} onClick={() => b.pickSwatch(h)} />
                  ))}
                </div>
                <label className="cw-hex">
                  <span className="cw-sr">Accent color, 6-digit hex</span>
                  <i aria-hidden="true">#</i>
                  <input type="text" inputMode="text" autoComplete="off" spellCheck="false" maxLength={7} value={b.hexText} onChange={(e) => b.typeHex(e.target.value)} />
                </label>
              </div>
              <p className="cw-sub" id="cw-bg-k">My site&apos;s background</p>
              <Pair label="My site's background" options={[['light', 'Light'], ['dark', 'Dark']]} value={b.theme} onPick={b.setTheme} />
            </li>
            <li>
              <p className="cw-step-t">Starting units</p>
              <Pair label="Starting units" options={[['gallons', 'Gallons'], ['liters', 'Liters']]} value={b.units} onPick={b.setUnits} />
            </li>
            <li>
              <p className="cw-step-t">{link ? 'Copy the link' : 'Copy the embed code'}</p>
              <p className="cw-help">
                {link ? 'Put this link on your site, in an email or on your Google Business Profile. ' : 'Paste it where you want the calculator to appear. '}
                <a href={`#${HOW_TO_ID}`}>See the steps for WordPress, Wix, Squarespace and GoDaddy.</a>
              </p>
              <pre className={`cw-code${link ? ' is-link' : ''}`} id="widget-code-text" tabIndex={0} aria-label={link ? 'The link' : 'The embed code'}>{b.shown}</pre>
              <button type="button" className="cw-btn" onClick={b.copy}>
                {b.copied ? <><Check size={16} strokeWidth={2.4} aria-hidden="true" />Copied</> : link ? 'Copy link' : 'Copy code'}
              </button>
              <span className="cw-sr" role="status">{b.copied ? 'Copied' : ''}</span>
              <a className="cw-btn is-out" href={b.mailto}><Mail size={16} strokeWidth={1.9} aria-hidden="true" />Email it to my web person</a>
              {link && <button type="button" className="cw-back" onClick={() => b.setMode('code')}>Use the embed code instead</button>}
              <p className="cw-free"><Check size={15} strokeWidth={2.6} aria-hidden="true" />Free to use. No sign-up.</p>
            </li>
          </ol>
        </div>
      </div>
      <div className="cw-col">
        <div className="cw-colk">
          <p>Preview on your site</p>
          <Pair className="cw-view" label="Preview size" options={[['desktop', 'Desktop'], ['phone', 'Phone']]} value={b.view} onPick={b.setView} />
        </div>
        <div className="cw-box is-preview"><Preview b={b} /></div>
      </div>
    </div>
  );
}
