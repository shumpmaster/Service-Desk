// S-025 locked check: the fake GitHub answers as the Facts record GitHub answering (specs/S-025.md, "What changes in
// the locked checks", item 1; specs/_S-025-github-checks.md). Check author, written from the frozen spec before any work
// exists. Stdlib only. Runs with no build. The fake agrees with git by construction; these tests hold it to the forms and
// figures the Definer read from GitHub on 18 December 2026 (sections 2, 3, 4 and 6 of the checks file), to the
// rate-limit rules item 1 names, and to its log. One test waits for experiments/P-005-E3.md and fails until its result
// is built in (README.md, "What waits for E3").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGitHub, makeClock, E3, LIMIT } from './s025-github.mjs';
import { clonePath, C, SD, revList, git, lines, T0 } from './s025-lib.mjs';
import { treePaths, LIKELY_CLASS } from './s025-git.mjs';

const API = 'https://api.github.com/repos/shumpmaster/Service-Desk';
function fake(extra = {}) {
  const clock = makeClock(T0);
  const gh = createFakeGitHub({ clone: clonePath(SD), ref: C.main, clock, start_ms: T0, ...extra });
  const get = async (u, headers = {}) => {
    const r = await gh.fetch(u.startsWith('http') ? u : API + u, { headers: { 'x-s025-for': 'page', ...headers } });
    const text = r.status === 304 ? '' : await r.text();
    let body = null; try { body = JSON.parse(text); } catch { body = text; }
    return { status: r.status, h: r.headers, body };
  };
  return { gh, clock, get };
}
const lastPage = (link) => Number((String(link).match(/[?&]page=(\d+)>;\s*rel="last"/) || [])[1]);

test('item 1: commits?sha=<sha> is git rev-list\'s, in its order, 100 a page, its Link naming page 47 rel="last" at 131984fa (checks file, section 6)', async () => {
  const { get } = fake();
  const first = await get(`/commits?sha=${C.main}&per_page=100`);
  assert.equal(lastPage(first.h.get('link')), 47);
  const shas = first.body.map((c) => c.sha);
  for (let p = 2; p <= 47; p++) shas.push(...(await get(`/commits?sha=${C.main}&per_page=100&page=${p}`)).body.map((c) => c.sha));
  assert.deepEqual(shas, revList(clonePath(SD), C.main));
  assert.equal(shas.length, 4680);
  assert.equal(shas[shas.length - 1].slice(0, 8), '0bd8c3d0');
});

test('item 1: commits?path=&sha= is git log <ref> -- <path>, 100 a page, its Link naming rel="last", whose last commit is the oldest (checks file, section 2)', async () => {
  const { get } = fake();
  const want = { 'dispatch-log/2026-10.jsonl': [2, 'b50de908', 129], 'dispatch-log/2026-11.jsonl': [3, '909bac37', 285], 'specs/S-001.md': [2, '3eaf6074', 180] };
  for (const [p, [last, oldest, n]] of Object.entries(want)) {
    const r = await get(`/commits?path=${encodeURIComponent(p)}&sha=${C.main}&per_page=100`);
    assert.equal(lastPage(r.h.get('link')), last, p);
    const tail = await get(`/commits?path=${encodeURIComponent(p)}&sha=${C.main}&per_page=100&page=${last}`);
    assert.equal(tail.body[tail.body.length - 1].sha.slice(0, 8), oldest, p);
    assert.equal(lines(git(clonePath(SD), ['log', '--format=%H', C.main, '--', p])).length, n, p);
  }
  const h = await get(`/commits?path=${encodeURIComponent('docs/handoff/2026-11-15-chief-of-staff-p005-12-building.md')}&sha=${C.main}&per_page=100`);
  assert.equal(h.body.length, 1);
  assert.equal(h.body[0].sha.slice(0, 8), '482de75b');
  assert.equal(h.body[0].commit.committer.date, '2026-11-17T03:20:45Z');
  assert.equal(h.h.get('link'), null, 'a one-page history has no Link header');
});

