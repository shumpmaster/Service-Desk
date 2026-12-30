// S-038, on a phone's budget (S-027 AC8: 12 calls in 60 seconds): the newest steps lose their grey, and then the rest, though a
// project's branches take a call a page and its ledger has changed. On Service-Desk on 26 December 2026 both waited for the next
// minute: the check's last turn, which only builds, waited for a call, and the ledger's new version was a thirteenth.
// On the Check author's stand-in for a phone and a project (tests/acceptance/S-038/s038-desk.mjs, s038-story.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copy, push, story } from '../acceptance/S-038/s038-story.mjs';
import { close, FIRST, isCut, OLDER, open, pullsOf, setOf } from '../acceptance/S-038/s038-desk.mjs';
import { make } from '../acceptance/S-038/s038-set.mjs';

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

test('a changed ledger is read in the check\'s own calls: once the older records are in, no more is waited for', { timeout: 300000 }, async () => {
  const x = copy(s); push(x, 'A line in the ledger', { 'docs/LEDGER.md': `${execFileSync('git', ['-C', x.r.dir, 'show', 'main:docs/LEDGER.md'], { encoding: 'utf8' })}\n- L-0999: a newer line.\n` });
  const d = await open(x, set, { hold: ['reads'] }); await seconds(d, () => FIRST.test(d.text()), 55); await d.pass(5000);
  const page = calls(d).flatMap((c) => c.body.page || []); assert.equal(page.filter((i) => i.k === 'history' && i.path === 'docs/LEDGER.md').length, 1); assert.equal(page.filter((i) => i.k === 'ledgerAt').length, 1);
  d.go(); const was = page.length; const t = await seconds(d, () => !d.text().includes(OLDER) && !d.all((e) => /\btl-pp reading\b/.test(e.className || '')).length, 60); assert.ok(t <= 10, `all is checked ${t} s after the older records came`);
  assert.deepEqual(calls(d).flatMap((c) => c.body.page || []).slice(was).filter((i) => i.k === 'ledgerAt' || i.path === 'docs/LEDGER.md'), [], 'nothing of it is asked for again'); close();
});

test('the older records wait for the comparison\'s first answer 3 seconds at the most, slow or never come; and a set not cut waits for nothing', { timeout: 300000 }, async (t) => {
  const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n' }); const whole = await make(s.r, { pulls: pullsOf(s) }); assert.equal(whole.code, 0, whole.said); assert.ok(!whole.cut, 'the setting: made as the job makes a small project\'s');
  const after = (ms) => new Promise((k) => { if (ms < Infinity) setTimeout(k, ms); });
  // main's head is read before the new records are in, as on a phone
  const of = async (set_, slow) => {
    const last = set_.cut ? 'new' : 'list'; const first = (c) => c.path === '/api/blobs' && (c.body.page || []).some((i) => i.k === 'tree'); const d = await open(x, set_, { onCall: (c, p) => (c.path === '/api/ready' && c.query.part === last ? p.hold(after(2500)) : slow && first(c) ? p.hold(after(slow)) : null) });
    for (let i = 0; i < 40; i += 1) await d.pass(500); const at = (part) => (d.ready(part)[0] || {}).at; const r = { reads: at('reads'), before: at(last) + 2500 }; assert.ok(r.reads, `the older records are never asked for (${slow} ms)`); close(); return r.reads - r.before;
  };
  const seen = []; for (const slow of [0, 8000, Infinity]) { const [cut, plain] = [await of(set, slow), await of(whole, slow)]; seen.push(`${slow}: ${cut} and ${plain} ms`); assert.ok(cut <= 3600, `a cut set, an answer after ${slow} ms: asked for ${cut} ms after the new ones`); assert.ok(plain <= 600, `a set not cut, an answer after ${slow} ms: asked for ${plain} ms after its list`); }
  t.diagnostic(seen.join('; '));
});
