// S-038, on a phone's budget (S-027 AC8: 12 calls in 60 seconds): the newest steps lose their grey though a
// project's branches take a call a page. On Service-Desk on 26 December 2026 they waited for the next minute: the check's last
// turn, which only builds, waited for a call.
// On the Check author's stand-in for a phone and a project (tests/acceptance/S-038/s038-desk.mjs, s038-story.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { close, FIRST, isCut, open, setOf } from '../acceptance/S-038/s038-desk.mjs';

after(close);
const s = story(); const set = isCut(await setOf(s));
/** `n` more branches, each at a commit main holds. */
function branches(x, n) { const g = (a, input) => execFileSync('git', ['-C', x.r.dir, ...a], { input, encoding: 'utf8' }); const tip = g(['rev-parse', 'main~3']).trim(); g(['update-ref', '--stdin'], Array.from({ length: n }, (_, i) => `create refs/remotes/origin/more/b${String(i).padStart(4, '0')} ${tip}\n`).join('')); }
const seconds = async (d, done, most) => { for (let t = 5; t <= most; t += 5) { await d.pass(5000); if (done()) return t; } return Infinity; };
const calls = (d) => d.calls.filter((c) => c.path === '/api/blobs' && (c.body.project || '') === 'Service-Desk');
/** The most calls of the project in any 60 seconds. */
const most = (d) => { const at = calls(d).map((c) => c.at); return Math.max(0, ...at.map((t) => at.filter((u) => u >= t && u < t + 60_000).length)); };

test('the newest steps are checked within the minute though the calls for the branches\' pages use the last of it, and no call goes past the 12', { timeout: 300000 }, async () => {
  const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n', 'reviews/S-105/new.md': '# Review\n\nVerdict: PASS\n' }); let spent = 0; const seen = [];
  for (const n of [600, 700, 800, 900, 1000]) { // so many that the last page of them is the minute's twelfth call
    const y = copy(x); branches(y, n); const d = await open(y, set, { hold: ['reads'] }); const t = await seconds(d, () => FIRST.test(d.text()), 55); const made = calls(d).length; await d.pass(60000); const over = most(d); close();
    seen.push(`${n}: ${made} calls, ${t} s, ${over} at the most`); assert.ok(over <= 12, seen.join('; ')); if (made === 12 && t <= 50) spent += 1;
  }
  assert.ok(spent, `no number of branches used the last call and had the newest steps checked all the same: ${seen.join('; ')}`);
});
