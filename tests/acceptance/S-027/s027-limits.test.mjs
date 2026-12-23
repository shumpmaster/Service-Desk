// S-027 AC8: what a page filled from a set may cost, counted at GitHub's stand-in and at the desk's own server. Check
// author, from the frozen spec, before any work exists. Red today because no page fills from a set.
//
// "Beyond the desk's own reads" is measured, not taken from the desk's word: a second phone does the same with home
// open instead of the project's page, for as long, and what it asked GitHub is the desk's own.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, ML, PO, P, stopRead } from './s027-world.mjs';

const most = (times, ms) => times.reduce((m, a) => Math.max(m, times.filter((b) => b >= a && b < a + ms).length), 0);
const count = (w, repo) => w.gh.log.filter((e) => e.repo === repo && e.status !== 304 && e.host === 'api.github.com').length;
// Today's 6 are counted from one of the project's checks to the next, as S-025 counts a read cycle; AC8's 12 and 24 in
// any 60 seconds, less 2 for the clock's own unevenness here.
const cycles = (w, repo) => { const c = w.api('poll').filter((x) => String(x.body.project).endsWith(repo)).map((x) => x.at); return Math.max(0, ...c.map((a, i) => blobCalls(w, repo).filter((b) => b >= a && b < (c[i + 1] || Infinity)).length)); };
const blobCalls = (w, repo) => w.api('blobs').filter((c) => c.body && (repo ? String(c.body.project).endsWith(repo) : c.body.project)).map((c) => c.at);

describe('S-027 AC8', { concurrency: 3 }, () => {
  for (const [name, n, k] of [['nothing newer', 0, 0], ['one push of 3 records', 3, 3], ['40 records behind', 40, 40]]) {
    test(`GitHub requests with ${name}: within the later open's figure and the push's, 2 a part, 1 tree and the stop record`, async (t) => {
      const go = async (page) => { const w = await world(t, { speed: 20 }); await w.putSet(SD); if (n) w.push(SD, n); const s = await (await w.phone()).open(page ? P(SD) : '#/t/'); if (page) { await s.greyed(); await s.listed(30000); } else await s.until('the ten steps', (o) => /^10/.test(o.badge || ''), 25000); await s.wait(170000 - (w.now() - w.t0)); return w; };
      const [a, b] = await Promise.all([go(true), go(false)]); const parts = a.ready().length; const branches = 3;
      const bound = 3 + Math.ceil(branches / 100) + Math.ceil(n / 100) + 0 + 2 * k + 0 + 0 + 2 * parts + 1 + 1; const cost = count(a, SD) - count(b, SD);
      assert.ok(cost <= bound, `${cost} requests beyond the desk's own ${count(b, SD)}; AC8 allows ${bound} (n ${n}, k ${k}, ${parts} part requests)`);
      assert.ok(a.gh.log.filter((e) => stopRead(a)(e)).length <= 1, 'the stop record'); assert.ok(parts >= 2 && parts <= 3, `${parts} requests for a part`);
      const per = {}; for (const e of a.gh.log) per[e.call] = (per[e.call] || 0) + 1; assert.ok(Math.max(...Object.values(per)) <= 30, 'more than 30 requests in one call');
    });
  }
  test('calls in any 60 seconds: at most 12 blob calls a project while its page fills from a set, more than 6 only then, 1 check, and 24 blob calls for one page across all projects', async (t) => {
    // 290 newer records: more reads than 12 calls of 25 hold in a minute
    const w = await world(t, { speed: 10 }); await w.putSet(SD); w.commit(SD, Object.fromEntries(Array.from({ length: 290 }, (_, i) => [`research/Q-${2000 + i}-memo.md`, `# Sample memo ${2000 + i}\n\nMilestone: M1\n`])), 'Add 290 memos'); const s = await (await w.phone()).open(P(SD)); await s.greyed(); await s.wait(200000);
    for (const r of [SD, ML, PO]) { const m = r === SD ? most(blobCalls(w, r), 58000) : cycles(w, r); assert.ok(m <= (r === SD ? 12 : 6), `${r}: ${m} blob calls in a minute`); assert.ok(most(w.api('poll').filter((c) => String(c.body.project).endsWith(r)).map((c) => c.at), 55000) <= 1, `${r}: more than one check a minute`); }
    assert.ok(most(blobCalls(w), 58000) <= 24, `${most(blobCalls(w), 58000)} blob calls in 60 seconds for one page`); assert.ok(most(blobCalls(w, SD), 60000) > 6, 'a page filling from a set far behind used no more than today\'s 6 calls, so its grey waits for the next minute');
  });
  test('a page with no set keeps today\'s 6 blob calls from one check to the next', async (t) => {
    const w = await world(t, { speed: 20, sd: { rows: 40 } }); const s = await (await w.phone()).open(P(SD)); await s.wait(150000); const m = cycles(w, SD); assert.ok(m <= 6, `${m} blob calls`); assert.ok(w.ready().length >= 1, 'the page never asked whether there is a set');
  });
  test('the hour: with the key near its floor the file still comes, and the page\'s other reads do not take the key below 500', async (t) => {
    const w = await world(t, { speed: 10, rate: { remaining: 640 }, sd: { rows: 60 } }); await w.putSet(SD, { commit: w.sd.shas[4] }); const s = await (await w.phone()).open(P(SD)); await s.greyed(); await s.wait(120000); const low = Math.min(...w.gh.log.filter((e) => e.remaining !== undefined).map((e) => e.remaining)); assert.ok(low >= 500, `the key was taken to ${low}`); assert.ok(!w.gh.log.some((e) => e.limited));
  });
});
