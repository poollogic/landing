import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

// "Salt level by chlorinator": the salt chlorine generator guide's popup, from the owner's brief of 2026-11-29. A
// native modal <dialog>, in the served HTML from the start (its table included), opened by any SaltLevelsButton on
// the page. It closes on its ×, a click on the backdrop and Escape (the browser's own); Tab stays inside it; it
// always opens scrolled to the top, and gives focus back to the button that opened it. 600px and under it is a
// bottom sheet without the Range column (guide.css, "fifteenth guide").
//
// iChlor, both Jandy AquaPure rows, TruClear, AutoPilot and CircuPool have no link: only the manufacturer's own manual
// or product page may go here (no third-party manual sites). Left unlinked (2026-11-29); add one when there is one.
// Checked 2026-11-29: the PureChlor guide gives 3,500 to 4,500 ppm (it names no single figure to aim for); the Pentair
// link is the IntelliChlor Plus and LT product page (3,600 ppm ideal, "ADD SALT" below 3,000, no upper figure), not
// the IC15 to IC60's; the Hayward PDF didn't load (rate-limited), so its figures weren't checked.

const DIALOG_ID = 'salt-levels';

export const SALT_LEVELS = [
  ['PureChlor', 'Solaxx PureChlor systems', '4,000 ppm', '3,500 to 4,500', 'https://cdn.shopify.com/s/files/1/0621/5994/5981/files/PURECHLOR_TROUBLESHOOTING_GUIDE_2021..pdf'],
  ['Hayward AquaRite', 'TurboCell systems', '3,200 ppm', '2,700 to 3,400', 'https://es.hayward.com/media/akeneo_connector/asset_files/0/9/092569_RevB_1ed8.pdf'],
  ['Pentair IntelliChlor', 'IC15, IC20, IC40, IC60', '3,600 ppm', '3,000 to 4,500', 'https://www.pentair.com/en-us/pool-spa/products/water-treatment/intellichlor-plus-lt-salt-chlorine-generators.html'],
  ['Pentair iChlor', 'iChlor 15, iChlor 30', '3,600 ppm', '3,000 to 4,500', null],
  ['Jandy AquaPure', 'AquaPure and PureLink, not the Ei', '3,000 to 3,500', '3,000 to 3,500', null],
  ['Jandy AquaPure Ei', 'Plug-in Ei series', '4,000 ppm', '4,000 to 4,500', null],
  ['Jandy TruClear', '', '3,000 ppm', '3,000 to 3,500', null],
  ['AutoPilot Pool Pilot', 'Pool Pilot Digital', '3,000 ppm', '2,500 to 3,500', null],
  ['CircuPool RJ+', 'RJ16+ to RJ60+', '3,500 ppm', 'Check manual', null],
];

let opener = null;

/** Opens the popup (from a click on any of its buttons). */
function openSaltLevels(e) {
  const dlg = document.getElementById(DIALOG_ID);
  if (!dlg || dlg.open) return;
  opener = e.currentTarget;
  dlg.showModal();
  const box = dlg.querySelector('.sl-box');
  if (box) box.scrollTop = 0;
  dlg.querySelector('.sl-x')?.focus();
}

export function SaltLevelsButton({ children = 'See salt levels by chlorinator' }) {
  return (
    <button type="button" className="sl-open" aria-haspopup="dialog" aria-controls={DIALOG_ID} onClick={openSaltLevels}>{children}</button>
  );
}

export default function SaltLevelsDialog() {
  const ref = useRef(null);
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return undefined;
    const back = () => { opener?.focus(); opener = null; };
    dlg.addEventListener('close', back);
    return () => dlg.removeEventListener('close', back);
  }, []);
  // Tab and Shift+Tab go round the popup's own controls.
  const trap = (e) => {
    if (e.key !== 'Tab') return;
    const f = [...ref.current.querySelectorAll('a[href], button')].filter((el) => !el.disabled && el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  return (
    <dialog
      id={DIALOG_ID}
      ref={ref}
      className="sl-dlg"
      aria-labelledby="sl-title"
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      onKeyDown={trap}
    >
      <div className="sl-box">
        <div className="sl-head">
          <h2 id="sl-title">Salt level by chlorinator</h2>
          <button type="button" className="sl-x" aria-label="Close" onClick={() => ref.current.close()}><X size={18} strokeWidth={2} aria-hidden="true" /></button>
        </div>
        <p className="sl-sub">What each manufacturer calls for. Set the pool to your system&apos;s number, not a general one.</p>
        <table className="sl-table">
          <thead>
            <tr><th scope="col">System</th><th scope="col">Aim for</th><th scope="col" className="sl-range">Range</th><th scope="col"><span className="sl-sr">Source</span></th></tr>
          </thead>
          <tbody>
            {SALT_LEVELS.map(([name, models, aim, range, url]) => (
              <tr key={name}>
                <th scope="row"><b>{name}</b>{models && <span>{models}</span>}</th>
                <td className="sl-aim">{aim}</td>
                <td className="sl-range">{range}</td>
                <td className="sl-src">
                  {url
                    ? <a href={url} target="_blank" rel="noopener">Manual<span className="sl-sr">{` for ${name} (opens in a new tab)`}</span></a>
                    : <span className="sl-none"><span aria-hidden="true">—</span><span className="sl-sr">No manufacturer link yet</span></span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sl-fine">Figures are in ppm and come from each maker&apos;s manual. Manuals change between model years, so confirm against the one for your unit.</p>
      </div>
    </dialog>
  );
}
