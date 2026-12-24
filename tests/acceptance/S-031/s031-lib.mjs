// What S-031's checks share: S-030's sample pull requests on S-028's phone, whose clock can be slowed so that the buttons
// stay away while they are looked at, and what is read of the buttons, the map's card and the row at the pointer, frame by
// frame. The buttons are found by their role and name, never by a name of the Builder's. Check author, from
// specs/S-031.md (frozen 2026-12-24) before any work exists. Not a test file. README.md says what the page must go on having.
import assert from 'node:assert/strict';
import { world as world28, phone as phone28, SD, ML, PO, PF, OWNER, P, E, NOW, HOUR, sleep, repo, question, STEPS } from '../S-028/s028-lib.mjs';
import { phone as phone30, truthOf, mainOf, rowsOf, lanesOf, label, flatRun, png, rgb, hex, far, contrast, token, hues, BUILD } from '../S-030/s030-lib.mjs';
import { branches, everyPull, pullsFor, maker, FIRST } from '../S-030/s030-samples.mjs';
import { makeSet, read } from '../S-027/s027-set.mjs';
import { not, release, part, stopRead } from '../S-027/s027-world.mjs';
import { install, BREAK } from './s031-standin.mjs';
export { SD, ML, PO, PF, OWNER, P, E, NOW, HOUR, FIRST, BUILD, STEPS, sleep, repo, question, maker, truthOf, mainOf, rowsOf, lanesOf, label, flatRun, png, rgb, hex, far, contrast, token, hues, not, release, part, stopRead };
export * from './s031-card.mjs';

export const REPO = repo(SD); export const ENC = encodeURIComponent(REPO); export const EV = (id) => E(SD, REPO + id);
export const STOP = '/stop/queue/P-001-stop-1.md'; const FAST = 20;
// The clock while an answer is waited for that must not fail: at 20 times the page's 30 s limit on a read is 1.5 s, which a busy machine misses.
export const EASY = 5;

// Five lanes at once, after every other pull request of the sample (two of S-030's are still open): the upper two, behind the top row of buttons, hold
// open pull requests, which wait.
export function busy(m, x) {
  for (const [i, name] of ['Omega', 'Pi', 'Rho'].entries()) { const h = 70 + i * 0.2; const number = 732 + i; const open = i > 0; const c = m.work(`work/${name.toLowerCase()}`, h, 5, { say: name }); x.commits[number] = c; x.pulls[number] = m.pull({ number, title: `${name} sample branch`, branch: `work/${name.toLowerCase()}`, tip: c[4], from: h + 4.5, ...(open ? { how: 'open' } : { to: h + 5.5, how: 'merged' }) }); }
}
// world(t, { few, more, set }): `few` leaves out the busy hours, so no phase has more than three rows of lanes.
export async function world(t, { few = false, more = null, ...o } = {}) {
  let x; const w = await world28(t, { ...o, before: async (y) => { everyPull(y.gh); x = branches(y); const m = maker(y.sd, y.gh); if (!few) { busy(m, x); m.done(); } if (more) await more({ ...y, x, m }); } });
  w.x = x; w.set = await makeSet(w.sd, { pulls: pullsFor(w.gh, SD) }); w.truth = truthOf(eventsOf(read(w.set.list)), x); w.ready = () => w.gh.putSet(SD, w.set, { at: Date.parse(w.set.at) }); return w;
}
function eventsOf(o) { let best = []; const walk = (y) => { if (!y || typeof y !== 'object') return; if (Array.isArray(y) && y.length > best.length && y[0] && typeof y[0] === 'object' && 'source' in y[0] && 'number' in y[0]) best = y; Object.values(y).forEach(walk); }; walk(o); return best; }
export const merge = (w, n) => `/merge/${w.x.pulls[n].merge}`;

