import React, { useEffect, useState } from 'react';
import { VENDORS, FACTS, DEALBREAKERS, SECTIONS, SCORED, TAGS, MAX_SCORE, MAX_TOTAL, STEPS, aiPrompt } from './scorecardData.js';
import { printScorecard } from './ScorecardViewer.jsx';
import { clampScore } from './clamp.js';

// The on-page scorecard (#scorecard): up to three vendors, the rows of scorecardData.js. Facts are written
// in, deal-breakers are Yes or No (one No and that vendor is out), the 25 scored rows take whole numbers
// 1–10 (anything else is clamped), and the totals add up as you type. "Save my scores" keeps it in this
// browser only (nothing is sent anywhere); "Copy a share link" carries it in the link's #fragment. Both
// are read back after the page has drawn, so the pre-rendered page and the browser's first render match.
// On phones one vendor column shows at a time, picked by the switch above the table.

const STORE = 'pn-scorecard-v1';
const SHARE = 'sc=';
const N = VENDORS.length;
const blank = (rows) => Object.fromEntries(rows.map((r) => [r.id, Array(N).fill('')]));
const empty = () => ({ names: Array(N).fill(''), facts: blank(FACTS), deal: blank(DEALBREAKERS), scores: blank(SCORED) });

/** Only the shape and values the table knows, so a hand-edited link or old save can't break it. */
function clean(raw) {
  const out = empty();
  if (!raw || typeof raw !== 'object') return out;
  const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
  out.names = out.names.map((_, i) => str(raw.names?.[i], 40));
  FACTS.forEach((r) => { out.facts[r.id] = out.facts[r.id].map((_, i) => str(raw.facts?.[r.id]?.[i], 40)); });
  DEALBREAKERS.forEach((r) => { out.deal[r.id] = out.deal[r.id].map((_, i) => (['y', 'n'].includes(raw.deal?.[r.id]?.[i]) ? raw.deal[r.id][i] : '')); });
  SCORED.forEach((r) => { out.scores[r.id] = out.scores[r.id].map((_, i) => clampScore(raw.scores?.[r.id]?.[i])); });
  return out;
}


// The share link's fragment: the scorecard as JSON, base64url (UTF-8 safe), so it survives any chat app.
const encode = (s) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/')))));

const readStore = () => { try { const v = window.localStorage.getItem(STORE); return v ? JSON.parse(v) : null; } catch { return null; } };
const writeStore = (s) => { try { window.localStorage.setItem(STORE, JSON.stringify(s)); return true; } catch { return false; } };

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page without clipboard access: a selected textarea and the copy command.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  }
}

const Tag = ({ tag }) => <span className={`sc-tag is-${tag}`}>{TAGS[tag].label}</span>;