test('item 1: compare answers as GitHub did (checks file, section 3): identical, ahead, diverged, behind, 404, past 250 commits and past 300 files', async () => {
  const { get } = fake({ gone: ['0123456789abcdef0123456789abcdef01234567'] });
  const st = async (a, b, q = '') => (await get(`/compare/${a}...${b}${q}`)).body;
  let b = await st(C.main, C.main); assert.deepEqual([b.status, b.ahead_by, b.behind_by, b.commits.length, b.files.length], ['identical', 0, 0, 0, 0]);
  b = await st(C.main, C.ahead); assert.deepEqual([b.status, b.ahead_by, b.behind_by, b.commits.length, b.files.length], ['ahead', 31, 0, 31, 54]);
  b = await st(C.item, C.main); assert.deepEqual([b.status, b.ahead_by, b.behind_by], ['diverged', 82, 362]);
  b = await st(C.main, C.ede); assert.deepEqual([b.status, b.ahead_by, b.behind_by], ['behind', 0, 28]);
  assert.equal((await get(`/compare/0123456789abcdef0123456789abcdef01234567...${C.main}`)).status, 404);
  const a100 = git(clonePath(SD), ['rev-parse', `${C.main}~100`]).trim();
  const r1 = await get(`/compare/${a100}...${C.main}`);
  assert.deepEqual([r1.body.status, r1.body.total_commits, r1.body.commits.length, r1.body.files.length, r1.h.get('link')], ['ahead', 307, 250, 244, null]);
  const p1 = await get(`/compare/${a100}...${C.main}?per_page=100`);
  assert.equal(lastPage(p1.h.get('link')), 4);
  const all = [...p1.body.commits];
  for (let p = 2; p <= 4; p++) { const x = await get(`/compare/${a100}...${C.main}?per_page=100&page=${p}`); assert.equal(x.body.files.length, 0, 'files on the first page only'); all.push(...x.body.commits); }
  assert.deepEqual(new Set(all.map((c) => c.sha)), new Set(lines(git(clonePath(SD), ['rev-list', C.main, `^${a100}`]))));
  assert.equal(all[all.length - 1].sha, C.main, 'oldest first, the last the head');
  // round 3 (N3): 250 a page when `per_page` is 250, and when `page=` is asked with no `per_page` (the compare's default)
  const q1 = await get(`/compare/${a100}...${C.main}?per_page=250&page=1`); const q2 = await get(`/compare/${a100}...${C.main}?per_page=250&page=2`);
  assert.deepEqual([q1.body.commits.length, q1.body.files.length, q2.body.commits.length, q2.body.files.length], [250, 244, 57, 0]);
  const n1 = await get(`/compare/${a100}...${C.main}?page=1`); const n2 = await get(`/compare/${a100}...${C.main}?page=2`);
  assert.deepEqual([n1.body.commits.length, n1.body.files.length, n2.body.commits.length, n2.body.files.length, lastPage(n1.h.get('link'))], [250, 244, 57, 0, 2]);
  assert.deepEqual(new Set([...n1.body.commits, ...n2.body.commits].map((c) => c.sha)), new Set(all.map((c) => c.sha)));
  const big = await get(`/compare/${C.s818}...${C.main}?per_page=100`);
  assert.deepEqual([big.body.status, big.body.total_commits, big.body.commits.length, big.body.files.length, lastPage(big.h.get('link'))], ['ahead', 1862, 100, 300, 19]);
});