// A wait already begun follows the page's clock when its speed changes, as a phone's would: S-028's keeps the speed it began at.
const timers = () => {
  const st = window.setTimeout; const ct = window.clearTimeout.bind(window); const live = new Map(); let k = 1e6; const lay = (i, x) => { x.at = st(() => { live.delete(i); x.f(...x.a); }, Math.max(0, x.due - performance.now())); };
  window.setTimeout = (f, ms = 0, ...a) => { if (typeof f !== 'function') return st(f, ms, ...a); k += 1; const x = { f, a, due: performance.now() + Math.max(0, Number(ms) || 0) }; live.set(k, x); lay(k, x); return k; };
  window.clearTimeout = (i) => { const x = live.get(i); if (!x) { ct(i); return; } live.delete(i); ct(x.at); };
  const c = window.__s027; const pace = c.pace; c.pace = (n) => { pace(n); for (const [i, x] of [...live]) { ct(x.at); lay(i, x); } };
};
// ---------- on the page ----------
const reader = () => {
  const X = window.__x; const all = X.all; const box = X.box; const clean = (s) => (s || '').replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const there = (e) => !!e && e.isConnected && e.getClientRects().length > 0; const out = (e) => !e.closest('[role="dialog"],dialog');
  const top = (re) => all('main a,main button,main summary').find((e) => there(e) && out(e) && re.test(X.name(e)) && !e.closest('[data-k="tl-map"]'));
  // How much of a thing a person sees: the most of what it draws, through everything that holds it.
  const faint = (e) => { let o = 1; for (let x = e; x && x.nodeType === 1; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return getComputedStyle(e).visibility === 'visible' ? o : 0; };
  const draws = (e) => e.tagName === 'svg' || [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) || !X.clear(getComputedStyle(e).backgroundColor) || getComputedStyle(e).backgroundImage !== 'none' || getComputedStyle(e).backdropFilter !== 'none';
  const seen = (e) => Math.max(0, ...[e, ...e.querySelectorAll('*')].filter((x) => !(x.closest('svg') && x.tagName !== 'svg') && !x.closest('[role="menu"],.tl-menu') && there(x) && draws(x)).map(faint));
  const ink = (e) => { const l = [...e.querySelectorAll('svg')].find(there) || e; return l.getBoundingClientRect(); };
  const B = window.__b = {
    there, clean, faint, seen,
    card: () => all('[data-k="tl-map"]').find(there) || null,
    list: () => all('[data-k="tl-list"]').find(there) || null,
    // What S-031 fades. `at`: the top row's pieces slip up, the bottom's down.
    pieces() { const p = /^#\/t\/p\//.test(location.hash) || !!document.querySelector('[data-k="tl-page"]'); return { 'the tab bar': [all('nav').find((e) => there(e) && /^Tabs$/.test(e.getAttribute('aria-label') || '')), 1], ...(p ? { 'the round button': [all('main [data-k="tl-round-now"]').find(there), 1], 'the project pill': [top(/: switch project$/), -1], 'the phase pill': [top(/: go to a phase$/) || all('main .tl-pill:not(.proj) > summary').find(there), -1], 'the bell': [top(/^(Bell\b|Since you last looked)/i), -1] } : {}) }; },
    state() { const o = {}; for (const [n, [e, at]] of Object.entries(B.pieces())) { if (!e) { o[n] = null; continue; } const r = ink(e); o[n] = { o: B.seen(e), y: r.y, at, box: box(e.getBoundingClientRect()) }; } return o; },
    // What a tap at a place reaches: the piece itself, the page, or something else that floats there.
    reach(n) { const [e] = B.pieces()[n]; const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!h) return 'nothing'; if (h === e || e.contains(h)) return 'itself'; const l = B.list(); const c = B.card(); if (c && (c === h || c.contains(h))) return 'the map'; if (l && l.contains(h)) return 'the list'; for (let x = h; x && x !== document.body; x = x.parentElement) if (/fixed|sticky/.test(getComputedStyle(x).position)) return `something that floats: ${x.className || x.tagName}`; return 'the page'; },
    map: () => all('[data-k="tl-branch-map"],[data-k="tl-plan-map"]').find((e) => there(e) && faint(e) > 0.05) || null,
    // A row by its event, whose number may change as newer work comes in; Now, Ahead and a heading by their own.
    key: (r) => { const e = r.dataset.event ? r : r.querySelector('[data-event]'); return (e && e.dataset.event) || r.dataset.row || X.words(r).slice(0, 30); },
    rowOf: (n) => [...document.querySelectorAll('[data-row]')].find((r) => B.key(r) === n) || null,
    // The row at the pointer. A page drawn anew marks it a picture later: until then, the row that was there last.
    row() { const c = document.querySelector('.is-centre'); const r = c ? c.closest('[data-row]') || c : B.was && B.rowOf(B.was); if (r) B.was = B.key(r); return r ? { n: B.was, y: r.getBoundingClientRect().y } : null; },
    pointer() { const c = all('.tl-centre').find(there); if (!c) return null; const r = c.getBoundingClientRect(); return r.y + r.height / 2; },
    blurs: () => all('body *').filter((e) => there(e) && !e.closest('details:not([open]) > :not(summary)') && !(e.closest('[role="dialog"]') && !X.shown(e.closest('[role="dialog"]')))).flatMap((e) => [null, '::before', '::after'].filter((q) => { const c = getComputedStyle(e, q); return c.backdropFilter !== 'none' && (!q || !/^(none|normal)$/.test(c.content)) && X.shown(e); }).map(() => e)).filter((e) => { for (let x = e; x && x !== document.body; x = x.parentElement) if (/fixed|sticky/.test(getComputedStyle(x).position)) return true; return false; }),
    // The controls and words of the card, without its drawings and without what the filter's panel holds.
    controls() { const c = B.card(); if (!c) return []; return [...c.querySelectorAll('button,summary,a')].filter((e) => X.shown(e) && !e.closest('[data-map-panel] > :not(summary)') && !e.closest('svg')); },
    handle: () => B.controls().find((e) => /^Show or hide the map/.test(X.name(e))) || null, filter: () => B.controls().find((e) => /^Filter the map and the list/.test(X.name(e)) || e.matches('[data-map-panel] > summary')) || null,
    // "main", wherever the Builder draws it: text in the map's drawing, or a word of the page over it.
    main() { const c = B.card(); if (!c) return null; return [...c.querySelectorAll('text,span,b,i,p,div')].find((e) => there(e) && !e.closest('[data-map-panel]') && clean([...e.childNodes].filter((q) => q.nodeType === 3 || /^tspan$/i.test(q.tagName || '')).map((q) => q.textContent).join('')) === 'main') || null; },
    chip() { const e = B.controls().find((x) => /^Clear the selected milestone/.test(X.name(x))); return e ? e.parentElement : null; },
    texts() { const c = B.card(); if (!c) return []; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); const l = []; for (let q = w.nextNode(); q; q = w.nextNode()) { const e = q.parentElement; if (!q.textContent.trim() || e.closest('svg') || clean(q.textContent) === 'main' || e.closest('[data-map-panel] > :not(summary)') || !X.shown(e)) continue; const r = document.createRange(); r.selectNodeContents(q); const b = r.getBoundingClientRect(); if (b.width > 1.5 && b.height > 1.5) l.push({ e, t: clean(q.textContent), box: box(b) }); } return l; },
    // The row at the card's foot: its line, and the words in it.
    line() { const ch = B.chip(); const f = B.filter(); const h = B.handle(); const l = B.texts().filter((x) => !(ch && ch.contains(x.e)) && !(f && f.contains(x.e)) && !(h && h.contains(x.e))); const card = B.card(); const foot = card ? card.getBoundingClientRect().bottom : 0; const near = l.filter((x) => x.box.y > foot - 72 || (x.box.b > foot - 40 && x.box.y > foot - 160)); /* a line that has grown starts higher */ if (!near.length) return null; const e = near.map((x) => x.e.closest('button,a,[role="button"],p') || x.e).sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0]; return { e, t: clean(near.map((x) => x.t).join(' ')), box: box(e.getBoundingClientRect()), words: near.map((x) => x.box) }; },
    line_: () => { const l = B.line(); return l && { t: l.t, box: l.box, words: l.words }; },
    pill: () => { const [e] = B.pieces()['the phase pill'] || []; return e ? { t: clean(e.textContent), name: X.name(e), color: getComputedStyle([...e.querySelectorAll('span,b')].find((x) => x.children.length === 0 && /[a-z]/i.test(x.textContent)) || e).color } : null; },
    // Where everything stands that a fade must not move.
    stand() { const c = B.card(); const l = B.list(); const m = B.map(); return { card: c && box((window.__rect31 || Element.prototype.getBoundingClientRect).call(c)) /* the stand-in answers otherwise for a while */, map: m && box(m.getBoundingClientRect()), marks: m ? m.querySelectorAll('[data-n]').length : 0, list: l && l.getBoundingClientRect().y + scrollY, rows: l ? l.querySelectorAll('[data-row]').length : 0, tall: document.documentElement.scrollHeight, pointer: B.pointer(), row: B.row(), y: scrollY, grey: !!document.querySelector('[data-k="tl-page"].reading') }; },
  };
  let acted = false; for (const k of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(k, () => { acted = true; }, true); // something was tapped after the picture was drawn: what is read then is of the next one
  let on = null; const port = new MessageChannel(); // just after each picture is drawn, so what it reads was on the screen
  port.port1.onmessage = () => { if (!on) return; const s = B.state(); const b = X.bar(); const f = { t: window.__s027.now(), real: window.__s027.real(), y: scrollY, o: {}, dy: {}, bar: b.there ? (b.full ? 'full' : b.back ? 'back' : 'between') : 'none', news: b.news, blurs: on.blurs && !acted ? B.blurs().length : null, stand: on.stand ? B.stand() : null, line: on.line ? (B.line_() || {}).t || '' : null, pill: on.line ? (B.pill() || {}).t : null }; for (const [n, p] of Object.entries(s)) { f.o[n] = p ? p.o : null; f.dy[n] = p ? (p.y - on.was[n]) * p.at : null; } on.l.push(f); };
  B.record = (o = {}) => { const s = B.state(); on = { l: [], ...o, was: Object.fromEntries(Object.entries(s).map(([n, p]) => [n, p ? p.y : 0])) }; const f = () => { if (!on) return; acted = false; port.port2.postMessage(0); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  B.stop = () => { const l = on ? on.l : []; on = null; return l; };
};

// ---------- a phone ----------
export async function phone(w, o = {}) {
  const p28 = await phone28(w, o); let opts = {}; const logged = [];
  const base = { context: p28.context, errors: p28.errors, close: p28.close, open: (h) => p28.open(h, { ...opts, wait: false }) };
  await p28.context.addInitScript(timers); await p28.context.addInitScript(reader); const p = await phone30(Object.create(w, { phone: { value: async () => base } }), {}); await install(p28.context); await p28.context.route(BREAK.at, BREAK.serve);
  // The map's own code throwing when it is called, from the start (`names`) or, by `s.breakMap(names)`, from then on.
  p.breakMap = (names) => p28.context.addInitScript((n) => { window.__s031break = n; }, names); const open30 = p.open;
  // Pull requests of a check's own making, told to S-030's stand-in (s030-standin.mjs), which works nothing out. The real desk is told nothing.
  p.tell = async (list, s = null) => { if (!process.env.S030_DESK) return; const f = (x) => { for (const q of x) { window.__s030.pulls[q.number] = { number: q.number, title: q.title, branch: q.branch, word: 'open', sprint: null }; for (const id of [`/pull request/${q.number}`, `/branch/${q.branch}`, ...q.commits.map((c) => `/commit/${c}`)]) window.__s030.truth[id] = { pr: q.number }; } }; if (s) await s.x(f, list); else await p28.context.addInitScript(f, list); };
  // A page at `hash`, read and still, on a phone's own clock; `wait` false: as soon as it is there, still at the fast one.
  p.at = async (hash = P(SD), { size = null, wait = true, ...rest } = {}) => {
    opts = { ...rest, events: null }; const s = await open30(hash, { size }); s.logged = logged; s.page.on('console', (m) => { if (m.type() === 'error') logged.push(m.text()); }); add(s, w, p);
    if (wait) { await s.ready(); await s.pace(1); await s.rest(); } return s;
  };
  return p;
}
const all01 = (o, f) => { const l = Object.values(o).filter(Boolean); return l.length > 0 && l.every(f); };
export const isShown = (o) => all01(o, (p) => p.o > 0.985); export const isAway = (o) => all01(o, (p) => p.o < 0.02);
export const say = (o) => Object.entries(o).map(([n, p]) => `${n} ${p === null ? 'is not there' : `${Math.round((p.o ?? p) * 100)}%`}`).join(', ');

function add(s, w, p) {
  const { page } = s; const wait = (ms) => page.waitForTimeout(ms);
  Object.assign(s, {
    w, ph: p,
    buttons: () => s.x(() => window.__b.state()), standing: () => s.x(() => window.__b.stand()), line: () => s.x(() => window.__b.line_()), pill: () => s.x(() => window.__b.pill()),
    async sees(what, f, ms = 5000) { let o; for (const end = Date.now() + ms; ;) { o = await s.buttons(); if (f(o)) return o; if (Date.now() > end) throw new Error(`never saw ${what}: ${say(o)}, at ${await s.x(() => `${location.hash}, ${Math.round(scrollY)} of ${document.documentElement.scrollHeight - innerHeight}`)}`); await wait(25); } },
    shown: (ms) => s.sees('the buttons shown', isShown, ms), away: (ms) => s.sees('the buttons away', isAway, ms),
    // Every project read and nothing greyed.
    async ready(ms = 90000) { const h = await s.x(() => location.hash); if (/^#\/t\/p\//.test(h)) { await s.until('the page read', (o) => o.project && o.grey === false && (o.ids.length > 0 || /portfolio$/.test(o.project)), ms); await s.settled(6000); } else if (/^#\/t/.test(h)) await s.until('every project read', (o) => o.text && !/Checking [\w-]+…/.test(o.text), ms); },
    // Nothing of the page moving, the buttons shown.
    async rest(ms = 12000) { let k = ''; let same = 0; for (const end = Date.now() + ms; Date.now() < end;) { const o = await s.x(() => JSON.stringify([window.__b.stand(), Object.values(window.__b.state()).map((q) => q && [q.o, q.y])])); same = o === k ? same + 1 : 0; k = o; if (same >= 4) return; await wait(90); } },
    // The page's rows drawn: it can scroll by `px`, and has stood at one height for half a second.
    async roomy(px = 90, ms = 30000) { let h = -1; let since = 0; for (const end = Date.now() + ms; Date.now() < end; await wait(80)) { const r = await s.x(() => document.documentElement.scrollHeight - innerHeight); if (r !== h) { h = r; since = Date.now(); } if (r >= px && Date.now() - since >= 500) return true; } return false; },
    // Scrolls down until the buttons are away, on a clock so slow that the 0.6 s of rest does not come; `back()` ends it.
    async leave(dy = 60) { await s.pace(0.02); await s.drag(dy, 12); await s.away(); await wait(350); return async () => { await s.pace(1); await s.shown(6000); }; },
    watch: (o = {}) => s.x((q) => window.__b.record(q), o), watched: () => s.x(() => window.__b.stop()),
    // The list as the worst things a card can have behind it: every row in turn a solid button's ink, amber, red.
    async stripe(dark) { const c = dark ? ['#f2f2f7', '#3a2f1c', '#2e2223'] : ['#1c1d21', '#f6eddb', '#faefed']; await s.x((l) => { const st = new CSSStyleSheet(); st.replaceSync(l.map((id, i) => `[data-k="tl-list"] [data-event]:nth-child(3n+${i}){background:${id}!important;box-shadow:-60px 0 0 ${id},60px 0 0 ${id}!important}`).join('')); document.adoptedStyleSheets = [...document.adoptedStyleSheets, st]; }, c); await wait(150); },
    // A cut of the filter, by its words; the panel shut again.
    // a finger's own tap: on a second page in one browser the desk passes over a press that no finger began
    async pick(words) { const cut = () => s.x((x) => { const e = [...document.querySelectorAll('[data-map-panel] [data-map-cut]')].find((y) => window.__b.there(y) && window.__x.words(y).startsWith(x)); return e ? e.dataset.mapCut : null; }, words); const open = () => s.x(() => document.querySelector('[data-map-panel]').open); const turn = () => s.x(() => document.querySelector('[data-map-panel] summary').click()); if (!(await open())) await turn(); let got = null; for (let i = 0; i < 25 && !got; i += 1) { await wait(200); got = await cut(); } if (!got) throw new Error(`no cut reads "${words}"`); await s.page.locator(`[data-map-panel] [data-map-cut="${got}"]`).tap({ timeout: 8000 }); await wait(300); if (await open()) await turn(); await wait(600); await s.rest(); },
    async fold() { await s.x(() => window.__b.handle().click()); await wait(700); await s.rest(); },
    breakMap: (names) => s.x((n) => { window.__s031break = n; }, names), threw: () => s.x(() => window.__s031threw || 0),
    tapAt: (x, y) => page.touchscreen.tap(x, y),
    async swipe(x, y, dy = -180) { const c = await p.context.newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); for (let k = 1; k <= 12; k += 1) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + (dy * k) / 12 }] }); await wait(16); } await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500); },
    // The desk checking this project again: main moves and every answer about it is held. `free()` lets them come.
    async check(n = 1) { const free = w.gh.hold((e) => e.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(e.url)); w.commit(SD, { [`research/s031-${n}-memo.md`]: `# A later memo, ${n}\n\nMilestone: M2\n\nLater.\n` }, `Add later memo ${n}`); await s.pace(EASY); for (const end = Date.now() + 40000; Date.now() < end && !free.seen();) await wait(40); /* then at its own pace, so that 15 s without an answer, a slow connection, are not up */ await s.pace(1); await s.until('the page being checked', (o) => o.grey === true, 4000).catch(async () => { await s.pace(EASY); await s.until('the page being checked', (o) => o.grey === true, 60000); }); await s.pace(1); await wait(500); return async () => { free(); await s.pace(EASY); await s.listed(90000); await s.pace(1); await s.rest(); }; },
    // The page at the plan below Now, its map turned to the plan.
    async ahead() { for (let i = 0; i < 40; i += 1) { await s.x(() => window.scrollTo(0, document.documentElement.scrollHeight)); await s.scrollBy(40); const m = await s.map('plan'); if (m && m.lines.length) { await s.rest(); return m; } } throw new Error('the plan\'s map never came at Ahead'); },
  });
  return s;
}

// ---------- pixels and measures ----------
export const pic = async (s, clip) => { const i = png(await s.page.screenshot({ clip, scale: 'device' })); return { ...i, px: (x, y) => i.at((x - clip.x) * 2, (y - clip.y) * 2) }; };
export const near = (a, b, by = 1) => Math.abs(a - b) <= by;
export const meet = (a, b) => a.x < b.r - 0.5 && b.x < a.r - 0.5 && a.y < b.b - 0.5 && b.y < a.b - 0.5;
export const mid = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
