// What S-049's folding checks share: what each folded line must say, worked out from the sample's own steps; what is read
// of the headings and the bar as drawn; and the owner's taps. Apart from the ring's (s049-lib.mjs), which may land alone.
// Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists. Not a test file.
import assert from 'node:assert/strict';
import { makeSet, read } from '../S-027/s027-set.mjs';
import { spec as specDoc } from '../S-027/s027-projects.mjs';
import { startLine } from '../S-032/s032-line.mjs';
import { bytesToHead } from '../S-032/s032-file.mjs';
import { lengthen } from '../S-032/s032-samples.mjs';
import { pullsFor } from '../S-030/s030-samples.mjs';
import { world as base, phone as phone0, stepsOf, inside, git, maker, FIRST, HOUR, SD, REPO } from './s049-lib.mjs';
export * from './s049-lib.mjs';

const STATES = /^(Reached|In progress|Not begun|Planned|Gate passed)/;
const DAY = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Chicago', day: 'numeric', month: 'short' });
export function days(at) { if (!at.length) return ''; const [a, b] = [Math.min(...at), Math.max(...at)].map((d) => DAY.format(new Date(d))); if (a === b) return a; return a.split(' ')[1] === b.split(' ')[1] ? `${a.split(' ')[0]} to ${b}` : `${a} to ${b}`; }
// The parts as the plan's file has them, with the numbers the desk's own list gives them: phases one to four, a milestone by
// when its work began, and one not begun after those, in the plan's order (S-020 AC47).
const PHASES = ['Discovery', 'Design', 'Build', 'Launch'];
export function partsOf(w) {
  let levels = []; const walk = (y) => { if (!y || typeof y !== 'object') return; if (Array.isArray(y) && y.length > levels.length && y[0] && typeof y[0] === 'object' && 'item' in y[0] && 'code' in y[0]) levels = y; Object.values(y).forEach(walk); }; walk(read(w.set.list)); const numberOf = (code) => (levels.find((l) => l.code === code) || {}).number;
  const doc = git(w.sd.dir, ['ls-tree', '--name-only', 'main', 'docs/projects/']).trim().split('\n').map((f) => git(w.sd.dir, ['show', `main:${f}`])).join('\n'); const l = []; const open = new Set(['701', ...Object.entries(w.x.pulls).filter(([, p]) => p.how === 'open').map(([n]) => n)].map((n) => `${REPO}/pull request/${n}`));
  const add = (n, kind, id, name, state) => { const own = w.steps.filter((s) => inside(s.n, n)); l.push({ n, kind, id, name, state, own: own.length, waits: own.filter((s) => open.has(s.id)).length, days: days(own.map((s) => s.at).filter(Boolean)) }); };
  for (const [i, phase] of PHASES.entries()) { const ms = [...doc.matchAll(/^- (.+?) \((M\d+)\) · .*?phase: (\w+)(.*)$/gm)].filter((m) => m[3] === phase); const begun = ms.filter((m) => numberOf(m[2])); let last = begun.length; if (!ms.length || !w.steps.some((s) => inside(s.n, String(i + 1)))) continue; add(String(i + 1), 'phase', phase, phase, i === 0 ? 'Gate passed' : null); l.at(-1).count = ms.length;
    for (const m of ms) { const n = numberOf(m[2]) || `${i + 1}.${last += 1}`; const own = w.steps.some((s) => inside(s.n, n)); add(n, 'milestone', m[2], m[1], / · reached: /.test(m[4]) ? 'Reached' : !own ? 'Not begun' : m[2] === 'M2' ? 'In progress' : null); } }
  const sprint = numberOf('PR #710'); if (sprint) add(sprint, 'sprint', 'PR #710', w.x.pulls[710].title, null); return l; // null: no state is asked of it, and one of the desk's own may stand there
}
export async function world(t, o = {}) { const w = await base(t, { fold: true, ...o }); w.parts = partsOf(w); w.part = (id) => w.parts.find((q) => q.id === id); return w; }
// The sample's records changed on main and the ready list made again, as the job does.
export async function remake(w, files, words = 'Change the sample plan') { if (files) w.commit(SD, files, words); w.set = await makeSet(w.sd, { pulls: pullsFor(w.gh, SD) }); w.ready(); w.steps = stepsOf(w.set); w.parts = partsOf(w); for (const p of w.told || []) await p.tellSteps().catch(() => {}); /* a phone put away by now */ }
// A newer step inside the milestone Discovery began with, just now, as the agents commit one.
export function newer(w) { const m = maker(w.sd, w.gh, SD, 950); const h = (w.now() - 120000 - FIRST) / HOUR; m.record(h, { 'research/s049-1-memo.md': '# A newer memo\n\nMilestone: M6\n\nNewer.\n' }, 'Discovery sample work, later', { spec: 'S-006' }); m.done(); w.moved(SD); }
// A milestone whose work began before any other's in Build, though its records come only now: it is 3.1, and M1 and M2 move on.
export async function before(w, plan, files) {
  const at = (Math.min(...w.steps.filter((s) => s.n.startsWith('3.')).map((s) => s.at)) - FIRST) / HOUR; const m = maker(w.sd, w.gh, SD, 960); m.record(at - 5, { 'specs/S-009.md': specDoc('S-009', 'An early sample').replace('milestones: M1', 'milestones: M9') }, 'File the early sample', { spec: 'S-009' }); m.record(at - 4, { 'research/s049-9-memo.md': '# An early memo\n\nMilestone: M9\n\nEarly.\n' }, 'Early sample work', { spec: 'S-009' }); m.done(); w.moved(SD); await remake(w, { 'docs/projects/P-001.md': plan, ...files });
}
export const planDoc = (w, f = 'docs/projects/P-001.md') => git(w.sd.dir, ['show', `main:${f}`]);
// The same desk with a longer list, whose file stops right after its head until `w.line.go()` (S-032's line).
export async function slow(t) {
  const w = await world(t, { more: (y) => { lengthen(y.sd); y.gh.move(SD); } }); const url = w.desk.url; w.line = await startLine(url, { now: w.now, speed: w.speed, headEnd: bytesToHead, change: null }); t.after(() => w.line.close()); w.line.how = (a) => (a.project.endsWith(SD) ? { stop: 'head', then: 'wait' } : null); w.desk = Object.create(w.desk, { url: { value: w.line.url } }); w.ready(); return w;
}

