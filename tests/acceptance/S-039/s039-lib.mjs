// What S-039's checks share: two phones on one desk, one opened before there is a ready-made list and one from it, so that
// one push reaches both; and what each page drew, at every drawing and in every picture, with the moment it was told of
// that push. On S-031's phone, S-030's sample pull requests and S-027's desk and GitHub. Check author, from specs/S-039.md
// (frozen 2026-12-27), before any work exists. Not a test file. README.md says how the times are counted.
import { world as world31, phone as phone31, SD, ML, PO, PF, OWNER, P, EV, REPO, NOW, HOUR, sleep, mid } from '../S-031/s031-lib.mjs';
import { fileRead } from '../S-028/s028-lib.mjs';
import { append } from '../S-027/s027-projects.mjs';
import { install } from './s039-standin.mjs';
export { SD, ML, PO, PF, OWNER, P, EV, REPO, NOW, HOUR, sleep, mid, fileRead };

// What GitHub is asked for once main has moved: the comparison, the commits, the records and the pull requests.
export const HELD = (e) => e.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(e.url);
// S-027 AC1's times at GitHub, for Service-Desk, while `gh.slow` is set.
const delay = (u) => (/\/graphql$/.test(u) ? 600 : /\/git\/trees\//.test(u) ? 400 : 200);
export async function world(t, { more = null, ...o } = {}) {
  return world31(t, { ...o, more: async (y) => {
    if (more) { await more(y); y.m.done(); }
    const plain = y.gh.fetch; y.gh.fetch = async (input, init, call) => { const u = String(input && input.url ? input.url : input); if (y.gh.slow && (u.includes(`/${OWNER}/${SD}/`) || (/\/graphql$/.test(u) && String((init || {}).body || '').includes(SD)))) await sleep(delay(u)); return plain(input, init, call); };
  } });
}

// ---------- on the page ----------
const recorder = () => {
  const R = window.__s039 = { draws: [], pics: [], calls: [], fades: [], told: {}, needles: [], words: 0, seen: 0, on: false, rule: null, late: 0, builds: [], echo: null, echoes: {}, hold: 0, built: [], want: new Set(), came: new Set() };
  const C = () => window.__s027; const all = (q, r = document) => [...r.querySelectorAll(q)]; const LIST = '[data-k="tl-list"]';
  R.key = (e) => e.dataset.event || (e.dataset.ahk ? `ahead ${e.dataset.ahk}` : e.dataset.row ? `row ${e.dataset.row}` : String(e.className));
  R.el = (k) => all(`${LIST} [data-event],${LIST} [data-ahk],${LIST} [data-row]`).find((e) => R.key(e) === k) || null;
  const marked = () => all(`${LIST} .is-centre`);
  // What the card says of its reading, from its text alone: to ask the browser how it looks here would begin the fades a check looks for.
  const said = () => { const c = document.querySelector('[data-k="tl-map"]'); if (!c) return null; const l = new Set(); const v = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let x = v.nextNode(); x; x = v.nextNode()) { const s = x.textContent.replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim(); if (/Checking |As of |checking for|connection|Can't /.test(s)) l.add(s); } return [...l].join(' | '); };
  // Every drawing, as soon as the page's own code is done with it: before any picture, and before what the page does later.
  let last = '';
  new MutationObserver((l) => {
    const p = document.querySelector('[data-k="tl-page"]'); if (!p) return; const list = p.querySelector(LIST);
    if (l.some((m) => p.contains(m.target) && (m.type === 'characterData' || [...m.addedNodes].some((x) => x.nodeType === 3)))) R.words += 1; // words changed in place
    const o = { project: p.dataset.project, grey: p.classList.contains('reading'), said: said(), rows: all(`${LIST} [data-event]`).length, marks: marked().map(R.key), kept: R.keep ? !!R.el(R.keep) : null };
    const k = JSON.stringify(o); if (k === last) return; last = k; R.draws.push({ ...o, came: R.came.size, pushed: R.needles.filter((x) => all(`${LIST} [data-event]`).some((e) => e.dataset.event.includes(x))), real: C().real(), t: C().now() });
  }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  // A mark that goes out and comes in again fades, even where no picture falls between.
  addEventListener('transitionrun', (e) => { if (/^background/.test(e.propertyName) && e.target.matches && e.target.matches(`${LIST} [data-row],${LIST} [data-ahk]`)) R.fades.push({ k: R.key(e.target), real: C().real(), t: C().now() }); }, true);
  // Every picture, just after it is drawn; one entry for each that differs from the one before.
  let was = ''; const port = new MessageChannel(); const n = (v) => Math.round(v * 2) / 2;
  const picture = () => {
    const B = window.__b; const list = document.querySelector(LIST); if (!list || !B) return null; const l = B.line_(); const m = marked(); const card = B.card(); const map = B.map(); const c = m[0] ? getComputedStyle(m[0]) : null; const bar = all('nav').find((e) => e.getAttribute('aria-label') === 'Tabs');
    const foot = bar ? bar.getBoundingClientRect().y : innerHeight; const top = card ? card.getBoundingClientRect().bottom : 0; const rows = {}; for (const e of all('[data-event]', list)) { const r = e.getBoundingClientRect(); if (r.height && r.bottom > top && r.y < foot) rows[R.key(e)] = n(r.y); }
    const cr = card && card.getBoundingClientRect(); const kept = R.keep && R.el(R.keep);
    return { zoom: Math.round(visualViewport.scale * 1000) / 1000, grey: document.querySelector('[data-k="tl-page"]').classList.contains('reading'), line: l ? l.t : null, marks: m.map(R.key), ink: c ? `${c.backgroundColor}|${c.outlineStyle === 'none' ? 'no ring' : `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`}` : null,
      y: kept ? n(kept.getBoundingClientRect().y) : null, rows, card: cr ? [n(cr.y), n(cr.height)] : null, map: map ? map.querySelectorAll('[data-n]').length : 0, folds: all('details', list).filter((d) => d.open).map((d) => d.dataset.row || d.dataset.k || d.className) };
  };
  port.port1.onmessage = () => { if (!R.on) return; const o = picture(); if (!o) return; R.seen += 1; const k = JSON.stringify(o); if (k === was) return; was = k; R.pics.push({ ...o, real: C().real(), t: C().now() }); };
  const each = () => { if (R.on) port.port2.postMessage(0); requestAnimationFrame(each); }; requestAnimationFrame(each);
  // `keep`: the row that must stay marked. From now on every picture is kept.
  R.begin = (keep) => { R.keep = keep || null; R.on = true; R.words = R.seen = 0; was = ''; last = ''; };
  R.now = () => ({ real: C().real(), t: C().now() });
  // Every call for Service-Desk, and the first answer that holds each of `needles`: the moment the page is told of it.
  const send = window.fetch; const open = () => R.calls.filter((e) => e.back === null && !e.lost).length;
  const tell = (x) => { for (const k of R.needles) if (!R.told[k] && x.includes(k)) R.told[k] = R.now(); if (R.rule && R.told[R.rule.needle]) R.rule = null; else if (R.rule && !open()) C().pace(R.rule.fast); };
  window.fetch = function (u, i) {
    const path = String(u && u.url ? u.url : u); const kind = (path.match(/\/api\/(poll|blobs)\b/) || [])[1]; let b = null; try { b = kind && i && JSON.parse(i.body); } catch { /* none of ours */ }
    // Another project's check that ends just after the page is told of the push: the page is drawn then, whoever asked.
    if (kind === 'poll' && b && R.echo && /Model-Lab$/.test(String(b.project))) {
      const needle = R.echo; const from = C().now(); return send.apply(this, arguments).then(async (r) => { while (R.echo === needle && C().now() - from < 25000 && !(R.told[needle] && C().now() - R.told[needle].t >= 200)) await new Promise((k) => { window.setTimeout(k, 20); }); if (R.told[needle] && !R.echoes[needle]) R.echoes[needle] = R.now(); return r; });
    }
    if (!b || !/Service-Desk$/.test(String(b.project))) return send.apply(this, arguments);
    const e = { kind, real: C().real(), t: C().now(), back: null, gone: null, status: null, lost: false, branches: Array.isArray(b.page) && b.page.some((x) => x && x.k === 'branches'), knows: [] }; R.calls.push(e); if (R.rule) C().pace(R.rule.slow);
    const lost = (x) => { if (!e.lost) { e.lost = true; e.gone = C().real(); if (R.rule && !open()) C().pace(R.rule.fast); } throw x; };
    return send.apply(this, arguments).then(async (r) => {
      const x = await r.clone().text(); const wait = kind === 'blobs' ? e.t + R.late - C().now() : 0; if (wait > 0) await new Promise((k) => { window.setTimeout(k, wait); });
      e.back = C().real(); e.status = r.status; e.knows = R.needles.filter((k) => x.includes(k)); tell(x); return r;
    }).catch(lost);
  };
  // `came`: the lists handed to the page, counted as each arrives and before the page's own code hears of it. `built`, below, is
  // stamped once the page has done with it, so after the drawing it led to: it is for waiting, never for judging that drawing.
  { const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener('message', (e) => { if (e.data && R.want.has(e.data.id)) R.came.add(e.data.id); }); } }; }
  // Every list the page has its worker build of this project, when it was asked for and when it was there; `hold`: ms a build waits first.
  const post = Worker.prototype.postMessage; Worker.prototype.postMessage = function (m, ...a) { let ours = false; try { ours = m.input.projects.some((x) => Object.values(x).some((v) => typeof v === 'string' && /Service-Desk$/.test(v))); } catch { /* no build */ } if (!ours) return post.call(this, m, ...a); R.builds.push(R.now()); R.want.add(m.id); this.addEventListener('message', (e) => { if (e.data && e.data.id === m.id) R.built.push(R.now()); }); if (!R.hold) return post.call(this, m, ...a); window.setTimeout(() => post.call(this, m, ...a), R.hold); return undefined; };
  // The page's clock at `fast` until it is told of `needle`, but at `slow` while any question of its is out, and at `slow`
  // from the question that tells it on: so no answer is given up for the clock's sake, and what follows is timed.
  // `echo`: with the drawing another project's check brings, a fifth of a second after.
  R.run = (fast, slow, needle, echo) => { R.echo = echo ? needle : null; R.needles.push(needle); R.rule = { fast, slow, needle }; C().pace(open() ? slow : fast); };
  R.brief = () => ({ told: R.told, draws: R.draws.filter((d) => d.rows > 0).map(({ grey, real, t }) => ({ grey, real, t })), builds: R.builds.length, built: R.built.length, out: open(), rounds: R.calls.filter((e) => e.branches && e.back !== null).map((e) => ({ real: e.back, t: e.t, knows: e.knows })) });
  R.all = () => ({ draws: R.draws, pics: R.pics, calls: R.calls, fades: R.fades, told: R.told, echoes: R.echoes, words: R.words, seen: R.seen, builds: R.builds, built: R.built, want: R.want.size });
};
export async function phone(w, o = {}) {
  const p = await phone31(w, { kept: false, ...o }); await p.context.addInitScript(recorder); await install(p.context);
  const at = p.at; p.at = async (...a) => more(await at(...a)); return p;
}
function more(s) {
  return Object.assign(s, {
    all: () => s.x(() => window.__s039.all()), brief: () => s.x(() => window.__s039.brief()), clockNow: () => s.x(() => window.__s039.now()),
    run: (fast, slow, needle, echo = false) => s.x(([a, b, c, d]) => window.__s039.run(a, b, c, d), [fast, slow, needle, echo]), slowBuild: (ms) => s.x((n) => { window.__s039.hold = n; }, ms), late: (ms) => s.x((n) => { window.__s039.late = n; }, ms), hear: (needle) => s.x((n) => window.__s039.needles.push(n), needle),
    marks: () => s.x(() => [...document.querySelectorAll('[data-k="tl-list"] .is-centre')].map(window.__s039.key)),
    // Watches from here, with the row at the pointer as it stands; gives that row and the moment.
    async begin() { const k = (await s.marks())[0] || null; const at = await s.x((x) => { window.__s039.begin(x); return window.__s039.now(); }, k); await s.page.waitForTimeout(150); return { keep: k, ...at }; },
    // A row brought to the pointer by the owner's own scroll, and left there.
    async put(k) {
      if (!(await s.x((x) => { const e = window.__s039.el(x); return !!e && e.getClientRects().length > 0; }, k))) { await s.unfold(); await s.unfoldAll(); }
      for (let i = 0; i < 8; i += 1) { const d = await s.x((x) => { const e = window.__s039.el(x); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { d: r.y + Math.min(r.height / 2, 30) - window.__b.pointer(), y: scrollY }; }, k); if (!d) throw new Error(`the setting: no row ${k} to bring to the pointer`); if (Math.abs(d.d) < 3) break; await s.to(Math.max(0, d.y + d.d)); }
      await s.rest(); await s.page.waitForTimeout(400); const m = await s.marks(); if (m.length !== 1 || m[0] !== k) throw new Error(`the setting: brought to the pointer, ${k} is not the marked row: ${m.join(', ') || 'none is'}`);
    },
    // A finger's scroll up the list, and the page at rest again.
    async away(k, dy = -420) { for (const d of [dy, -2 * dy]) { await s.drag(d, 20); await s.rest(); await s.page.waitForTimeout(400); const m = await s.marks(); if (m.length === 1 && m[0] !== k) return m[0]; } throw new Error('the setting: scrolled away, the same row is at the pointer'); },
  });
}
// A page on a phone of its own, whose first opening it is. The browser now and then opens one zoomed in, as after a pinch
// (tests/acceptance/S-035/README.md): such a one is thrown away with its phone before anything is judged, five at most. Every
// picture notes the zoom as well, and one that isn't 1 is "the setting".
export async function fresh(w, hash = P(SD)) {
  for (let k = 1; ; k += 1) { const s = await (await phone(w)).at(hash); await s.page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } }); const zoom = await s.x(() => window.visualViewport.scale); if (Math.abs(zoom - 1) < 0.001) return s; await s.ph.context.close(); if (k === 5 || zoom < 1) throw new Error(`the setting: the page came up zoomed ${zoom.toFixed(2)} times`); }
}
// S-027 AC1's normal signal, and its times at GitHub.
export async function normal(w, ...pages) { for (const s of pages) { const c = await s.ph.context.newCDPSession(s.page); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 9e6 / 8 }); } w.gh.slow = true; }
// Two pages of Service-Desk on one desk: `a` read by itself, `b` opened from a ready-made list, both confirmed.
export async function pair(w, { hash = null } = {}) {
  const a = await fresh(w); const n = w.desk.calls.length; w.ready(); const b = await fresh(w);
  const sets = (l) => l.some((c) => c.path === '/api/ready' && c.status === 200); const s = (await b.frames()).some((f) => f.asOf); if (!sets(w.desk.calls.slice(n)) || sets(w.desk.calls.slice(0, n)) || !s) throw new Error('the setting: the first page had a ready-made list, or the second had none');
  if (hash) for (const x of [a, b]) { await x.go(hash); await x.rest(); }
  return { a, b, both: (f) => Promise.all([f(a), f(b)]) };
}
// One push of one record. `named`: its commit names the milestone too, so its step stands in that milestone's fold, not above them all.
// One more commit on a branch that is there already; main stands still.
export const moveBranch = (w, branch) => { const [sha] = append(w.samples[SD].dir, [{ branch, at: w.now() - 60000, message: 'Go on with a later branch', files: { 'src/later-still.txt': 'later still\n' } }]); w.gh.move(SD); return sha; };
export const memo = (w, words, ms = 'M2', named = false) => w.commit(SD, { [`research/s039-${words.replace(/\W+/g, '-').toLowerCase()}.md`]: `# ${words}\n\nMilestone: ${ms}\n\nA later sample.\n` }, `Add ${words}${named ? `\n\nMilestone: ${ms}` : ''}`);

