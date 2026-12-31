// S-038 AC3 (S-025 AC6, S-039 AC1): the checked steps are grey again as soon as the page knows of something newer it has not read, and lose it
// at the next check that confirms them, or at the full check. On the Check author's stand-ins; GitHub's answers are held so that the stretch can be seen.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, FIRST, isCut, judge, newest, OLDER, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n', 'reviews/S-105/new.md': verdict('PASS', 'S-105') });
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === SD); const polls = (d) => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length;
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
const gate = () => { let free; const until = new Promise((k) => { free = k; }); return { until, free }; };
/** The page with its newest steps checked, and from then on every reading call of its own held till `g` opens. */
async function shown({ go = false } = {}) {
  const y = copy(x); const g = gate(); const at = { hold: false }; const d = await open(y, set, { hold: ['reads'], onCall: (c, p) => (at.hold && c.path === '/api/blobs' ? p.hold(g.until) : null) });
  await newest(d); const was = checkedOf(rowsOf(d)); assert.ok(was.length > 5, 'the setting: steps are checked'); assert.ok(d.text().includes(OLDER), 'the setting: the older steps\' line stands'); at.hold = true; if (go) { d.go(); await d.pass(2000); }
  /** Something moves, and the next poll says so: half a second later. */
  const poll = async () => { d.hub.move(SD); const n = polls(d); for (let i = 0; i < 90 && polls(d) === n; i += 1) await d.pass(1000); await d.pass(500); await d.unfold(); };
  return { d, y, g, at, was, poll };
}
const greys = (r) => { const rows = rowsOf(r.d); assert.equal(checkedOf(rows).length, 0, 'a step still looks checked'); assert.doesNotMatch(r.d.text(), FIRST); assert.ok(!r.d.text().includes(OLDER), 'the older steps\' line stands on'); assert.deepEqual(r.was.filter((a) => !rows.has(a.id)).map((a) => a.id), [], 'its rows are gone'); return rows; };

test('main moves while only the newest steps are checked: they are grey within half a second, and lose it at the next check', { timeout: 300000 }, async () => {
  const r = await shown(); push(r.y, 'What came meanwhile', { 'src/more.txt': 'a\n' }, { at: NOW + 20000 }); await r.poll(); greys(r);
  r.at.hold = false; r.g.free(); await newest(r.d, { most: 90000 }); const mid = rowsOf(r.d); assert.ok(checkedOf(mid).length >= r.was.length, 'the next check confirms them'); assert.ok(r.d.text().includes(OLDER), 'both lines are back'); assert.ok(most(r.d) <= 12); r.d.go(); assert.deepEqual(judge(mid, await whole(r.d)), []); close();
});
test('the same after the older records have come: grey till the full check', { timeout: 300000 }, async () => {
  const r = await shown({ go: true }); push(r.y, 'What came meanwhile', { 'src/more.txt': 'a\n' }, { at: NOW + 20000 }); await r.poll(); greys(r);
  await r.d.pass(5000); greys(r); r.at.hold = false; r.g.free(); await whole(r.d); close();
});
test('main stands still and a pull request changes: grey as well', { timeout: 300000 }, async () => {
  const r = await shown(); const p = r.d.hub.p[SD].pulls[0]; assert.ok(p, 'the setting: no open pull request'); Object.assign(p, { title: `${p.title}, and more`, updated_at: new Date(NOW + 20000).toISOString() }); await r.poll(); greys(r); r.at.hold = false; r.g.free(); r.d.go(); await whole(r.d); close();
});
test('nothing has moved at the next check of main: nothing turns grey, and no call is made for it', { timeout: 300000 }, async () => {
  const r = await shown(); const n = calls(r.d).length; await r.poll(); assert.match(r.d.text(), FIRST); assert.equal(checkedOf(rowsOf(r.d)).length, r.was.length); assert.ok(calls(r.d).length <= n + 1, 'more is asked for'); close();
});
