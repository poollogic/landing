import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useHydrated from '../../useHydrated.js';
import { PDF_PATH, PDF_NAME } from './scorecardData.js';
import { sheetMarkup } from './sheetMarkup.js';

// The scorecard's preview in the hero, its full-screen viewer, and the print-out (the owner's brief,
// 2026-12-08). The viewer draws the sheet from the same markup as the PDF (sheetMarkup.js), scaled to the
// screen: a PDF inside a page is unreliable on phones, so "Download" saves the real file and "Print"
// prints only the light sheet (printScorecard). The preview and the "Free scorecard" chip are links to the
// PDF, so they work before the scripts run; once they have, they open the viewer instead.

const SHEET_HTML = sheetMarkup();
const SHEET_W = 816;
const SHEET_H = 1056;

/** Prints only the sheet: the page's print-out is the portal below, on a Letter page with no margins. */
export function printScorecard() {
  const root = document.documentElement;
  const page = document.createElement('style');
  page.textContent = '@page { size: 8.5in 11in; margin: 0; }';
  document.head.appendChild(page);
  root.classList.add('sc-print');
  const done = () => {
    root.classList.remove('sc-print');
    page.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
  // Browsers that print without blocking, or never fire afterprint.
  setTimeout(done, 1500);
}

/** The print-out: the sheet at its real size, outside the page's root, shown only while printing. */
export function ScorecardPrintSheet() {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return createPortal(
    <div className="sc-print-sheet" aria-hidden="true"><div className="scs" dangerouslySetInnerHTML={{ __html: SHEET_HTML }} /></div>,
    document.body,
  );
}

const PdfBar = ({ children }) => (
  <span className="sc-pdf-bar">
    <span className="sc-pdf-badge">PDF</span>
    <span className="sc-pdf-name">{PDF_NAME}</span>
    {children}
  </span>
);

/** The hero's preview: a dark PDF viewer frame with the top of the sheet, cropped by the hero with a fade. */
export function ScorecardPreview({ onOpen }) {
  return (
    <a className="sc-pdf" href={PDF_PATH} onClick={onOpen}>
      {/* Its name: the visible "PDF pool-software-scorecard.pdf" and "Open", with what it opens. */}
      <PdfBar><span className="sc-pdf-pages" aria-hidden="true">1 / 1</span><span className="sc-pdf-open">Open</span><span className="sc-sr">: the free scorecard, one page</span></PdfBar>
      <div className="sc-pdf-page" aria-hidden="true">
        <div className="scs" dangerouslySetInnerHTML={{ __html: SHEET_HTML }} />
      </div>
    </a>
  );
}

/** The full-screen viewer. Escape, the backdrop and Close close it; focus goes back where it came from. */
export function ScorecardViewer({ open, onClose }) {
  const stage = useRef(null);
  const closeBtn = useRef(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    if (!open) return undefined;
    const back = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    const fit = () => {
      const el = stage.current;
      if (!el) return;
      const w = el.clientWidth - 32;
      const h = el.clientHeight - 32;
      setScale(Math.max(0.2, Math.min(w / SHEET_W, h / SHEET_H, 1.25)));
    };
    fit();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('resize', fit);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('resize', fit);
      window.removeEventListener('keydown', onKey);
      if (back && back.focus) back.focus();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="sc-viewer" role="dialog" aria-modal="true" aria-label="Pool Software Scorecard, PDF">
      <div className="sc-viewer-bar">
        <PdfBar />
        <span className="sc-viewer-actions">
          <a className="sc-viewer-btn" href={PDF_PATH} download={PDF_NAME}>Download</a>
          <button type="button" className="sc-viewer-btn is-print" onClick={printScorecard}>Print</button>
          <button type="button" className="sc-viewer-btn" ref={closeBtn} onClick={onClose}>Close</button>
        </span>
      </div>
      {/* The backdrop: a click outside the sheet closes the viewer. */}
      <div className="sc-viewer-stage" ref={stage} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="sc-viewer-page" style={{ width: SHEET_W * scale, height: SHEET_H * scale }}>
          <div className="scs" style={{ transform: `scale(${scale})` }} dangerouslySetInnerHTML={{ __html: SHEET_HTML }} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
