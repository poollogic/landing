// Copying to the clipboard, for the site's "Copy" buttons (/claude's connector link, /giveaway's links).

/** Copy text: the Clipboard API, or (an older browser, or not allowed) a hidden field and execCommand. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.activeElement?.closest('dialog')?.append(field) ?? document.body.append(field);
    const back = document.activeElement;
    field.select();
    try { return document.execCommand('copy'); } catch { return false; } finally { field.remove(); back?.focus?.(); }
  }
}

/** Select an element's text (or a field's value), for copying by hand when copying isn't allowed. */
export function selectText(el) {
  if (!el) return;
  if (typeof el.select === 'function') { el.focus(); el.select(); return; }
  const range = document.createRange();
  range.selectNodeContents(el);
  const sel = getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}
