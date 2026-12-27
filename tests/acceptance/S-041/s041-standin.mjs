// The proof (README.md): S-041's page laid over the desk as it is, right or with one fault. S041_DESK names it: right |
// under-now | lost | twice | no-plan | pointer | behind | line. It only moves and splits what the page has drawn; it is no
// part of the desk. Unset in a normal run. Check author. Not a test file.
export const DESK = process.env.S041_DESK || null;
export const FIRST = 'What\'s planned from here, in your order.'; export const SENTENCE = 'No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline.';

// The page without a browser: its tree, once, just before it is read.
export function tree(d, fault = DESK) {
  if (!fault) return; const kids = (e) => e.children || []; const one = (r, f) => { for (const c of kids(r)) { if (f(c)) return c; const x = one(c, f); if (x) return x; } return null; }; const k = (v) => (e) => e.attrs && e.attrs['data-k'] === v; const said = (e) => (e.text != null ? e.text : kids(e).map(said).join('')).replace(/[‘’]/g, '\''); const put = (e, t) => { const n = kids(e)[0]; n.text = t; e.children.length = 1; };
  const list = one(d.app.view, k('tl-list')); const ahead = one(list, k('tl-ahead')); const key = one(list, k('tl-key')); const up = key.parentNode || list;
  if (fault !== 'under-now') { up.children.splice(up.children.indexOf(key), 1); list.children.splice(list.children.indexOf(ahead) + 1, 0, key); } if (fault === 'line') { const n = one(key, k('tl-key-note')); if (n) key.children.splice(key.children.indexOf(n), 1); }
  const l = kids(ahead)[1]; const plan = !!one(ahead, (e) => e.attrs && e.attrs['data-ahk'] === 'foot'); if (said(l).includes(SENTENCE) && fault !== 'twice') put(l, FIRST); if ((plan && fault !== 'lost') || fault === 'no-plan') { const p = { tag: 'p', attrs: {}, children: [{ text: SENTENCE }] }; ahead.children.push(p); }
}

// The page in a browser. Its parts are moved by style alone, so the desk's own redrawing never sees two orders; the first
// line of the plan is the only one shown, and the sentence is drawn after the plan. The pointer is put right after each picture.
export const style = (fault = DESK) => (fault ? `
${fault === 'under-now' ? '' : '[data-k="tl-list"]{display:flex;flex-direction:column} [data-k="tl-list"]>*{flex:none} [data-k="tl-key"]{order:1}'}
${fault === 'twice' ? '' : '[data-k="tl-ahead"]>.l{height:18px;overflow:hidden}'}
${fault === 'lost' ? '' : `[data-k="tl-ahead"]${fault === 'no-plan' ? '' : ':has([data-ahk="foot"])'}::after{content:"${SENTENCE}";display:block;font-size:13.5px;line-height:1.35}`}
${fault === 'behind' ? '[data-k="tl-key"]{margin-bottom:-70px}' : ''} ${fault === 'line' ? '[data-k="tl-key-note"]{display:none}' : ''}` : null);
export const script = (fault = DESK) => (fault ? `(${((f) => {
  const q = (s, r = document) => r.querySelector(s); const gone = (e) => !e || !e.getClientRects().length;
  const point = () => { requestAnimationFrame(point); const ah = q('[data-k="tl-ahead"]'); const c = q('.tl-centre'); const r = ah && [...ah.querySelectorAll('[data-ahk]')].filter((e) => !e.closest('[role="dialog"]')).at(-1); if (gone(c) || gone(r)) return; const b = c.getBoundingClientRect(); const y = b.top + b.height / 2; const key = q('[data-k="tl-key"]'); if (f === 'under-now' || r.getBoundingClientRect().bottom >= y) { if (key) key.classList.remove('is-centre'); return; } const to = f === 'pointer' && key.getBoundingClientRect().top < y ? key : r; for (const e of document.querySelectorAll('.is-centre')) if (e !== to) e.classList.remove('is-centre'); to.classList.add('is-centre'); };
  requestAnimationFrame(point);
}).toString()})(${JSON.stringify(fault)})` : null);
