// join-test: S-038/J2
// S-037 AC4 and S-038 AC5: a step that was shown as checked reads otherwise in the full reading. It gets the line, the log and
// the count if it was wrong when last shown so, whatever has landed since, and none of them if something newer changed it. How
// the words are read stands in s038-apart.mjs. After each reading faults are planted in what was read, and the judge must find
// each. Without a browser, so not shown here: that the row at the pointer stays put when a late line comes, and how long a phone
// needs. Check author, from specs/S-038.md (frozen 2026-12-27) and that reading, written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, onBranch, pullOf, SID, SD, iso } from './s038-story.mjs';
import { SHA } from './s038-cases.mjs';
import { KINDS } from './s038-kinds.mjs';
import { open, setOf, truth, strays, newest, rowsOf, close, grey } from './s038-desk.mjs';
import { remade } from './s038-set.mjs';
import { look } from './s038-early-cases.mjs';
import { SECOND_READING, WATCHED, glance, otherwise, told, unsettled } from './s038-apart.mjs';
import { AT, NOW_END, given, before, between, spoil, watched, moved, quiet, second } from './s038-between.mjs';

after(close);
const WITHIN = SECOND_READING ?? WATCHED;
const plant = (looks, how, faults) => { for (const [what, f] of Object.entries(faults)) { const x = structuredClone(looks); f(x); assert.ok(told(x, how).length, `the check itself: the planted fault "${what}" isn't found`); } };
const counts = (x, ids) => { for (const y of x) { y.line = ids.length; for (const l of y.log) l.put_right = ids; } };
const clear = (x) => { for (const y of x) { y.line = 0; for (const l of y.log) delete l.put_right; } };
// Every step was right when last shown.
const right = (o) => { const how = { wrong: [] }; const id = o.other[0].id; assert.deepEqual(told(o.looks, how), []); plant(o.looks, how, { 'every difference is called wrong': (x) => counts(x, o.other.map((r) => r.id)), 'the line alone, and late': (x) => { x.at(-1).line = 1; }, 'the count alone': (x) => { x.at(-1).log[0].put_right = [id]; } }); };
// `ids` were wrong when last shown.
const wrong = (looks, ids, by) => { const how = { wrong: ids, by }; assert.deepEqual(told(looks, how), []); plant(looks, how, { 'every difference is harmless once something newer is read': clear, 'the line without the log': (x) => { for (const y of x) for (const l of y.log) delete l.put_right; }, 'the log without the line': (x) => { for (const y of x) y.line = 0; }, 'another step counted too': (x) => counts(x, [...ids, `${ids[0]}-another`]), 'the line too late': (x) => { const z = structuredClone(x.at(-1)); clear(x); x.push({ ...z, t: (by === 'draw' ? 0 : by) + 1 }); } }); };
const when = (looks) => { const x = looks.find((y) => y.line); return `the line came ${x.t} s after the draw by the page's clock, ${x.ms} ms of this machine's work later`; };
const S105 = (s) => push(s, 'Change S-105', moved(s, 'specs/S-105.md', 'milestones: M2', 'milestones: M1'), { spec: 'S-105', at: AT });

const live = (s) => { const p = pullOf(s, 620); p.tip = onBranch(s, 'work/live', 'Live work, part 3', { 'src/live-2.txt': 'a\n' }, { spec: 'S-105', at: AT }); p.updated = AT; };
const onHub = (...l) => (hub, s) => { for (const n of l) { const p = pullOf(s, n); const r = [...hub.p[SD].pulls, ...hub.p[SD].older].find((x) => x.number === n); Object.assign(r, { title: p.title, updated_at: iso(AT) }); r.head.sha = p.tip; } };
const has = (re) => (o) => { const l = o.other.map((r) => `${r.id}: ${r.says}`); assert.ok(l.some((x) => re.test(x)), `the setting: no confirmed step with ${re} changed: ${l.join('\n')}`); };

