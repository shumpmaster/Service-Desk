// join-test: S-038/J1
// join-test: S-038/J2
// S-038 AC3, AC4 and AC5 without a browser: a branch whose comparison with main GitHub never gives, and a changed record whose
// text it never gives; steps confirmed from one list, whose old records then go from the release while a newer list is up; and
// main moving while the newest steps are being checked. Each demand names its line of the plan beside its judge in
// s038-early-cases.mjs. After each reading, faults are planted in what was read, and each must be found: so every run shows
// that the case can turn red. Check author, from specs/S-038.md (frozen 2026-12-27), written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, push, onBranch, show, pullOf, git, memo, NOW, SD, iso } from './s038-story.mjs';
import { words } from '../S-032/s032-samples.mjs';
import { open, setOf, isCut, truth, strays, newest, whole, rowsOf, checkedOf, close, grey, pullsOf } from './s038-desk.mjs';
import { putCut, strange, make } from './s038-set.mjs';
import { MOST, look, trace, blobCalls, log, cause, tooMany, tooSoon, wrongly, twice, none, logged, putRight } from './s038-early-cases.mjs';

after(close);
let base = null; const given = () => (base ||= (async () => { const s = story(); return { s, set: isCut(await setOf(s)) }; })());
const head = (s) => git(s.r.dir, ['rev-parse', 'main']).trim();
// Each planted fault changes a copy of what was read; the judges must find it.
const plant = (o, errs, faults) => { for (const [what, f] of Object.entries(faults)) { const x = structuredClone(o); f(x); assert.ok(errs(x).length > errs(o).length, `the check itself: the planted fault "${what}" isn't found`); } };
const gate = () => { let free; const until = new Promise((k) => { free = k; }); return { until, free }; };

