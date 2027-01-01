// The page's first script, early.js, run by itself on a page without a browser and before app.js has run: what it asks
// for, and when. It fixes no way of asking: a line put into the page, a request or a worker each counts. Check author,
// from the owner's question on tl-build.js under S-038 (README.md, "The worker's file, asked for by early.js"). Not a test file.
import vm from 'node:vm';

export const WORKER = 'tl-build.js';
const AT = 'https://desk.example.invalid/';
const sleep = (ms) => new Promise((k) => setTimeout(k, ms));

// begin({ text, hash, kept, status }) -> { worker(), lists(), head(), piece(), end() }. The list's answer is held until
// `head()` gives its status and headers; `piece()` and `end()` then give its bytes. `kept`: the phone holds a list.
export function begin({ text, hash, kept = false, status = 200 }) {
  const put = []; const asked = []; const url = (u) => new URL(String((u && u.url) || u), AT).pathname;
  const html = (t) => { for (const m of String(t).matchAll(/\b(?:href|src)\s*=\s*["']?([^"'\s>]+)/g)) asked.push(url(m[1])); };
  const element = (tag) => {
    const attrs = {}; const add = (...l) => { put.push(...l); return l[0]; };
    return { tagName: String(tag).toUpperCase(), attrs, style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, relList: { supports: () => true }, children: [], setAttribute(k, v) { attrs[k] = v; }, getAttribute: (k) => attrs[k] ?? null, addEventListener() {}, removeEventListener() {}, remove() {},
      append: add, appendChild: add, prepend: add, before: add, after: add, insertBefore: (e) => add(e), replaceChildren: add, insertAdjacentElement: (w, e) => add(e), insertAdjacentHTML: (w, t) => html(t) };
  };
  const later = (r, result) => { setImmediate(() => { r.result = result; if (r.onsuccess) r.onsuccess({ target: r }); }); return r; };
  const store = { getKey: (k) => later({}, kept ? k : undefined), get: (k) => later({}, kept ? { kept: k } : undefined), count: () => later({}, kept ? 1 : 0), getAllKeys: () => later({}, kept ? ['kept'] : []) };
  const indexedDB = { open: () => later({}, { close() {}, objectStoreNames: { contains: () => true }, transaction: () => ({ objectStore: () => store }) }) };
  let answer; const gate = new Promise((k) => { answer = k; }); let out; const body = status === 200 ? new ReadableStream({ start(c) { out = c; } }) : null;
  const headers = { 'content-type': 'application/octet-stream', 'x-ready-commit': 'a'.repeat(40), 'x-ready-run': '7', 'x-ready-made': '2026-12-30T00:00:00Z', 'x-ready-size': '32', 'x-ready-sha256': 'b'.repeat(64) };
  const lists = []; const fetch = async (u) => { const p = url(u); asked.push(p); if (p !== '/api/ready') return new Response('', { status: 200 }); lists.push(String(u)); await gate; return new Response(body, { status, headers: status === 200 ? headers : {} }); };
  const timer = (f, ms, ...a) => { const t = setTimeout(f, ms, ...a); t.unref(); return t; };
  const head = element('head'); const root = element('html');
  const document = { head, documentElement: root, body: null, baseURI: AT, readyState: 'loading', visibilityState: 'visible', hidden: false, title: '', currentScript: element('script'), createElement: element, createElementNS: (n, t) => element(t), createDocumentFragment: () => element('fragment'), getElementById: () => null, getElementsByTagName: (t) => (t === 'head' ? [head] : []), querySelector: (s) => (s === 'head' ? head : null), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, write: html };
  const location = { hash, search: '', pathname: '/', origin: AT.slice(0, -1), href: AT + hash }; class Worker { constructor(u) { asked.push(url(u)); } addEventListener() {} postMessage() {} }
  const window = { document, location, indexedDB, localStorage: { getItem: (k) => (kept ? k : null), setItem() {}, removeItem() {} }, fetch, Worker, addEventListener() {}, removeEventListener() {}, setTimeout: timer, clearTimeout };
  vm.runInNewContext(text, { ...window, window, self: window, AbortController, URL, URLSearchParams, Uint8Array, Response, Headers, Promise, Date, queueMicrotask, setImmediate });
  const of = (e) => [e.href, e.src, e.attrs?.href, e.attrs?.src].filter(Boolean).map(url);
  const d = {
    lists: () => lists.length, worker: () => [...asked, ...put.flatMap(of)].filter((p) => p === `/${WORKER}`).length,
    head: () => answer(), piece: () => out.enqueue(new Uint8Array(16)), end: () => { d.piece(); out.close(); },
    until: async (f) => { for (const end = Date.now() + 5000; !f() && Date.now() < end;) await sleep(5); return !!f(); },
    // Long enough for all that was set going by the last step; nothing is on its way but what the check holds.
    still: async () => { for (let i = 0; i < 20; i += 1) { await sleep(5); await new Promise(setImmediate); } },
  };
  return d;
}

const P = '#/t/p/Service-Desk';
const NONE = { 'the desk\'s own address': [''], home: ['#/t/'], 'Needs you': ['#/t/needs'], 'the older home': ['#/'], 'the portfolio, which has no list': ['#/t/p/portfolio'], 'a project whose list the phone keeps': [P, { kept: true }] };
// Everything wrong with when `text` (an early.js) asks for the worker's file; [] where it is right.
export async function wrong(text) {
  const errs = [];
  await Promise.all(Object.entries(NONE).map(async ([what, [hash, o = {}]]) => {
    const d = begin({ text, hash, ...o }); if (!await d.until(d.worker)) errs.push(`${what}: ${WORKER} is not asked for before app.js runs`); await d.still();
    if (d.lists()) errs.push(`the setting: ${what} asked for a list`); if (d.worker() > 1) errs.push(`${what}: ${WORKER} is asked for ${d.worker()} times`);
  }));
  const none = begin({ text, hash: P, status: 404 }); if (!await none.until(none.lists)) errs.push('the setting: a project\'s page asked for no list'); none.head(); if (!await none.until(none.worker)) errs.push(`a project's page that is told there is no list: ${WORKER} is not asked for before app.js runs`);
  const d = begin({ text, hash: P }); if (!await d.until(d.lists)) errs.push('the setting: a project\'s page asked for no list');
  for (const [when, go] of [['before the list\'s first part is answered', () => {}], ['while the list\'s first part is coming', () => { d.head(); d.piece(); }], ['once the first part is in and app.js has not run', () => d.end()]]) { go(); await d.still(); if (d.worker()) { errs.push(`a project's page with a list on its way: ${WORKER} is asked for ${when}`); break; } }
  return errs;
}

// ---------- the proof (README.md) ----------
// The Check author's stand-in, laid after the desk's early.js as it was before this change; right, or with one fault.
const ASK = 'var l = document.createElement(\'link\'); l.rel = \'modulepreload\'; l.href = \'tl-build.js\'; document.head.appendChild(l);';
const laid = (kept, none, came = '') => `\n(function () { var e = window.deskEarly; function ask() { ${ASK} } if (!e) { ask(); return; } e.kept.then(function (k) { if (k) { ${kept} return; } e.done.then(function (r) { if (r && r.status === 200) { ${came} } else { ${none} } }); }); }());\n`;
export const FAULTS = {
  right: laid('ask();', 'ask();'),
  never: '', // nor late: early.js never asks, so a page without a list waits for app.js, if that asks at all
  first: `\n(function () { ${ASK} }());\n`,
  'after-part': laid('ask();', 'ask();', 'ask();'),
  'kept-late': laid('', 'ask();'),
  'none-late': laid('ask();', ''),
  'home-late': laid('ask();', 'ask();').replace('if (!e) { ask(); return; }', 'if (!e) return;'),
  loaded: `\ndocument.addEventListener('DOMContentLoaded', function () { ${ASK} });\n`,
  twice: `${laid('ask();', 'ask();')}${laid('ask();', 'ask();')}`,
};
export const standin = (text, name) => { if (!(name in FAULTS)) throw new Error(`no such early.js: ${name} (${Object.keys(FAULTS).join(', ')})`); if (text.includes(WORKER)) throw new Error('the proof lies only over an early.js that doesn\'t ask for the worker\'s file yet'); return text + FAULTS[name]; };
