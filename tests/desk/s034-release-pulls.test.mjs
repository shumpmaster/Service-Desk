// S-034, the Builder's own tests: a release pull request waits on the owner like any other, and the timeline counts any
// pull request's wait from the last time it was marked ready. The moves of #628 are GitHub's own; the rest is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { readBlobs } from '../../src/lib/github.js';
import { entriesOfModel, heldOrder, ranked, splitWaiting } from '../../src/lib/tl-waiting.js';
import { recordDone } from '../../src/lib/board.js';
import { homeModel, waitRowNode } from '../../src/lib/tl-home.js';
import { makeKey, signJwt, goodClaims, certsRoute, request, fakeFetch, ENV, NOW, SD } from './helpers.mjs';
import { liveDesk } from './live-desk.mjs';
import { loadSandbox } from './sandbox-helpers.mjs';
import { twoProjects } from './sandbox-fixtures.mjs';

const NR = 'not recorded';
const MIN = 60_000;
const START = '2026-12-25T14:10:00Z';
const OPENED = '2026-12-25T05:02:00Z';
const READY = '2026-12-25T14:05:26Z';
const move = (event, created_at) => ({ event, created_at });
const ready = (at) => move('ready_for_review', at);
const pull = (over = {}) => ({ number: 628, title: 'A release', state: 'open', draft: false, body: '', user: { login: 'shumpmaster' }, html_url: `https://github.com/${SD.repo}/pull/628`,
  base: { ref: 'main', repo: { full_name: SD.repo, private: false } }, head: { ref: 'item/P-005', sha: 'f'.repeat(40), repo: { full_name: SD.repo } }, created_at: OPENED, updated_at: READY, ...over });
const textIn = (n) => (n == null ? '' : typeof n === 'object' ? (Array.isArray(n) ? n : n.children || []).map(textIn).join(' ') : String(n));
/** The desk's pull request entries, and the text of each one's card. */
const seen = (d) => {
  const m = homeModel(d.world().home);
  return m.rows.filter((e) => e.kind === 'pull request').map((e) => ({ id: e.id, due: e.due_at, changed: e.changed_at, card: textIn(waitRowNode(e, 0, m)) }));
};
/** The desk open on made-up pull requests; `asked()` the times each call asked for moves. */
async function open(pulls, moves) {
  const d = liveDesk({ now: START, files: { 'docs/LEDGER.md': '# Ledger\n' }, pulls: () => pulls, moves });
  await d.begin();
  await d.clock.runUntil(d.clock.now() + 1000);
  return { d, asked: () => d.calls.filter((c) => c.body.moves).map((c) => c.body.moves), later: (m) => d.clock.runUntil(d.clock.now() + m * MIN) };
}

test('AC1, AC4: a release pull request is listed, waiting since it was last marked ready, never since its opening', async () => {
  const { d, asked } = await open([pull()], () => ({ ok: true, moves: [ready('2026-12-25T06:00:00Z'), move('convert_to_draft', '2026-12-25T07:00:00Z'), ready(READY)] }));
  const [e] = seen(d);
  assert.deepEqual([e.id, e.due, e.changed], ['pr:628', READY, READY]);
  assert.match(e.card, /waiting 4 min/);
  assert.deepEqual(asked(), [[628]]);
  d.desk.stop();
});

test('AC4: one never a draft counts from its opening, and one whose moves say it was a draft but not when it was ready has no time', () => {
  const model = { flagged: [{ kind: 'pr', title: 'A', raisedAt: new Date(OPENED), pr: { number: 628 } }] };
  const due = (pullEvents) => entriesOfModel(SD.repo, model, { pullEvents }).map((e) => [e.due_at, e.changed_at, e.needs]);
  assert.deepEqual(due({ 628: [] }), [[OPENED, OPENED, undefined]]);
  assert.deepEqual(due({ 628: [move('convert_to_draft', READY)] }), [[NR, NR, undefined]]);
  assert.deepEqual(due({}), [[NR, NR, undefined]], 'not read: its opening is never shown in its place');
  assert.deepEqual(splitWaiting(entriesOfModel(SD.repo, model, {})).needs, [], 'and it keeps nothing else from the list');
  const two = { flagged: [1, 2].map((number) => ({ ...model.flagged[0], pr: { number } })) };
  assert.deepEqual(ranked(entriesOfModel(SD.repo, two, { pullEvents: { 2: [] } })).map((e) => e.id), ['pr:2', 'pr:1'], 'one without a time comes after one of its rank with a time');
});

