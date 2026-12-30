// S-036's desk under test: the desk's own page, opened by its own entry on a page without a browser, on a clock the check
// moves; the desk's real server functions behind it; ready-made lists made by the desk's own maker; and GitHub alone
// replaced (S-027's stand-in). So "what the page says 25 hours later" takes a second. Check author, written from
// specs/S-036.md (frozen 2026-12-26) before any work exists. Not a test file.
//
// The page without a browser is tests/desk/sandbox-helpers.mjs `loadSandbox`, as in S-034's s034-desk.mjs.
import fs from 'node:fs';
import vm from 'node:vm';
import { callFunction, jwt, ENV } from '../S-027/s027-desk.mjs';
import { makeGitHub, pull, run } from '../S-027/s027-github.mjs';
import { head, git, NOW, HOUR, SD, ML, PO, PF, OWNER } from '../S-027/s027-projects.mjs';
import { CONFIG } from '../../desk/helpers.mjs';
import { loadSandbox, findAll } from '../../desk/sandbox-helpers.mjs';

import { makeSet } from '../S-027/s027-set.mjs';
import { put as putPulls, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { complete } from './s036-dom.mjs';
import { database } from './s036-store.mjs';

export { database };
export { NOW, HOUR, SD, ML, PO, PF, OWNER, head, git, pull, run, findAll };
const EARLY = fs.readFileSync(new URL('../../../src/public/early.js', import.meta.url), 'utf8');
export const MIN = 60000; export const DAY = 24 * HOUR;
export const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
export const PROJECT = (repo) => `#/t/p/${encodeURIComponent(`${OWNER}/${repo}`)}`;
export const EVENT = (repo, id) => `${PROJECT(repo)}/e/${encodeURIComponent(id)}`;
const functionsFetch = globalThis.fetch; // S-027's own, through which the desk's functions reach the stand-in GitHub
export const clockOf = (ms) => new Date(ms).toLocaleTimeString('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(/\u202f/g, ' ');
export const chicago = (ms) => new Date(ms).toLocaleString('en-GB', { timeZone: 'America/Chicago', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const wait = globalThis.setTimeout; // the machine's own: the page's clock takes the global's place

// A phone's storage, kept from one opening to the next.
export function storage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear(), m }; }
let shut = null;
export const close = () => { if (shut) shut(); shut = null; };

// openDesk({ samples: { [repo]: sample }, hash, at, gh, before(gh), store }) -> the open desk. One at a time: it stands
// in the place of this process's own page and clock.
export async function openDesk({ samples, hash = '#/t/', at = NOW, store = storage(), base = database(), before = null, settle: first = true, onCall = null } = {}) {
  close(); const names = Object.keys(samples);
  const config = { ...CONFIG, projects: CONFIG.projects.filter((p) => names.includes(p.name)) };
  const gh = makeGitHub(samples, { now: () => Date.now() }); const calls = []; let n = 0; let busy = 0;
  if (before) await before(gh);
  globalThis.indexedDB = base; globalThis.requestAnimationFrame = (f) => globalThis.setTimeout(() => f(Date.now()), 16);
  // The page's first script, run before the rest as index.html runs it: it may ask for a list at once.
  let answer; const ready = new Promise((k) => { answer = k; }); const win = { indexedDB: base, scrollBy() {} }; const own = globalThis.setTimeout;
  const early = { ...win, addEventListener() {}, removeEventListener() {} };
  vm.runInNewContext(EARLY, { window: early, indexedDB: base, location: { hash, search: '', pathname: '/' }, document: { addEventListener() {}, removeEventListener() {}, getElementById: () => null, createElement: () => ({ setAttribute() {} }), head: { append() {}, appendChild() {} }, visibilityState: 'visible' }, fetch: async (u, i) => (await ready)(u, i), AbortController, setTimeout: (...a) => globalThis.setTimeout(...a), clearTimeout: (...a) => globalThis.clearTimeout(...a), Uint8Array, Promise, Date: { now: () => (globalThis.setTimeout === own ? at : Date.now()) } });
  for (const k of Object.keys(early)) if (k !== 'addEventListener') win[k] = early[k];
  // What this page without a browser lacks and the desk uses: a listener taken off again, and an observer of changes.
  Object.assign(win, { removeEventListener() {}, MutationObserver: class { observe() {} disconnect() {} } });
  const app = await loadSandbox({ config, repos: Object.fromEntries(names.map((p) => [p, null])), hash, now: at, store, win, globals: { navigator: { onLine: true } }, entry: true });
  complete(app);
  shut = () => app.restore(); const token = jwt();
  const serve = async (path, init = {}) => {
    const u = new URL(typeof path === 'string' ? path : path.url, 'https://desk.example.invalid'); const method = init.method || 'GET';
    const rec = { at: Date.now(), path: u.pathname, query: Object.fromEntries(u.searchParams), body: init.body ? JSON.parse(init.body) : null, status: null }; calls.push(rec); busy += 1;
    try {
      const kept = onCall && await onCall(rec, { text: () => words(app.view), hold: async (p) => { busy -= 1; try { await p; } finally { busy += 1; } } }); // `hold`: this answer is out, and the page is still
      if (kept) { rec.status = kept.status; return kept; }
      const headers = { origin: 'https://desk.example.invalid', 'sec-fetch-site': 'same-origin', 'Cf-Access-Jwt-Assertion': token, ...(init.body ? { 'content-type': 'application/json' } : {}) };
      const r = await callFunction(new Request(u, { method, headers, ...(init.body ? { body: init.body } : {}) }), { fetch: gh.fetch, env: ENV, call: n += 1 }) || new Response('Not found', { status: 404 });
      rec.status = r.status; rec.headers = Object.fromEntries(r.headers);
      for (const [k, v] of [['type', 'basic'], ['url', u.href]]) Object.defineProperty(r, k, { value: v }); // as a browser's own fetch gives it
      return r;
    } finally { busy -= 1; }
  };
  answer(serve);
  globalThis.fetch = (path, init) => (typeof path === 'string' && path.startsWith('/') ? serve(path, init) : functionsFetch(path, init));
  // Every answer in, and the page still.
  const settle = async () => { for (let quiet = 0; quiet < 4;) { await new Promise((k) => wait(k, 4)); await app.flush(); quiet = busy ? 0 : quiet + 1; } };
  let tick = Math.floor(at / 15000); // the page's own 15-second look round, which this page leaves to the check
  const pass = async (ms) => { for (let left = ms; left > 0; left -= 5000) { await app.advance(Math.min(left, 5000)); await settle(); if (Math.floor(Date.now() / 15000) !== tick) { tick = Math.floor(Date.now() / 15000); await app.tick(); await settle(); } } };
  // Longer: in steps of a minute, or as given.
  const leap = async (ms, step = MIN) => { for (let left = ms; left > 0; left -= step) { await app.advance(Math.min(left, step)); await settle(); await app.tick(); await settle(); } };
  // The owner puts the phone away for so long, and comes back to the page.
  const away = async (ms) => { await app.visibility('hidden'); await settle(); await app.advance(ms); await settle(); await app.visibility('visible'); await settle(); await app.advance(1000); await settle(); };
  await settle();
  return { ...reader(app, settle), app, gh, calls, store, base, settle, pass, leap, away, ready: (part) => calls.filter((c) => c.path === '/api/ready' && (!part || c.query.part === part)) };
}

// ---------- what the page says ----------
export const words = (e) => { const out = []; const walk = (n) => { if (n.text != null && !n.children) out.push(n.text); else if (n.text != null) out.push(n.text); else for (const c of n.children || []) walk(c); }; walk(e); return out.join(' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim(); };
const has = (e, k) => !!e.attrs && k in e.attrs;
function reader(app, settle) {
  const all = (f) => findAll(app.view, f).concat(document.body ? findAll(document.body, f) : []);
  const by = (k, v) => all((e) => has(e, k) && (v === undefined || (v instanceof RegExp ? v.test(e.attrs[k]) : e.attrs[k] === v)));
  const page = {
    all, by, text: () => words(app.view),
    // A row of the list, found by its event's own address alone (S-035 may draw it in a card).
    // The steps of an opened fold stand beside its row, in a part named for it (`data-k` "tl-rolls <event>"); they are no
    // rows of their own (specs/S-036.md AC5, "Where they stand"), so they aren't among these.
    fold: (id) => by('data-k', `tl-rolls ${id}`)[0] || null,
    rows: () => { const inner = new Set(by('data-k', /^tl-rolls /).flatMap((f) => findAll(f, (e) => has(e, 'data-event')))); return page.steps().filter((e) => !inner.has(e)); },
    steps: () => by('data-event').filter((e) => has(e, 'data-row') || !by('data-event', e.attrs['data-event']).some((o) => o !== e && has(o, 'data-row'))),
    row: (re) => { const of = (f) => page.rows().filter((e) => f(e.attrs['data-event'])); const whole = typeof re === 'string' ? of((i) => i.endsWith(`/${re}`)) : []; const l = whole.length ? whole : of((i) => (typeof re === 'string' ? i.includes(re) && !/^[0-9a-z]/i.test(i.slice(i.indexOf(re) + re.length)) : re.test(i))); if (l.length > 1) throw new Error(`the setting: ${l.length} rows match ${re}`); return l[0] || null; },
    say: (re) => { const r = page.row(re); return r ? words(r) : null; },
    // The row and, where its fold is open, the steps in it.
    whole: (re) => { const r = page.row(re); const f = r && page.fold(r.attrs['data-event']); return r ? words(r) + (f ? ` ${words(f)}` : '') : null; },
    within: (re) => { const r = page.row(re); return r ? [r, page.fold(r.attrs['data-event'])].filter(Boolean).flatMap((e) => findAll(e, () => true)) : []; },
    // Every closed part of the list opened, as a tap on its heading does (each is a <details>).
    async unfold() {
      for (let i = 0; i < 99; i += 1) {
        const e = all((x) => x.tag === 'button' && /^Earlier: /.test(words(x)))[0]; if (e) { await app.tap(e); await settle(); } const l = by('data-drawn', 'shut').filter((x) => has(x, 'data-fold')); if (!l.length && !e) return;
        for (const h of l) { h.open = true; await app.docEvent('toggle', { target: h }); await settle(); }
      }
    },
    // The fold on a row: its closed line, and what it holds once opened.
    async show(re) { const r = page.row(re); const b = r && findAll(r, (x) => has(x, 'data-roll'))[0]; if (!b) return null; const closed = words(b); if (b.attrs['aria-expanded'] !== 'true') { await app.tap(b); await settle(); } return { closed, open: page.whole(re), row: page.row(re) }; },
    // The row of one step, brought up by its own address, its fold opened: { closed, open, row }; `closed` is '' with none.
    async see(repo, id) { await page.go(EVENT(repo, `${OWNER}/${repo}/${id}`)); await page.unfold(); const row = page.row(id); if (!row) return null; return (await page.show(id)) || { closed: '', open: words(row), row }; },
    async card(repo, id) { await page.go(`${PROJECT(repo)}/s/event/${encodeURIComponent(`${OWNER}/${repo}/${id}`)}`); return page.sheet(); },
    async go(hash) { await app.go(hash); await settle(); await app.advance(500); await settle(); },
    sheet: () => { const l = by('role', 'dialog'); return l.length ? words(l[l.length - 1]) : null; },
  };
  return page;
}

// A list made by the real maker, with the project's pull requests as the job hands them over (S-027's `forMaker`).
// `plain`: pull requests as s027-pulls.mjs takes them. `listOf` puts them on the opened desk's GitHub too, with the list.
export async function setWith(repo, sample, plain = [], o = {}) { const gh = makeGitHub({ [repo]: sample }, { now: () => o.now || NOW }); putPulls(gh, repo, plain); return makeSet(sample, { at: iso((o.now || NOW) - 3e5), pulls: forMaker(gh, repo, sample.dir, o.commit || head(sample)), ...(o.commit ? { commit: o.commit } : {}), ...(o.run ? { run: o.run } : {}) }); }
export const listOf = async (repo, sample, plain = [], o = {}) => { const set = await setWith(repo, sample, plain, o); return (gh) => { paged(gh); putPulls(gh, repo, plain); gh.putSet(repo, set); }; };