test('item 1: an ETag on every answer, a 304 for a matching If-None-Match that does not count, and the hour\'s remaining falling by one for every other answer', async () => {
  const { gh, get } = fake({ rate: { remaining: 1000 } });
  const r = await get('/commits/main');
  assert.ok(r.h.get('etag'), 'no ETag');
  assert.equal(r.h.get('x-ratelimit-remaining'), '999');
  const again = await get('/commits/main', { 'if-none-match': r.h.get('etag') });
  assert.equal(again.status, 304);
  assert.equal(again.h.get('x-ratelimit-remaining'), '999', 'a 304 moved the count (checks file, section 4: it does not)');
  const t = await get(`/git/trees/${C.main}?recursive=1`);
  assert.ok(t.h.get('etag'));
  assert.equal(t.h.get('x-ratelimit-remaining'), '998');
  assert.deepEqual(gh.log.map((x) => [x.kind, x.status, x.counted]), [['head', 200, true], ['head', 304, false], ['tree', 200, true]]);
});

test('item 1: git/trees/<x> resolves <x> to a tree: by the tree sha a branch answer gives (S-001 J1), by commit sha and by ref, the same body; a sha that is no tree or commit of the clone is 404 (round 4)', async () => {
  const { gh, get } = fake();
  const b = await get('/branches/main');
  const treeSha = b.body.commit.commit.tree.sha;
  assert.equal(treeSha, git(clonePath(SD), ['rev-parse', `${C.main}^{tree}`]).trim());
  const byTree = await get(`/git/trees/${treeSha}?recursive=1`);
  const byCommit = await get(`/git/trees/${C.main}?recursive=1`);
  const byRef = await get('/git/trees/main?recursive=1');
  for (const r of [byTree, byCommit, byRef]) assert.equal(r.status, 200);
  assert.deepEqual(byTree.body, byCommit.body);
  assert.deepEqual(byRef.body, byCommit.body);
  assert.equal(byTree.body.sha, treeSha);
  assert.equal((await get(`/git/trees/${'0'.repeat(40)}?recursive=1`)).status, 404);
  const trees = gh.log.filter((x) => x.kind === 'tree');
  assert.deepEqual(trees.map((x) => [x.status, x.tree || null, x.sha || null]), [[200, treeSha, null], [200, treeSha, C.main], [200, treeSha, C.main], [404, null, null]]);
});

test('item 1: the hour resets on the shared clock: at the test\'s named minute, or an hour after the hour\'s first counted request', async () => {
  const a = fake({ rate: { remaining: 2000, reset_at: 30 } });
  await a.get('/commits/main');
  assert.equal(a.gh.remaining(), 1999);
  assert.equal(Number((await a.get('/commits/main')).h.get('x-ratelimit-reset')) * 1000, T0 + 30 * 60000);
  a.clock.set(T0 + 30 * 60000);
  assert.equal((await a.get(`/git/trees/${C.main}`)).h.get('x-ratelimit-remaining'), String(LIMIT - 1));
  assert.deepEqual(a.gh.log.map((x) => x.hour), [0, 0, 1], 'the log does not count the key\'s hour up at the reset');
  const b = fake();
  b.clock.set(T0 + 5 * 60000);
  await b.get('/commits/main');
  b.clock.set(T0 + 64 * 60000);
  assert.equal(b.gh.remaining(), LIMIT - 1);
  b.clock.set(T0 + 65 * 60000);
  assert.equal(b.gh.remaining(), LIMIT, 'the hour did not reset an hour after its first counted request');
  const c = fake({ rate: { remaining: 1 } });
  await c.get('/commits/main');
  const refused = await c.get(`/git/trees/${C.main}`);
  assert.equal(refused.status, 403);
  assert.ok(c.gh.log[1].limited && !c.gh.log[1].counted);
});

