// S-038, on a phone's budget (S-027 AC8: 12 calls in 60 seconds), with 301 branches, which take four calls one after another: what the
// newest steps' check asks for goes with a page of the branches, however slow the page's worker is to say it, so the grey doesn't wait for
// the next minute (it did on Service-Desk's history, 2 openings of 3). With 401, five calls, the ledger's new version goes with the last of
// them. A worker that says nothing holds the branches 10 seconds at the most.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copy, push, question, story } from '../acceptance/S-038/s038-story.mjs';
import { close, FIRST, isCut, open, setOf } from '../acceptance/S-038/s038-desk.mjs';
import { newestTurn } from '../../src/public/lib/newest.js';

after(close);
const s = story(); const set = isCut(await setOf(s));
const git = (x, a, input) => execFileSync('git', ['-C', x.r.dir, ...a], { input, encoding: 'utf8' });
/** The project with a newer record, a newer line in its ledger and questions enough that its own reads take seven calls, as Service-Desk's do, and `n` branches in all. */
function project(n) {
  const x = copy(s); push(x, 'A newer piece of work', { 'src/new.txt': 'a\n', 'reviews/S-105/new.md': '# Review\n\nVerdict: PASS\n', 'docs/LEDGER.md': `${git(x, ['show', 'main:docs/LEDGER.md'])}\n- L-0999: a newer line.\n` });
  push(x, 'Questions', Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`questions/P-001-more-${i}.md`, question(`Question ${i}?`)])), { m: 9 });
  const had = git(x, ['for-each-ref', '--format=%(refname)', 'refs/remotes/origin']).split('\n').filter(Boolean).length; const tip = git(x, ['rev-parse', 'main~3']).trim();
  git(x, ['update-ref', '--stdin'], Array.from({ length: n - had }, (_, i) => `create refs/remotes/origin/more/b${String(i).padStart(4, '0')} ${tip}\n`).join('')); return x;
}
/** The page's worker, each of its turns `slow` ms long; Infinity: it never answers. One stands for all openings, as the page keeps its own. */
let slow = 1; const sets = new Map();
globalThis.Worker = class { postMessage({ id, input }) { if (slow === Infinity || !input.newest) { if (!input.newest) setTimeout(() => this.onmessage && this.onmessage({ data: { id, ok: false } }), 1); return; } const turn = newestTurn(sets, input.newest); setTimeout(() => this.onmessage && this.onmessage({ data: { id, ok: true, turn } }), input.newest.over ? 1 : slow); } terminate() {} };
const later = (ms) => new Promise((k) => { setTimeout(k, ms); });
/** One opening, its older records held back, each call answered after 400 ms and the new ones after `fresh`: its calls, and when the newest steps were checked. */
async function opening(x, ms, { fresh = 0 } = {}) {
  slow = ms;
  try {
    const d = await open(x, set, { hold: ['reads'], onCall: (c, p) => (c.path === '/api/blobs' ? p.hold(later(400)) : c.path === '/api/ready' && c.query.part === 'new' ? p.hold(fresh === Infinity ? new Promise(() => {}) : later(fresh)) : null) });
    const t0 = d.calls[0].at; let newest = Infinity;
    for (let t = 0; t < 70_000; t += 200) { await d.pass(200); if (newest === Infinity && FIRST.test(d.text())) newest = Date.now() - t0; }
    const calls = d.calls.filter((c) => c.path === '/api/blobs' && c.body.project === 'Service-Desk').map((c) => ({ at: c.at - t0, items: (c.body.page || []).map((i) => i.k) }));
    const at = (k) => calls.filter((c) => c.items.includes(k)).map((c) => c.at); const told = calls.map((c) => `${c.at} ${c.items.join(' ')}`).join('; ');
    return { newest, pages: at('branches'), ledger: at('ledgerAt'), minute: calls.filter((c) => c.at < 60_000).length, told };
  } finally { close(); }
}

for (const [n, pages] of [[301, 4], [401, 5]]) test(`${n} branches, a worker slower than the network: all the check waits for is asked for within the minute's 12 calls`, { timeout: 300000 }, async () => {
  const x = project(n);
  for (const ms of [1000, 3000]) {
    const r = await opening(x, ms); const why = `a turn of ${ms} ms, checked at ${r.newest}: ${r.told}`;
    assert.equal(r.pages.length, pages, `the setting: ${why}`); assert.ok(r.minute <= 12, why); assert.ok(r.ledger.length === 1 && r.ledger[0] < 10_000, `the ledger's new version waits for the next minute: ${why}`); assert.ok(r.newest <= 2 * ms + 2400, why);
  }
});

test('new records that land after the list, as on a phone: the branches wait for the turn they begin; never landing, they hold them 10 seconds at the most', { timeout: 300000 }, async () => {
  const x = project(401);
  const r = await opening(x, 300, { fresh: 3000 }); assert.equal(r.pages.length, 5, r.told); assert.ok(r.ledger.length === 1 && r.ledger[0] < 10_000 && r.minute <= 12, r.told);
  const no = await opening(x, 300, { fresh: Infinity }); const gaps = no.pages.slice(1).map((t, i) => t - no.pages[i]); assert.equal(no.pages.length, 5, no.told); assert.ok(Math.max(...gaps) <= 11_000, no.told); assert.ok(no.minute <= 12, no.told);
});

test('a worker that answers in good time holds no page of the branches; nor does a slow one while calls are left for all of it', { timeout: 300000 }, async () => {
  for (const [n, ms] of [[301, 1], [401, 1], [201, 3000]]) { const r = await opening(project(n), ms); r.pages.slice(1).forEach((t, i) => assert.ok(t - r.pages[i] <= 600, `${n} branches, a turn of ${ms} ms: ${r.told}`)); assert.ok(r.minute <= 12, r.told); }
});

test('a worker that never answers holds the branches 10 seconds at the most, and once', { timeout: 300000 }, async () => {
  const r = await opening(project(401), Infinity); const gaps = r.pages.slice(1).map((t, i) => t - r.pages[i]);
  assert.equal(r.pages.length, 5, r.told); assert.equal(gaps.filter((g) => g > 600).length, 1, r.told); assert.ok(Math.max(...gaps) <= 11_000, r.told); assert.ok(r.minute <= 12, r.told);
});
