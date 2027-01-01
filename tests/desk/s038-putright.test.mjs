// join-test: S-053/J2
// S-038 AC4: a confirmed step the full check has otherwise was wrong only if the full check of what was known at its last confirmation
// has it otherwise too; a step a push changed since is no fault. On the Check author's stand-ins (tests/acceptance/S-038/s038-desk.mjs).
// The page makes its worker once, so one stand-in for it serves every test here; `on` says what it does.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, onBranch, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, isCut, newest, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';
import { putCut, remade } from '../acceptance/S-038/s038-set.mjs';
import { READY_HEADERS as H } from '../../src/lib/ready.js';
import { newestTurn } from '../../src/lib/newest.js';
import { readTimeline } from '../../src/lib/eventreader.js';

// the device's log's "list" lines, as tests/acceptance/S-038/s038-early.test.mjs finds them
const log = (d) => { const out = new Map(); const walk = (x) => { if (typeof x === 'string') { if (/"event"/.test(x)) for (const l of [x, ...x.split('\n')]) { try { walk(JSON.parse(l)); } catch { /* not one */ } } return; } if (x instanceof Map) { for (const y of x.values()) walk(y); return; } if (x && typeof x === 'object' && !ArrayBuffer.isView(x)) { if (x.event === 'list' && x.at) out.set(JSON.stringify(x), x); else for (const y of Object.values(x)) walk(y); } }; walk(d.store.m); walk(d.base.dbs || new Map()); return [...out.values()]; };
const LINE = (n) => new RegExp(`\\b${n} step${n === 1 ? ' was' : 's were'} put right after the full check\\.`); const FILE = 'reviews/S-105/new.md';
const gate = () => { let free; const until = new Promise((k) => { free = k; }); return { until, free }; };
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n', [FILE]: verdict('PASS', 'S-105') });
const newer = isCut(await setOf(x));
let on = {}; const sets = new Map();
globalThis.Worker = class { constructor() { this.again = /builtThen/.test(new Error().stack); setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); }
  postMessage({ id, input }) { const say = (r, until) => { const go = () => this.onmessage && this.onmessage({ data: { id, ok: true, ...r } }); if (until) until.then(go); else setTimeout(go, 1); };
    if (input.newest) { let turn = newestTurn(sets, input.newest); if (turn.ok && on.turn) turn = on.turn(structuredClone(turn), input.newest); say({ turn }); return; }
    const levels = []; const offMain = []; const r = readTimeline(input, { levels, offMain }); const { again } = this; if (again) on.second = input; else if (on.full) on.full(r.events); say({ events: r.events, sessions: r.sessions, levels, offMain }, again ? on.then : on.list); }
  terminate() { this.onmessage = null; } };
after(() => { close(); delete globalThis.Worker; });
/** The page with its newest steps checked, a push (or `move`) read after that, and the grey then gone: { d, was (the checked rows), is, l (the log's line) }. */
async function run({ turn = null, then = null, files = null, move = null, seen = false } = {}) {
  const y = copy(x); const list = gate(); on = { turn, then, list: null, second: null }; const d = await open(y, set, { hold: ['reads'] }); await newest(d); let was = checkedOf(rowsOf(d));
  const news = async () => { if (files) push(y, 'What came meanwhile', files, { at: NOW + 70000 }); if (move) move(d, y); d.hub.move(SD); const polls = () => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length; const n = polls(); for (let i = 0; i < 90 && polls() === n; i += 1) await d.pass(1000); await d.pass(1000); };
  if (seen) { await news(); await newest(d, { most: 90000 }); was = checkedOf(rowsOf(d)); } // the newer thing is read, and the steps confirmed again
  on.list = list.until; d.go(); await d.pass(3000); if (!seen && (files || move)) await news(); list.free(); on.list = null; // else it comes while the full list is being built
  const is = await whole(d); await d.pass(5000); return { d, was, is, l: log(d).at(-1) };
}
const otherwise = (r) => r.was.filter((a) => { const b = r.is.get(a.id); return !b || b.says !== a.says; }).map((a) => a.id);
/** The worker's word with one confirmed newer step told wrongly. */
const wrong = (pick) => (t) => { const e = t.newer.map((n) => n.e).find(pick); if (e) { e.title = `${e.title}, told wrongly`; bad = e.id; } return t; }; let bad = null;
const NEWS = { [FILE]: verdict('FAIL', 'S-105') };
const settle = async (d) => { for (let i = 0; i < 40; i += 1) await d.pass(500); };

