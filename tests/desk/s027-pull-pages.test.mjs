// S-027 AC1, AC2, AC4, AC8: a project whose pull requests fill the three pages the desk reads (S-001 J12). The grey waits
// for all three, so they go in the comparison's own calls, and one left over goes as soon as a call comes free, all
// within the 12 calls a minute. Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const PAGES = 3; // S-036 AC6: what changed since the ready-made list reaches into the third page of 100
const CHANGED = 250;
const TOTAL = 850;
const old = (n) => ({ number: 10_000 - n, title: `Older ${n}`, body: '', state: 'CLOSED', createdAt: new Date(Date.parse('2026-09-01T00:00:00Z') - n * 3.6e6).toISOString(), mergedAt: null, closedAt: '2026-09-02T00:00:00Z', updatedAt: n < CHANGED ? new Date(Date.parse('2026-10-06T12:30:00Z') - n * 1e3).toISOString() : '2026-09-02T00:00:00Z',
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

async function greyFor(waiting, refuse, { newer = 0, answer = null } = {}) {
  const F = await import(`./s027-opening.mjs?waiting=${waiting}&newer=${newer}`);
  const o = await F.opening(F.at, longList(F.github(F.NEW, F.merged, { pulls: 'answers' }), refuse), F.phoneOf(), null, answer, { on: true }, true);
  let secs = 0;
  for (; secs < 200 && (await o.look()).grey; secs += 1) await o.look(1);
  const v = await o.look();
  const counted = o.desk.countIn('Service-Desk');
  await o.stop();
  const pulls = o.asked.filter((c) => c.body.pulls);
  return { secs, v, counted, asked: o.asked, pulls, said: JSON.stringify(o.asked.map((c) => [c.at, units(c.body), c.body.pulls ? 'pulls' : '', (c.body.page || []).map((x) => x.k).join()])) };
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
    assert.ok(r.pulls.some((c) => c.at > 60 && c.body.page), `a page rides in the comparison's calls after the first minute too: ${r.said}`);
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
  const F = await import('./s027-opening.mjs?waiting=0&newer=0');
  const gh = F.github(F.NEW, F.merged, { pulls: 'out' });
  const o = await F.opening(F.at, longList(gh), F.phoneOf(), null, null, { on: true }, true);
  for (const s of [5, 15]) { const v = await o.look(s); assert.equal(v.grey, true); assert.ok(v.rows.length, 'its rows can be read'); assert.match(v.text, s < 15 ? /checking for anything newer/ : /As of [\d:]+ [ap]m\. The connection is slow, and the desk is still trying\./); } // S-031 AC6
  gh.free();
  const v = await o.look(2);
  assert.deepEqual([v.grey, v.pull], [false, true]);
  await o.stop();
});

test('S-027 AC2: main moves between two pages of the pull requests: the first page is read once more, and the grey goes with it as GitHub has it now', async () => {
  const F = await import('./s027-opening.mjs?waiting=60&newer=0');
  // the pull request on page 1 is open as the page is read, and merged as main moves at 55 s
  let gh = longList(F.github(F.OLD, F.before, { pulls: 'answers' }));
  const o = await F.opening(F.at, { f: (...a) => gh.f(...a) }, F.phoneOf(), null, null, { on: true }, true);
  await o.look(55);
  assert.deepEqual(o.asked.filter((c) => c.body.pulls).map((c) => c.body.pulls.after), [null], 'the setting: page 1 alone is read by then');
  gh = longList(F.github(F.NEW, F.merged, { pulls: 'answers' }));
  let secs = 55;
  for (; secs < 200 && (await o.look()).grey; secs += 1) await o.look(1);
  const v = await o.look();
  await o.stop();
  assert.ok(secs <= 66, `grey for ${secs} s`);
  assert.equal(v.pull, true, 'the pull request merged with that move is on the list as merged');
  assert.deepEqual(o.asked.filter((c) => c.body.pulls).map((c) => c.body.pulls.after), [null, '100', '200', null]);
  assert.ok(most(o.asked) <= 12);
});

test('S-027 AC1, AC8: only the pull requests are left to ask for, the list\'s second part still coming: the first page goes as a call comes free, the others with the records', async () => {
  const late = (part, clock) => (part === 'reads' ? new Promise((r) => { clock.setTimeout(() => r(null), 100_000); }) : null);
  const r = await greyFor(60, null, { answer: late });
  assert.deepEqual(r.pulls.map((c) => c.at < 66), [true, false, false], r.said); // how far back to go on, only the records say
  assert.ok(r.secs >= 95 && r.secs <= 106, `grey for ${r.secs} s: ${r.said}`);
  assert.ok(most(r.asked) <= 12);
});

test('S-027 AC2: after a failed read the pages go in calls of their own, with the comparison still to finish', async () => {
  const r = await greyFor(60, once(1));
  const after = r.pulls.slice(1);
  assert.equal(after.length, PAGES, r.said);
  assert.ok(after.every((c) => !c.body.page), r.said);
  assert.ok(r.asked.some((c) => c.at > 55 && (c.body.page || []).some((x) => x.k === 'history')), `the setting: the comparison goes on after it: ${r.said}`);
});

test('S-027 AC4, AC8: a comparison with 40 newer files leaves room for the page that rides in it: no call is past its 25', async () => {
  const r = await greyFor(0, null, { newer: 40 });
  assert.ok(r.pulls.some((c) => c.body.page && units(c.body) === 25), `the setting: a call is full: ${r.said}`);
  assert.ok(r.asked.every((c) => units(c.body) <= 25), r.said);
  assert.ok((r.pulls[1].body.page || []).length, 'the second page rides in the comparison\'s next call');
});

test('S-027 AC2: the page is drawn without its grey as the last page lands, not once the reads after it are in', async () => {
  const held = [];
  let last = false;
  let draws = 0;
  const F = await import('./s027-opening.mjs?waiting=0&newer=0');
  const gh = longList(F.github(F.NEW, F.merged, { pulls: 'answers' }));
  const f = async (url, init) => {
    if (last) await new Promise((r) => { held.push(r); });
    const res = await gh.f(url, init);
    if (new URL(String(url)).pathname === '/graphql' && JSON.parse(init.body).variables.after === '200') last = true;
    return res;
  };
  const o = await F.opening(F.at, { f }, { ...F.phoneOf(), onDraw: () => { if (last) draws += 1; } }, null, null, { on: true }, true);
  const v = await o.look(2);
  assert.ok(held.length, 'the setting: a read after the last page is still out');
  assert.equal(v.grey, false);
  assert.ok(draws > 0, 'nothing had the page drawn');
  last = false;
  held.splice(0).forEach((r) => r());
  await o.stop();
});

test('S-027 AC8: main 21 pages of commits past the list: the comparison\'s call leaves room for the page that rides in it', async () => {
  const F = await import('./s027-opening.mjs?waiting=0&newer=0');
  const gh = longList(F.github(F.NEW, F.merged, { pulls: 'answers' }));
  const f = async (url, init) => {
    const u = new URL(String(url));
    const res = await gh.f(url, init);
    return /\/compare\//.test(u.pathname) && u.searchParams.get('per_page') === '100' ? new Response(await res.text(), { headers: { link: `<${u.origin}${u.pathname}?per_page=100&page=22>; rel="last"` } }) : res;
  };
  const o = await F.opening(F.at, { f }, F.phoneOf(), null, null, { on: true }, true);
  await o.look(5);
  await o.stop();
  const said = JSON.stringify(o.asked.map((c) => [units(c.body), c.body.pulls ? 'pulls' : '', (c.body.page || []).length]));
  assert.ok(o.asked.some((c) => c.body.pulls && (c.body.page || []).length === 20), `the setting: a call is full: ${said}`);
  assert.ok(o.asked.every((c) => units(c.body) <= 25), said);
});

test('S-027 AC4, AC6: 90 questions take more than a minute\'s calls: the calls that come free read them first, and the count is whole before the check at two minutes', async () => {
  const r = await greyFor(90);
  assert.ok(r.secs <= 66, `grey for ${r.secs} s: ${r.said}`);
  assert.equal(r.counted, true);
  const freed = r.asked.find((c) => c.at > 60.5);
  assert.ok(!freed.body.page && !freed.body.pulls, `what waits on the owner goes first: ${r.said}`);
});

/** GitHub with a deploy waiting for the owner on main's head, and the questions' commit thirteen pages back on main. */
function deployWaiting(gh, head) {
  const at = '2026-10-06T12:50:00Z';
  const html = 'https://github.com/shumpmaster/Service-Desk/actions/runs/9002';
  const run = { id: 9002, name: 'desk-deploy', path: '.github/workflows/desk-deploy.yml', event: 'workflow_dispatch', status: 'waiting', conclusion: null, head_sha: head, head_branch: 'main', created_at: at, updated_at: at, run_started_at: at, run_number: 3, run_attempt: 1, html_url: html };
  const said = { deployments: 0, statuses: 0 };
  const far = new Promise((r) => { said.reached = r; });
  const J = (v, headers) => new Response(JSON.stringify(v), { headers });
  const f = async (url, init) => {
    const u = new URL(String(url));
    if (/\/actions\/runs$/.test(u.pathname) && u.searchParams.get('event') === 'workflow_dispatch') return J({ total_count: 1, workflow_runs: [run] });
    if (/\/deployments$/.test(u.pathname)) { said.deployments += 1; return J([{ id: 7001, sha: head, ref: 'main', environment: 'preview', created_at: at, updated_at: at }]); }
    if (/\/deployments\/7001\/statuses$/.test(u.pathname)) { said.statuses += 1; return J([{ id: 1, state: 'waiting', environment: 'preview', created_at: at, updated_at: at, target_url: `${html}/job/1`, log_url: `${html}/job/1` }]); }
    if (/\/commits$/.test(u.pathname) && !u.searchParams.get('path')) {
      const page = Number(u.searchParams.get('page') || 1);
      if (page === 13) { said.reached(null); u.searchParams.set('page', '1'); return gh.f(u.href, init); }
      const date = new Date(Date.parse(at) - page * 60_000).toISOString();
      const sha = (n) => (page * 1000 + n).toString(16).padStart(40, 'e');
      return J(Array.from({ length: 100 }, (_, n) => ({ sha: sha(n), parents: [{ sha: sha(n + 1) }], commit: { message: 'A step', author: { name: 'orchestrator', date }, committer: { name: 'orchestrator', date } } })),
        { link: `<${u.origin}${u.pathname}?per_page=100&page=13>; rel="last"` });
    }
    return gh.f(url, init);
  };
  return { f, said, far };
}

test('S-027 AC1, AC6, AC8: a deploy waiting for approval, 30 questions far back on main and 850 pull requests: the grey still goes within the first calls', async () => {
  const F = await import('./s027-opening.mjs?waiting=30&newer=0');
  const gh = deployWaiting(longList(F.github(F.NEW, F.merged, { pulls: 'answers' })), F.NEW);
  // the list's second part lands after main's older commits are asked for: once in, its comparison says what they would
  const o = await F.opening(F.at, gh, F.phoneOf(), null, (part) => (part === 'reads' ? gh.far : null), { on: true }, true);
  const v = await o.look(5);
  await o.stop();
  const said = JSON.stringify(o.asked.map((c) => [c.at, units(c.body), c.body.pulls ? 'pulls' : '', (c.body.page || []).map((x) => x.k).join()]));
  assert.ok(gh.said.deployments >= 1 && gh.said.statuses >= 1, 'the setting: the deploy is read');
  const lists = o.asked.map((c) => (c.body.page || []).filter((x) => x.k === 'list').length).filter(Boolean);
  assert.deepEqual(lists, [1, 12], `main's older commits in one call: ${said}`);
  assert.equal(v.grey, false, said);
  assert.ok(most(o.asked) <= 12, said);
});

test('S-027 AC8: on home, with no page to fill, main\'s older commits are asked for six pages at a time, as before', async () => {
  const F = await import('./s027-opening.mjs?waiting=5&newer=0');
  const gh = deployWaiting(longList(F.github(F.NEW, F.merged, { pulls: 'answers' })), F.NEW);
  const o = await F.opening(F.at, gh, F.phoneOf(), null, null, { on: true }, 'home');
  await o.look(5);
  await o.stop();
  const lists = o.asked.map((c) => (c.body.page || []).filter((x) => x.k === 'list').length).filter(Boolean);
  assert.deepEqual(lists, [1, 6, 6]);
});