// ---------- what was drawn ----------
// Each time the page greyed since `from`: when, and when it went; `to` null while it stands.
export function greys(r, from) {
  const out = []; let now = null; for (const d of r.draws) { if (d.rows === 0) continue; if (d.grey && !now && d.real >= from) out.push(now = { from: d.real, fromT: d.t, to: null, toT: null }); else if (!d.grey && now) { now.to = d.real; now.toT = d.t; now = null; } } return out;
}
// Waits until `f(brief)` holds of a page, or `ms` of the wall's time are up; gives whether it came to hold.
export async function until(s, f, ms) { for (const end = Date.now() + ms; ;) { const b = await s.brief(); if (f(b)) return true; if (Date.now() > end) return false; await sleep(40); } }
// Told of `needle`, and at rest: nothing asked, nothing greyed and nothing drawn otherwise for 0.7 s.
export async function settled(s, needle, ms) { let k = ''; let since = 0; for (const end = Date.now() + ms; ;) { const b = await s.brief(); const n = JSON.stringify([b.builds, b.draws.length]); if (n !== k || b.out || !b.told[needle] || b.draws.at(-1).grey) { k = n; since = Date.now(); } else if (Date.now() - since > 700) return true; if (Date.now() > end) return false; await sleep(40); } }
// Both pages told of `needle`, greyed and whole again. The one with a ready-made list is given `more` ms beyond the other.
export async function through(p, needle, from, n = 1, { ms = 60000, more = 6000 } = {}) {
  const ended = (f) => (b) => !!b.told[needle] && greys({ draws: b.draws.map((d) => ({ ...d, rows: 1 })) }, f).filter((g) => g.to !== null).length >= n && !b.draws.at(-1).grey;
  const a = await until(p.a, ended(from.a.real), ms); const b = await until(p.b, ended(from.b.real), more); await sleep(500); return { a, b };
}
export const secs = (ms) => `${(ms / 1000).toFixed(2)} s`;
// The page `b`, from a ready-made list, against `a`, on the same pushes: as many greys, each begun and gone in time. Both
// are counted from the moment each page was told of the push. `late` and `end`: how much later it may be.
export function against(ra, rb, from, needles, errs, where, { late, end, judge = true }) {
  const A = greys(ra, from.a.real); const B = greys(rb, from.b.real); const n = needles.length; const times = [];
  if (A.length !== n) errs.push(`the setting, ${where}: without a ready-made list the page greyed ${A.length} times for ${n} push${n === 1 ? '' : 'es'}`);
  if (!B.length) { errs.push(`${where}: opened from a ready-made list, the page never greyed`); return times; }
  if (B.length !== A.length) errs.push(`${where}: opened from a ready-made list, the page greyed ${B.length} times, the other ${A.length}`);
  needles.forEach((k, i) => { const [x, y, ta, tb] = [A[i], B[i], ra.told[k], rb.told[k]]; if (!x || !y || !ta || !tb) { if (!tb) errs.push(`the setting, ${where}: the page was never told`); return; } const v = { start: [x.from - ta.real, y.from - tb.real], end: x.to && y.to ? [x.to - ta.real, y.to - tb.real] : null }; times.push(v);
    if (!y.to) errs.push(`${where}: its grey never went`); if (!judge) return; if (v.start[1] - v.start[0] > late) errs.push(`${where}: it greyed ${secs(v.start[1])} after it was told, the other page after ${secs(v.start[0])}`); if (v.end && v.end[1] - v.end[0] > end) errs.push(`${where}: its grey went after ${secs(v.end[1])}, the other's after ${secs(v.end[0])}`); });
  return times;
}
// The card's words while the page is greyed, one drawing after another (a grey may be gone before a picture shows it), with their times taken out.
export const lines = (r, from) => r.draws.filter((p) => p.real >= from && p.rows > 0 && p.grey && p.said).map((p) => p.said.replace(/\d{1,2}:\d\d [ap]m/g, '<time>')).filter((x, i, l) => x !== l[i - 1]);
// Whether the page said of each push that it was reading it: greyed within `within` ms of being told, or greyed already.
export function told(r, needles, errs, where, within = 1000) {
  const g = greys(r, 0); for (const k of needles) { const t = r.told[k]; if (!t) errs.push(`the setting, ${where}: the page was never told of the push`); else if (!g.some((x) => x.from <= t.real + within && (x.to === null || x.to > t.real))) errs.push(`${where}: told of the push, the page did not grey`); }
}
// Nothing of the page moves from the first picture after `from` on: its card, its map, its folds, the row at the pointer
// and every row that was on the screen. `rows` false: rows may come into the screen (never move).
export function still(r, from, errs, where) {
  const l = r.pics.filter((p) => p.real >= from); const a = l[0]; if (!a || l.length < 1) { errs.push(`the setting, ${where}: no picture`); return; } const bad = new Map(); const put = (k, x) => { if (!bad.has(k)) bad.set(k, x); };
  if (l.some((p) => p.zoom !== 1)) put('zoom', `the setting: the page is zoomed ${l.find((p) => p.zoom !== 1).zoom} times`);
  for (const p of l) {
    if (!p.card || Math.abs(p.card[0] - a.card[0]) > 1 || Math.abs(p.card[1] - a.card[1]) > 1) put('card', `the page's top is ${p.card ? `${p.card[1]} px tall at ${p.card[0]}` : 'gone'}, not ${a.card[1]} at ${a.card[0]}`); if (!p.map) put('map', 'the map is blank');
    if (p.y === null || Math.abs(p.y - a.y) > 3) put('row', `the row at the pointer stands at ${p.y}, not ${a.y}`); const shut = a.folds.filter((f) => !p.folds.includes(f)); if (shut.length) put('folds', `folds that were open are shut: ${shut.join(', ')}`);
    const moved = Object.entries(a.rows).filter(([k, y]) => !(k in p.rows) || Math.abs(p.rows[k] - y) > 3); if (moved.length) put('rows', `${moved.length} rows on the screen moved: ${moved.slice(0, 2).map(([k, y]) => `${k.split('/').slice(2).join('/')} from ${y} to ${p.rows[k]}`).join(', ')}`);
  }
  const steps = l.map((p) => `${p.grey ? 'greyed' : 'not greyed'}, ${p.map} marks`).filter((x, i, m) => x !== m[i - 1]); if (steps.length > 3) put('steps', `the grey went in more draws than one: ${steps.join('; ')}`);
  errs.push(...[...bad.values()].map((x) => `${where}: ${x}`));
}
// AC2: from `from` on, in every drawing and every picture, one row is marked and it is `k`, in the ink it had.
export function kept(r, from, k, errs, where, { ink = true } = {}) {
  const name = (l) => (l.length ? l.map((x) => x.replace(REPO, '')).join(' and ') : 'no row'); const right = (m) => m.length === 1 && m[0] === k;
  const d = r.draws.filter((x) => x.real >= from && x.rows > 0 && !right(x.marks)); if (r.draws.some((x) => x.real >= from && x.rows > 0 && x.kept === false)) errs.push(`the setting, ${where}: ${name([k])} is gone from the list`); const p = r.pics.filter((x) => x.real >= from); const pb = p.filter((x) => !right(x.marks));
  if (p.some((x) => x.zoom !== 1)) errs.push(`the setting, ${where}: the page is zoomed`); if (!p.length) errs.push(`the setting, ${where}: no picture`);
  if (d.length) errs.push(`${where}: ${d.length} drawings left ${name(d[0].marks)} marked, not ${name([k])}`); if (pb.length) errs.push(`${where}: in ${pb.length} pictures ${name(pb[0].marks)} is marked`);
  if (ink) { const other = p.find((x) => right(x.marks) && x.ink !== p[0].ink); if (other) errs.push(`${where}: its mark changed from ${p[0].ink} to ${other.ink}`); const f = r.fades.filter((x) => x.real >= from); if (f.length) errs.push(`${where}: a row's wash faded ${f.length} times`); }
}