export default function Scorecard() {
  const [s, setS] = useState(empty);
  const [col, setCol] = useState(0);
  const [status, setStatus] = useState('');

  // After the first render: a share link's scores, else this browser's saved ones.
  useEffect(() => {
    const { hash } = window.location;
    if (hash.startsWith(`#${SHARE}`)) {
      try {
        setS(clean(decode(hash.slice(SHARE.length + 1))));
        setStatus('Scores loaded from the shared link.');
      } catch {
        setStatus('That share link couldn’t be read, so the scorecard is empty.');
      }
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#scorecard`);
      document.getElementById('scorecard')?.scrollIntoView();
      return;
    }
    const saved = readStore();
    if (saved) { setS(clean(saved)); setStatus('Your saved scores are back.'); }
  }, []);

  const vendorName = (i) => s.names[i].trim() || VENDORS[i];
  const set = (group, id, i, v) => setS((prev) => ({ ...prev, [group]: { ...prev[group], [id]: prev[group][id].map((x, j) => (j === i ? v : x)) } }));
  const setName = (i, v) => setS((prev) => ({ ...prev, names: prev.names.map((x, j) => (j === i ? v : x)) }));
  const totals = VENDORS.map((_, i) => SCORED.reduce((sum, r) => sum + (Number(s.scores[r.id][i]) || 0), 0));
  const out = VENDORS.map((_, i) => DEALBREAKERS.some((r) => s.deal[r.id][i] === 'n'));
  const vc = (i) => `sc-v v${i}`;

  const save = () => setStatus(writeStore(s) ? 'Saved in this browser. They’ll be here when you come back.' : 'This browser won’t let the page save. Copy a share link instead.');
  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${SHARE}${encode(s)}`;
    setStatus(await copyText(url) ? 'Share link copied. Anyone who opens it sees these scores.' : 'Couldn’t copy. Your browser blocked it.');
  };
  const prompt = async () => setStatus(await copyText(aiPrompt()) ? 'AI prompt copied. Paste it into Claude, ChatGPT or any AI.' : 'Couldn’t copy. Your browser blocked it.');

  return (
    <div className="sc">
      <div className="gd-tabs sc-switch" role="group" aria-label="Show vendor">
        {VENDORS.map((v, i) => (
          <button key={v} type="button" aria-pressed={col === i} className={col === i ? 'is-on' : undefined} onClick={() => setCol(i)}>{VENDORS[i]}</button>
        ))}
      </div>
      <table className={`sc-t is-col-${col}`}>
        <caption className="sc-sr">Vendor scorecard: facts, deal-breakers, and 25 rows scored from 1 to 10</caption>
        <colgroup><col className="sc-c0" />{VENDORS.map((v, i) => <col key={v} className={vc(i)} />)}</colgroup>
        <thead>
          <tr>
            <th scope="col">What to check</th>
            {VENDORS.map((v, i) => (
              <th key={v} scope="col" className={vc(i)}>
                <input className="sc-name" type="text" maxLength={40} placeholder={v} aria-label={`${v} name`} value={s.names[i]} onChange={(e) => setName(i, e.target.value)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="sc-band"><th colSpan={N + 1} scope="colgroup">{STEPS.facts}</th></tr>
          {FACTS.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.text}</th>
              {VENDORS.map((v, i) => (
                <td key={v} className={vc(i)}>
                  <input className="sc-text" type="text" maxLength={40} aria-label={`${r.text}, ${vendorName(i)}`} value={s.facts[r.id][i]} onChange={(e) => set('facts', r.id, i, e.target.value)} />
                </td>
              ))}
            </tr>
          ))}
          <tr className="sc-band"><th colSpan={N + 1} scope="colgroup">{STEPS.deal} <span>One “No” and that vendor is out</span></th></tr>
          {DEALBREAKERS.map((r) => (
            <tr key={r.id}>
              <th scope="row">{r.text}</th>
              {VENDORS.map((v, i) => (
                <td key={v} className={vc(i)}>
                  <span className="sc-yn" role="group" aria-label={`${r.text}, ${vendorName(i)}`}>
                    {[['y', 'Yes'], ['n', 'No']].map(([k, label]) => (
                      <button key={k} type="button" aria-pressed={s.deal[r.id][i] === k} className={s.deal[r.id][i] === k ? `is-${k}` : undefined}
                        onClick={() => set('deal', r.id, i, s.deal[r.id][i] === k ? '' : k)}>{label}</button>
                    ))}
                  </span>
                </td>
              ))}
            </tr>
          ))}
          <tr className="sc-band"><th colSpan={N + 1} scope="colgroup">{STEPS.score}</th></tr>
          {SECTIONS.map((sec) => (
            <React.Fragment key={sec.name}>
              <tr className="sc-sec"><th colSpan={N + 1} scope="colgroup">{sec.name}</th></tr>
              {sec.rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <span className="sc-q">{r.text}</span>
                    <Tag tag={r.tag} />
                    {r.check && <span className="sc-check">Trial check: {r.check}</span>}
                  </th>
                  {VENDORS.map((v, i) => (
                    <td key={v} className={vc(i)}>
                      <input className="sc-num" type="number" inputMode="numeric" min={1} max={MAX_SCORE} step={1} placeholder="1–10"
                        aria-label={`${r.text}, ${vendorName(i)}, score from 1 to 10`} value={s.scores[r.id][i]}
                        onChange={(e) => set('scores', r.id, i, clampScore(e.target.value))} />
                    </td>
                  ))}
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total out of {MAX_TOTAL}</th>
            {VENDORS.map((v, i) => (
              <td key={v} className={vc(i)}>
                <b className="sc-total">{totals[i]}</b>
                {out[i] && <span className="sc-out">Out: deal-breaker</span>}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
      <p className="sc-legend"><b>Look up:</b> on their website. <b>Ask:</b> in the demo. <b>Try:</b> during a free trial.</p>
      <div className="sc-actions">
        <button type="button" className="hero-cta gd-cta" onClick={printScorecard}>Print the scorecard</button>
        <button type="button" className="sc-btn" onClick={prompt}>Copy the AI prompt</button>
        <button type="button" className="sc-btn" onClick={save}>Save my scores</button>
        <button type="button" className="sc-btn" onClick={share}>Copy a share link</button>
      </div>
      <p className="sc-status" role="status" aria-live="polite">{status}</p>
    </div>
  );
}