test('a push changes a step that was confirmed rightly: it changes, and nothing is said', { timeout: 300000 }, async () => {
  const r = await run({ files: NEWS }); assert.ok(otherwise(r).length, 'the setting: the push changed no confirmed step'); await settle(r.d); assert.ok(on.second, 'the setting: no second reading'); assert.doesNotMatch(r.d.text(), /put right/); const l = log(r.d).at(-1); assert.ok(!l.put_right && !l.put_right_open, JSON.stringify(l));
});
test('a push touches one step, and another was confirmed wrongly: the line and the log follow, for that one alone', { timeout: 300000 }, async () => {
  const r = await run({ files: NEWS, turn: wrong((e) => e.kind === 'commit' && /newer piece/.test(e.title)) }); assert.ok(bad, 'the setting'); await settle(r.d); assert.ok(on.second, 'the setting: no second reading'); assert.ok(!/told wrongly/.test(r.is.get(bad).says), 'it stands right once the grey is gone'); await settle(r.d); assert.match(r.d.text(), LINE(1)); assert.deepEqual(log(r.d).at(-1).put_right, [bad]); assert.ok(!log(r.d).at(-1).put_right_open);
});
test('a push touches the very step that was confirmed wrongly: it is counted all the same', { timeout: 300000 }, async () => {
  const r = await run({ files: NEWS, turn: wrong((e) => e.kind !== 'commit' && String(e.source).includes(FILE)) }); assert.ok(bad, 'the setting: no step of that record'); await settle(r.d); assert.ok(on.second, 'the setting: no second reading'); assert.match(r.d.text(), LINE(1)); assert.deepEqual(log(r.d).at(-1).put_right, [bad]);
});
test('nothing newer read since: the line, the log and the count come in the draw that ends the grey', { timeout: 300000 }, async () => {
  const r = await run({ turn: wrong((e) => e.kind === 'commit') }); assert.equal(on.second, null, 'no second reading'); assert.match(r.d.text(), LINE(1)); assert.deepEqual(r.l.put_right, [bad]); assert.ok(!r.l.put_right_open);
});
test('the worker answers after a push with the old words of a step newer than the list: that is wrong, and is said', { timeout: 300000 }, async () => {
  // the step of FILE is told as it was before the push, by the turn that has read the push
  let old = null; const r = await run({ files: NEWS, seen: true, turn: (t) => { const i = t.newer.findIndex((n) => n.e.kind !== 'commit' && String(n.e.source).includes(FILE)); if (i < 0) return t; if (!old) old = structuredClone(t.newer[i]); else t.newer[i] = structuredClone(old); return t; } });
  assert.ok(old, 'the setting'); await settle(r.d); assert.equal(on.second, null, 'nothing newer was read since: no second reading'); assert.match(r.d.text(), LINE(1)); assert.deepEqual(log(r.d).at(-1).put_right, [old.e.id]);
});
test('a step in the list, changed by a push, is kept among the checked ones by a turn that has read the push: that is wrong, and is said', { timeout: 300000 }, async () => {
  const LISTED = 'reviews/611/reviewer.md'; let had = null; let head = null; let id = null;
  const r = await run({ files: { [LISTED]: verdict('FAIL', '611') }, seen: true, turn: (t, q) => { const listed = t.ok.filter((k) => !t.newer.some((n) => n.e.id === k)); if (!had || q.head === head) { had = listed; head = q.head; return t; } id = had.find((k) => !t.ok.includes(k) && k.includes(LISTED)) || id; return id && !t.ok.includes(id) ? { ...t, ok: [...t.ok, id] } : t; } });
  assert.ok(id, 'the setting: a listed step the push changed, which the honest turn leaves grey'); assert.ok(r.was.some((a) => a.id === id), 'the setting: the page shows it checked'); assert.ok(otherwise(r).includes(id), 'it stands right once the grey is gone');
  await settle(r.d); const l = log(r.d).at(-1); assert.deepEqual([l.put_right, l.put_right_open], [[id], undefined], JSON.stringify(l)); assert.match(r.d.text(), LINE(1));
});
test('the second reading never ends: the step stays open in the log, and no line says it was wrong', { timeout: 300000 }, async () => {
  const r = await run({ files: NEWS, turn: wrong((e) => e.kind === 'commit' && /newer piece/.test(e.title)), then: new Promise(() => {}) }); await settle(r.d); assert.ok(on.second); assert.doesNotMatch(r.d.text(), /put right/); const l = log(r.d).at(-1); assert.ok(!l.put_right); assert.ok(l.put_right_open.includes(bad), JSON.stringify(l));
});
test('main stands still and a branch moves under a step confirmed rightly: nothing is said', { timeout: 300000 }, async () => {
  const r = await run({ move: (d, y) => { onBranch(y, 'work/oldopen', 'More on the open branch', { 'src/oldopen.txt': 'b\n' }, { at: NOW + 70000 }); } }); await settle(r.d); assert.doesNotMatch(r.d.text(), /put right/); assert.ok(!log(r.d).at(-1).put_right);
});
const PROJECT_OF = 'shumpmaster/Service-Desk';
for (const held of [true, false]) test(`a push changes the step of a listed branch whose commits share a second, ${held ? '' : 'not '}among the new records: nothing is said, as they stand in GitHub\'s order`, { timeout: 300000 }, async () => {
  // the desk's own copy of main holds them too: sorted by their times alone they would stand otherwise than in the list
  const z = copy(x); const at = NOW - 20 * 3600000; for (let i = 0; i < 4; i += 1) onBranch(z, 'work/onesecond', `Part ${i} of one second`, { [`src/part${i}.txt`]: 'a\n' }, { at }); const cut = isCut(await setOf(z)); push(z, 'Newer than that', { 'src/newer.txt': 'a\n' });
  // the first check confirms that step, the next one, which has read the push, leaves it grey, and the full check has it otherwise
  const step = `${PROJECT_OF}/branch/work/onesecond`; let first = null; let id = null; on = { then: null, list: null, second: null, full: (l) => { const e = l.find((k) => k.id === step); if (e) e.outcome = 'changed by the push'; },
    turn: (t, q) => { first ??= q.head; const ok = t.ok.filter((k) => k !== step); return { ...t, ok: q.head === first ? [...ok, step] : ok }; } };
  const d = await open(z, cut, { hold: ['reads'], put: held ? {} : remade((o) => { assert.ok(o.new.keep.branchCommits['work/onesecond'], 'the setting'); delete o.new.keep.branchCommits['work/onesecond']; })(cut) }); await newest(d); id = checkedOf(rowsOf(d)).map((r) => r.id).find((k) => k.endsWith('/branch/work/onesecond')); assert.ok(id, 'the setting: the branch\'s step is checked');
  push(z, 'And main', { 'src/main.txt': 'a\n' }, { at: NOW + 71000 }); d.hub.move(SD); for (let i = 0; i < 90 && !checkedOf(rowsOf(d)).some((r) => /And main/.test(r.says)); i += 1) await d.pass(1000); assert.ok(!checkedOf(rowsOf(d)).some((r) => r.id === id), 'the setting: that step is grey again'); d.go();
  await whole(d); await settle(d); await settle(d); assert.ok(on.second, 'the setting: no second reading'); const l = log(d).at(-1); assert.ok(!l.put_right && !l.put_right_open, JSON.stringify(l)); assert.doesNotMatch(d.text(), /put right/); close();
});
test('a push takes away the record a rightly confirmed step stands on: the step goes, and nothing is said', { timeout: 300000 }, async () => {
  const r = await run({ files: { [FILE]: null } }); assert.ok(otherwise(r).length, 'the setting: the push changed no confirmed step'); await settle(r.d); assert.ok(on.second, 'the setting: no second reading'); assert.doesNotMatch(r.d.text(), /put right/); const l = log(r.d).at(-1); assert.ok(!l.put_right && !l.put_right_open, JSON.stringify(l));
});
test('main stands still and the open pull requests\' titles change: the steps say so, and nothing is said of them', { timeout: 300000 }, async () => {
  const r = await run({ move: (d) => { for (const p of d.hub.p[SD].pulls) Object.assign(p, { title: `${p.title}, and more`, updated_at: new Date(NOW + 70000).toISOString() }); } }); assert.ok(otherwise(r).length, 'the setting: no confirmed step of theirs changed'); await settle(r.d); assert.doesNotMatch(r.d.text(), /put right/); const l = log(r.d).at(-1); assert.ok(!l.put_right && !l.put_right_open, JSON.stringify(l));
});
test('a step confirmed wrongly, then touched by a push and left grey by the next check: it is counted all the same', { timeout: 300000 }, async () => {
  // the first check tells it wrongly; those that have read the push leave it out, as its record has changed
  let first = null; bad = null; const r = await run({ files: NEWS, seen: true, turn: (t, q) => { first ??= q.head; if (q.head === first) return wrong((e) => e.kind !== 'commit' && String(e.source).includes(FILE))(t); return { ...t, ok: t.ok.filter((id) => id !== bad), newer: t.newer.filter((n) => n.e.id !== bad) }; } });
  assert.ok(bad, 'the setting: no step of that record'); assert.ok(!r.was.some((a) => a.id === bad), 'the setting: the later check confirmed it'); await settle(r.d); const l = log(r.d).at(-1); assert.deepEqual([...(l.put_right || []), ...(l.put_right_open || [])], [bad], JSON.stringify(l)); if (l.put_right) assert.match(r.d.text(), LINE(1));
});

