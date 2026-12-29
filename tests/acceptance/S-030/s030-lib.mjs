// What S-030's checks share: the sample world with its pull requests, what each mark belongs to by the sample's own making,
// and the map read off the screen as it is drawn. Check author, from specs/S-030.md (frozen 2026-12-23) before any work
// exists. Not a test file. README.md, "What the checks look for", says what the page must go on having.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { world as world27, SD, ML, PO, OWNER, P, E, NOW, HOUR, sleep, git, part, not, release } from '../S-027/s027-world.mjs';
import { makeSet, read } from '../S-027/s027-set.mjs';
import { ROOT } from '../S-027/s027-desk.mjs';
import { install } from './s030-standin.mjs';
import { branches, everyPull, pullsFor, maker, deployed, FIRST } from './s030-samples.mjs';

export { SD, ML, PO, OWNER, P, E, NOW, HOUR, sleep, git, part, not, release, maker, deployed, FIRST, ROOT, pullsFor };
export const REPO = `${OWNER}/${SD}`;
export const BUILD = '3'; export const LAUNCH = '4'; // the phases' numbers, by the model's order of phases

// world(t, { more }): S-027's samples, S-030's pull requests over them, and what is true of every mark. `more({ m, sd, gh })`
// adds to them before the desk starts.
export async function world(t, o = {}) {
  let x; const w = await world27(t, { speed: o.speed || 10, ...o, before: (y) => { everyPull(y.gh); x = branches(y); if (o.more) o.more({ ...y, x, m: maker(y.sd, y.gh) }); if (o.before) o.before(y); } });
  w.x = x; const set = await makeSet(w.sd, { pulls: pullsFor(w.gh, SD) }); w.set = set; w.events = eventsOf(read(set.list)); w.truth = truthOf(w.events, x);
  w.ready = () => w.gh.putSet(SD, set, { at: Date.parse(set.at) }); return w;
}
function eventsOf(o) { let best = []; const walk = (y) => { if (!y || typeof y !== 'object') return; if (Array.isArray(y) && y.length > best.length && y[0] && typeof y[0] === 'object' && 'source' in y[0] && 'number' in y[0]) best = y; Object.values(y).forEach(walk); }; walk(o); return best; }
// For each event of a phase: its number, the pull request it belongs to (null: none), and whether it stands on main.
export function truthOf(events, x) {
  const of = new Map(); for (const [n, l] of Object.entries(x.commits)) for (const c of l) of.set(`/commit/${c}`, Number(n)); for (const p of Object.values(x.pulls)) { of.set(`/pull request/${p.number}`, p.number); of.set(`/branch/${p.branch}`, p.number); if (p.merge) of.set(`/merge/${p.merge}`, p.number); } for (const [c, n] of Object.entries(x.inner)) if (n) of.set(`/merge/${c}`, n); of.set('/review/reviews/710/reviewer.md', 710); of.set('/review/reviews/710/critic.md', 710); of.set('/pull request/701', 701);
  const merges = new Set(Object.values(x.pulls).map((p) => p.merge).filter(Boolean).map((c) => `/merge/${c}`)); const inner = new Set(Object.keys(x.inner).map((c) => `/merge/${c}`));
  return events.filter((e) => /^\d+\.\d+\./.test(String(e.number))).map((e) => { const id = e.id.replace(REPO, ''); const pr = of.get(id) || null; return { id, n: String(e.number), phase: String(e.number).split('.')[0], kind: e.kind, title: e.title, at: Date.parse(e.occurred_at) || Date.parse(e.recorded_at), pr, main: merges.has(id) || pr === null, merge: merges.has(id), inner: inner.has(id) }; }).sort((a, b) => a.at - b.at);
}
export const lanesOf = (truth, phase) => { const m = new Map(); for (const e of truth) if (e.phase === phase && e.pr) { if (!m.has(e.pr)) m.set(e.pr, []); m.get(e.pr).push(e); } return m; };

