// S-027 AC1, AC2, AC4, AC8: a project whose pull requests fill the three pages the desk reads (S-001 J12). The grey waits
// for all three, so they go in the comparison's own calls, and one left over goes as soon as a call comes free, all
// within the 12 calls a minute. Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const PAGES = 3; // J12 reads at most three pages of 100, the newest 300
const TOTAL = 850;
const old = (n) => ({ number: 10_000 - n, title: `Older ${n}`, body: '', state: 'CLOSED', createdAt: new Date(Date.parse('2026-09-01T00:00:00Z') - n * 3.6e6).toISOString(), mergedAt: null, closedAt: '2026-09-02T00:00:00Z',
  headRefName: `build/older-${n}`, mergeCommit: null, changedFiles: 1, files: { nodes: [{ path: 'src/older.js' }] }, commits: { nodes: [] } });
/** The stand-in's GitHub with `TOTAL` pull requests into main, the given ones the newest; `refuse(page)`: that read is refused. */
function longList(gh, refuse) {
  const f = async (url, init = {}) => {
    const q = new URL(String(url)).pathname === '/graphql' ? JSON.parse(init.body) : null;
    if (!q || /refs\(refPrefix/.test(q.query)) return gh.f(url, init);
    const n = Number(q.variables.after || 0);
    if (refuse && refuse(n / 100 + 1)) return new Response('{"message":"no"}', { status: 502 });
    const j = await (await gh.f(url, { ...init, body: JSON.stringify({ ...q, variables: { ...q.variables, after: null } }) })).json();
    const list = j.data.repository.pullRequests;
    const given = list.nodes;
    list.nodes = Array.from({ length: Math.min(100, TOTAL - n) }, (_, i) => given[n + i] || old(n + i));
    list.pageInfo = { hasNextPage: n + 100 < TOTAL, endCursor: String(n + 100) };
    return new Response(JSON.stringify(j));
  };
  return { ...gh, f };
}
const units = (b) => b.blobs.length + 2 * b.history.length + (b.compare || []).length + (b.pulls ? 5 : 0) + (b.page || []).length;
const most = (asked) => Math.max(...asked.map((c) => asked.filter((x) => x.at >= c.at && x.at < c.at + 60).length));

async function greyFor(waiting, refuse) {
  const F = await import(`./s027-opening.mjs?waiting=${waiting}`);
  const o = await F.opening(F.at, longList(F.github(F.NEW, F.merged, { pulls: 'answers' }), refuse), F.phoneOf(), null, null, { on: true }, true);
  let secs = 0;
  for (; secs < 200 && (await o.look()).grey; secs += 1) await o.look(1);
  const v = await o.look();
  await o.stop();
  const pulls = o.asked.filter((c) => c.body.pulls);
  return { secs, v, asked: o.asked, pulls, said: JSON.stringify(o.asked.map((c) => [c.at, units(c.body), c.body.pulls ? 'pulls' : '', (c.body.page || []).map((x) => x.k).join()])) };
}

for (const waiting of [0, 30, 36]) {
  test(`S-027 AC1: 850 pull requests and ${waiting} open questions: the grey goes within the first calls, and every page is read before it`, async () => {
    const r = await greyFor(waiting);
    assert.ok(r.secs <= 5, `grey for ${r.secs} s: ${r.said}`);
    assert.equal(r.pulls.length, PAGES, r.said);
    assert.equal(r.v.pull, true, 'the one merged since the list was made is on it');
    assert.ok(most(r.asked) <= 12, `${most(r.asked)} calls in a minute`);
    assert.ok(r.asked.every((c) => units(c.body) <= 25), r.said);
  });
}

test('S-027 AC4: the first page of the pull requests rides in the call that compares the list with main', async () => {
  const r = await greyFor(0);
  assert.ok((r.pulls[0].body.page || []).some((x) => x.k === 'compare'), r.said);
});

test('S-027 AC1, AC8: what waits on the owner takes the minute\'s calls: the pages left are read as calls come free, not at a later check', async () => {
  for (const waiting of [60, 90]) {
    const r = await greyFor(waiting);
    assert.ok(r.secs > 5 && r.secs <= 66, `${waiting} questions: grey for ${r.secs} s: ${r.said}`);
    assert.equal(r.pulls.length, PAGES, r.said);
    assert.ok(most(r.asked) <= 12, `${most(r.asked)} calls in a minute`);
  }
});

/** Refuses the first read of page `page`. */
const once = (page) => { let n = 0; return (p) => p === page && (n += 1) === 1; };
for (const page of [1, 3]) {
  test(`S-027 AC2: page ${page} of the pull requests refused: the list stays grey, the comparison beside it is not asked for again, and that page is at the next check, no sooner`, async () => {
    const r = await greyFor(0, once(page));
    assert.ok(r.secs >= 55 && r.secs <= 66, `grey for ${r.secs} s: ${r.said}`);
    assert.ok(!r.pulls.some((c) => c.at > 5 && c.at < 55), r.said);
    assert.equal(r.asked.filter((c) => (c.body.page || []).some((x) => x.k === 'compare')).length, 1, r.said);
    assert.ok(r.pulls.filter((c) => c.at > 55).every((c) => !c.body.page), `asked for again in a call of its own: ${r.said}`);
    assert.equal(r.v.pull, true);
  });
}

test('S-027 AC2: the pull requests slow to answer inside the comparison\'s call: the list stays grey till they are in, then goes with what is newer', async () => {
  const F = await import('./s027-opening.mjs?waiting=0');
  const gh = F.github(F.NEW, F.merged, { pulls: 'out' });
  const o = await F.opening(F.at, longList(gh), F.phoneOf(), null, null, { on: true }, true);
  for (const s of [5, 15]) { const v = await o.look(s); assert.equal(v.grey, true); assert.ok(v.rows.length, 'its rows can be read'); assert.match(v.text, /checking for anything newer/); }
  gh.free();
  const v = await o.look(2);
  assert.deepEqual([v.grey, v.pull], [false, true]);
  await o.stop();
});
