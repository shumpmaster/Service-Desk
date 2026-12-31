// S-038 AC3: after a push, what the newest steps' check read of the moment before is let go, and what GitHub then fails to give counts as
// unread: all stays grey till a check that has read it. Through the desk, on the Check author's stand-ins (tests/acceptance/S-038/s038-desk.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, git, move, NOW, onBranch, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, isCut, judge, newest, open, rowsOf, SD, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' });
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === SD); const polls = (d) => d.calls.filter((c) => c.path === '/api/poll' && c.body.project === SD).length;
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };
/** GitHub's list of branches, or of pull requests, asked for by one request: { after }; else null. */
const listed = (u, o, what) => { if (!u.pathname.endsWith('/graphql')) return null; const { query, variables } = JSON.parse(o.body); return new RegExp(`\\b${what}\\s*\\(`).test(query) ? { after: (variables || {}).after || null } : null; };

const FAIL = {
  'the first page of the branches': { is: (u, o) => { const l = listed(u, o, 'refs'); return l && !l.after; } },
  'a later page of the branches': { is: (u, o) => { const l = listed(u, o, 'refs'); return l && l.after; }, many: true },
  'the page of the pull requests': { is: (u, o) => listed(u, o, 'pullRequests') },
};
for (const [what, { is, many }] of Object.entries(FAIL)) test(`main and a branch are pushed to, and GitHub fails to give ${what}: no step is confirmed on what was read before, till the next check`, { timeout: 600000 }, async () => {
  const y = copy(x); const named = 'zz/newest'; if (many) { const old = git(y.r.dir, ['rev-parse', 'main~3']).trim(); for (let i = 0; i < 110; i += 1) move(y.r, `aa/${100 + i}`, old); }
  onBranch(y, named, 'Work on a new branch', { 'src/there.txt': 'a\n' });
  let on = false; const asked = []; const d = await open(y, set, { hold: ['reads'], before: (g) => { const was = g.fetch; g.fetch = async (i, o, c) => { const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); if (!on || !is(u, o)) return was(i, o, c); asked.push(u.href); return new Response('{"message":"no"}', { status: 502, headers: { 'content-type': 'application/json; charset=utf-8' } }); }; } });
  await newest(d); assert.ok(checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/branch/${named}`)), 'the setting: the branch\'s step is checked');
  const second = push(y, 'What came meanwhile', { 'reviews/S-105/new.md': verdict('PASS', 'S-105') }, { at: NOW + 20000 }); onBranch(y, named, 'Second piece on that branch', { 'src/there.txt': 'b\n' }, { at: NOW + 21000 });
  d.hub.move(SD); on = true; const n = polls(d); for (let i = 0; i < 90 && polls(d) === n; i += 1) await d.pass(1000); await d.pass(20000); assert.ok(asked.length, 'the setting: it is asked for and refused');
  const mid = rowsOf(d); assert.ok(!checkedOf(mid).some((r) => r.id.endsWith(`/commit/${second}`)), 'the check ran on the new main without it'); // whether the steps checked before turn grey meanwhile is s038-grey-again's
  on = false; for (let i = 0; i < 120 && !checkedOf(rowsOf(d)).some((r) => r.id.endsWith(`/commit/${second}`)); i += 1) await d.pass(1000);
  const next = rowsOf(d); assert.ok(checkedOf(next).some((r) => r.id.endsWith(`/commit/${second}`)), 'the next check that has it all confirms again'); assert.ok(most(d) <= 12, `${most(d)} calls in a minute`);
  d.go(); assert.deepEqual(judge(next, await whole(d)), []); close();
});
