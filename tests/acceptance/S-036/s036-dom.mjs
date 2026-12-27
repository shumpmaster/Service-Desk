// The page without a browser (tests/desk/sandbox-helpers.mjs) has elements that hold text, attributes and listeners, but
// no selectors. The timeline finds its parts by them, so they are given here: a tag, classes, an id and attributes,
// joined by spaces or `>`, listed with commas, with `:not(…)`. Not a test file.
import { El0, findAll } from '../../desk/sandbox-helpers.mjs';

const cut = (s, at) => { const out = []; let cur = ''; let deep = 0; let q = null; for (const ch of s) { if (q) { if (ch === q) q = null; cur += ch; continue; } if (ch === '"' || ch === "'") q = ch; if (ch === '[' || ch === '(') deep += 1; if (ch === ']' || ch === ')') deep -= 1; if (!deep && at.includes(ch)) { if (cur) out.push(cur); cur = ''; if (ch === '>') out.push('>'); continue; } cur += ch; } if (cur) out.push(cur); return out; };
const PART = /^(?:([a-zA-Z][\w-]*|\*)|\.([\w-]+)|#([\w-]+)|\[([\w-]+)(?:([~^$*|]?)=(?:"((?:[^"\\]|\\.)*)"|'([^']*)'|([^\]]*)))?\]|:not\(([^()]*(?:\([^()]*\))?[^()]*)\)|:([\w-]+))/;
function one(e, sel) {
  let s = sel.trim();
  while (s) {
    const m = PART.exec(s); if (!m) throw new Error(`the setting: this page without a browser doesn't know the selector ${sel}`); s = s.slice(m[0].length);
    if (m[1] && m[1] !== '*' && e.tag !== m[1].toLowerCase()) return false; if (m[2] && !e.className.split(/\s+/).includes(m[2])) return false; if (m[3] && e.attrs.id !== m[3]) return false;
    if (m[4]) { const v = e.getAttribute(m[4]); if (v === null) return false; const w = (m[6] ?? m[7] ?? m[8])?.replace(/\\(.)/g, '$1'); if (w !== undefined && !(m[5] === '^' ? v.startsWith(w) : m[5] === '$' ? v.endsWith(w) : m[5] === '*' ? v.includes(w) : m[5] === '~' ? v.split(/\s+/).includes(w) : v === w)) return false; }
    if (m[9] && matches(e, m[9])) return false; if (m[10]) { if (m[10] === 'focus') { if (document.activeElement !== e) return false; } else if (m[10] !== 'scope') return false; }
  }
  return true;
}
function chain(e, parts) {
  if (!parts.length) return true; const last = parts[parts.length - 1]; if (!one(e, last)) return false; const rest = parts.slice(0, -1); if (!rest.length) return true;
  if (rest[rest.length - 1] === '>') { const up = rest.slice(0, -1); return !!e.parent && e.parent instanceof El0 && chain(e.parent, up); }
  for (let p = e.parent; p; p = p.parent) if (p instanceof El0 && chain(p, rest)) return true; return false;
}
export const matches = (e, sel) => cut(sel, ',').some((s) => chain(e, cut(s.trim().replace(/\s*>\s*/g, '>'), ' >')));
const P = El0.prototype; const give = (k, d) => { if (!Object.getOwnPropertyDescriptor(P, k) || ['closest', 'querySelector', 'querySelectorAll'].includes(k)) Object.defineProperty(P, k, { configurable: true, ...d }); };
give('matches', { value(s) { return matches(this, s); } });
give('closest', { value(s) { for (let n = this; n instanceof El0; n = n.parent) if (matches(n, s)) return n; return null; } });
give('querySelectorAll', { value(s) { return findAll(this, (e) => matches(e, s)); } });
give('querySelector', { value(s) { return this.querySelectorAll(s)[0] || null; } });
give('open', { get() { return 'open' in this.attrs; }, set(v) { if (v) this.attrs.open = ''; else delete this.attrs.open; } });
give('hidden', { get() { return 'hidden' in this.attrs; }, set(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; } });
give('id', { get() { return this.attrs.id || ''; }, set(v) { this.attrs.id = String(v); } });
give('isConnected', { get() { for (let n = this; n; n = n.parent) if (n === globalThis.document?.body || n.tag === 'main') return true; return false; } });
const kids = (e) => (e && e.parent ? e.parent.children.filter((c) => c instanceof El0) : []);
give('nextElementSibling', { get() { const l = kids(this); return l[l.indexOf(this) + 1] || null; } });
give('previousElementSibling', { get() { const l = kids(this); return l[l.indexOf(this) - 1] || null; } });
give('firstElementChild', { get() { return this.children.find((c) => c instanceof El0) || null; } });
give('firstChild', { get() { return this.children[0] || null; } });
give('replaceWith', { value(...n) { const p = this.parent; if (!p) return; const next = p.children[p.children.indexOf(this) + 1] || null; p.removeChild(this); for (const x of n) p.insertBefore(x, next); } });
give('before', { value(n) { if (this.parent) this.parent.insertBefore(n, this); } });
give('after', { value(n) { const p = this.parent; if (p) p.insertBefore(n, p.children[p.children.indexOf(this) + 1] || null); } });
give('getBoundingClientRect', { value() { return { top: 0, bottom: 40, height: 40, left: 0, right: 360, width: 360, x: 0, y: 0 }; } });
give('scrollIntoView', { value() {} });
give('toggleAttribute', { value(k, on) { const want = on === undefined ? !(k in this.attrs) : !!on; if (want) this.setAttribute(k, ''); else this.removeAttribute(k); return want; } });
give('style', { get() { return this.styles ||= { setProperty() {}, removeProperty() {} }; } });
// The document's own look for a part, over what the page draws and what floats over it.
export function complete(app) {
  const roots = () => [app.view, document.body, document.head].filter(Boolean); const every = (s) => roots().flatMap((r) => [...(matches(r, s) ? [r] : []), ...r.querySelectorAll(s)]);
  globalThis.CSS = { escape: (x) => String(x).replace(/["\\]/g, '\\$&') };
  document.querySelectorAll = every; document.querySelector = (s) => every(s)[0] || null; document.removeEventListener ||= () => {};
}
