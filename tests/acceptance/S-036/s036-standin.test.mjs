// The checks' own GitHub answers as GitHub does, in REST and in GraphQL (s036-github.mjs). Green before the build and after.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { checked, hubOf } from './s036-checked.mjs';
import { OWNER, SD } from './s036-repo.mjs';

let hub; let r; const get = async (p, h = {}) => (await fetch(hub.url + p, { headers: { authorization: `Bearer ${hub.token}`, ...h } })); const json = async (p) => (await get(`/repos/${OWNER}/${SD}${p}`)).json();
const ask = async (query, variables) => (await fetch(`${hub.url}/graphql`, { method: 'POST', headers: { authorization: `bearer ${hub.token}` }, body: JSON.stringify({ query, variables }) })).json();
test.before(async () => { r = checked(); hub = await hubOf(r); }); after(() => hub.close());
test('REST: the newest run of each check, its steps, statuses, a run\'s review, and deployments a page at a time', async () => {
  const c = await json(`/commits/${r.of.tip60}/check-runs?per_page=100`); assert.deepEqual(c.check_runs.map((x) => [x.name, x.conclusion]).sort(), [['build', 'success'], ['governance', 'success'], ['owner-signal', 'success'], ['pr-body', 'success']]);
  assert.equal((await json(`/commits/${r.of.tip60}/check-runs?filter=all`)).total_count, 6); const g = (await json(`/commits/${r.of.tip54}/check-runs`)).check_runs.find((x) => x.name === 'governance'); const j = await json(`/actions/jobs/${g.id}`); assert.equal(j.steps.find((s) => s.conclusion === 'failure').name, 'Governance checks');
  assert.equal((await json(`/commits/${r.of.tip55}/status`)).statuses.find((s) => s.context === 'owner-verdict').description, 'Owner requested changes');
  const d = await get(`/repos/${OWNER}/${SD}/deployments?per_page=100`); assert.match(d.headers.get('link'), /rel="next"/); assert.ok((await d.json()).every((x) => x.environment === 'notify')); assert.equal((await json('/deployments?environment=preview')).length, 6);
  const runs = (await json('/actions/workflows/desk-deploy.yml/runs?per_page=100')).workflow_runs; const no = runs.find((x) => x.head_sha === r.of.m73); assert.equal((await json(`/actions/runs/${no.id}/approvals`))[0].state, 'rejected');
  assert.equal((await fetch(`${hub.url}/repos/${OWNER}/${SD}`)).status, 401);
});
test('GraphQL: the same through a pull request\'s last commit, with variables, aliases and fragments; an unknown field is named', async () => {
  const q = 'query($n: String!, $k: Int = 5) { rateLimit { remaining } repository(owner: "shumpmaster", name: $n) { a: pullRequests(first: $k, orderBy: {field: CREATED_AT, direction: DESC}, states: [OPEN]) { pageInfo { hasNextPage endCursor } nodes { ...P } } } } fragment P on PullRequest { number commits(last: 1) { nodes { commit { oid statusCheckRollup { contexts(first: 50) { nodes { __typename ... on CheckRun { name conclusion steps(first: 20) { nodes { name conclusion } } checkSuite { workflowRun { event workflow { name } } } } ... on StatusContext { context description } } } } } } } }';
  const b = await ask(q, { n: SD }); assert.equal(b.errors, undefined); const l = b.data.repository.a; assert.equal(l.nodes.length, 5); assert.equal(l.pageInfo.hasNextPage, true); const x = l.nodes.find((p) => p.number === 58).commits.nodes[0].commit.statusCheckRollup.contexts.nodes; assert.equal(x.find((c) => c.name === 'build').conclusion, 'TIMED_OUT');
  const no = await ask('{ repository(owner: "shumpmaster", name: "Service-Desk") { nothing } }'); assert.match(no.errors[0].message, /has no field `nothing` on Repository/); hub.unknown.length = 0; assert.match((await ask('mutation { x }')).errors[0].message, /may only read/);
});
