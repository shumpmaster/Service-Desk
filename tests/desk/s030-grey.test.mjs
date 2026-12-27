// S-030 AC2 with S-027 AC2: a merge inside a pull request's branch goes to that pull request's lane in the one draw that
// ends the ready-made list's grey, never before it, however the pages of the pull requests come. Service-Desk's page with
// its plan, 850 pull requests and one such merge, read each second and at every redraw the desk asks for.
import { test } from 'node:test';
import assert from 'node:assert/strict';

// S-036 AC6: a phone whose list came ready-made asks for those changed since, which here reach into the third page of 100
const CHANGED = 250;

/** GitHub (as `gh()` is now) with 850 pull requests, the given ones the newest; `refuse(page)`: that read is refused. */
function long(gh, refuse = () => false) {
  return async (url, init = {}) => {
    const q = new URL(String(url)).pathname === '/graphql' ? JSON.parse(init.body) : null;
    if (!q || /refs\(refPrefix/.test(q.query)) return gh().f(url, init);
    const n = Number(q.variables.after || 0);
    if (refuse(n / 100 + 1)) return new Response('{"message":"no"}', { status: 502 });
    const j = await (await gh().f(url, { ...init, body: JSON.stringify({ ...q, variables: { ...q.variables, after: null } }) })).json();
    const list = j.data.repository.pullRequests;
    const given = list.nodes;
    const old = (i) => ({ ...given.at(-1), number: 10_000 - i, title: `Older ${i}`, body: '', state: 'CLOSED', mergedAt: null, mergeCommit: null, createdAt: new Date(Date.parse('2026-09-01T00:00:00Z') - i * 3.6e6).toISOString(), closedAt: '2026-09-02T00:00:00Z', updatedAt: i < CHANGED ? new Date(Date.parse('2026-10-06T12:30:00Z') - i * 1e3).toISOString() : '2026-09-02T00:00:00Z', headRefName: `build/older-${i}` });
    list.nodes = Array.from({ length: Math.min(100, 850 - n) }, (_, i) => given[n + i] || old(n + i));
    list.pageInfo = { hasNextPage: n + 100 < 850, endCursor: String(n + 100) };
    return new Response(JSON.stringify(j));
  };
}

/** The page from its opening till ten seconds after its grey: every reading of { secs, grey, lane (the inner merge's) }, and the pages asked for. */
async function readings(F, gh, refuse, each = () => {}) {
  const seen = [];
  let o = null;
  let secs = 0;
  let busy = false;
  const read = () => {
    if (!o || busy) return;
    busy = true; // working out the page may itself have the desk ask for a redraw
    const m = o.model();
    const s = m.mm && m.mm.base.stations.find((x) => x.e.id.endsWith(`/merge/${F.INNER_MERGE}`));
    seen.push({ secs, grey: Boolean(m.asOf), lane: s ? s.lane ?? 'main' : 'not on the map' });
    busy = false;
  };
  o = await F.opening(F.at, { f: long(gh, refuse) }, { ...F.phoneOf(), onDraw: read }, null, null, { on: true }, true);
  read();
  for (let after = 0; secs < 200 && after < 10; secs += 1) {
    each(secs);
    await o.look(1);
    read();
    if (!seen.at(-1).grey) after += 1;
  }
  const pages = o.asked.filter((c) => c.body.pulls).map((c) => c.body.pulls.after);
  await o.stop();
  return { seen, pages };
}

/** In every reading the merge is on main's line while the list is grey, and on its own lane from the first without. */
function movesOnce({ seen }, atLeast) {
  const said = JSON.stringify(seen.filter((x, i) => !i || x.grey !== seen[i - 1].grey || x.lane !== seen[i - 1].lane));
  const end = seen.findIndex((x) => !x.grey);
  assert.ok(end > 0 && seen[end].secs >= atLeast, `the setting: the list is grey, then not: ${said}`);
  assert.deepEqual([...new Set(seen.slice(0, end).map((x) => x.lane))], ['main'], `grey: ${said}`);
  assert.deepEqual([...new Set(seen.slice(end).map((x) => [x.grey, x.lane].join()))], ['false,pr:3'], `after it: ${said}`);
}

test('S-030 AC2: page 3 of the pull requests refused once: a merge inside a branch stays on main\'s line till the draw that ends the grey', async () => {
  const F = await import('./s027-opening.mjs?waiting=0&inner');
  const gh = F.github(F.NEW, F.merged, { pulls: 'answers' });
  let refused = 0;
  const r = await readings(F, () => gh, (page) => page === 3 && (refused += 1) === 1);
  assert.deepEqual(r.pages, [null, '100', '200', '200'], 'the setting: page 3 is refused, and it alone asked for again with the next check');
  movesOnce(r, 50);
});

test('S-030 AC2: main moves between two pages of the pull requests, so the first is read again: that merge still waits for the draw that ends the grey', async () => {
  const F = await import('./s027-opening.mjs?waiting=60&inner');
  let gh = F.github(F.OLD, F.before, { pulls: 'answers' });
  const r = await readings(F, () => gh, () => false, (secs) => { if (secs === 55) gh = F.github(F.NEW, F.merged, { pulls: 'answers' }); });
  assert.deepEqual(r.pages, [null, '100', '200', null], 'the setting: the first page is read once more');
  movesOnce(r, 55);
});
