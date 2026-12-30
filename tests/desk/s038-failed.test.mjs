// S-038: what GitHub fails to give of what is newer is handed to the newest steps' check as failed, and asked for again at the next
// check, not before (scheduler.js openingCall). A branch it can't compare keeps its head alone, and no step waits for it; a record it
// never gives greys everything after three checks, and the log says so. Through the desk, on the Check author's stand-ins.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copy, onBranch, push, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, FIRST, isCut, judge, newest, open, rowsOf, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s));
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === 'Service-Desk');
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
/** GitHub's stand-in answering `status` where `is(url)`; `asked`: when each such request came. */
const failing = (is, status, asked) => (g) => { const was = g.fetch; g.fetch = async (i, o, c) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); if (!is(u, o || {})) return was(i, o, c); asked.push(Date.now()); return new Response('{"message":"no"}', { status, headers: { 'content-type': 'application/json; charset=utf-8' } }); }; };
const within = (l, ms) => Math.max(0, ...l.map((t) => l.filter((u) => u >= t && u < t + ms).length));
const log = (d) => [...d.store.m.values()].filter((v) => typeof v === 'string' && v.includes('"event":"list"')).flatMap((v) => JSON.parse(v)).filter((l) => l.event === 'list');

test('a branch GitHub answers 404 for: it keeps its head alone, is asked for once, and the newest steps are checked within the first calls', { timeout: 300000 }, async () => {
  const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' }); const tip = onBranch(x, 'work/apart', 'Work with a history of its own', { 'src/apart.txt': 'a\n' });
  const asked = []; const d = await open(x, set, { hold: ['reads'], before: failing((u) => u.pathname.includes('/compare/') && u.pathname.includes(tip), 404, asked) });
  await newest(d, { most: 55000 }); const mid = rowsOf(d); assert.ok(checkedOf(mid).length); assert.equal(asked.length, 1, `asked for ${asked.length} times`); assert.ok(calls(d).length <= 9, `${calls(d).length} calls, none for the same again`);
  d.go(); assert.deepEqual(judge(mid, await whole(d)), []); assert.ok(most(d) <= 12); close();
});

test('a newer record GitHub never gives: nothing is confirmed, it is asked for once a check, and after three the log has the cause', { timeout: 600000 }, async () => {
  const x = copy(s); push(x, 'A verdict', { 'reviews/S-105/late.md': '# Review\n\nVerdict: PASS\n' }); const sha = execFileSync('git', ['-C', x.r.dir, 'rev-parse', 'main:reviews/S-105/late.md'], { encoding: 'utf8' }).trim();
  const asked = []; let fail = true; const d = await open(x, set, { hold: ['reads'], before: failing((u) => fail && u.pathname.endsWith(`/blobs/${sha}`), 502, asked) });
  for (let i = 0; i < 50; i += 1) await d.pass(1000);
  assert.ok(!FIRST.test(d.text()), 'nothing is confirmed while it is unread'); assert.ok(asked.length >= 1, 'the setting: it is asked for'); assert.ok(calls(d).length < 12, `${calls(d).length} calls: the minute's calls are not spent on it`);
  for (let i = 0; i < 40; i += 1) await d.pass(5000); assert.ok(!FIRST.test(d.text())); assert.ok(within(asked, 55_000) <= 2, `${within(asked, 55_000)} times in a minute`); // once by this check, once by the desk's own read where that needs it too
  assert.ok(most(d) <= 12); fail = false; d.go(); await whole(d); await d.pass(5000); const l = log(d); assert.equal(l.length, 1); assert.equal(l[0].none_early, 'something newer can\'t be read'); close();
});