test('AC4: the moves are asked again when the pull request changes, and the last time stays until the new answer is in', async () => {
  const pulls = [pull()];
  let answer = { ok: true, moves: [ready(READY)] };
  const { d, asked, later } = await open(pulls, () => answer);
  await later(20);
  assert.equal(asked().length, 1, 'unchanged, it is asked once');
  pulls[0] = pull({ updated_at: '2026-12-25T14:31:00Z' });
  answer = { ok: false, status: 502 };
  await later(1);
  assert.equal(asked().length, 2);
  assert.equal(seen(d)[0].due, READY);
  answer = { ok: true, moves: [ready(READY), move('convert_to_draft', '2026-12-25T14:29:00Z'), ready('2026-12-25T14:31:00Z')] };
  await later(16);
  assert.equal(seen(d)[0].due, '2026-12-25T14:31:00Z', 'a draft the desk never saw');
  pulls[0] = pull({ draft: true, updated_at: '2026-12-25T14:50:00Z' });
  await later(1);
  assert.deepEqual(seen(d), [], 'back to a draft, it leaves (AC2)');
  d.desk.stop();
});

test('AC4: refused, it is listed with no "waiting" line, and asked again only after 15 minutes, changed or not', async () => {
  const pulls = [pull()];
  const { d, asked, later } = await open(pulls, () => ({ ok: false, status: 403 }));
  assert.deepEqual([seen(d).length, seen(d)[0].due], [1, NR]);
  assert.doesNotMatch(seen(d)[0].card, /waiting/);
  assert.equal(d.world().home.projects[0].unfinished, undefined, 'the project is not "Checking"');
  pulls[0] = pull({ updated_at: '2026-12-25T14:12:00Z' });
  await later(13);
  assert.equal(asked().length, 1);
  await later(3);
  assert.equal(asked().length, 2);
  d.desk.stop();
});

test('AC4, S-026 AC1: only what the list holds is asked for, at most 8 a call; the reserve is 2 higher for one due, and no higher once it is read', async () => {
  const pulls = [...Array.from({ length: 10 }, (_, i) => pull({ number: 700 + i })), pull({ number: 800, draft: true }), pull({ number: 801, base: { ref: 'build/x', repo: { full_name: SD.repo } } })];
  let price = null;
  let d = null;
  const o = await open(pulls, () => { price = d && d.desk.ownPrice(SD.name); return { ok: true, moves: [ready(READY)] }; });
  d = o.d;
  assert.deepEqual(o.asked(), [[700, 701, 702, 703, 704, 705, 706, 707], [708, 709]]);
  const before = d.desk.ownPrice(SD.name);
  pulls[0] = pull({ number: 700, updated_at: '2026-12-25T14:11:00Z' });
  await o.later(2);
  assert.deepEqual([price.moves, price.total - before.total], [2, 2]);
  assert.deepEqual([d.desk.ownPrice(SD.name).moves, d.desk.ownPrice(SD.name).total], [0, before.total]);
  d.desk.stop();
});

test('AC4: with no pull request waiting, only a draft and one into another branch open, no call is made for moves, whatever changes on them', async () => {
  const pulls = [pull({ draft: true }), pull({ number: 801, base: { ref: 'build/x', repo: { full_name: SD.repo } } })];
  const { d, asked, later } = await open(pulls, () => ({ ok: true, moves: [] }));
  pulls[0] = pull({ draft: true, updated_at: '2026-12-25T14:11:00Z' });
  pulls[1] = { ...pulls[1], updated_at: '2026-12-25T14:11:00Z' };
  await later(20);
  assert.deepEqual(asked(), []);
  d.desk.stop();
});