// the list whose steps were checked goes, and another list, or the page's own reading, takes its place: those steps are still held against the full check
const GONE = () => new Response('{"reason":"gone"}', { status: 404, headers: { 'content-type': 'application/json', [H.refused]: 'gone' } });
/** As `run`, the first list taken away then. `later`: the newer list that takes its place, its older records being gone; without one its older records are not in their form, it is refused, and the page reads for itself; `news`: files pushed after the steps were checked. */
async function replaced({ later = null, news = null } = {}) {
  const y = copy(x); on = { list: null, second: null, then: null, turn: (t, q) => (q.start && q.start.list.commit !== set.commit ? t : wrong((e) => e.kind === 'commit' && /newer piece/.test(e.title))(t)) };
  const d = await open(y, set, { hold: ['reads'], put: later ? {} : remade((o) => { o.reads.keep.commits = 'none'; })(set), onCall: (c) => (c.path === '/api/ready' && later && c.query.part === 'reads' && c.query.commit === set.commit ? GONE() : null) });
  await newest(d); const was = checkedOf(rowsOf(d)); assert.ok(was.some((a) => a.id === bad), 'the setting: the wrong step is shown checked');
  const polls = () => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length;
  if (news) { push(y, 'What came meanwhile', news, { at: NOW + 70000 }); d.hub.move(SD); const k = polls(); for (let i = 0; i < 90 && polls() === k; i += 1) await d.pass(1000); await d.pass(3000); } // read before that list goes
  if (later) putCut(d.hub, SD, later);
  d.go(); let n = 0; const grey = () => d.all((e) => /\breading\b/.test(e.className || '')).length > 0; for (; n < 240 && (grey() || !log(d).some((l) => l.confirmed_ms != null)); n += 1) await d.pass(5000); if (n === 240) throw new Error('the grey stayed 20 minutes');
  await settle(d); await d.unfold(); return { d, was, is: rowsOf(d), l: log(d).at(-1), s: n * 5 };
}
const told = (r) => { assert.ok(!/told wrongly/.test(r.is.get(bad)?.says || ''), 'it stands right once the grey is gone'); assert.deepEqual([...(r.l.put_right || []), ...(r.l.put_right_open || [])], [bad], JSON.stringify(r.l)); if (r.l.put_right) assert.match(r.d.text(), LINE(1)); else assert.doesNotMatch(r.d.text(), /put right/); };
test('a newer list takes the place of the one a step was confirmed wrongly from: the line and the log follow all the same', { timeout: 600000 }, async () => { const r = await replaced({ later: newer }); assert.equal(r.l.set, newer.commit, 'the setting: another list'); told(r); assert.ok(r.l.put_right, 'it can be told here'); });
test('the list is refused, and the page reads for itself: the line and the log follow all the same', { timeout: 1200000 }, async () => { const r = await replaced(); assert.equal(r.l.set, null, 'the setting: no list'); assert.ok(!/told wrongly/.test(r.is.get(bad).says)); assert.deepEqual(r.l.put_right, [bad]); assert.match(r.d.text(), LINE(1));
  // its reading has less of a branch than a list, whose steps look otherwise there: told apart with what the list had of it, none stays open
  assert.ok(r.was.some((a) => a.id.endsWith('/branch/work/live')), 'the setting: such a branch is checked'); assert.ok(!r.l.put_right_open, JSON.stringify(r.l)); });