// ---------- on the page ----------
const reader = () => {
  const B = window.__b; const X = window.__x; const S = (e) => getComputedStyle(e); const list = () => document.querySelector('[data-k="tl-list"]'); const vis = (e) => !!e && e.getClientRects().length > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true });
  // The words a person sees in a part of the page, each run with its size, colour, lines and whether it is cut.
  const runs = (root, skip) => { const l = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); for (let q = w.nextNode(); q; q = w.nextNode()) { const e = q.parentElement; if (!q.textContent.trim() || e.closest('svg') || (skip && skip(e)) || !vis(e)) continue; const r = document.createRange(); r.selectNodeContents(q); const b = r.getBoundingClientRect(); if (b.width < 1.6 || b.height < 1.6) continue; let clip = null; for (let x = e; x && x !== root.parentElement; x = x.parentElement) if (S(x).overflowX !== 'visible') { clip = x; break; } const c = clip && clip.getBoundingClientRect(); const cut = c ? Math.max(0, b.right - c.right) : 0; if (c && (b.x > c.right || b.bottom < c.y + 2)) continue; const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.y / 6))); l.push({ t: B.clean(q.textContent), size: parseFloat(S(e).fontSize), color: S(e).color, lines: S(e).whiteSpace === 'nowrap' ? 1 : tops.size, cut, dots: /…$/.test(q.textContent.trim()) || (cut > 0 && (S(clip).textOverflow === 'ellipsis' || S(clip).webkitLineClamp !== 'none')), box: X.box(b), right: Math.min(b.right, c ? c.right : b.right) }); } return l; };
  const control = (e) => (e.matches('details') ? e.querySelector('summary') : [...e.querySelectorAll('button[aria-expanded]')].find((b) => b.closest('.tl-lv') === e && !b.closest('[data-event]')) || null);
  const F = window.__f = {
    vis, control,
    part: (n) => [...list().querySelectorAll('.tl-lv[data-row]')].find((e) => e.dataset.row === n) || null,
    read(e) { const c = control(e); const open = e.matches('details') ? e.open : c ? c.getAttribute('aria-expanded') === 'true' : null; const line = e.matches('details') ? c : e; const head = e.querySelector('.hd') || c; const r = (open === false ? line : head).getBoundingClientRect(); return { n: e.dataset.row, kind: ['phase', 'milestone', 'sprint'].find((k) => e.classList.contains(k)), open, runs: open === false ? runs(line) : null, box: X.box(r), rows: [...e.querySelectorAll('[data-event]')].filter(vis).length }; },
    heads: () => [...list().querySelectorAll('.tl-lv[data-row]')].filter(vis).map(F.read),
    // The round button at a heading's left: whatever is drawn there with a sign in it.
    round(n) { const e = F.part(n); const c = control(e); if (!c) return null; const l = [c, ...c.querySelectorAll('*')].filter((x) => !x.closest('svg svg') && x.tagName !== 'path' && vis(x)).map((x) => ({ x, r: x.getBoundingClientRect(), s: S(x) })).filter(({ r, s }) => r.width >= 20 && r.width <= 60 && Math.abs(r.width - r.height) < 3 && parseFloat(s.borderTopLeftRadius) >= (s.borderTopLeftRadius.includes('%') ? 50 : r.width / 2 - 1)); const [k] = l; return k ? { box: X.box(k.r), sign: !!k.x.querySelector('svg') || k.x.tagName === 'svg' } : null; },
    // The one line's touch area for a phase's button, and what lies over it.
    touch(n) { const c = control(F.part(n)); return c ? X.reach(c) : null; },
    bar() {
      const e = [...document.querySelectorAll('[data-k="tl-fold-bar"]')].find((x) => vis(x) && x.getBoundingClientRect().height > 1 && B.faint(x) > 0.05); if (!e) return null; const l = runs(e); const r = e.getBoundingClientRect(); const b = e.matches('button') ? e : [...e.querySelectorAll('button')].find(vis) || null; const f = l.find((x) => /^Fold\b/.test(x.t)); let blur = false; for (let x = e; x && x !== document.body; x = x.parentElement) for (const q of [null, '::before', '::after']) if (S(x, q).backdropFilter && S(x, q).backdropFilter !== 'none') blur = blur || x === e || x.parentElement === null; for (const x of e.querySelectorAll('*')) if (S(x).backdropFilter !== 'none') blur = true;
      const at = (dx) => { const h = document.elementFromPoint(r.x + dx, r.y + r.height / 2); return !!h && e.contains(h); }; return { box: X.box(r), o: B.faint(e), back: S(e).backgroundColor, blur, runs: l, fold: f || null, button: b ? { name: X.name(b), reach: X.reach(b), box: X.box(b.getBoundingClientRect()), focused: document.activeElement === b } : null, buttons: [...e.querySelectorAll('button')].filter(vis).length + (e.matches('button') ? 1 : 0), over: at(8) && at(r.width / 2) };
    },
    // The bar's right to stand: the open milestone round the step read, and where its heading is.
    due() { const c = document.querySelector('.is-centre'); const step = c && c.closest('[data-event]'); const m = step && step.closest('details.milestone'); const card = B.card(); const foot = card ? card.getBoundingClientRect().bottom : 0; if (!m || !m.open) return { m: null, foot, pointer: B.pointer() }; const h = control(m).getBoundingClientRect(); return { m: m.dataset.row, top: h.y, end: h.bottom, foot, pointer: B.pointer() }; },
    // The row at the pointer and where it stands; and every heading's place, to see what moved.
    place() { const c = document.querySelector('.is-centre'); const e = c && (c.closest('[data-event]') || c); const r = e && (e.matches('.tl-lv') ? control(e) || e : e).getBoundingClientRect(); return { at: window.__r.at(), y: r ? r.y : null, b: r ? r.bottom : null, scroll: scrollY, pointer: B.pointer(), foot: B.card() ? B.card().getBoundingClientRect().bottom : 0, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 1, tall: document.documentElement.scrollHeight }; },
    y: (n) => { const e = F.part(n); return e ? (e.matches('details') ? control(e) : e.querySelector('.hd') || e).getBoundingClientRect().y : null; },
    fits: (n) => { const e = F.part(n); const r = (e.matches('details') ? control(e) : e).getBoundingClientRect(); return { y: r.y, b: r.bottom, pointer: B.pointer() }; },
  };
  // What the eye sees: how far the row at the pointer has moved on the screen since the picture before, but for the finger's
  // own way (the drag's wheel). Rows that come in above, and the scroll that makes up for them, are no move.
  let way = 0; addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) <= 60) way += e.deltaY; /* a drag tells its whole length first, then its steps */ }, { capture: true, passive: true }); let held = null; const slid = () => { const c = document.querySelector('.is-centre'); const e = c && (c.closest('[data-event]') || c.closest('.tl-lv')); const find = (h) => (h.id ? document.querySelector(`[data-k="tl-list"] [data-event="${CSS.escape(h.id)}"]`) : F.part(h.n)); const top = (x) => (x.matches('.tl-lv') ? x.querySelector('.hd') || x : x).getBoundingClientRect().y; let d = 0; if (held) { const x = find(held); d = x && vis(x) ? top(x) - held.y + way - held.way : null; } held = e ? { id: e.dataset.event || null, n: e.dataset.row, y: top(e), way } : null; return d; };
  // A flick on a busy phone: the whole way in one scroll, so the page hears of it in one event.
  F.flick = (d) => new Promise((done) => { requestAnimationFrame(() => { X.finger(d); if (Math.abs(d) > 60) way += d; scrollBy(0, d); const y = scrollY; requestAnimationFrame(() => requestAnimationFrame(() => done(y))); }); });
  let on = null; const port = new MessageChannel(); port.port1.onmessage = () => { if (on) on.l.push(on.f()); }; F.watch = (n) => { held = null; on = { l: [], f: () => ({ slid: slid(), steps: list().querySelectorAll('[data-event]').length, tall: document.documentElement.scrollHeight, y: F.y(n), at: (window.__r.at() || {}).n, is: (window.__r.at() || {}).is, scroll: scrollY, bar: !!F.bar(), open: F.part(n) ? F.read(F.part(n)).open : null }) }; const f = () => { if (!on) return; port.port2.postMessage(0); requestAnimationFrame(f); }; requestAnimationFrame(f); }; F.watched = () => { const l = on ? on.l : []; on = null; return l; };
};