test('item 1: the head moves on the clock, a named request fails a named number of times, a refusal, a gone commit, and every request logged with its call, cycle, kind and whose read it was', async () => {
  const { gh, clock, get } = fake({ head_moves: [{ at: 10, ref: C.ede }], gone: [C.ahead], faults: [{ kind: 'history', path: 'reviews/204/design-reviewer.md', status: 502, times: 3 }, { kind: 'tree', refuse: true, times: 1 }] });
  gh.beginCall({ cycle: 0, kind: 'poll' });
  assert.equal((await get('/commits/main', { accept: 'application/vnd.github.sha' })).body, C.main);
  clock.set(T0 + 10 * 60000);
  gh.beginCall({ cycle: 10, kind: 'blob' });
  assert.equal((await get('/commits/main', { accept: 'application/vnd.github.sha' })).body, C.ede);
  const u = `/commits?path=${encodeURIComponent('reviews/204/design-reviewer.md')}&sha=${C.main}&per_page=100`;
  assert.deepEqual([(await get(u)).status, (await get(u)).status, (await get(u)).status, (await get(u)).status], [502, 502, 502, 200]);
  assert.equal((await get(`/git/trees/${C.main}`)).status, 401);
  assert.equal((await get(`/git/trees/${C.main}`)).status, 200);
  assert.equal((await get(`/compare/${C.ahead}...${C.main}`)).status, 404);
  const x = gh.log[2];
  assert.deepEqual([x.call, x.cycle, x.call_kind, x.for, x.kind, x.path, x.sha], [2, 10, 'blob', 'page', 'history', 'reviews/204/design-reviewer.md', C.main]);
  // round 3: each entry carries the log's length when its call was marked, and the key's hour
  assert.deepEqual(gh.log.map((e) => e.call_began), [0, ...gh.log.slice(1).map(() => 1)]);
  assert.ok(gh.log.every((e) => e.hour === 0));
});

test('item 1: the branches query in J12\'s GraphQL form, 100 a page, every ref under refs/remotes/origin/ with main at the moved head, logged as counted', async () => {
  const { gh } = fake({ rate: { remaining: 3000 } });
  const names = []; let after = null; let pages = 0;
  for (;;) {
    const q = `query { repository(owner:"shumpmaster", name:"Service-Desk") { refs(refPrefix:"refs/heads/", first:100${after ? `, after:"${after}"` : ''}) { pageInfo { hasNextPage endCursor } nodes { name target { oid } } } } }`;
    const r = await gh.fetch('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query: q }), headers: { 'x-s025-for': 'page' } });
    const refs = (await r.json()).data.repository.refs;
    pages += 1; names.push(...refs.nodes.map((n) => [n.name, n.target.oid]));
    if (!refs.pageInfo.hasNextPage) break;
    after = refs.pageInfo.endCursor;
  }
  const want = lines(git(clonePath(SD), ['for-each-ref', '--format=%(refname)', 'refs/remotes/origin/'])).filter((r) => !/\/HEAD$/.test(r));
  assert.equal(names.length, want.length);
  assert.equal(pages, Math.ceil(want.length / 100));
  assert.equal(names.find(([n]) => n === 'main')[1], C.main);
  assert.ok(gh.log.every((x) => x.kind === 'branches' && x.counted), 'every GraphQL request is counted (Words, "Counted requests")');
  assert.ok(gh.log[gh.log.length - 1].meta.last, 'the last page is marked');
});

test('the Check author\'s reading of the record files gives the Facts\' counts at 131984fa: {0: 3, 1: 3, 2: 519, 3: 1025}, 1,550 in all (the stand-in desk reads it, and the push figures count over it)', () => {
  const c = {};
  for (const p of treePaths(clonePath(SD), C.main)) { const k = LIKELY_CLASS(p); if (k != null) c[k] = (c[k] || 0) + 1; }
  assert.deepEqual(c, { 0: 3, 1: 3, 2: 519, 3: 1025 });
});

test('item 1, waits for E3: the branches query\'s answers carry the rate-limit headers, and count against the limit, that experiments/P-005-E3.md\'s result records', () => {
  assert.notEqual(E3, 'pending', 'experiments/P-005-E3.md has not run: the fake\'s GraphQL rate-limit part is built from its result once it is in (specs/S-025.md item 1; README.md, "What waits for E3"). Until then the branches query\'s answers carry no x-ratelimit-* headers and leave the REST hour as it is, and are logged as counted.');
});