test('a newer list takes its place, and a push came meanwhile: the wrong step is named, and none the push changed', { timeout: 600000 }, async () => { const r = await replaced({ later: newer, news: NEWS }); assert.ok(otherwise(r).some((id) => id.includes(FILE)), 'the setting: the push changed no confirmed step'); assert.ok([...(r.l.put_right || []), ...(r.l.put_right_open || [])].includes(bad), JSON.stringify(r.l)); assert.deepEqual((r.l.put_right || []).filter((id) => id !== bad), []); });
test('the list is refused, a push came meanwhile, and the page reads for itself: the wrong step is named, and none the push changed', { timeout: 1200000 }, async () => { const r = await replaced({ news: NEWS }); assert.ok([...(r.l.put_right || []), ...(r.l.put_right_open || [])].includes(bad), JSON.stringify(r.l)); assert.deepEqual((r.l.put_right || []).filter((id) => id !== bad), []); });

test('in the very draw that ends the grey the log has the note, before its times: a page closed there leaves it open, or put right', { timeout: 600000 }, async () => {
  const grey = (d) => d.all((e) => /\breading\b/.test(e.className || '')).length > 0;
  for (const news of [NEWS, null]) {
    const y = copy(x); const list = gate(); on = { turn: wrong((e) => e.kind === 'commit' && /newer piece/.test(e.title)), then: new Promise(() => {}), list: null, second: null }; const d = await open(y, set, { hold: ['reads'] }); await newest(d);
    on.list = list.until; d.go(); await d.pass(3000); if (news) { push(y, 'What came meanwhile', news, { at: NOW + 70000 }); d.hub.move(SD); } await d.pass(75000); assert.ok(grey(d), 'the setting: the grey is there');
    // step by step of the page's clock: the first look at a page with no grey is the draw's own
    list.free(); on.list = null; for (let i = 0; i < 4000 && grey(d); i += 1) { await d.settle(); if (grey(d)) await d.app.advance(5); }
    assert.ok(!grey(d)); const l = log(d).at(-1); assert.equal(l.confirmed_ms, null, 'the setting: its times are still to come'); assert.ok((news ? l.put_right_open : l.put_right || []).includes(bad), JSON.stringify(l)); close();
  }
});