// What is wrong with a folded line, for a part as the records have it. `o`: how the page is: `grey` while it checks, `whole` once the list is all in.
export function line(h, q, { grey = false, whole = true } = {}) {
  const e = []; const say = (x) => e.push(`${q.n}: ${x}`); if (h.open !== false) { say(h.open ? 'it is open' : 'no control says it is folded'); return e; } if (h.rows) say(`${h.rows} rows show, though it is folded`); const text = h.runs.map((r) => r.t).join(' ').replace(/\s*·\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const lead = q.kind === 'phase' ? new RegExp(`^phase ${q.n} `, 'i') : new RegExp(`^${q.n.replace(/\./g, '\\.')} `); if (!lead.test(text)) { say(`its line begins "${text.slice(0, 40)}", not with ${q.kind === 'phase' ? '"Phase" and ' : ''}its number`); return e; }
  const words = h.runs.find((r) => r.t.length >= 4 && (q.name.startsWith(r.t.replace(/\s*…$/, '')) || r.t.includes(q.name))); if (!words) { say(`its name isn't on its line: "${text.slice(0, 80)}"`); return e; }
  const want = q.kind === 'phase' ? 22 : 17; if (Math.abs(words.size - want) > 0.3) say(`its name is ${words.size} px, not ${want}`); if (words.lines > 1) say(`its name takes ${words.lines} lines, not one`); if ((words.cut > 1 || !words.t.includes(q.name)) && !words.dots) say('its name is cut with no "…"'); if (words.right > 391) say('its name runs off the screen'); if (h.box.h > (q.kind === 'phase' ? 90 : 84)) say(`its line is ${h.box.h.toFixed(0)} px high`);
  const after = h.runs.slice(h.runs.indexOf(words) + 1); let rest = after.map((r) => r.t).join(' ').replace(/\s*·\s*/g, ' ').replace(/\s+/g, ' ').replace(/^(M\d+|PR #\d+)\s*/, '').trim(); const told = rest;
  const has = whole ? q.waits : Math.min(q.waits, Number((rest.match(/^(\d+) waits? on you/) || [0, 0])[1])); /* a row that isn't in the list yet can't be counted (J2) */ const w = has ? `${has} ${has === 1 ? 'waits' : 'wait'} on you` : ''; if (w) { if (!rest.startsWith(w)) say(`"${w}" isn't first after its name: "${told}"`); rest = rest.replace(w, '').trim(); const r = after.find((x) => x.t.includes('on you')); const [a, , c] = r ? String(r.color).match(/[\d.]+/g).map(Number) : [0, 0, 0]; if (r && a < c + 50) say(`"${w}" is ${r.color}, not amber`); } else if (/\d+ waits? on you/.test(rest)) say(`it says "${rest.match(/\d+ waits? on you/)[0]}", though ${q.waits || 'nothing'} waits`);
  const state = (rest.match(STATES) || [''])[0]; if (grey && state) say(`it says "${state}" while the page is checked`); if (!grey && q.state && state !== q.state) say(`its state is "${state || 'not given'}", not "${q.state}"`); if (!grey && q.kind === 'phase' && !q.state && /Gate passed|Reached/.test(state)) say(`it says "${state}", which no record does`); rest = rest.replace(STATES, '').trim();
  /* on a second opening today's desk goes on saying "Checking" of a milestone with no event, check or no check: either is let through */ if (!q.own && /^checking$/i.test(rest)) return e; const n = q.kind === 'phase' ? `${q.count} milestone${q.count === 1 ? '' : 's'}` : q.own ? `${q.own} event${q.own === 1 ? '' : 's'}` : 'no events yet'; if (!rest.toLowerCase().startsWith(n)) say(`"${n}" isn't next: "${told}"`); rest = rest.replace(new RegExp(`^${n}`, 'i'), '').trim();
  if (whole && rest !== q.days) say(`its days read "${rest}", not "${q.days}"`); if (!whole && rest) say(`it says "${rest}" before the whole list is in`); if (grey) for (const r of h.runs) if (!/on you/.test(r.t) && r.t !== '·') { const m = String(r.color).match(/[\d.]+/g).map(Number); if (Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) > 24 || m[0] < 60) say(`"${r.t.slice(0, 24)}" is ${r.color} while the page is checked, not grey`); } return e;
}

// ---------- a phone ----------
export async function phone(w, o = {}) {
  const p = await phone0(w, o); await p.context.addInitScript(reader); p.tellSteps = async () => { if (process.env.S049_DESK) await p.context.addInitScript(`window.__s049steps=${JSON.stringify(w.steps)};window.__s049parts=${JSON.stringify(w.parts)}`); }; await p.tellSteps(); (w.told ||= []).push(p); // Each page is a first opening as to the folds, unless `keep`: the phone's own store is put back as it was after the first
  // page, whatever name the folds are kept under.
  const at = p.at; let store = null; const blank = async (f, a) => { const g = await p.context.newPage(); await g.route('**/s049-blank', (r) => r.fulfill({ contentType: 'text/html', body: '<title>-</title>' })); await g.goto(`${w.desk.url}/s049-blank`); const r = await g.evaluate(f, a); await g.close(); return r; };
  p.stored = () => blank(() => Object.fromEntries(Object.entries(localStorage))); p.at = async (hash, { keep = false, ...x } = {}) => { if (store && !keep) { for (const q of p.context.pages()) await q.close(); await blank((o) => { localStorage.clear(); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, store); } const s = more(await at(hash, x), p); if (!store && x.wait !== false) store = await s.x(() => Object.fromEntries(Object.entries(localStorage))); return s; }; return p;
}
function more(s, p) {
  const wait = (ms) => s.page.waitForTimeout(ms); s.heads = () => s.x(() => window.__f.heads()); s.head = (n) => s.x((k) => { const e = window.__f.part(k); return e && window.__f.vis(e) ? window.__f.read(e) : null; }, n); s.bar49 = () => s.x(() => window.__f.bar()); s.due = () => s.x(() => window.__f.due()); s.place = () => s.x(() => window.__f.place()); s.opens = async () => (await s.heads()).filter((h) => h.open).map((h) => h.n);
  // A part's heading tapped by a finger, where it stands, at its round button (`at` 'left') or on its words; twice if the first
  // only chose the milestone, as today. It must be on the screen.
  s.tapHead = async (n, at = 'left') => { const f = () => s.x(([k, a]) => { const e = window.__f.part(k); const c = e && window.__f.control(e); if (!c) return null; const r = c.getBoundingClientRect(); const bar = window.__f.bar(); const top = bar ? bar.box.b : window.__f.due().foot; const y = Math.max(r.y + Math.min(r.height / 2, 26), Math.min(top + 8, r.bottom - 4)); return { x: a === 'left' ? r.x + Math.min(20, r.width / 2) : r.x + Math.min(170, r.width * 0.6), y, clear: y > top, open: window.__f.read(e).open }; }, [n, at]); const a = await f(); assert.ok(a, `the heading of ${n} has no button to fold it by`); assert.ok(a.clear && a.y < 760, `the setting: the heading of ${n} is not on the screen: ${JSON.stringify(a)}`); for (let i = 0; i < 2; i += 1) { await s.page.touchscreen.tap(a.x, (await f()).y); for (let k = 0; k < 20; k += 1) { await wait(50); const b = await f(); if (b && b.open !== a.open) { await s.seen(); return b.open; } } } assert.fail(`the heading of ${n} was tapped twice, and it stayed ${a.open ? 'open' : 'folded'}`); return null; };
  s.set = async (n, open) => { const h = await s.head(n); assert.ok(h, `the setting: no heading of ${n} shows`); if (h.open === open) return; await s.put(`.tl-lv[data-row="${n}"]`); await s.tapHead(n); };
  // The owner's own choice, made by a finger even where the part stands so already.
  s.choose = async (n, open) => { await s.set(n, !open); await s.set(n, open); };
  s.tapFold = async () => { const b = await s.bar49(); assert.ok(b && b.fold, 'no bar with "Fold" under the map'); await s.page.touchscreen.tap(b.fold.box.x + b.fold.box.w / 2, b.fold.box.y + b.fold.box.h / 2); for (let k = 0; k < 30; k += 1) { await wait(50); if (!(await s.bar49())) break; } return s.seen(); };
  // The control of each heading as VoiceOver has it: its role, its name, and whether it is expanded.
  s.tree = async () => { const c = await p.context.newCDPSession(s.page); const { nodes } = await c.send('Accessibility.getFullAXTree'); await c.detach(); return nodes.filter((n) => !n.ignored && n.name).map((n) => ({ role: n.role && n.role.value, name: String(n.name.value || '').replace(/\s+/g, ' ').trim(), expanded: ((n.properties || []).find((q) => q.name === 'expanded') || { value: {} }).value.value, focused: !!((n.properties || []).find((q) => q.name === 'focused') || { value: {} }).value.value })); };
  // To a phase by its own menu.
  s.menu = async (n) => { await s.shown(); await s.page.locator('.tl-pill.phase > summary').tap(); await wait(400); await s.page.locator(`.tl-pill.phase [data-goto="row-${n}"]`).tap(); await wait(900); return s.seen(); };
  s.reopen = async (hash, x = {}) => { await s.page.close(); return p.at(hash, { keep: true, ...x }); }; // the desk opened again on the same phone
  return s;
}