// Model-Lab with no plan, one pull request merged into it, an agent's branch merged inside that.
export function noPlan(r, gh, more = null) { const m = maker(r, gh, ML); m.record(-9, { 'docs/projects/P-001.md': null }, 'Take the plan away', { spec: null }); const a = m.work('work/plain', 0, 2, { say: 'Plain', spec: null, ms: null }); const b = m.work('build/builder/plain-1', 2, 1, { from: a[1], say: 'Plain, an agent', spec: null, ms: null }); const c = m.into('work/plain', a[1], b[0], 4, "Merge branch 'build/builder/plain-1' into work/plain"); const x = m.pull({ number: 801, title: 'Plain sample branch', branch: 'work/plain', tip: c, from: 5, to: 7, how: 'merged', ms: null, spec: null }); if (more) more(m); m.done(); x.inner = { [c]: 801 }; x.commits = [...a, ...b]; return x; }
// The same with three more merged branches of one commit each, and ten of main's own commits before each, so on a narrow
// phone a lane is often wholly out of sight. Their branches' names are longer than their lines.
export function shorts(r, gh) { const numbers = [801]; const x = noPlan(r, gh, (m) => { let h = 8; for (const n of [802, 803, 804]) { for (let i = 0; i < 10; i += 1) { h += 0.5; m.record(h, { [`research/s030-short-${n}-${i}-memo.md`]: `# Sample note ${n} ${i}\n\nA short sample record.\n` }, `Add sample note ${n} ${i + 1}`, { spec: null }); } const c = m.work(`work/short-lane-long-name-${n - 801}`, h + 0.5, 1, { say: `Short ${n - 801}`, spec: null, ms: null }); m.pull({ number: n, title: `Short sample branch ${n - 801}`, branch: `work/short-lane-long-name-${n - 801}`, tip: c[0], from: h + 1, to: h + 1.5, how: 'merged', ms: null, spec: null }); numbers.push(n); h += 2; } }); x.numbers = numbers; return x; }