test('AC4: a time never costs a row or a line: on a core screen whose opening needs all 6 of a cycle\'s blob calls, the moves are not among them, and are the next cycle\'s first', async () => {
  const setup = twoProjects();
  setup.repos.Alpha.commit({ 'decisions/questions/Alpha-late.md': 'Ruling: B\n' });
  const app = await loadSandbox({ ...setup, hash: '#/p/Alpha', now: Date.parse('2026-10-15T15:00:00Z') });
  try {
    const blobs = () => app.server.calls.filter((c) => c.path === '/api/blobs' && c.body.project === 'Alpha').map((c) => Boolean(c.body.moves));
    await app.advance(1000);
    assert.deepEqual(blobs(), Array(6).fill(false));
    await app.advance(61_000);
    assert.deepEqual([blobs()[6], blobs().filter(Boolean).length], [true, 1]);
  } finally {
    app.restore();
  }
});

test('L-0217: a list on the screen keeps its order as times land, twice if they do; one that comes takes its place by rank, and the next opening has the new order', () => {
  const e = (n, due, over = {}) => ({ id: `pr:${n}`, project: SD.repo, kind: 'pull request', name: 'Pull request', holds_up: NR, due_at: due, ...over });
  const old = e(7, '2026-12-20T00:00:00Z');
  const ids = (l) => l.map((x) => x.id);
  const shown = new Map();
  const draw = (...l) => heldOrder(ranked(l), shown);
  assert.deepEqual(ids(draw(e(1, NR), e(2, NR), e(3, NR), old)), ['pr:7', 'pr:1', 'pr:2', 'pr:3']);
  const first = [e(1, NR), e(2, NR), e(3, '2026-12-10T00:00:00Z'), old];
  assert.deepEqual(ids(draw(...first)), ['pr:7', 'pr:1', 'pr:2', 'pr:3']);
  const both = [e(1, '2026-12-19T00:00:00Z'), e(2, '2026-12-12T00:00:00Z'), first[2], old];
  const held = draw(...both);
  assert.deepEqual(ids(held), ['pr:7', 'pr:1', 'pr:2', 'pr:3']);
  assert.equal(held[3].due_at, '2026-12-10T00:00:00Z', 'the time is on its card');
  const stop = e(9, '2026-12-24T00:00:00Z', { id: 'P-001-stop-1', kind: 'card', name: 'Stop card' });
  assert.deepEqual(ids(draw(...both, stop, e(5, '2026-12-22T00:00:00Z'))), ['P-001-stop-1', 'pr:7', 'pr:5', 'pr:1', 'pr:2', 'pr:3']);
  assert.deepEqual(ids(draw(both[0], both[2], old)), ['pr:7', 'pr:1', 'pr:3'], 'one that goes moves no other');
  assert.deepEqual(ids(heldOrder(ranked(both), new Map())), ['pr:3', 'pr:2', 'pr:1', 'pr:7'], 'opened again');
});

test('L-0217: a pull request goes back to draft and is ready again between two reads, with the list open: its card has the new time and keeps its place until the list is next opened', async () => {
  const again = '2026-12-25T14:15:00Z';
  const at = { 628: [ready('2026-12-25T10:00:00Z')], 629: [ready('2026-12-25T12:00:00Z')] };
  const pulls = [pull(), pull({ number: 629 })];
  const { d, later } = await open(pulls, (n) => ({ ok: true, moves: at[n] }));
  const rows = (shown) => { const m = homeModel(d.world().home); return heldOrder(m.rows, shown).map((e, i) => ({ id: e.id, due: e.due_at, card: textIn(waitRowNode(e, i, m)) })); };
  const shown = new Map();
  assert.deepEqual(rows(shown).map((r) => [r.id, r.due]), [['pr:628', '2026-12-25T10:00:00Z'], ['pr:629', '2026-12-25T12:00:00Z']]);
  at[628] = [...at[628], move('convert_to_draft', '2026-12-25T14:14:00Z'), ready(again)];
  pulls[0] = pull({ updated_at: again });
  await later(6);
  const held = rows(shown);
  assert.deepEqual(held.map((r) => [r.id, r.due]), [['pr:628', again], ['pr:629', '2026-12-25T12:00:00Z']]);
  assert.match(held[0].card, /^1 .*waiting 1 min/);
  assert.deepEqual(rows(new Map()).map((r) => r.id), ['pr:629', 'pr:628'], 'opened again');
  d.desk.stop();
});