describe('S-038, wrong when shown as checked, or changed since', { concurrency: 1 }, () => {
  const RIGHT = {
    'a push changes a step that was confirmed rightly': { later: S105 },
    'a quiet push lands, and with it a pull request and a branch change steps that were confirmed rightly': { later: (s) => { Object.assign(pullOf(s, 613), { title: 'A recent change, renamed', updated: AT }); live(s); return quiet(s); }, onHub: onHub(613, 620), also: (o) => { has(/A recent change/)(o); has(/Live work/)(o); } },
    'a revert of a commit that isn\'t here changes a step that was confirmed rightly': { later: (s) => push(s, '', { 'research/Q-206-memo.md': null, ...moved(s, 'specs/S-105.md', 'milestones: M2', 'milestones: M1') }, { at: AT, body: `Revert a step\n\nThis reverts commit ${SHA(s, /^Old sample step 7$/)}.\n\nAgent-Session: ${SID('Today')}` }) },
  };
  for (const [name, c] of Object.entries(RIGHT)) test(`S-037 AC4, S-027 AC2: ${name}: it changes in that draw, with no line and no count`, { timeout: 900000 }, async (t) => {
    const o = await between(c); close(); assert.ok(o.other.length, 'the setting: no confirmed step reads otherwise since'); if (c.also) c.also(o); t.diagnostic(`${o.other.length} confirmed steps read otherwise since`); right(o);
  });

  // With main standing still the branches are read at most once in 5 minutes (specs/S-025.md:66), so the change comes after the grey is
  // gone. A merged pull request's new title is read by nothing then: only the push above brings it.
  test('S-037 AC4, S-027 AC2: main stands still, and a branch changes a step that was confirmed rightly: it changes once the branches are read, with no line and no count', { timeout: 900000 }, async (t) => {
    const { s: first, set } = await given(); const still = await before(); const then = copy(first); live(then); const end = await truth(then, set, { at: NOW_END }); const s = copy(first); const d = await open(s, set, { hold: ['reads'] }); await newest(d); const { sure } = await look(d, 'before the change'); assert.deepEqual(otherwise(sure, still), [], 'the setting: confirmed wrongly before the change'); const other = otherwise(sure, end); has(/Live work/)({ other });
    while (Date.now() < AT + 5000) await d.pass(5000); live(s); d.hub.move(SD); onHub(620)(d.hub, s); await d.pass(70000); const late = otherwise((await look(d, 'the next check')).sure, end).map((r) => r.id); t.diagnostic(late.length ? 'a minute later the step still stands as checked' : 'the step is grey from the next check on'); d.go(); const looks = []; let t0 = null;
    for (let i = 0; i < 480 && strays(rowsOf(d), end).length; i += 1) { await d.pass(1000); if (!grey(d)) { if (!t0) { t0 = Date.now(); await d.unfold(); } looks.push({ ...glance(d, Math.round((Date.now() - t0) / 1000)), ms: 0 }); } } assert.deepEqual(strays(rowsOf(d), end), [], 'eight minutes on the branch\'s change isn\'t shown'); for (let i = 0; i < WATCHED; i += 1) { await d.pass(1000); looks.push({ ...glance(d, Math.round((Date.now() - t0) / 1000)), ms: 0 }); } close(); assert.deepEqual(late, [], 'the page checked GitHub, which names the branch\'s new head, and still shows its step as checked'); right({ looks, other });
  });

  test('S-037 AC4: a step confirmed wrongly, and nothing new read since: the line, the log and the count in the same draw', { timeout: 900000 }, async () => { const o = await between({ wrong: true, step: 50 }); close(); wrong(o.looks, [o.bad], 'draw'); });

  const WRONG = {
    'a push that changes steps confirmed rightly': { later: S105, also: (o) => assert.ok(o.other.length > 1, 'the setting: the push changed no other confirmed step') },
    'a push that touches its notes': { later: second },
    'a push that touches none of its notes': { later: quiet },
  };
  for (const [name, c] of Object.entries(WRONG)) test(`S-037 AC4, S-038 AC5: a step confirmed wrongly, then ${name}: right in that draw, and the line, the log and the count within the limit, for that step alone`, { timeout: 900000 }, async (t) => {
    const o = await between({ wrong: true, later: c.later }); close(); if (c.also) c.also(o); wrong(o.looks, [o.bad], WITHIN); t.diagnostic(when(o.looks));
  });

  // The one that matters most: the page has read the push, and by a note that is missing it still shows the old step as checked. That
  // showing is a new confirmation, and it is wrong. A page that keeps what it knew at the first one says "changed by the push".
  // The note is left out by the maker (READY_LEAVE_OUT); the names of the steps, which it then leaves out too, are the true set's.
  // Which kind hides this push isn't in the plan, so each is tried till one does. The first run says which; then name it first.
  const HIDES = ['s', ...KINDS.filter((k) => !['s', '*'].includes(k))];
  test('S-037 AC4, S-038 AC5: a push changes a step, a note is missing, and the page shows the step as checked after reading the push: the line, the log and the count', { timeout: 3600000 }, async (t) => {
    const { s: first, set } = await given(); const still = await before(); const later = S105; const then = copy(first); const pushed = later(then); const end = await truth(then, set, { at: NOW_END }); assert.ok(otherwise([...still.values()], end).length, 'the setting: the push changes no step');
    for (const kind of HIDES) {
      const lame = await setOf(first, { env: { READY_LEAVE_OUT: kind } }); if (!lame.cut || !lame.open('new').unproved) continue; const put = remade((o) => { o.new.right = set.open('new').right; delete o.new.unproved; })(lame);
      const s = copy(first); const d = await open(s, lame, { hold: ['reads'], put }); await newest(d); assert.deepEqual(otherwise((await look(d, 'before the push')).sure, still).map((r) => r.id), [], 'the setting: confirmed wrongly before the push'); while (Date.now() < AT + 5000) await d.pass(5000); assert.equal(later(s), pushed, 'the setting: main moved in two ways'); d.hub.move(SD);
      const there = () => [...rowsOf(d).keys()].some((id) => id.endsWith(`/commit/${pushed}`)); for (let i = 0; i < 30 && !there(); i += 1) await d.pass(5000); assert.ok(there(), 'the setting: the page never showed the push'); await d.pass(30000); assert.ok(grey(d), 'the setting: no grey left with the old records out');
      const ids = otherwise((await look(d, 'the push read')).sure, end).map((r) => r.id); if (!ids.length) { close(); continue; }
      t.diagnostic(`left out: "${kind}"; ${ids.length} steps shown as checked, and wrong, after the push was read`); d.go(); const looks = await watched(d, end, 50); close(); wrong(looks, ids, 'draw'); return; // nothing new is read after that showing
    }
    assert.fail('the setting: with no kind of note left out did the page show a changed step as checked');
  });

  // The check after the push leaves the step grey. Whoever then forgets what was shown before can't tell any more that it was wrong.
  test('S-037 AC4, S-038 AC5: a step confirmed wrongly, touched by a push and left grey by the next check: the line, the log and the count, or the note that it is still to be told apart', { timeout: 900000 }, async (t) => {
    const { s: first, set } = await given(); const still = await before(); const then = copy(first); const pushed = second(then); const end = await truth(then, set, { at: NOW_END }); const { put, bad } = spoil(set);
    const s = copy(first); const d = await open(s, set, { hold: ['reads'], put }); await newest(d); assert.deepEqual(otherwise((await look(d, 'before the push')).sure, still).map((r) => r.id), [bad], 'the setting: the steps confirmed wrongly before the push'); while (Date.now() < AT + 5000) await d.pass(5000); assert.equal(second(s), pushed, 'the setting: main moved in two ways'); let read = 0; const get = d.hub.fetch; d.hub.fetch = async (i, o = {}, k) => { const a = await get(i, o, k); const u = String((i && i.url) || i); if (u.includes('/compare/') && u.includes(pushed) && a.status === 200) read += 1; return a; }; const there = () => read > 0; let l = null; d.hub.move(SD);
     for (let i = 0; i < 30 && !(there() && l && l.sure.length > 20); i += 1) { await d.pass(5000); l = await look(d, 'the next check'); } assert.ok(there() && l.grey && l.sure.length > 20, 'the setting: no check with the push read confirmed the newest steps'); assert.ok(l.ids.includes(bad) && !l.sure.some((r) => r.id === bad), 'the setting: that check didn\'t leave the step grey'); assert.deepEqual(otherwise(l.sure, end), [], 'the setting: another step was confirmed wrongly');
    d.go(); const looks = await watched(d, end, 1000); close(); const open_ = unsettled(looks.at(-1).log).includes(bad); t.diagnostic(open_ ? 'noted as still to be told apart' : 'told apart');
    if (!open_) return wrong(looks, [bad], WITHIN);
    assert.deepEqual(told(looks, { wrong: [] }), []); return undefined; // noted as open: neither the line nor the count yet
  });

  test('S-037 AC4: the second reading\'s limit in seconds is set, from a measurement', () => { assert.ok(SECOND_READING > 0, 'SECOND_READING in s038-apart.mjs is not set yet'); });
});
