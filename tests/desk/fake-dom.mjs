// A small DOM for driving src/public/timeline.js's DOM path in node (no library: the desk has no dependencies). It holds
// what the timeline's page code touches: elements and text, attributes, `details.open`, append, replaceWith and cloneNode,
// a MutationObserver told after each change, closest / querySelector(All) for compound selectors (tag, .class, #id, [attr], [attr="v"]) joined by spaces
// or by " > " (a child), the
// document's and window's listeners, scrolling, and a layout in which each element is 40 px high in tree order.

class FakeText {
  constructor(text) { this.nodeType = 3; this.data = String(text); this.parentNode = null; }
  get textContent() { return this.data; }
  set textContent(v) { this.data = String(v); }
  cloneNode() { return new FakeText(this.data); }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
}

function splitSelector(sel) {
  const parts = [];
  let cur = '';
  let q = null;
  let br = 0;
  for (const ch of sel.trim()) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === '[') br += 1;
    if (ch === ']') br -= 1;
    if (ch === ' ' && !br) { if (cur) parts.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur) parts.push(cur);
  return parts;
}

function compound(s) {
  const out = { tag: null, classes: [], attrs: [], id: null };
  if (s === '*') return out;
  const re = /^([a-zA-Z][\w-]*)|\.([\w-]+)|#([\w-]+)|\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/y;
  let i = 0;
  while (i < s.length) {
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m) throw new Error(`fake-dom: selector not understood: ${s}`);
    if (m[1]) out.tag = m[1].toLowerCase();
    else if (m[2]) out.classes.push(m[2]);
    else if (m[3]) out.id = m[3];
    else out.attrs.push([m[4], m[5] ?? m[6] ?? m[7] ?? null]);
    i = re.lastIndex;
  }
  return out;
}

function matchOne(el, c) {
  if (c.tag && el.tagName.toLowerCase() !== c.tag) return false;
  if (c.id && el.getAttribute('id') !== c.id) return false;
  for (const k of c.classes) if (!el.classList.contains(k)) return false;
  for (const [k, v] of c.attrs) {
    if (!el.hasAttribute(k)) return false;
    if (v != null && el.getAttribute(k) !== v) return false;
  }
  return true;
}

// the compounds of one selector, each with how it joins the one after it: ' ' (a descendant) or '>' (a child)
function chain(one) {
  const out = [];
  for (const t of splitSelector(one.replace(/\s*>\s*/g, ' > '))) {
    if (t === '>') { if (out.length) out[out.length - 1].join = '>'; continue; }
    out.push({ c: compound(t), join: ' ' });
  }
  return out;
}

// whether `el` ends the chain up to index k (its compound at k), its ancestors ending the rest
function endsChain(el, parts, k) {
  if (!matchOne(el, parts[k].c)) return false;
  if (k === 0) return true;
  const join = parts[k - 1].join;
  for (let p = el.parentNode; p && p.nodeType === 1; p = p.parentNode) {
    if (endsChain(p, parts, k - 1)) return true;
    if (join === '>') return false;
  }
  return false;
}

function matches(el, sel) {
  return sel.split(',').some((one) => {
    const parts = chain(one);
    return endsChain(el, parts, parts.length - 1);
  });
}