test('a newer record GitHub fails to give at first, and the older records are in before it is asked for again: the log has both as why', { timeout: 600000 }, async () => {
  const x = copy(s); push(x, 'A verdict', { 'reviews/S-105/late.md': '# Review\n\nVerdict: PASS\n' }); const sha = execFileSync('git', ['-C', x.r.dir, 'rev-parse', 'main:reviews/S-105/late.md'], { encoding: 'utf8' }).trim();
  for (const fails of [true, false]) {
    // without a failure its text is only slow to come: that is the older records' being first, and nothing else
    const asked = []; let fail = fails; let free; const slow = new Promise((k) => { free = k; });
    const d = await open(x, set, { hold: ['reads'], before: failing((u) => fail && u.pathname.endsWith(`/blobs/${sha}`), 502, asked), onCall: (c, p) => (!fails && c.path === '/api/blobs' && (c.body.page || []).some((i) => i.k === 'tree') ? p.hold(slow) : null) });
    for (let i = 0; i < 20; i += 1) await d.pass(1000); if (fails) assert.ok(asked.length, 'the setting: it is asked for and refused'); assert.ok(!FIRST.test(d.text()));
    d.go(); await d.pass(5000); fail = false; free(); await whole(d); await d.pass(5000); const l = log(d); assert.equal(l.length, 1);
    assert.equal(l[0].none_early, fails ? 'something newer can\'t be read, and the older records were in first' : 'the older records were in first'); close();
  }
});

test('GitHub fails to give the branches, or a newer record, and then a push, after which it gives them: the log no longer has the failure as why', { timeout: 600000 }, async () => {
  const LATE = 'reviews/S-105/late.md'; const x = copy(s); push(x, 'A verdict', { [LATE]: '# Review\n\nVerdict: PASS\n' }); const sha = execFileSync('git', ['-C', x.r.dir, 'rev-parse', `main:${LATE}`], { encoding: 'utf8' }).trim();
  for (const [what, is] of [['branches', (u, o) => u.pathname.endsWith('/graphql') && /\brefs\s*\(/.test(JSON.parse(o.body).query)], ['record', (u) => u.pathname.endsWith(`/blobs/${sha}`)]]) {
    const y = copy(x); const asked = []; let fail = true; let texts = 0; let free; const slow = new Promise((k) => { free = k; });
    // after the push all is given but for the new text, which is slow to come: the older records are in before it
    const d = await open(y, set, { hold: ['reads'], before: failing((u, o) => fail && is(u, o), 502, asked), onCall: (c, p) => { if (fail || c.path !== '/api/blobs' || !(c.body.page || []).some((i) => i.k === 'blob')) return null; texts += 1; return p.hold(slow); } });
    for (let i = 0; i < 20; i += 1) await d.pass(1000); assert.ok(asked.length, `the setting: ${what} asked for and refused`); assert.ok(!FIRST.test(d.text()));
    fail = false; push(y, 'Another verdict', { [LATE]: '# Review\n\nVerdict: FAIL\n' }, { at: Date.now() - 1000 }); d.hub.move('Service-Desk');
    for (let i = 0; i < 100 && !texts; i += 1) await d.pass(1000); assert.ok(texts, `the setting, ${what}: the new text is asked for`); d.go(); await d.pass(5000); free(); await whole(d); await d.pass(5000);
    assert.equal(log(d).at(-1).none_early, 'the older records were in first', what); close();
  }
});
test('a whole call that brings nothing, as with the connection lost: it is made once more in that check, and no more before the next', { timeout: 300000 }, async () => {
  const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' }); const compares = (c) => c.path === '/api/blobs' && (c.body.page || []).some((i) => i.k === 'tree');
  for (const lost of [1, Infinity]) {
    let n = 0; const d = await open(x, set, { hold: ['reads'], onCall: (c) => (compares(c) && (n += 1) <= lost ? new Response('{"error":"it broke"}', { status: 502, headers: { 'content-type': 'application/json' } }) : null) });
    for (let i = 0; i < 50; i += 1) await d.pass(1000); assert.equal(n, 2, `${lost} lost: asked for ${n} times`); assert.equal(FIRST.test(d.text()), lost === 1); assert.ok(most(d) <= 12); assert.ok(calls(d).length < 12); close();
  }
});
