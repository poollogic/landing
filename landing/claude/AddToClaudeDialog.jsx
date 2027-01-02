import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { copyText, selectText } from '../copyText.js';

// /claude's "Add to Claude" popup, the manual way: the connector link to copy, then where to paste it in
// Claude. Every "Set it up manually" on the page opens it (ref.open(opener)); "Add to Claude" itself goes to
// the connector directory listing. A native <dialog> opened with showModal(),
// so the page underneath is inert; on top of that, Tab cycles inside it, focus goes back to the
// button that opened it, and the page can't scroll (with the scrollbar's width kept as padding, so
// nothing shifts). Closes on the ×, a click on the backdrop, or Escape. In the pre-rendered HTML
// it's closed (nothing shows), and renders the same on the server as in the browser.
// Styles: claude.css ("The Add to Claude popup").

export const MCP_URL = 'https://app.poolnautics.app/api/mcp'; // the web app's AI connection (docs/ai-connections.md)
// Where to add it in Claude: the popup’s step 2.
// Checked 2027-01-01: newer Claude layouts show Plugins in the sidebar (claude.ai/plugins), older ones
// Customize › Connectors (claude.ai/customize/connectors, the only place Anthropic's help pages name); then
// + Add › Add custom connector. On Team and Enterprise only an owner can add one, then each person connects it.
// Claude detects the sign-in (OAuth); the app takes both its client options (CIMD and DCR), so nothing to change.
export const ADD_IN_CLAUDE = `In Claude on the web or desktop, open Plugins (on some accounts it’s Customize, then Connectors), choose Add, then Add custom connector, and paste the link: ${MCP_URL}. On a Team or Enterprise plan, an owner has to add it first; then each person connects it.`;

const URL_HOST = new URL(MCP_URL).origin;
const URL_PATH = MCP_URL.slice(URL_HOST.length);

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const AddToClaudeDialog = forwardRef(function AddToClaudeDialog(_, ref) {
  const dialogRef = useRef(null);
  const urlRef = useRef(null);
  const opener = useRef(null);
  const pressedOnBackdrop = useRef(false);
  const copiedTimer = useRef(0);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useImperativeHandle(ref, () => ({
    open: (from) => { opener.current = from ?? document.activeElement; setOpen(true); },
  }), []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!open) return undefined;
    // The page stays put: no scrolling, and the scrollbar's width kept as padding so nothing moves.
    const root = document.documentElement;
    const before = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const bar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (bar > 0) root.style.paddingRight = `${(parseFloat(getComputedStyle(root).paddingRight) || 0) + bar}px`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('#claude-dialog-title')?.focus();
    return () => {
      if (dialog.open) dialog.close(); // first: while it's open, the page (and the opener) is inert
      root.style.overflow = before.overflow;
      root.style.paddingRight = before.paddingRight;
      clearTimeout(copiedTimer.current);
      setCopied(false);
      const back = opener.current;
      opener.current = null;
      if (back?.isConnected) back.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  /** Tab and Shift+Tab go round the popup's own controls. */
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return;
    const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const at = document.activeElement;
    if (e.shiftKey && (at === first || !items.includes(at))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (at === last || !items.includes(at))) { e.preventDefault(); first.focus(); }
  };

  const copy = async () => {
    const ok = await copyText(MCP_URL);
    if (!ok) { if (urlRef.current) selectText(urlRef.current); return; } // can't copy: selected, to copy by hand
    setCopied(true);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <dialog
      ref={dialogRef}
      className="claude-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claude-dialog-title"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={onKeyDown}
      // The backdrop closes it only for a press that began there (a text selection dragged out of the
      // link box and let go outside doesn't).
      onPointerDown={(e) => { pressedOnBackdrop.current = e.target === dialogRef.current; }}
      onClick={(e) => { if (e.target === dialogRef.current && pressedOnBackdrop.current) close(); pressedOnBackdrop.current = false; }}
    >
      <div className="claude-dialog-card">
        <button type="button" className="claude-dialog-close" aria-label="Close" onClick={close}>
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
        <h2 id="claude-dialog-title" className="claude-dialog-title" tabIndex={-1}>Add Poolnautics to Claude</h2>
        <p className="claude-dialog-sub">It takes about a minute.</p>
        <ol className="claude-dialog-steps">
          <li className="claude-dialog-step">
            <span className="claude-dialog-n" aria-hidden="true">1</span>
            <div>
              <p className="claude-dialog-step-t">Copy your connector link</p>
              <div className="claude-dialog-copy">
                {/* Read-only text, not a field, so the whole link shows (on a phone, on two lines: it
                    breaks before /api). The <wbr> isn't copied. */}
                <code ref={urlRef} className="claude-dialog-url">{URL_HOST}<wbr />{URL_PATH}</code>
                <button type="button" className="claude-dialog-copy-btn" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
              </div>
              <span className="sr-only" role="status">{copied ? 'Connector link copied' : ''}</span>
            </div>
          </li>
          <li className="claude-dialog-step">
            <span className="claude-dialog-n" aria-hidden="true">2</span>
            <div>
              <p className="claude-dialog-step-t">Add it in Claude</p>
              {/* The owner's wording (2027-01-01), the same as Step 1 on the page (ADD_IN_CLAUDE). */}
              <p>{ADD_IN_CLAUDE}</p>
            </div>
          </li>
          <li className="claude-dialog-step">
            <span className="claude-dialog-n" aria-hidden="true">3</span>
            <div>
              <p className="claude-dialog-step-t">Sign in and pick an access level</p>
              <p>An owner or admin chooses how far Claude can go: read only, make changes, or send to customers.</p>
            </div>
          </li>
        </ol>
        <p className="claude-dialog-foot">Then ask it something real, like “what needs me today?”</p>
      </div>
    </dialog>
  );
});

export default AddToClaudeDialog;