// ---------- the page ----------
export const SEL = { card: '[data-k="tl-map"]', map: '[data-k="tl-branch-map"]', plan: '[data-k="tl-plan-map"]', mark: '[data-n]' };
const script = (SEL) => {
  const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; const box = (r) => ({ x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom });
  const faint = (e, till) => { let o = 1; for (let x = e; x && x !== till; x = x.parentElement) o *= parseFloat(getComputedStyle(x).opacity || '1'); return o; };
  const strip = (e) => { const c = e.cloneNode(true); for (const t of c.querySelectorAll('title')) t.remove(); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const said = (e) => [e.getAttribute('aria-label'), ...[...e.querySelectorAll('title')].map((t) => t.textContent), e.getAttribute('title')].filter(Boolean).join(' ').replace(/\s+/g, ' ');
  window.__m = {
    shown, box, faint, strip, said,
    // S-028's Needs you bar, found as its own checks find it: a button outside the tab bar and any dialog, by its
    // accessible name ("Needs you, 11 waiting"); on it stands only the number. And how far a tap reaches it.
    bar() { const e = [...document.querySelectorAll('button,[role="button"]')].find((x) => shown(x) && !x.closest('[role="dialog"],nav,summary') && /^(Close )?Needs you\b/.test((x.getAttribute('aria-label') || x.textContent).replace(/\s+/g, ' ').trim())); if (!e) return null; const c = e.getBoundingClientRect(); const [x, y] = [c.x + c.width / 2, c.y + c.height / 2]; const on = (a, z) => { const h = document.elementFromPoint(a, z); return !!h && (h === e || e.contains(h)); }; const far = (dx, dy) => { let k = 0; while (k < 200 && on(x + dx * (k + 1), y + dy * (k + 1))) k += 1; return k; }; return on(x, y) ? { w: far(-1, 0) + far(1, 0) + 1, h: far(0, -1) + far(0, 1) + 1 } : { w: 0, h: 0 }; },
    // The map as drawn, in the map's own pixels: marks, lines (as points along them), names, the ring round the read step's dot (S-049 AC1), and the plan's arrow.
    map(which) {
      const svg = document.querySelector(which === 'plan' ? SEL.plan : SEL.map); if (!shown(svg)) return null; const o = svg.getBoundingClientRect(); const frame = (() => { let f = svg.parentElement; while (f && f.parentElement && getComputedStyle(f).overflowX === 'visible') f = f.parentElement; return f.getBoundingClientRect(); })();
      const rel = (r) => ({ x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height, r: r.right - o.x, b: r.bottom - o.y });
      const marks = [...svg.querySelectorAll(SEL.mark)].map((g) => { const cs = [...g.querySelectorAll('circle')].filter(shown).map((c) => ({ r: c.getBoundingClientRect(), f: getComputedStyle(c).fill, o: faint(c, svg) })).filter((c) => c.r.width > 0 && c.o > 0.02 && c.f !== 'none'); const c = cs.sort((a, b) => a.r.width - b.r.width)[0] || (() => { const e = g.querySelector('circle'); return e ? { r: e.getBoundingClientRect(), f: getComputedStyle(e).fill, o: faint(e, svg) } : null; })(); return c && { n: g.dataset.n, x: c.r.x + c.r.width / 2 - o.x, y: c.r.y + c.r.height / 2 - o.y, w: c.r.width, fill: c.f, o: faint(g, svg), said: said(g) }; }).filter(Boolean);
      const lines = [...svg.querySelectorAll('path,line,polyline')].filter((e) => !e.closest(SEL.mark) && shown(e)).map((e) => { const cs = getComputedStyle(e); if (cs.stroke === 'none' || parseFloat(cs.strokeWidth) <= 0) return null; const k = e.getScreenCTM(); const len = e.getTotalLength(); const pts = []; const step = Math.max(2, len / 4000); for (let d = 0; ; d += step) { const q = e.getPointAtLength(Math.min(d, len)); pts.push([q.x * k.a + q.y * k.c + k.e - o.x, q.x * k.b + q.y * k.d + k.f - o.y]); if (d >= len) break; } return { stroke: cs.stroke, width: parseFloat(cs.strokeWidth) * k.a, o: faint(e, svg) * parseFloat(cs.strokeOpacity || '1'), dash: cs.strokeDasharray, pts }; }).filter(Boolean);
      const names = [...svg.querySelectorAll('text')].filter((e) => !e.closest(SEL.mark)).map((e) => ({ t: strip(e), said: said(e), box: rel(e.getBoundingClientRect()), seen: shown(e) && faint(e, svg) > 0.05 && e.getBoundingClientRect().width > 0, parts: [...e.childNodes].filter((c) => c.nodeName.toLowerCase() !== 'title' && c.textContent.trim()).map((c) => ({ t: c.textContent.replace(/\s+/g, ' '), fill: getComputedStyle(c.nodeType === 3 ? e : c).fill })) }));
      const blue = [...svg.querySelectorAll('path,polygon')].filter((e) => shown(e) && !e.closest(SEL.mark)).map((e) => ({ e, f: (getComputedStyle(e).fill.match(/[\d.]+/g) || []).map(Number), r: e.getBoundingClientRect() })).filter((a) => a.f.length >= 3 && a.f[2] > a.f[0] + 60 && a.r.width > 0 && a.r.width < 30 && a.r.height < 30);
      const arrow = blue.map(({ e, r }) => { const k = e.getScreenCTM().inverse(); const at = (px, py) => { const q = new DOMPoint(px, py).matrixTransform(k); const s = svg.createSVGPoint(); s.x = q.x; s.y = q.y; return e.isPointInFill(s); }; const wide = (py) => { let n = 0; for (let i = 0; i <= 40; i += 1) if (at(r.x + (r.width * i) / 40, py)) n += 1; return n; }; const top = wide(r.y + r.height * 0.2); const foot = wide(r.y + r.height * 0.8); return { ...rel(r), up: foot > top, seen: faint(e, svg) > 0.3 && r.x >= frame.x - 1 && r.right <= frame.right + 1 }; });
      const ring = [...svg.querySelectorAll('[data-k="tl-ring"]')].flatMap((e) => { const l = [e, ...e.querySelectorAll('*')].filter((x) => shown(x) && x.getScreenCTM && getComputedStyle(x).stroke !== 'none' && parseFloat(getComputedStyle(x).strokeWidth) > 0); if (!l.length) return []; const b = l.map((x) => { const r = x.getBoundingClientRect(); const h = (parseFloat(getComputedStyle(x).strokeWidth) * x.getScreenCTM().a) / 2; return [r.x - h, r.y - h, r.right + h, r.bottom + h]; }); const [x, y, r, d] = [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1])), Math.max(...b.map((q) => q[2])), Math.max(...b.map((q) => q[3]))]; return [{ ...rel({ x, y, width: r - x, height: d - y, right: r, bottom: d }), seen: l.some((q) => faint(q, svg) > 0.3) && x >= frame.x - 1 && r <= frame.right + 1 }]; });
      // The top row's buttons, which S-031 lays over the map: how far down they reach, and whether they show just now.
      const tops = [...document.querySelectorAll('.tl-pill > summary, [data-k="tl-bell"]')].filter((e) => e.getClientRects().length); const row = tops.length ? { b: Math.max(...tops.map((e) => e.getBoundingClientRect().bottom)) - o.y, on: tops.some((e) => shown(e) && faint(e) > 0.02) } : null;
      return { row, w: o.width, h: o.height, view: { a: frame.x - o.x, b: frame.right - o.x }, at: { x: o.x, y: o.y }, marks, lines, names, arrow, ring };
    },
    // A lane's name as its inks: each piece of the text with its colour, how solid it is, and where that piece stands (the whole name, where the browser doesn't say).
    inks() { const svg = document.querySelector(SEL.map); const o = svg.getBoundingClientRect(); return [...svg.querySelectorAll('text')].filter((e) => !e.closest(SEL.mark) && shown(e) && /#\d/.test(strip(e))).flatMap((e) => { const own = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const l = []; while (own.nextNode()) { const t = own.currentNode; const x = t.parentElement; if (x.closest('title') || !t.textContent.trim()) continue; const cs = getComputedStyle(x); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const range = document.createRange(); range.selectNodeContents(t); const mine = range.getBoundingClientRect(); const r = mine.width > 0 && mine.height > 0 ? mine : e.getBoundingClientRect(); l.push({ t: t.textContent, fill: cs.fill, o: faint(x, svg) * parseFloat(cs.fillOpacity || '1') * Number((cs.fill.match(/[\d.]+/g) || [])[3] ?? 1), box: { x: r.x - o.x, y: r.y - o.y, r: r.right - o.x, b: r.bottom - o.y } }); } return l; }).filter((k) => k.o > 0.05); },
    // Hides the names' letters and leaves what they are drawn on: their casing (S-031 AC4), which is the letters' own outline.
    hideNames(on) { for (const e of document.querySelectorAll(`${SEL.map} text, ${SEL.map} text *`)) if (!e.closest(SEL.mark)) { if (on) e.style.setProperty('fill-opacity', '0', 'important'); else e.style.removeProperty('fill-opacity'); } },
    // How wide a name's title would be with these words, in its own letters.
    wide(t, words) { const e = [...document.querySelectorAll(`${SEL.map} text`)].find((x) => strip(x) === t); const n = [...e.childNodes].find((c) => c.nodeName.toLowerCase() !== 'title' && c.textContent.trim()); const cs = getComputedStyle(n.nodeType === 3 ? e : n); const c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return c.measureText(words).width; },
    // The pointer's own line, and how far it stands from the middle of the list's window: from the card's foot to the tab bar's top.
    pointer() { const y = (e) => { const q = Element.prototype.getBoundingClientRect.call(e); /* the stand-in answers otherwise for some */ return [q.y, q.bottom, q.y + q.height / 2]; }; const p = y([...document.querySelectorAll('.tl-centre')].find((e) => e.getClientRects().length))[2]; const foot = y(document.querySelector('[data-k="tl-map"]'))[1]; const tab = y([...document.querySelectorAll('nav')].find((e) => e.getAttribute('aria-label') === 'Tabs'))[0]; return { y: p, off: p - (foot + tab) / 2 }; },
    centre() { const c = document.querySelector('.is-centre'); const r = c && c.closest('[data-row]'); return c ? { n: (r || c).dataset.row || null, y: (r || c).getBoundingClientRect().y } : null; },
  };
};
export async function phone(w, o = {}) {
  const p = await w.phone(o); await p.context.addInitScript(script, SEL); if (process.env.S030_DESK) await install(p.context, told(w)); const open = p.open; p.open = async (hash = P(SD), { size = null, dark = false, css = null } = {}) => { const s = await open('#/t/'); if (size) await s.page.setViewportSize(size); if (dark) await s.page.emulateMedia({ colorScheme: 'dark' }); if (css) await s.page.addStyleTag({ content: css }); await s.go(hash); return add(s); }; return p;
}
// What the stand-in is told (s030-standin.mjs): each mark's pull request, by the sample's making.
function told(w) {
  const x = w.x; const merged = new Set(Object.values(x.pulls).map((p) => p.merge)); const truth = Object.fromEntries(w.truth.map((e) => { const sha = e.id.split('/').pop(); return [e.id, { pr: e.pr, inner: e.inner, none: sha === x.main.none, both: sha === x.main.both, hand: e.inner && !e.pr, review: e.kind === 'review' && e.pr === 710, merge: merged.has(sha) }]; }));
  const pulls = Object.fromEntries([...Object.values(x.pulls).map((p) => ({ number: p.number, title: p.title, branch: p.branch, word: { open: 'open', draft: 'draft', closed: 'closed' }[p.how] || '', sprint: p.number === 710 ? '3.2.1' : p.sprint || null })), { number: 701, title: 'Sample pull request: change the sample', branch: 'build/builder/sample', word: 'open', sprint: null }].map((p) => [p.number, p]));
  if (x.late) { truth[`/check/status-${x.late.status.id}`] = { pr: x.late.status.of, status: true }; truth[`/deploy/deployment-${x.late.deploy.id}`] = { pr: null, deploy: x.late.deploy.of }; }
  return { which: process.env.S030_DESK, truth, pulls, none: 2, inner: w.plain || {} };
}
// Pull requests opened while the page stands, told to the stand-in before the desk can read them. The real desk is told nothing.
export async function tell(s, list) {
  if (process.env.S030_DESK) await s.x((l) => { for (const p of l) { window.__s030.pulls[p.number] = { number: p.number, title: p.title, branch: p.branch, word: 'open', sprint: null }; for (const id of [`/pull request/${p.number}`, `/branch/${p.branch}`, ...p.commits.map((c) => `/commit/${c}`)]) window.__s030.truth[id] = { pr: p.number }; } }, list);
}
// A map standing still: five equal readings with nothing in its card on the way to anywhere. Its names are placed for where it
// is going at once, and a busy machine starts the slide late. A pulse without an end is no slide; the readings would show one.
// It gives up only when both the 15 seconds and the 40 looks are over: a machine that gives a look every few seconds is slow,
// not the map restless. A map that never gives five equal looks is never still, however long that took.
export async function standing({ look, wait, now = Date.now, ms = 15000, looks = 40 }) {
  let was = null; let same = 0; let plan = 0; let none = 0; const end = now() + ms;
  for (let n = 0; n < looks || now() < end; n += 1) { const o = await look(); same = o.key && o.key === was && !o.slides ? same + 1 : 0; was = o.key; plan = o.plan ? plan + 1 : 0; none = o.key ? 0 : none + 1; if (same >= 4) return o.m; if (plan >= 5) return null; await wait(); }
  assert.ok(none >= 5, `the map never stood still in ${ms / 1000} seconds and ${looks} looks`); return null;
}
function add(s) {
  s.x = (f, a) => s.page.evaluate(f, a); s.map = (which) => s.x((k) => window.__m.map(k), which);
  // The page at one event, its map drawn and still.
  s.atEvent = async (id) => { await s.go(E(SD, REPO + id)); await s.listed(60000); return s.stillMap(); };
  // The branches' map standing still (`standing`, above). It waits for that map, also while the card shows the plan's: the page
  // may be on its way to a row of the list. `orPlan`: only for a check that goes on without it where the pointer is in the plan:
  // null, once the plan's own map has shown for five looks.
  s.stillMap = ({ orPlan = false } = {}) => standing({ wait: () => s.page.waitForTimeout(100), look: async () => { const m = await s.map(); const o = await s.x(() => { const c = document.querySelector('[data-k="tl-map"]'); const plan = document.querySelector('[data-k="tl-plan-map"]'); return { slides: c ? c.getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished' && a.playState !== 'idle' && Number.isFinite(a.effect.getComputedTiming().endTime)).length : 0, plan: window.__m.shown(plan) && !!document.querySelector('[data-k="tl-ahead"] .is-centre') }; }); return { m, key: m && JSON.stringify([m.w, m.h, m.view, m.marks.length, m.names.map((y) => [y.t, y.box.x]), m.arrow, m.ring]), slides: o.slides, plan: orPlan && !m && o.plan }; } });
  // The row at the pointer; a page drawn anew marks it a moment later.
  s.pointed = async () => { let c = null; for (const end = Date.now() + 8000; Date.now() < end && !c;) { c = await s.x(() => window.__m.centre()); if (!c) await s.page.waitForTimeout(100); } assert.ok(c, `no row at the pointer: ${c ? '' : await s.x(() => `${document.querySelectorAll('.is-centre').length} marked, ${(document.querySelector('.is-centre') || {}).outerHTML || ''}`.slice(0, 200) + ` ${scrollY} of ${document.documentElement.scrollHeight}, ${document.querySelectorAll('[data-event]').length} rows, ${document.visibilityState}`)}`); return c; };
  // Every milestone open and every earlier row asked for, so the whole list is there to read.
  s.unfoldAll = async () => { for (let i = 0; i < 12; i += 1) { const n = await s.x(() => { let k = 0; for (const d of document.querySelectorAll('[data-k="tl-list"] details:not([open])')) { d.open = true; k += 1; } const b = [...document.querySelectorAll('[data-k="tl-list"] button')].find((e) => window.__m.shown(e) && /earlier/i.test(e.textContent)); if (b) { b.click(); k += 1; } return k; }); if (!n) break; await s.page.waitForTimeout(200); } };
  s.press = (sel, i = 0) => s.x(([q, n]) => { const e = [...document.querySelectorAll(q)].filter(window.__m.shown)[n]; if (!e) throw new Error(`nothing to press at ${q}`); e.click(); }, [sel, i]);
  return s;
}

// ---------- reading the map ----------
const near = (a, b, d = 1.5) => Math.abs(a - b) <= d;
// Main's line: the solid line that lies lowest and runs widest.
export const mainOf = (m) => m.lines.filter((l) => flatRun(l)).map((l) => ({ l, ...flatRun(l) })).sort((a, b) => b.y - a.y || (b.b - b.a) - (a.b - a.a))[0];
// The longest level stretch of a line: { y, a, b }.
export function flatRun(l) { let best = null; let i = 0; while (i < l.pts.length) { let j = i; while (j + 1 < l.pts.length && near(l.pts[j + 1][1], l.pts[i][1], 0.4)) j += 1; const a = Math.min(l.pts[i][0], l.pts[j][0]); const b = Math.max(l.pts[i][0], l.pts[j][0]); if (!best || b - a > best.b - best.a) best = { y: l.pts[i][1], a, b }; i = j + 1; } return best; }
// Whether some line passes through a point.
export const through = (m, x, y, d = 1.6) => m.lines.some((l) => l.o > 0.05 && l.pts.some((p, i) => (Math.abs(p[0] - x) <= d && Math.abs(p[1] - y) <= d) || (i && Math.min(p[0], l.pts[i - 1][0]) <= x && Math.max(p[0], l.pts[i - 1][0]) >= x && Math.abs(p[1] + ((l.pts[i - 1][1] - p[1]) * (x - p[0])) / ((l.pts[i - 1][0] - p[0]) || 1) - y) <= d)));
export const label = (m, pr) => m.names.filter((n) => new RegExp(`#${pr}(?!\\d)`).test(`${n.t} ${n.said}`));

// Whether a name stands by its lane, which runs at `y`: its foot within 16 px. The top lane's alone, where that lane runs
// behind the top row's buttons, may end up to 22 px under its line (S-031 AC4, L-0179).
export const byLane = (m, box, y) => near(box.b, y, 16) || (!!m.row && y - 4 < m.row.b && y < Math.min(...rowsOf(m)) + 2 && box.b > y && box.b - y <= 22.2);
// J1's whole question of one phase's map, against what is true of it. `inner: 'main'`: the inner merges are not placed yet.
export function wrongs(m, truth, phase, { inner = 'lane' } = {}) {
  const errs = []; const mine = truth.filter((e) => e.phase === phase); const by = new Map(m.marks.map((k) => [k.n, k])); const main = mainOf(m); if (!main) return ['no line of main']; const yOf = new Map(); const what = (e) => `${e.kind} ${e.n} "${e.title}"`;
  const drawn = mine.filter((e) => by.has(e.n)); if (!drawn.length) return ['no mark of the phase is on the map'];
  for (const e of drawn) { const k = by.get(e.n); const onMain = near(k.y, main.y, 2); const held = e.inner && inner === 'main'; if (e.main || held) { if (!onMain) errs.push(`${what(e)} stands ${(main.y - k.y).toFixed(0)} px above main, not on it`); continue; } if (onMain) { errs.push(`${what(e)}, of #${e.pr}, stands on main`); continue; } if (!yOf.has(e.pr)) yOf.set(e.pr, k.y); if (!near(k.y, yOf.get(e.pr))) errs.push(`${what(e)}, of #${e.pr}, stands on another line than that pull request's first mark`); }
  // each pull request one lane from its first mark to its last, its merge reached by a curve, and none on another's line
  const spans = []; for (const [pr, es] of lanesOf(mine, phase)) {
    const ks = es.filter((e) => by.has(e.n) && !(e.inner && inner === 'main')); if (!ks.length) continue; const y = yOf.get(pr); if (y === undefined) { if (ks.some((e) => !e.merge)) { errs.push(`#${pr} has no lane: its ${ks.length} marks all stand on main`); continue; } // its merge alone is here, on main: a lane under its own name that comes down to main at that merge, of whatever length
      const names = label(m, pr); const k = by.get(ks[0].n); const own = m.lines.filter((l) => l.o > 0.05 && l.pts.some((p) => near(p[0], k.x, 3) && near(p[1], main.y, 2)) && main.y - Math.min(...l.pts.map((p) => p[1])) > 20); if (names.length !== 1) errs.push(`#${pr}, whose only mark here is its merge, is named ${names.length} times on the map`); if (!own.length) errs.push(`#${pr}, whose only mark here is its merge, has no lane that comes down to main there`); else if (names.length === 1 && names[0].seen && !own.some((l) => byLane(m, names[0].box, Math.min(...l.pts.map((p) => p[1]))))) errs.push(`#${pr}'s name does not stand by its lane`); continue; }
    const xs = ks.map((e) => by.get(e.n).x); const a = Math.min(...xs); const own = ks.filter((e) => !e.merge).map((e) => by.get(e.n).x); const b = Math.max(...own); const merges = ks.filter((e) => e.merge).map((e) => by.get(e.n)); for (let x = a; x <= b; x += 3) if (!through(m, x, y)) { errs.push(`#${pr}'s lane breaks at ${x.toFixed(0)}, between its first mark at ${a.toFixed(0)} and its last at ${b.toFixed(0)}`); break; }
    for (const k of merges) { const c = m.lines.some((l) => l.pts.some((p) => near(p[0], k.x, 3) && near(p[1], main.y, 2)) && l.pts.some((p) => near(p[1], y, 1) && p[0] <= k.x + 1 && p[0] > k.x - 200) && l.pts.length > 3 && Math.max(...l.pts.map((p) => p[1])) - Math.min(...l.pts.map((p) => p[1])) > 20); if (!c) errs.push(`#${pr}'s lane does not curve down to its merge on main at ${k.x.toFixed(0)}`); }
    const down = m.lines.some((l) => { const i = l.pts.findIndex((p) => near(p[1], y, 1) && p[0] >= b - 1 && p[0] < b + 12); return i >= 0 && l.pts.some((p) => near(p[1], main.y, 2) && p[0] > l.pts[i][0] + 1 && p[0] < b + 60); }); if (!merges.length && down) errs.push(`#${pr} was not merged here, yet its lane comes down to main`);
    spans.push({ pr, y, a, b: Math.max(b, ...merges.map((k) => k.x - 4)) });
    const names = label(m, pr); if (names.length !== 1) errs.push(`#${pr} is named ${names.length} times on the map`); else if (!byLane(m, names[0].box, y) && names[0].seen) errs.push(`#${pr}'s name stands ${(y - names[0].box.b).toFixed(0)} px from its lane`);
  }
  for (const p of spans) for (const q of spans) if (p.pr < q.pr && near(p.y, q.y, 6) && p.a <= q.b && q.a <= p.b) errs.push(`#${p.pr} and #${q.pr} run on one line at the same time`);
  return errs;
}
export const rowsOf = (m) => { const y0 = mainOf(m).y; return [...new Set(m.marks.map((k) => Math.round(k.y)).filter((y) => y < y0 - 5))].sort((a, b) => b - a); };

// ---------- colours and pixels ----------
export function png(buf) {
  let i = 8; let w; let h; let ch; const id = []; while (i < buf.length) { const n = buf.readUInt32BE(i); const t = buf.toString('latin1', i + 4, i + 8); const d = buf.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ch = d[9] === 6 ? 4 : 3; } if (t === 'IDAT') id.push(d); i += 12 + n; }
  const raw = zlib.inflateSync(Buffer.concat(id)); const row = w * ch; const px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y += 1) { const f = raw[y * (row + 1)]; for (let x = 0; x < row; x += 1) { const v = raw[y * (row + 1) + 1 + x]; const a = x >= ch ? px[y * row + x - ch] : 0; const b = y ? px[(y - 1) * row + x] : 0; const c = x >= ch && y ? px[(y - 1) * row + x - ch] : 0; let p = 0; if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1; else if (f === 4) { const q = a + b - c; const pa = Math.abs(q - a); const pb = Math.abs(q - b); const pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } px[y * row + x] = (v + p) & 255; } }
  return { w, h, at: (x, y) => { const k = (Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * ch; return [px[k], px[k + 1], px[k + 2]]; } };
}
export const hex = (s) => { const x = s.replace('#', ''); return [0, 2, 4].map((k) => parseInt(x.slice(k, k + 2), 16)); };
export const rgb = (s) => String(s).match(/[\d.]+/g).map(Number);
export const far = (a, b) => Math.max(...[0, 1, 2].map((k) => Math.abs(a[k] - b[k])));
const lum = (c) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const token = (n, dark) => { const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/library/tokens.json'), 'utf8')).color.tokens.find((x) => x.name === n); return hex(t.value[dark ? 'dark' : 'light']); };
export { hues };
const hues = (c) => Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)); // how far from grey a colour is