test('The records\' rows in "Done" still leave out a merged item/ pull request (S-034, Areas touched; L-0213)', () => {
  const merged = (number, head) => ({ number, title: `Pull request ${number}`, head, mergedAt: '2026-12-25T13:00:00Z', state: 'MERGED' });
  const rows = recordDone({ ...SD, model: 'v2.5' }, {}, { pulls: { list: [merged(627, 'item/P-005'), merged(626, 'build/x')] } }, null, Date.parse(START));
  assert.deepEqual(rows.map((r) => r.code), ['#626']);
});

const page = (list, link) => ({ status: 200, body: JSON.stringify(list), headers: link ? { Link: link } : {} });
const EVENTS = `https://api.github.com/repos/${SD.repo}/issues/628/events?per_page=100`;
const read = async (pages) => {
  const f = fakeFetch([(url) => pages[url]]);
  const r = await readBlobs({ project: SD, blobs: [], history: [], compare: [], moves: [628] }, { token: 't', fetch: f, now: () => NOW });
  return { state: r.state, a: r.moves[628], asked: f.calls.map((c) => c.url) };
};
const links = (last) => `<${EVENTS}&page=2>; rel="next", <${EVENTS}&page=${last}>; rel="last"`;

test('J2: the first page and the last are read, two at most, cut to the moves; with pages skipped and no move on the last, not read', async () => {
  const other = { ...move('labeled', OPENED), actor: { login: 'x' } };
  let r = await read({ [EVENTS]: page([other, { ...ready(READY), actor: { login: 'x' } }]) });
  assert.deepEqual([r.a, r.asked], [{ ok: true, moves: [ready(READY)] }, [EVENTS]]);
  r = await read({ [EVENTS]: page([ready(OPENED)], links(2)), [`${EVENTS}&page=2`]: page([other]) });
  assert.deepEqual(r.a.moves, [ready(OPENED)]);
  r = await read({ [EVENTS]: page([ready(OPENED)], links(4)), [`${EVENTS}&page=4`]: page([ready(READY)]) });
  assert.deepEqual([r.a.moves, r.asked.length], [[ready(OPENED), ready(READY)], 2]);
  r = await read({ [EVENTS]: page([ready(OPENED)], links(4)), [`${EVENTS}&page=4`]: page([other]) });
  assert.deepEqual(r.a, { ok: true, moves: null });
  r = await read({ [EVENTS]: page([ready(OPENED)], links(2)), [`${EVENTS}&page=2`]: { status: 403, body: '{}' } });
  assert.deepEqual([r.state, r.a], ['ok', { ok: false, status: 403 }], 'the last refused is a refused read, and never fails the call');
});

test('J2: the blob call takes at most 8 pull requests\' moves, each 2 of its 25, and refuses what is not a number', async () => {
  _resetKeyCache();
  const key = await makeKey('kid-1');
  const jwt = await signJwt(key, goodClaims());
  const f = fakeFetch([certsRoute([key]), (url) => (url.includes('/issues/') ? page([]) : url.includes('/git/blobs/') ? { status: 200, body: 'x' } : undefined)]);
  const call = async (body) => (await handle({ request: request('/api/blobs', { jwt, body: { project: SD.name, ...body } }), env: ENV }, 'blobs', { fetch: f, now: () => NOW })).status;
  const blobs = (n) => Array.from({ length: n }, (_, i) => i.toString(16).padStart(40, 'c'));
  const eight = [1, 2, 3, 4, 5, 6, 7, 8];
  assert.equal(await call({ moves: eight, blobs: blobs(9) }), 200);
  assert.equal(await call({ moves: eight, blobs: blobs(10) }), 400);
  for (const moves of [[...eight, 9], ['1'], [0], 5]) assert.equal(await call({ moves }), 400, JSON.stringify(moves));
});
