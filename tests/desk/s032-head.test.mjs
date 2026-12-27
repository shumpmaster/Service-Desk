// S-032: a long list's file starts with a head, which the page draws, greyed, while the rest arrives. The locked checks
// (tests/acceptance/S-032/) see it on the real page; here are the rules and their awkward cases, one at a time.
// join-test: S-032/J1
// join-test: S-032/J2
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { NR, PAGE_WORDS, overlayOf, pageModel, pageNode } from '../../src/lib/tl-page.js';
import { SHEET_WORDS } from '../../src/lib/tl-sheets.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { bellModel, bellNode, bellSheetNode, homeBell } from '../../src/lib/tl-bell.js';
import { headOf } from '../../src/lib/ready-head.js';
import { READY_HEADERS as H, READY_TAG, READY_VERSION, checkReady, createHeadReader, sha256Of } from '../../src/lib/ready.js';
import { FALLBACK_MS, HEAD_MS, createReadyReader, createReadySet } from '../../src/lib/readyset.js';
import { headDiffers } from '../../src/tools/ready-proof.mjs';
import { headFor, listText } from '../../src/tools/ready-list.mjs';
import { fakeClock } from './helpers.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-20T18:00:00Z';
const SETS = ['a', 'b'].map((c) => c.repeat(40));
const NAMES = { kind: READY_TAG, project: REPO, version: READY_VERSION, commit: SETS[0], made_at: '2026-12-20T17:00:00Z', run: '7', part: 'list' };
const sha = (k) => String(k).padStart(40, '0');
const at = (k) => new Date(Date.parse('2026-11-01T12:00:00Z') + k * 3600_000).toISOString().replace('.000Z', 'Z');
const PLAN = { 'docs/projects/P-001.md': '# P-001 — a sample\n\n## 3. The plan\n- Build it (M1) · done when it is · phase: Build\n- Try it (M2) · done when it is tried · phase: Build\n- Ship it (M3) · done when it ships · phase: Launch\n\n## 4. Later\nMore words.\n' };
const step = (k, over = {}) => ({ id: `${REPO}/commit/${sha(k)}`, project: REPO, kind: 'commit', kind_name: null, title: `Step ${k} — “été”`, plain_title: NR, outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null,
  writer: 'agent builder', occurred_at: at(k), recorded_at: at(k), offset_known: true, piece: NR, milestones: [k < 200 ? 'M1' : 'M2'], session: NR, number: null, source: `https://github.com/${REPO}/commit/${sha(k)}`, links: [], reconstructed: false,
  supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
/** 900 steps, the first 200 of one milestone; one, long ago, waits on the owner. */
function listOf(n = 900, plans = PLAN) {
  const events = Array.from({ length: n }, (_, k) => step(k, k === 120 ? { waits_on_owner: true, state: 'waiting', state_word: 'Waits on you' } : {}));
  const levels = [];
  numberEvents(events, () => plans, () => [], levels);
  return { ...NAMES, store: 1, built: { form: 1, key: 'k', value: { events, levels, offMain: [], plans, sessions: [] } }, turns: [], later: null };
}
const LIST = listOf();
const HEAD = headOf(LIST);
const WAITS = LIST.built.value.events[120].id;
const line = (o, head = HEAD) => listText({ ...o }, head);
const model = (list, facts = null, over = {}) => pageModel({ now: NOW, project: REPO, events: list.built.value.events, levels: list.built.value.levels, files: list.built.value.plans, sessions: [], sessionsUnread: true, facts, runsActive: null,
  asOf: { at: NAMES.made_at, cant: false }, unreadParts: { plan: true, records: true, branches: true }, read: { ok: NOW, failed: null }, waiting: [], view: {}, ...over });
const walk = (x, f) => { if (Array.isArray(x)) x.forEach((y) => walk(y, f)); else if (x && typeof x === 'object') { f(x); walk(x.children, f); } };
const all = (tree, k) => { const out = []; walk(tree, (x) => { if (x.attrs && String(x.attrs['data-k'] || '').startsWith(k)) out.push(x); }); return out; };
const text = (x) => (Array.isArray(x) ? x.map(text).join('') : x && typeof x === 'object' ? text(x.children) : String(x ?? ''));

test('J1: the head draws what the whole list draws, and the proof finds each number in it that is wrong', () => {
  assert.ok(HEAD.built.value.events.length < 340, `${HEAD.built.value.events.length} steps`);
  assert.equal(headDiffers(LIST, HEAD), null);
  let n = 0;
  const raise = (path) => {
    const of = (h) => path.reduce((x, k) => x[k], h.facts);
    for (const k of Object.keys(of(HEAD))) {
      const v = of(HEAD)[k];
      if (v && typeof v === 'object') raise([...path, k]);
      if (typeof v !== 'number') continue;
      const h = structuredClone(HEAD);
      of(h)[k] += 1;
      n += 1;
      assert.ok(headDiffers(LIST, h), `${[...path, k].join('.')} raised by one was not found`);
    }
  };
  raise([]);
  assert.ok(n > 5, `${n} numbers`);
  assert.equal(headDiffers(LIST, HEAD), null);
});

test('J1: words in the facts that are wrong are found too: a lane\'s name, a mark\'s lane, a step with no row, a session that worked here', () => {
  const pull = (n) => `https://github.com/${REPO}/pull/${n}`;
  const session = (k, id, kind) => step(k, { id: `${REPO}/${kind}/${id}`, kind, session: { id }, source: `https://claude.ai/code/${id}`, milestones: NR });
  const events = Array.from({ length: 900 }, (_, k) => step(k));
  events[10] = step(10, { id: `${REPO}/pull request/20`, kind: 'pull request', source: pull(20), title: 'The title of 20', state_word: 'Merged' });
  events[20] = step(20, { links: [pull(21)] }); // the check below is of this commit, which the head does not hold
  events[880] = step(880, { links: [pull(20)] });
  events[885] = step(885, { id: `${REPO}/check/885`, kind: 'check', source: `https://github.com/${REPO}/actions/runs/885`, links: [events[20].source] });
  events[890] = session(890, 'session_nowhere', 'session start');
  const sessions = [{ session: 'session_nowhere', started_at: at(890), ended_at: null, projects: [] }, { session: 'session_here', started_at: at(891), ended_at: at(892), projects: [REPO], project: REPO }];
  const levels = [];
  numberEvents(events, () => PLAN, () => [], levels);
  const list = { ...LIST, built: { ...LIST.built, value: { ...LIST.built.value, events, levels, sessions } } };
  const head = JSON.parse(JSON.stringify(headOf(list))); // as the phone reads it, and as the proof is given it
  assert.equal(headDiffers(list, head), null);
  const { facts } = head;
  assert.deepEqual([Object.keys(facts.names), Object.keys(facts.on), facts.unlisted, facts.here], [['pr:20'], [events[885].id], [events[890].id], ['session_here']], 'the setting');
  const wrong = {
    'a lane\'s title': (f) => { f.names['pr:20'][0] += ' x'; }, 'its number': (f) => { f.names['pr:20'][1] = '#99'; }, 'its state': (f) => { f.names['pr:20'][2] = 'Open'; }, 'no name for it': (f) => { delete f.names['pr:20']; },
    'a mark on another lane': (f) => { f.on[events[885].id] = 'pr:20'; }, 'a mark on main': (f) => { f.on[events[885].id] = null; }, 'no lane said for it': (f) => { delete f.on[events[885].id]; },
    'a step with no row, not said': (f) => { f.unlisted = []; }, 'a step with a row, said to have none': (f) => { f.unlisted.push(events[899].id); },
    'a session that worked here, not said': (f) => { f.here = []; }, 'one that did not, said to have': (f) => { f.here.push('session_nowhere'); },
  };
  for (const [what, change] of Object.entries(wrong)) { const h = structuredClone(head); change(h.facts); assert.ok(headDiffers(list, h), `${what}: not found`); }
});

test('J1: a phase none of the head\'s steps is in is still the one the page names', () => {
  const events = Array.from({ length: 700 }, (_, k) => step(k, k < 60 ? {} : { milestones: NR }));
  const levels = [];
  numberEvents(events, () => PLAN, () => [], levels);
  const list = { ...LIST, built: { ...LIST.built, value: { ...LIST.built.value, events, levels } } };
  const head = headOf(list);
  assert.ok(!head.built.value.events.some((e) => Number(events.findIndex((x) => x.id === e.id)) < 60), 'the setting: the head holds a step of the phase');
  assert.equal(headDiffers(list, head), null);
  assert.deepEqual(model({ built: head.built }, head.facts).phase, model(list).phase);
});

test('J1: where a size is given, no more steps than fit; none at all where even the opening doesn\'t', () => {
  const small = headOf(LIST, (t) => (JSON.parse(t).head.built.value.events.length > 100 ? 1e6 : 1));
  assert.ok(small.built.value.events.length <= 100);
  assert.equal(headDiffers(LIST, small), null);
  assert.equal(headOf(LIST, () => 1e6), null);
  assert.deepEqual(headFor(listOf(30)), { head: null, why: null, fault: false }); // a small list needs none, and nothing is said of it
});

const read = async (bytes, named = NAMES, size = 1) => {
  const got = [];
  const r = createHeadReader(named, (h) => got.push(h));
  for (let i = 0; i < bytes.length; i += size) { r.piece(bytes.subarray(i, i + size)); if (i % 512 < size) await new Promise((k) => { setImmediate(k); }); }
  for (let i = 0; i < 40 && !got.length; i += 1) await new Promise((k) => { setTimeout(k, 10); }); // unpacked on another thread, in the machine's own time
  r.stop();
  return got;
};

test('J2: the head is read from the pieces as they come, before the rest of the file is here', async () => {
  const file = gzipSync(line(LIST));
  assert.deepEqual(await read(file, NAMES, 97), [HEAD]);
  assert.deepEqual(await read(file.subarray(0, Math.round(file.length * 0.75)), NAMES, 1000), [HEAD]);
  const v = await checkReady(new Uint8Array(file), { ...NAMES, sha256: await sha256Of(new Uint8Array(file)) });
  assert.equal(v.ok, true);
  assert.equal('head' in v.value, false);
});

test('AC6: a file with no head, one of another set, and one that is not in its form give none, and say nothing', async () => {
  const bad = (change) => { const h = structuredClone(HEAD); change(h); return gzipSync(line(LIST, h)); };
  assert.deepEqual(await read(gzipSync(line(LIST, null)), NAMES, 1000), []);
  for (const k of ['project', 'version', 'commit', 'run', 'made_at']) assert.deepEqual(await read(gzipSync(line(LIST)), { ...NAMES, [k]: k === 'version' ? 99 : 'x' }, 1000), [], k);
  assert.deepEqual(await read(gzipSync(line(LIST, { note: 'no steps' })), NAMES, 1000), []);
  for (const f of [(h) => { h.built.value.events = {}; }, (h) => { h.built.value.events = []; }, (h) => { delete h.facts.gaps; }, (h) => { h.facts.phase = 'Build'; }, (h) => { h.turns = null; }]) assert.deepEqual(await read(bad(f), NAMES, 1000), []);
  assert.deepEqual(await read(Buffer.from('not gzip at all'), NAMES, 5), []);
});

test('J2: pieces that came to early.js before the desk\'s code had loaded are read too', async () => {
  const file = new Uint8Array(gzipSync(line(LIST)));
  const headers = new Headers({ [H.commit]: NAMES.commit, [H.run]: NAMES.run, [H.at]: NAMES.made_at, [H.sha256]: 'x' });
  for (const before of [0, 1, 3]) {
    let end;
    const early = { repo: REPO, at: 0, last: 0, kept: Promise.resolve(false), done: new Promise((k) => { end = k; }), headers: before ? headers : null, parts: before ? [] : null, onPart: null };
    const third = Math.ceil(file.length / 3);
    const piece = (i) => { if (!early.parts) Object.assign(early, { headers, parts: [] }); const p = file.subarray(i * third, (i + 1) * third); early.parts.push(p); if (early.onPart) early.onPart(p); };
    for (let i = 0; i < before; i += 1) piece(i);
    const ask = createReadyReader({ fetch: () => assert.fail('asked again'), early, setTimeout, clearTimeout });
    const got = [];
    const r = ask({ repo: REPO, part: 'list', onHead: (h) => got.push(h) });
    for (let i = before; i < 3; i += 1) piece(i);
    await new Promise((k) => { setTimeout(k, 60); });
    end({ status: 200, headers, bytes: file });
    assert.equal((await r).ok, true);
    assert.deepEqual(got.map((g) => [g.named.commit, g.head]), [[NAMES.commit, HEAD]], `${before} pieces before`);
  }
});

/** One project's asking, its answers given by the test: `asks` holds each { q, end }. */
function world(over = {}) {
  const clock = fakeClock(0);
  const w = { clock, said: [], asks: [], shown: true, online: true, allowed: true, withdrawn: false };
  w.s = createReadySet({ repo: REPO, clock, shown: () => w.shown, online: () => w.online, usable: () => true, withdrawn: () => w.withdrawn, noSets: () => false, headAllowed: () => w.allowed,
    ask: (q) => new Promise((end) => { w.asks.push({ q, end }); }), change: (x) => w.said.push(x), ...over });
  w.head = (commit = SETS[0]) => w.asks.at(-1).q.onHead({ named: { ...NAMES, commit }, head: HEAD });
  w.answer = async (r) => { w.asks.at(-1).end(r); await new Promise((k) => { setTimeout(k, 60); }); };
  w.file = async (commit = SETS[0], damage = false) => { const bytes = new Uint8Array(gzipSync(line({ ...LIST, commit }))); return w.answer({ ok: true, bytes, named: { ...NAMES, commit, sha256: damage ? 'x' : await sha256Of(bytes) } }); };
  w.at = (s) => clock.runUntil(s * 1000);
  w.s.begin();
  return w;
}

test('J2: a head lets the other reads go and is drawn once; the whole list takes its place', async () => {
  const w = world();
  assert.equal(w.s.holds, true);
  w.head();
  w.head();
  assert.deepEqual([w.said, w.s.holds, w.s.z.head.commit, w.asks.length], [['free', 'head'], false, SETS[0], 1]);
  await w.file();
  assert.deepEqual([w.said, w.s.z.head, w.s.z.first.commit], [['free', 'head', 'first'], null, SETS[0]]);
});

test('AC6: a head not allowed, of a refused set, or beside a list that is drawn is not drawn', async () => {
  const w = world();
  w.allowed = false;
  w.head();
  assert.equal(w.s.z.head, null);
  w.allowed = true;
  await w.file(SETS[0], true); // it fails its check
  assert.deepEqual(w.asks.at(-1).q.refused, [SETS[0]]);
  w.head(SETS[0]);
  assert.equal(w.s.z.head, null);
  await w.file(SETS[1]);
  w.asks[0].q.onHead({ named: NAMES, head: HEAD }); // a request that is over
  assert.deepEqual([w.s.z.head, w.said], [null, ['free', 'first']]);
});

test('AC6: the rows stand 90 seconds of the time the page is shown, connection or none; then today\'s reading starts, and the file still wins', async () => {
  const w = world();
  await w.at(5);
  w.head();
  await w.at(35);
  assert.ok(!w.said.includes('fallback'), 'today\'s reading started beside a head');
  w.online = false;
  await w.at(40);
  w.shown = false; w.s.turn(); // hidden: not counted
  await w.at(140);
  w.shown = true; w.s.turn();
  await w.at(5 + 100 + HEAD_MS / 1000 - 1);
  assert.ok(w.s.z.head);
  await w.at(5 + 100 + HEAD_MS / 1000 + 1);
  assert.deepEqual([w.s.z.head, w.said], [null, ['free', 'head', 'headless', 'fallback']]);
  w.online = true;
  w.head();
  assert.equal(w.s.z.head, null, 'drawn a second time in one opening');
  assert.equal(w.asks.length, 1, 'the request was let go');
  await w.file();
  assert.equal(w.said.at(-1), 'first');
});

test('AC6: once a head\'s 90 seconds ran out, no head is drawn again in that opening, a newer set\'s neither; a whole list that passes its checks is', async () => {
  const w = world();
  await w.at(1);
  w.head(SETS[0]);
  await w.at(1 + HEAD_MS / 1000 + 1);
  assert.equal(w.said.at(-1), 'fallback', 'the setting');
  await w.answer({ failed: true, lost: true }); // the request ends; the next names no set, so the newest answers
  await w.at(300);
  assert.deepEqual([w.asks.length > 1, w.asks.at(-1).q.commit], [true, null]);
  w.head(SETS[1]);
  assert.deepEqual([w.s.z.head, w.said.filter((x) => x === 'head').length], [null, 1], 'a newer set\'s head was drawn');
  // nor after that set is refused
  await w.file(SETS[1], true);
  w.head('c'.repeat(40));
  assert.equal(w.s.z.head, null, 'a head was drawn after a refusal');
  await w.file('c'.repeat(40));
  assert.deepEqual([w.said.at(-1), w.s.z.first.commit], ['first', 'c'.repeat(40)]);
});

test('AC6: a set refused before its head\'s time ran out: the next newest one\'s head is drawn', async () => {
  const w = world();
  w.head(SETS[0]);
  await w.at(30);
  await w.file(SETS[0], true);
  w.head(SETS[1]);
  assert.deepEqual([w.s.z.head.commit, w.said], [SETS[1], ['free', 'head', 'headless', 'head']]);
  await w.at(30 + HEAD_MS / 1000 + 1);
  assert.deepEqual([w.s.z.head, w.said.at(-1)], [null, 'fallback']);
});

test('AC6: the file fails its check: the head\'s rows go, and the next newest is asked for with 30 seconds of its own', async () => {
  const w = world();
  await w.at(20);
  w.head();
  await w.at(50);
  await w.file(SETS[0], true);
  assert.deepEqual([w.s.z.head, w.said], [null, ['free', 'head', 'headless']]);
  assert.deepEqual([w.asks.length, w.asks[1].q.commit, w.asks[1].q.refused], [2, null, [SETS[0]]]);
  await w.at(50 + FALLBACK_MS / 1000 - 1);
  assert.ok(!w.said.includes('fallback'));
  await w.at(50 + FALLBACK_MS / 1000 + 1);
  assert.equal(w.said.at(-1), 'fallback');
});

test('AC6: the rest stops coming: the same set is asked for by its name; once it is gone, the newest, whose whole list takes the head\'s place', async () => {
  const w = world();
  w.head();
  await w.answer({ failed: true, lost: true });
  assert.deepEqual([w.s.z.head.commit, w.asks.length, w.asks[1].q.commit], [SETS[0], 2, SETS[0]]);
  await w.answer({ gone: true });
  assert.deepEqual([w.s.z.head.commit, w.asks.length, w.asks[2].q.commit], [SETS[0], 3, null]);
  w.head(SETS[1]);
  assert.equal(w.s.z.head.commit, SETS[0], 'another set\'s head took its place');
  await w.file(SETS[1]);
  assert.deepEqual([w.said, w.s.z.first.commit], [['free', 'head', 'first'], SETS[1]]);
});

test('AC6: a stop record read since that withdraws the set takes the head\'s rows away', async () => {
  const w = world();
  w.head();
  w.s.refuseHead('withdrawn');
  assert.deepEqual([w.said, w.s.z.head, w.asks[0].q.signal.aborted], [['free', 'head', 'headless'], null, true]);
  assert.deepEqual(w.asks[1].q.refused, [SETS[0]]);
});

test('AC6: a set asked for by its commit that is not there is gone; one the job did not put up is refused', async () => {
  const say = (status, headers = {}) => createReadyReader({ fetch: async () => new Response(null, { status, headers }), setTimeout, clearTimeout });
  const q = { repo: REPO, part: 'list', commit: SETS[0] };
  assert.deepEqual(await say(404)(q), { gone: true });
  assert.deepEqual(await say(404)({ ...q, commit: null }), { none: true });
  assert.deepEqual(await say(409, { [H.refused]: 'not-the-job' })(q), { bad: 'not-the-job', named: { commit: SETS[0] } });
});

test('AC3: where steps are missing one line says so, and with no connection that they haven\'t loaded; every count is the whole list\'s', () => {
  const head = { built: HEAD.built };
  const open = { view: { open: 'all', pages: 50 } };
  const tree = pageNode(model(head, HEAD.facts, open));
  const still = all(tree, 'tl-still');
  assert.ok(still.length >= 2, `${still.length} lines`);
  for (const x of still) assert.equal(text(x), 'Some steps here are still loading…');
  assert.equal(tree.attrs['data-head'], 'yes');
  assert.equal(text(all(pageNode(model(head, HEAD.facts, { ...open, net: 'offline' })), 'tl-still')[0]), 'Some steps here haven’t loaded.');
  const whole = pageNode(model(LIST, null, open));
  assert.deepEqual([all(whole, 'tl-still').length, whole.attrs['data-head']], [0, null]);
  const heads = (x) => { const out = []; walk(all(x, 'tl-list')[0], (y) => { if (y.attrs && y.attrs.class === 'hd') out.push(text(y)); }); return out; };
  assert.ok(heads(whole).length >= 3);
  assert.deepEqual(heads(tree), heads(whole));
});

test('AC4: a step an address names and the head does not hold is named, as still loading or as not loaded; one it holds is not', () => {
  const id = LIST.built.value.events[300].id;
  const say = (over) => { const m = model({ built: HEAD.built }, HEAD.facts, { event: id, ...over }); m.stepLoading = id; return text(all(pageNode(m), 'tl-step-loading')); };
  assert.equal(say(), `Commit ${sha(300).slice(0, 7)} is still loading, so this is Now.`);
  assert.equal(say({ net: 'offline' }), `Commit ${sha(300).slice(0, 7)} hasn’t loaded, so this is Now.`);
  assert.equal(model({ built: HEAD.built }, HEAD.facts, { event: WAITS }).target, WAITS);
});

test('AC4 (L-0223): a review still loading is called a spec review where its address alone says so, else a review', () => {
  const say = (at) => { const id = `${REPO}/review/${at}`; const m = model({ built: HEAD.built }, HEAD.facts, { event: id }); m.stepLoading = id; return text(all(pageNode(m), 'tl-step-loading')); };
  for (const at of ['reviews/S-009/plan.md', 'reviews/S-009/plan.md#round-7', 'reviews/M3B/_plan-review-r2-verbatim.md', 'reviews/M3B/_plan-critic-r1-verbatim.md', 'reviews/S-009/_plan-rounds-1-3.md#round-4',
    'reviews/7/_plan-review-s012r-round1-verbatim.md', 'reviews/7/_confirmation-review-s013-1.md', 'reviews/S-035/_draft5-plan-review-round1-verbatim.md', 'reviews/20/reviewer.md#summary-4-S-017-plan-1']) {
    assert.equal(say(at), `Spec review ${at} is still loading, so this is Now.`);
  }
  for (const at of ['reviews/18/owner.md', 'reviews/18/reviewer.md', 'reviews/20/reviewer.md#summary-4-S-017-build-1', 'reviews/M3E/_stage-g4-review-r1-verbatim.md', 'reviews/S-001-desk-v2/_critic-round1-verbatim.md',
    'reviews/S-029/_triage-plan-stop-rule-verbatim.md', 'triage/P-005-S-016-round3.md', 'dispatch-log/2026-12.jsonl:4']) {
    assert.equal(say(at), `Review ${at} is still loading, so this is Now.`);
  }
});

test('AC4: the filter comes with the whole list, and one the owner had on is not lost meanwhile', () => {
  const view = { map: { cut: 'merges', off: new Set() } };
  const some = pageNode(model({ built: HEAD.built }, HEAD.facts, { view }));
  const btn = (tree) => { let n = 0; walk(tree, (x) => { if (x.attrs && /^Filter/.test(x.attrs['aria-label'] || '')) n += 1; }); return n; };
  assert.equal(btn(some), 0);
  assert.equal(view.map.cut, 'merges');
  assert.ok(btn(pageNode(model(LIST, null, { view }))) > 0);
});

test('AC4: the bell counts nothing from a head, says the project is still loading, and Mark as seen leaves it out', () => {
  const projects = [{ project: REPO, events: null, loading: true, sessions: null, listAt: null, lists: true }, { project: 'acme/Other', events: [], sessions: [], listAt: NOW, lists: true }];
  const b = bellModel({ now: NOW, looks: { [REPO]: at(0), 'acme/Other': at(0) }, projects });
  assert.deepEqual([b.total, b.groups, b.seen.map((x) => x.project)], [0, [], ['acme/Other']]);
  assert.match(bellNode(b).attrs['aria-label'], /Still loading: Desk/);
  assert.match(text(bellSheetNode(b)), /Still loading: Desk\./);
  assert.doesNotMatch(text(bellSheetNode(b)), /Not counted yet/);
  assert.match(text(homeBell(b).line(REPO)), /still loading/);
  // on a first look too, where nothing else is counted
  assert.match(text(homeBell(bellModel({ now: NOW, looks: {}, projects })).line(REPO)), /still loading/);
});

test('AC4: under a record whose whole text is here nothing says that more is to come, or can\'t be read, greyed or with only the head; a plan the head cut short keeps its line', () => {
  const MEMO = 'research/Q-001.md';
  const plan = Object.keys(PLAN)[0];
  const words = [PAGE_WORDS.restLoading, PAGE_WORDS.restHavent, SHEET_WORDS.cantReadFile, SHEET_WORDS.notRead];
  const card = (list, facts, reader, over = {}) => text(overlayOf({ ...model(list, facts, { reader, fileState: () => 'coming', files: { ...list.built.value.plans, [MEMO]: '# A memo\n\nAll of its words.\n' }, ...over.input }), ...over.model }).node);
  const said = (t) => words.filter((w) => t.includes(w));
  for (const [what, list, facts] of [['the whole list, greyed', LIST, null], ['only the head', { built: HEAD.built }, HEAD.facts]]) {
    for (const over of [{}, { input: { net: 'offline' } }, { model: { state: 'cant' } }, { input: { fileState: () => 'failed' } }]) {
      const t = card(list, facts, MEMO, over);
      assert.ok(t.includes('All of its words.'), what);
      assert.deepEqual(said(t), [], `${what}, ${JSON.stringify(over)}`);
    }
    const cut = facts !== null;
    assert.deepEqual(said(card(list, facts, plan)), cut ? [PAGE_WORDS.restLoading] : [], `${what}: a plan`);
    assert.deepEqual(said(card(list, facts, plan, { input: { net: 'offline' } })), cut ? [PAGE_WORDS.restHavent] : [], `${what}: a plan, with no connection`);
    assert.deepEqual(said(card(list, facts, 'research/Q-002.md')), [PAGE_WORDS.restLoading], `${what}: one with none of its text here`);
  }
});
