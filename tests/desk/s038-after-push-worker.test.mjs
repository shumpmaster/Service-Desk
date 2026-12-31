// S-038 AC3, the worker lost meanwhile: after a push, what the newest steps' check read of the moment before is let go, and what GitHub then fails to give counts as
// unread: all stays grey till a check that has read it, though every answer so far is handed in
// again (timeline.js newestOf). In a file of its own, as the page makes its worker once. Through the desk, on the Check author's stand-ins (tests/acceptance/S-038/s038-desk.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, NOW, onBranch, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { newestTurn } from '../../src/lib/newest.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { checkedOf, close, isCut, judge, newest, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(() => { close(); delete globalThis.Worker; });
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' });
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === SD); const polls = (d) => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length;
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
/** GitHub's list of branches, or of pull requests, asked for by one request: { after }; else null. */
const listed = (u, o, what) => { if (!u.pathname.endsWith('/graphql')) return null; const { query, variables } = JSON.parse(o.body); return new RegExp(`\\b${what}\\s*\\(`).test(query) ? { after: (variables || {}).after || null } : null; };

// one stand-in for the page's worker: `mode` "lost", a new one that has never seen the set; "mute", it ends over its next work and says nothing, and "broken", with an error; "silent", one that can't answer: the page does it itself
let mode = null; let sets = new Map(); let again = 0;
globalThis.Worker = class { constructor() { setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); }
  postMessage({ id, input }) { const say = (r) => setTimeout(() => this.onmessage && this.onmessage({ data: { id, ...r } }), 1);
    if (mode === 'mute' || mode === 'broken') { const was = mode; mode = null; sets = new Map(); this.dead = true; if (was === 'broken') setTimeout(() => this.onerror && this.onerror({}), 1); }
    if (this.dead) return;
    if (input.newest) { if (mode === 'silent') { say({ ok: false }); return; } if (mode === 'lost') { sets = new Map(); mode = null; } if (input.newest.start) again += 1; say({ ok: true, turn: newestTurn(sets, input.newest) }); return; }
    const levels = []; const r = readTimeline(input, { levels, offMain: [] }); say({ ok: true, events: r.events, sessions: r.sessions, levels, offMain: [] }); }
  terminate() { this.onmessage = null; } };

for (const how of ['lost', 'silent']) test(`the page's worker is ${how === 'lost' ? 'lost and another one takes its place' : 'lost and the page does its work itself'} after a push to main and a branch, whose first page GitHub fails to give: nothing is confirmed on the branches of before`, { timeout: 600000 }, async () => {
  const y = copy(x); const named = 'zz/newest'; onBranch(y, named, 'Work on a new branch', { 'src/there.txt': 'a\n' }); mode = null; sets = new Map(); again = 0;
  let on = false; const asked = []; const d = await open(y, set, { hold: ['reads'], before: (g) => { const was = g.fetch; g.fetch = async (i, o, c) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); const l = on && listed(u, o, 'refs'); if (!l || l.after) return was(i, o, c); asked.push(u.href); return new Response('{"message":"no"}', { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } }); }; } });
  await newest(d); assert.ok(checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/branch/${named}`)), 'the setting: the branch\'s step is checked'); const n0 = again;
  const second = push(y, 'What came meanwhile', { 'reviews/S-105/new.md': verdict('PASS', 'S-105') }, { at: NOW + 20000 }); onBranch(y, named, 'Second piece on that branch', { 'src/there.txt': 'b\n' }, { at: NOW + 21000 });
  d.hub.move(SD); on = true; mode = how; const n = polls(d); for (let i = 0; i < 90 && polls(d) === n; i += 1) await d.pass(1000); await d.pass(20000); assert.ok(asked.length, 'the setting: it is asked for and refused'); assert.ok(how === 'silent' || again > n0, 'the setting: no worker was handed the set again');
  assert.ok(!checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/commit/${second}`)), 'the check ran on the new main with the old branches');
  on = false; for (let i = 0; i < 120 && !checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/commit/${second}`)); i += 1) await d.pass(1000);
  const next = rowsOf(d); assert.ok(checkedOf(next).some((r) => r.id.endsWith(`/commit/${second}`)), 'the next check that has it all confirms again'); assert.ok(most(d) <= 12, `${most(d)} calls in a minute`); d.go(); assert.deepEqual(judge(next, await whole(d)), []); close();
});

for (const how of ['mute', 'broken']) test(`the worker ends over the work that follows the failed read of the branches, ${how === 'mute' ? 'saying nothing' : 'with an error'}: nothing is confirmed till they are read, and then it is`, { timeout: 600000 }, async () => {
  const y = copy(x); const named = 'zz/newest'; onBranch(y, named, 'Work on a new branch', { 'src/there.txt': 'a\n' }); mode = null; sets = new Map();
  let on = false; const asked = []; const d = await open(y, set, { hold: ['reads'], before: (g) => { const was = g.fetch; g.fetch = async (i, o, c) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); const l = on && listed(u, o, 'refs'); if (!l || l.after) return was(i, o, c); asked.push(Date.now()); return new Response('{"message":"no"}', { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } }); }; } });
  await newest(d); const two = push(y, 'What came meanwhile', { 'reviews/S-105/new.md': verdict('PASS', 'S-105') }, { at: NOW + 20000 }); onBranch(y, named, 'Second piece on that branch', { 'src/there.txt': 'b\n' }, { at: NOW + 21000 }); d.hub.move(SD); on = true; mode = how;
  const has = (sha) => checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/commit/${sha}`)); const none = async (n) => { for (let i = 0; i < n; i += 1) { await d.pass(1000); assert.ok(!has(two), `checked on the old branches, ${i + 1} s on`); } };
  for (let i = 0; i < 90 && !asked.length; i += 1) await d.pass(1000); assert.ok(asked.length, 'the setting: refused'); await none(100); assert.equal(mode, null, 'the setting: the worker was lost'); const early = asked.length;
  // a second push while they are still unread; three checks in all, no more than two of them on one head
  const three = push(y, 'And one more', { 'src/more.txt': 'a\n' }, { at: Date.now() - 5000 }); d.hub.move(SD); for (let i = 0; i < 90 && asked.length === early; i += 1) await none(1); await none(5); assert.ok(asked.length >= 3, `the setting: refused ${asked.length} times`); assert.ok(!has(three));
  on = false; for (let i = 0; i < 90 && !has(three); i += 1) await d.pass(1000); assert.ok(has(three), 'once they are read, the next check confirms'); const next = rowsOf(d); assert.ok(most(d) <= 12, `${most(d)} calls in a minute`); d.go(); assert.deepEqual(judge(next, await whole(d)), []); close();
});