describe('S-038, what GitHub never gives', { concurrency: 1 }, () => {
  // Why no step was confirmed early in two other openings: a true cause here is neither.
  let others = null; const causes = () => (others ||= (async () => {
    const { s: was, set } = await given(); const why = async (s, o) => { const d = await open(s, set, { hold: ['reads'], ...o }); await d.pass(60000); assert.equal(checkedOf(rowsOf(d)).length, 0, 'the setting: steps confirmed early'); d.go(); await whole(d); await d.pass(5000); const l = log(d); close(); assert.ok(cause(l[0]), 'the setting: no cause in the log'); return cause(l[0]); };
    const s = copy(was); push(s, 'File a very long memo', { 'research/Q-860-memo.md': memo('A very long memo', words(9)(820000).replace(/(.{100})/g, '$1\n')) }); return [{ what: 'the new records missing from the release', why: await why(copy(was), { put: { leave: ['new.gz', 'new.br'] } }) }, { what: 'a new record over 800 KB', why: await why(s, {}) }];
  })());
  const CASES = {
    // The live branch gains a commit, its pull request with it.
    'a branch whose comparison with main answers 404': { status: 404, make(s) { const p = pullOf(s, 620); p.tip = onBranch(s, 'work/live', 'Live work, part 3', { 'src/live-2.txt': 'a\n' }, { spec: 'S-105' }); p.updated = NOW - 7 * 60000; const tip = p.tip; return [tip, (e) => /\/compare\//.test(e.url) && (e.url.includes(tip) || decodeURIComponent(e.url).includes('work/live'))]; } },
    // A recent spec that recent steps name moves to another milestone, so steps confirmed without its text would be wrong.
    'a changed record whose text always fails': { status: 502, make(s) { const t = show(s, 'specs/S-105.md'); assert.ok(t.includes('milestones: M2'), 'the setting'); push(s, 'Change S-105', { 'specs/S-105.md': t.replace('milestones: M2', 'milestones: M1') }, { spec: 'S-105' }); const sha = git(s.r.dir, ['rev-parse', 'main:specs/S-105.md']).trim(); return [sha, (e) => /\/git\/blobs\/|\/contents\/|graphql/.test(e.url) && `${e.url} ${e.body || ''}`.includes(sha)]; } },
  };
  for (const [name, c] of Object.entries(CASES)) test(`AC3, AC5, S-027 AC8 and S-001 A2: ${name}: at most 12 calls in any 60 seconds, not asked for again before the next check, no step confirmed wrongly, and where none is confirmed early the log says why`, { timeout: 900000 }, async (t) => {
    const other = await causes(); const { s: s0, set } = await given(); const s = copy(s0); const [sha, match] = c.make(s); const end = await truth(s, set); const seen = trace(sha, match); let heal = null;
    // What never comes leaves the desk's list otherwise than the full reading once all grey is gone: so it does before this work and
    // with a list that isn't cut. S-038 owes no more than that (AC6). So a step confirmed early is held against the full reading,
    // and the list without grey against that opening.
    const today = await (async () => { let mend = null; const d = await open(s, await make(s0.r, { pulls: pullsOf(s0) }), { hold: ['reads'], before: (g) => { mend = g.fail(match, { left: Infinity, status: c.status }); } }); await d.pass(60000); d.go(); await d.pass(240000); assert.ok(!grey(d), 'the setting: with an uncut list the grey never went'); const without = await look(d, 'uncut'); mend(); await d.pass(240000); await d.unfold(); const after = rowsOf(d); close(); return { rows: new Map(without.sure.map((r) => [r.id, r])), after }; })();
    const d = await open(s, set, { hold: ['reads'], onCall: (x) => { seen.call(x); return null; }, before: (g) => { heal = g.fail(match, { left: Infinity, status: c.status }); seen.on(g); } });
    const looks = []; for (let i = 0; i < 4; i += 1) { await d.pass(15000); looks.push(await look(d, `${(i + 1) * 15} s, the old records not in`)); } const early = Math.max(...looks.map((x) => x.sure.length)); d.go();
    for (let i = 0; i < 16; i += 1) { await d.pass(15000); looks.push(await look(d, `${(i + 5) * 15} s, every file in`)); }
    const asks = seen.l.filter((x) => x.github).length; assert.ok(asks, 'the setting: it was never asked for'); assert.ok(seen.l.filter((x) => x.poll).length >= 4, 'the setting: the desk checked GitHub less than four times in five minutes');
    // GitHub gives it from now on, so that the opening ends and its line is in the log.
    heal(); await d.pass(240000); const last = await whole(d); const o = { at: blobCalls(d), l: seen.l, looks, log: { l: log(d), early, others: other, failed: true } }; close(); t.diagnostic(`asked for ${asks} times; ${early} steps confirmed early; ${JSON.stringify(o.log.l)}`);
    assert.deepEqual(strange(o.log.l), [], 'fields the log may not hold'); assert.deepEqual(strays(last, today.after), [], 'the steps once GitHub gives it again'); const [left, uncut] = [strays(last, end).length, strays(today.after, end).length]; t.diagnostic(`four minutes after GitHub gives it again, steps otherwise than in the full reading: ${left}; with an uncut list: ${uncut}`); assert.ok(left <= uncut, `${left} steps end otherwise than in the full reading, and with an uncut list ${uncut}`);
    const errs = (x) => [...tooMany(x.at), ...tooSoon(x.l), ...wrongly(x.looks.filter((y) => y.grey), end), ...wrongly(x.looks.filter((y) => !y.grey), today.rows), ...logged(x.log)]; assert.deepEqual(errs(o), []);
    const row = [...end.values()][0]; plant(o, errs, {
      'one call too many inside a minute': (x) => { x.at = [...x.at, ...Array.from({ length: MOST + 1 }, (_, i) => NOW + 1e8 + i * 4900)]; },
      'the log silent on the failed read': (x) => { x.log.early = 0; x.log.l[0].none_early = 'the older records were in first'; },
      'asked for again at once': (x) => { x.l.push({ ask: 'the same' }, { ask: 'the same' }); }, 'asked twice in one call': (x) => { x.l.push({ poll: true }, { ask: 'the same' }, { github: true }, { github: true }); },
      'a step confirmed otherwise than in full': (x) => { x.looks[1].sure.push({ ...row, says: `${row.says} otherwise`, checked: true }); },
      'a step confirmed that the full reading lacks': (x) => { x.looks[1].sure.push({ ...row, id: `${row.id}-none`, checked: true }); },
      'none early, and no word of it': (x) => { x.log.early = 0; x.log.l = [{ ...x.log.l[0], none_early: undefined }]; },
      'none early, and another\'s cause': (x) => { x.log.early = 0; x.log.l = [{ ...x.log.l[0], none_early: other[0].why }]; },
    });
  });
});

describe('S-038, a list given up for a newer one', { concurrency: 1 }, () => {
  // Either the page has heard of the push from GitHub before the newer list comes, or that list tells of it first. In the second order the
  // plan doesn't say that the newest steps lose their grey before the old records are in: it is only told, in the run's output.
  for (const told of [true, false]) test(`AC3, The bounds, S-027 AC5: steps confirmed from one list, its old records gone from the release and a newer list taken, ${told ? 'the push heard of before it' : 'before the push is heard of'}: nothing stays confirmed on the first list's word, and no row is there twice`, { timeout: 900000 }, async (t) => {
    // Since the first list: a recent pull request renamed, and one push more. Made in a second copy first, for the newer
    // list and the full reading, and then on the GitHub the page is on.
    const AT = NOW + 30000; const later = (s) => push(s, 'File a quiet memo', { 'research/Q-801-memo.md': '# A quiet memo\n\nMilestone: M1\n\nA sample memo.\n' }, { at: AT }); const title = 'A recent change, renamed';
    const { s: was, set } = await given(); const then = copy(was); const sha = later(then); Object.assign(pullOf(then, 613), { title, updated: AT }); const next = isCut(await setOf(then, { at: iso(NOW + 60000), run: '78' })); const end = await truth(then, set, { at: NOW + 180000 });
    const s = copy(was); const holds = { old: gate(), new: gate(), reads: gate() }; const d = await open(s, set, { onCall: async (c, p) => { if (c.path !== '/api/ready') return null; const g = c.query.commit === next.commit ? holds[c.query.part] : c.query.part === 'reads' ? holds.old : null; if (g) await p.hold(g.until); return null; } });
    await newest(d); const first = rowsOf(d); const stale = checkedOf(first).filter((r) => end.has(r.id) && end.get(r.id).says !== r.says); assert.ok(stale.length, 'the setting: no step confirmed from the first list reads otherwise in the newer one'); assert.ok(d.asked('reads').length, 'the setting: the old records weren\'t asked for');
    while (Date.now() < NOW + 70000) await d.pass(5000); assert.equal(later(s), sha, 'the setting: two pushes, not one'); d.hub.move(SD); const p = [...d.hub.p[SD].pulls, ...d.hub.p[SD].older].find((x) => x.number === 613); Object.assign(p, { title, updated_at: iso(AT) }); let polls = 0; const n = d.calls.length; const heard = () => { polls = d.calls.slice(n).filter((c) => c.path === '/api/poll' && String((c.body || {}).project).split('/').pop() === SD).length; return polls; }; for (let i = 0; told && i < 30 && !heard(); i += 1) await d.pass(5000); if (told) { assert.ok(polls, 'the setting: the page never checked GitHub after the push'); await d.pass(5000); } d.hub.dropSet(SD, set.commit, 'reads'); putCut(d.hub, SD, next); holds.old.free();
    const taken = () => d.asked('list').some((c) => c.status === 200 && Object.values(c.headers || {}).includes(next.commit)); const looks = []; for (let i = 0; i < 60 && !taken(); i += 1) { await d.pass(5000); } assert.ok(taken(), 'the first list\'s old records are gone, and in five minutes the newer list wasn\'t taken (S-027 AC5)');
    await d.pass(10000); assert.ok(d.asked('new').some((c) => c.query.commit === next.commit), 'the setting: the newer list\'s new records weren\'t asked for by its commit'); const drawn = await look(d, 'the newer list drawn, its new records not in'); assert.ok(drawn.grey && drawn.ids.length > 40, 'the setting: the newer list isn\'t drawn');
    holds.new.free(); if (told) await newest(d); else await d.pass(60000); looks.push(await look(d, 'its new records in')); assert.ok(looks[0].grey && (!told || looks[0].sure.length > 20), 'the setting: few steps confirmed from the newer list'); holds.reads.free(); const last = await whole(d); looks.push(await look(d, 'all of it checked')); close(); t.diagnostic(`${checkedOf(first).length} confirmed from the first list, ${stale.length} of them otherwise since; ${looks[0].sure.length} from the newer one`);
    const o = { drawn, looks }; const errs = (x) => [...none(x.drawn), ...wrongly(x.looks, end), ...twice([x.drawn, ...x.looks])]; assert.deepEqual(errs(o), []); assert.deepEqual(strays(last, end), [], 'the steps once all is in');
    plant(o, errs, {
      'the first list\'s steps still confirmed under the newer list': (x) => { x.drawn.sure = checkedOf(first).map((r) => ({ ...r })); },
      'a step as the first list had it, confirmed among the newer list\'s': (x) => { x.looks[0].sure = [...x.looks[0].sure.filter((r) => r.id !== stale[0].id), { ...stale[0] }]; },
      'one step drawn from both lists': (x) => { x.looks[0].ids.push(x.looks[0].ids[0]); },
      'the words of the newest steps left standing': (x) => { x.drawn.text += ' Newest steps checked, back to 6 December. Those with a dashed circle are still being checked.'; },
    });
  });
});

describe('S-038, main moves under the first check', { concurrency: 1 }, () => {
  // The first push adds a line to a recent spec; the second moves it to another milestone, and the steps that name it with it.
  const FILE = 'specs/S-105.md'; const one = (s) => push(s, 'Add a line to S-105', { [FILE]: `${show(s, FILE)}\nOne line more.\n` }, { spec: 'S-105' }); const two = (s) => { const t = show(s, FILE); assert.ok(t.includes('milestones: M2'), 'the setting'); return push(s, 'Move S-105', { [FILE]: t.replace('milestones: M2', 'milestones: M1') }, { spec: 'S-105', at: NOW + 20000 }); };
  const HOW = {
    'what the first push changed not yet answered': { from: 'start', hold: ['reads'] },
    'the first push read, the new records not yet in': { from: 'move', hold: ['reads', 'new'] },
  };
  for (const [name, how] of Object.entries(HOW)) test(`AC3, The bounds, S-037 AC4: main moves while the newest steps are being checked, ${name}: no step is confirmed as it was before the move, and no word of a step put right`, { timeout: 900000 }, async (t) => {
    const { s: was, set } = await given(); const s = copy(was); one(s); const before = await truth(s, set); const then = copy(s); two(then); const end = await truth(then, set, { at: NOW + 180000 }); const other = [...before.values()].filter((r) => { const z = end.get(r.id); return z && (z.says !== r.says || z.place !== r.place); }); assert.ok(other.length, 'the setting: no step reads otherwise after the second push');
    const blobs = gate(); let shut = how.from === 'start'; let held = 0; let moved = false; let polls = 0; const d = await open(s, set, { hold: how.hold, onCall: async (c, p) => { if (c.path === '/api/poll' && moved && String((c.body || c.query || {}).project || '').split('/').pop() === SD) polls += 1; if (c.path === '/api/blobs' && shut) { held += 1; await p.hold(blobs.until); } return null; } });
    await d.pass(25000); const start = await look(d, 'before the move'); assert.ok(how.from !== 'start' || held, 'the setting: nothing newer was asked for'); two(s); assert.equal(head(s), head(then), 'the setting: two pushes, not one'); d.hub.move(SD); moved = true; shut = true; /* the page gives each held answer up after 30 s, and checks GitHub again only some minutes later */ for (let i = 0; i < 72 && !polls; i += 1) await d.pass(5000); assert.ok(polls, 'the setting: the desk didn\'t check GitHub after the move'); await d.pass(5000);
    // The page has been told that main moved, and what the second push changed isn't read. The new records come now.
    if (how.hold.includes('new')) d.go('new'); await d.pass(15000); assert.ok(held, 'the setting: nothing was held back'); const unread = await look(d, 'the second push not read'); shut = false; blobs.free();
    const looks = []; for (let i = 0; i < 24; i += 1) { await d.pass(5000); looks.push(await look(d, `${(i + 1) * 5} s after it could be read`)); if (looks.at(-1).sure.length > 20) break; } assert.ok(looks.at(-1).grey && looks.at(-1).sure.length > 20, 'the setting: the newest steps never lost their grey early'); const early = looks.at(-1).sure.length;
    d.go('reads'); for (let i = 0; i < 48 && grey(d); i += 1) { await d.pass(5000); looks.push(await look(d, 'the old records in')); } const last = await whole(d); await d.pass(5000); looks.push(await look(d, 'all of it checked')); const l = log(d); close(); t.diagnostic(`${early} confirmed early; ${other.length} steps read otherwise after the move; ${JSON.stringify(l)}`);
    const o = { start, unread, looks, log: { l, early } }; const errs = (x) => [...none(x.start), ...none(x.unread), ...wrongly(x.looks, end), ...putRight([x.start, x.unread, ...x.looks]), ...logged(x.log)]; assert.deepEqual(errs(o), []); assert.deepEqual(strays(last, end), [], 'the steps once all is in');
    plant(o, errs, {
      'a step confirmed as it was before the move': (x) => { x.looks[0].sure = [...x.looks[0].sure.filter((r) => r.id !== other[0].id), { ...other[0], checked: true }]; },
      'steps confirmed with the second push unread': (x) => { x.unread.sure.push({ ...[...end.values()][0], checked: true }); },
      'a word of a step put right': (x) => { x.looks.at(-1).text += ' 1 step was put right after the full check.'; },
      'a step put right in the log': (x) => { x.log.l[0].put_right = [other[0].id]; },
    });
  });
});
