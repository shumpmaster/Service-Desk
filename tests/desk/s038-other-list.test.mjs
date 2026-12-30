// S-038: what the newest steps' check said of one list is never taken for another's (scheduler.js setChanged); and a list's head whose new records are in is compared with main while the rest of the list is on its way (S-037 AC2).
// Through the desk, on the Check author's stand-ins (tests/acceptance/S-038/s038-desk.mjs, s038-story.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, FIRST, isCut, judge, newest, open, rowsOf, SD, setOf, truth, whole } from '../acceptance/S-038/s038-desk.mjs';
import { putCut } from '../acceptance/S-038/s038-set.mjs';
import { longList } from './S-038/long-list.mjs';
import { READY_HEADERS as H } from '../../src/lib/ready.js';

after(close);
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n', 'reviews/S-105/new.md': '# Review\n\nVerdict: PASS\n' });
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === SD);
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
const gate = () => { let free; const until = new Promise((k) => { free = k; }); return { until, free }; };

test('a list\'s older records are gone once its steps were checked, and a newer list takes its place: none of its steps is shown checked for that one\'s', { timeout: 600000 }, async () => {
  const later = isCut(await setOf(x)); assert.notEqual(later.commit, set.commit); const g = gate(); const old = gate(); const cmp = gate(); let asked = 0;
  const d = await open(x, set, { hold: ['reads'], onCall: (c, p) => {
    if (c.path === '/api/blobs' && (c.body.page || []).some((i) => i.k === 'tree' && i.sha === later.commit)) { asked += 1; return p.hold(cmp.until); }
    if (c.path !== '/api/ready') return null;
    if (c.query.part === 'reads' && c.query.commit === set.commit) return new Response('{"reason":"gone"}', { status: 404, headers: { 'content-type': 'application/json', [H.refused]: 'gone' } });
    return c.query.commit === later.commit ? p.hold(c.query.part === 'new' ? g.until : c.query.part === 'reads' ? old.until : null) : null; } });
  await newest(d); assert.ok(checkedOf(rowsOf(d)).length, 'the setting: steps of the first list are checked');
  putCut(d.hub, SD, later); d.go('reads'); for (let i = 0; i < 90 && !d.ready('new').some((c) => c.query.commit === later.commit); i += 1) await d.pass(1000);
  assert.ok(d.ready('new').some((c) => c.query.commit === later.commit), 'the setting: the newer list came'); await d.pass(3000); await d.unfold();
  assert.equal(checkedOf(rowsOf(d)).length, 0, 'nothing of it is checked yet'); assert.ok(!FIRST.test(d.text()));
  // its new records come before anything newer than it was read: only the first list's word could free a step now
  g.free(); await d.pass(3000); assert.equal(checkedOf(rowsOf(d)).length, 0, 'the first list\'s steps are shown checked on the second'); assert.ok(!FIRST.test(d.text())); assert.equal(asked, 1, 'it is compared with main once');
  cmp.free(); await newest(d, { most: 90000 }); const mid = rowsOf(d); assert.ok(checkedOf(mid).length); assert.equal(new Set(mid.keys()).size, d.rows().length, 'no step stands twice');
  assert.ok(most(d) <= 12); assert.deepEqual(judge(mid, await truth(x, set)), []);
});

test('the head of a long list and its new records are here, the rest of the list is not: its steps are compared with main, and nothing spins', { timeout: 600000 }, async () => {
  const g = gate(); const answer = await longList(set, g.until);
  const d = await open(x, set, { hold: ['reads'], onCall: (c) => (c.path === '/api/ready' && c.query.part === 'list' && c.query.project.endsWith(SD) ? answer() : null) });
  for (let i = 0; i < 40; i += 1) await d.pass(500); await d.unfold(); assert.ok(d.ready('new').length, 'the setting: its new records are asked for once its head is in'); assert.ok(calls(d).some((c) => (c.body.page || []).some((i) => i.k === 'tree')), 'it is compared with main');
  const mid = rowsOf(d); assert.ok(checkedOf(mid).length, 'steps of the head are checked'); assert.ok(most(d) <= 12, `${most(d)} calls in a minute`);
  g.free(); d.go(); assert.deepEqual(judge(mid, await whole(d)), []); const l = calls(d).flatMap((c) => c.body.page || []).filter((i) => i.k === 'tree' || i.k === 'compare').map((i) => JSON.stringify(i)); assert.equal(new Set(l).size, l.length, 'the comparison is not made again for the whole list'); close();
});

test('today\'s reading began, then a list\'s head and its new records came, and GitHub gives the page nothing more to read: the desk waits, it does not spin', { timeout: 200000 }, () => {
  // a desk that spins never lets this process's own timers run: it is opened in one of its own
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./S-038/spin.mjs', import.meta.url))], { encoding: 'utf8', timeout: 90000 }); assert.equal(r.signal, null, 'it span'); assert.equal(r.status, 0, r.stderr.slice(-600)); assert.match(r.stdout, /head, new records, fallback/);
});