export class FakeElement {
  constructor(tag, doc) {
    this.nodeType = 1;
    this.tagName = String(tag).toUpperCase();
    this.ownerDocument = doc;
    this.attributes = new Map();
    this.childNodes = [];
    this.parentNode = null;
    const self = this;
    this.classList = {
      contains: (c) => (self.getAttribute('class') || '').split(/\s+/).includes(c),
      add: (c) => { if (!self.classList.contains(c)) self.setAttribute('class', `${self.getAttribute('class') || ''} ${c}`.trim()); },
      remove: (c) => self.setAttribute('class', (self.getAttribute('class') || '').split(/\s+/).filter((x) => x && x !== c).join(' ')),
    };
  }
  setAttribute(k, v) { this.attributes.set(k, String(v)); }
  getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; }
  hasAttribute(k) { return this.attributes.has(k); }
  removeAttribute(k) { this.attributes.delete(k); }
  getAttributeNames() { return [...this.attributes.keys()]; }
  /** A form field's value: its text until set (as a textarea's is), then what was set. */
  get value() { return this._value != null ? this._value : this.textContent; }
  set value(v) { this._value = String(v); }
  insertBefore(node, ref) {
    if (node.parentNode) node.parentNode.childNodes.splice(node.parentNode.childNodes.indexOf(node), 1);
    const i = ref ? this.childNodes.indexOf(ref) : -1;
    this.childNodes.splice(i < 0 ? this.childNodes.length : i, 0, node);
    node.parentNode = this;
    return node;
  }
  removeChild(node) {
    const i = this.childNodes.indexOf(node);
    if (i >= 0) this.childNodes.splice(i, 1);
    node.parentNode = null;
    return node;
  }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  /** Heard only of what a test sends the element itself (`send`). */
  addEventListener(type, fn) { if (!this.heard) this.heard = new Map(); this.heard.set(type, [...(this.heard.get(type) || []), fn]); }
  send(type, init = {}) { for (const fn of (this.heard && this.heard.get(type)) || []) fn({ type, target: this, preventDefault() {}, ...init }); }
  get open() { return this.hasAttribute('open'); }
  set open(v) { if (v) this.setAttribute('open', ''); else this.removeAttribute('open'); }
  get id() { return this.getAttribute('id') || ''; }
  cloneNode(deep = false) {
    const c = new FakeElement(this.tagName, this.ownerDocument);
    for (const [k, v] of this.attributes) c.attributes.set(k, v);
    if (deep) for (const n of this.childNodes) c.append(n.cloneNode(true));
    return c;
  }
  get hidden() { return this.hasAttribute('hidden'); }
  set hidden(v) { if (v) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }
  get previousElementSibling() { const s = this.parentNode ? this.parentNode.children : []; return s[s.indexOf(this) - 1] || null; }
  get nextElementSibling() { const s = this.parentNode ? this.parentNode.children : []; const i = s.indexOf(this); return i >= 0 ? s[i + 1] || null : null; }
  /** Puts `node` just before (`at` 0) or after (`at` 1) this element, among its parent's children. */
  place(node, at) {
    const p = this.parentNode;
    if (!p) return;
    if (node.parentNode) node.parentNode.childNodes.splice(node.parentNode.childNodes.indexOf(node), 1);
    p.childNodes.splice(p.childNodes.indexOf(this) + at, 0, node);
    node.parentNode = p;
  }
  before(node) { this.place(node, 0); }
  after(node) { this.place(node, 1); }
  focus() { this.ownerDocument.activeElement = this; }
  append(...nodes) {
    for (const n of nodes) {
      const node = typeof n === 'string' ? new FakeText(n) : n;
      if (node.parentNode) node.parentNode.childNodes.splice(node.parentNode.childNodes.indexOf(node), 1);
      node.parentNode = this;
      this.childNodes.push(node);
    }
    if (this.ownerDocument && this.ownerDocument.mutated) this.ownerDocument.mutated();
  }
  replaceWith(node) {
    if (!node || (node.nodeType !== 1 && node.nodeType !== 3)) throw new TypeError('fake-dom: replaceWith takes a node');
    const p = this.parentNode;
    if (!p) return;
    p.childNodes[p.childNodes.indexOf(this)] = node;
    node.parentNode = p;
    this.parentNode = null;
    if (this.ownerDocument && this.ownerDocument.mutated) this.ownerDocument.mutated();
  }
  get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
  get textContent() { return this.childNodes.map((c) => c.textContent).join(''); }
  set textContent(v) { for (const c of this.childNodes) c.parentNode = null; this.childNodes = []; this.append(String(v)); }
  *descendants() { for (const c of this.children) { yield c; yield* c.descendants(); } }
  contains(node) { for (let e = node; e; e = e.parentNode) if (e === this) return true; return false; }
  querySelectorAll(sel) { return [...this.descendants()].filter((e) => matches(e, sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  closest(sel) { for (let e = this; e && e.nodeType === 1; e = e.parentNode) if (matches(e, sel)) return e; return null; }
  getBoundingClientRect() {
    const all = [...this.ownerDocument.documentElement.descendants()];
    const i = all.indexOf(this);
    const top = i * 40 - this.ownerDocument.defaultView.scrollY;
    return { top, bottom: top + 40, height: 40, left: 0, right: 400, width: 400 };
  }
  click() { this.ownerDocument.dispatch('click', { target: this }); }
}

/** A document and window, set as globals (document, window, location, CSS); returns them with `restore()`. */
export function installDom(hash = '#/t') {
  const listeners = { doc: new Map(), win: new Map() };
  const doc = {
    nodeType: 9,
    createElement: (t) => new FakeElement(t, doc),
    createElementNS: (_ns, t) => new FakeElement(t, doc),
    createTextNode: (t) => new FakeText(t),
    addEventListener: (type, fn) => { if (!listeners.doc.has(type)) listeners.doc.set(type, []); listeners.doc.get(type).push(fn); },
    querySelector: (s) => doc.documentElement.querySelector(s),
    querySelectorAll: (s) => doc.documentElement.querySelectorAll(s),
    getElementById: (id) => doc.documentElement.querySelector(`#${id}`),
    /** The focused element, as a browser gives it: one taken out of the document no longer holds the focus (the body does). */
    get activeElement() { const a = this._active; return a && a.closest && a.closest('html') === this.documentElement ? a : this.body || null; },
    set activeElement(el) { this._active = el; },
    /** Sends an event of `type` to the document's listeners, as it bubbles there. */
    dispatch(type, init) {
      let prevented = false;
      const e = { type, ...init, preventDefault: () => { prevented = true; } };
      for (const fn of listeners.doc.get(type) || []) fn(e);
      return !prevented;
    },
  };
  doc.documentElement = new FakeElement('html', doc);
  doc.head = new FakeElement('head', doc);
  doc.body = new FakeElement('body', doc);
  doc.documentElement.append(doc.head, doc.body);
  const win = {
    scrollY: 0,
    innerHeight: 800,
    scrollBy: (_x, y) => { win.scrollY = Math.max(0, win.scrollY + y); },
    scrollTo: (_x, y) => { win.scrollY = Math.max(0, y); },
    addEventListener: (type, fn) => { if (!listeners.win.has(type)) listeners.win.set(type, []); listeners.win.get(type).push(fn); },
    dispatch(type, init = {}) { for (const fn of listeners.win.get(type) || []) fn({ type, ...init }); },
  };
  // MutationObserver: every observer is told once, as a microtask, after any append or replaceWith in the document
  const observers = [];
  let queued = false;
  doc.mutated = () => {
    if (queued || !observers.length) return;
    queued = true;
    queueMicrotask(() => { queued = false; for (const o of observers) o.cb([], o); });
  };
  win.MutationObserver = class { constructor(cb) { this.cb = cb; } observe() { observers.push(this); } disconnect() { observers.splice(observers.indexOf(this), 1); } };
  doc.defaultView = win;
  const loc = { hash, reloads: 0, reload() { loc.reloads += 1; } };
  const saved = {};
  const set = { document: doc, window: win, location: loc, CSS: { escape: (s) => String(s).replace(/["\\]/g, '\\$&') } };
  for (const [k, v] of Object.entries(set)) {
    saved[k] = Object.getOwnPropertyDescriptor(globalThis, k);
    Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  }
  return {
    document: doc, window: win, location: loc,
    restore() {
      for (const [k, d] of Object.entries(saved)) {
        if (d) Object.defineProperty(globalThis, k, d);
        else delete globalThis[k];
      }
    },
  };
}
