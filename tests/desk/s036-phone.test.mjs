// Spec S-036 J2, first half: a phone that opens an older ready-made list and brings it up to date itself ends with the very
// list the project's job makes at main's head now, with no push since, with one, and with 50: when each spec was frozen, the
// word each record was filed with, every commit of an open branch, and every pull request. The phone is the real scheduler,
// server and page code over GitHub as Git tells it. Every record here is made up.
// join-test: S-036/J2
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { READY_VERSION, eventsAt, keptReadOf } from '../../src/lib/ready.js';
import { SMALL_HOUR_MS } from '../../src/lib/smallask.js';
import { pageStoreName } from '../../src/lib/scheduler.js';
import { makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { deskRead, fixedPulls, makeRepo } from './ready-records.mjs';
import { POOM, SD } from './helpers.mjs';

const dirs = [];
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });
const t = (min) => new Date(Date.parse('2026-10-07T09:00:00Z') + min * 60_000).toISOString().replace('.000Z', 'Z');
const spec = (id, status, more = '') => `# Spec ${id} — A sample\n\nstatus: ${status}   workstream: P-001\n${more}`;
const DRAFT = 'draft   frozen_at: —';
const FROZEN = 'frozen   frozen_at: 2026-10-01'; // its own day is not the commit's: only the versions on main's line say which froze it
const on = (branch, min, message, files, over = {}) => ({ on: branch, by: 'builder', at: t(min), message, files, ...over });

// what the older list was made from
const OLD = [
  on('main', -31, 'The stop record', { 'intake/desk-ready-list.json': '{"stopped":[],"withdrawn":[]}\n' }),
  on('main', -30, 'Four specs', { 'specs/S-011.md': spec('S-011', DRAFT), 'specs/S-012.md': spec('S-012', DRAFT), 'specs/S-014.md': spec('S-014', FROZEN), 'experiments/EXP-001-a.md': '# Experiment registration — EXP-001\n\nfrozen: 2026-10-06\n' }),
  on('build/lamp', -20, 'A lamp', { 'src/lamp.js': '1;\n' }, { from: 'main' }),
  on('build/lamp', -19, 'A second lamp', { 'src/lamp.js': '2;\n' }),
];
// what came after it, on main and beside it
const NEW = [
  on('main', 10, 'Freeze S-011', { 'specs/S-011.md': spec('S-011', FROZEN) }, { by: 'definer' }),
  on('main', 11, 'Reword it', { 'specs/S-011.md': spec('S-011', FROZEN, '\nMore words.\n') }),
  on('build/lamp', 12, 'A third lamp', { 'src/lamp.js': '3;\n' }),
  on('build/fifteen', 13, 'Two specs on a branch', { 'specs/S-015.md': spec('S-015', DRAFT), 'specs/S-016.md': spec('S-016', DRAFT) }, { from: 'main' }),
  on('build/fifteen', 14, 'Freeze S-015', { 'specs/S-015.md': spec('S-015', FROZEN) }),
  { on: 'main', merge: 'build/fifteen', by: 'orchestrator', at: t(15), message: 'Merge pull request #5 from o/build/fifteen' },
  on('main', 16, 'Take S-014 out; a review round and an experiment', { 'reviews/S-012/critic-odd-name.md': '# A round\n\nVerdict: FAIL\nOutcome: One thing is missing.\n', 'experiments/EXP-002-b.md': '# Experiment registration — EXP-002\n\nfrozen: —\n' }, { gone: ['specs/S-014.md'] }),
  on('main', 17, 'S-014 comes back', { 'specs/S-014.md': spec('S-014', DRAFT) }),
  on('main', 18, 'S-016 frozen on main; the experiment begun', { 'specs/S-016.md': spec('S-016', FROZEN), 'experiments/EXP-002-b.md': '# Experiment registration — EXP-002\n\nfrozen: 2026-10-07\n' }),
  on('build/new', 19, 'One', { 'src/new.js': '1;\n' }, { from: 'main' }),
  on('build/new', 20, 'Two', { 'src/new.js': '2;\n' }),
];
const many = Array.from({ length: 50 }, (_, i) => on('main', 30 + i, `Push ${i}`, i === 25 ? { 'specs/S-012.md': spec('S-012', FROZEN) } : i > 25 && i < 40 ? { 'specs/S-012.md': spec('S-012', FROZEN, `\n${i}\n`) } : { [`docs/notes/${i % 7}.md`]: `${i}\n` }));

function world(project, steps, pulls) {
  const dir = mkdtempSync(join(tmpdir(), 's036-phone-'));
  dirs.push(dir);
  const git = makeRepo(dir, steps);
  const base = fixedPulls(project, git);
  const nodes = [...pulls(git), ...JSON.parse(base.pages[0]).data.repository.pullRequests.nodes.map((n) => ({ ...n, updatedAt: n.closedAt || n.createdAt }))]
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  // pages of three, so that how far the phone goes on is seen
  const pages = [];
  for (let i = 0; i < nodes.length; i += 3) pages.push(JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: i + 3 < nodes.length, endCursor: String(i / 3 + 1) }, nodes: nodes.slice(i, i + 3) } } } }));
  const given = { ...base, pages };
  return { dir, git, given, set: (at, run) => makeSet({ project, dir, commit: git(['rev-parse', 'main']).trim(), pulls: given, at, run }) };
}
const pull = (number, title, head, updatedAt, over = {}) => ({ number, title, body: '', state: 'OPEN', createdAt: t(-15), updatedAt, mergedAt: null, closedAt: null, headRefName: head, mergeCommit: null, changedFiles: 1, files: { nodes: [] }, commits: { nodes: [] }, ...over });
const older = [11, 12, 13, 14, 15, 16, 17].map((n) => pull(n, `Closed ${n}`, `build/c${n}`, t(-600 - n), { state: 'CLOSED', createdAt: t(-900 + n), closedAt: t(-600 - n) }));
const pullsOld = () => [pull(3, 'A lamp', 'build/lamp', t(-14)), ...older];
const pullsNew = (git) => {
  const oid = git(['log', '--merges', '--first-parent', '-1', '--format=%H', 'main']).trim();
  return [pull(3, 'A lamp, brighter', 'build/lamp', t(12)), pull(5, 'Two specs', 'build/fifteen', t(15), { state: 'MERGED', createdAt: t(14), mergedAt: t(15), closedAt: t(15), mergeCommit: { oid, message: 'Merge pull request #5 from o/build/fifteen', author: { name: 'orchestrator' } } }),
    pull(6, 'New', 'build/new', t(20), { createdAt: t(20) }), ...older];
};
const MADE = t(0);
// a v2.5 project, whose pull requests no page read before S-036, in the place of the one that keeps the stop record
const OLDER_MODEL = { ...POOM, name: SD.name, repo: SD.repo, defaultBranch: SD.defaultBranch };

for (const project of [SD, OLDER_MODEL]) for (const [pushes, steps, pulls] of [[0, OLD, pullsOld], [1, [...OLD, ...NEW.slice(0, 1)], pullsOld], [50, [...OLD, ...NEW, ...many], pullsNew]]) {
  test(`S-036 J2: ${project.model}, ${pushes} pushes to main since the list was made: the phone's list, brought up to date, is the one the job makes now`, async () => {
    const then = world(project, OLD, pullsOld);
    const from = { packed: await packSet(then.set(MADE, '7')), commit: then.git(['rev-parse', 'main']).trim(), run: '7', at: MADE };
    const now = world(project, steps, pulls);
    const start = Date.parse(t(120));
    const r = await deskRead(project, now.dir, now.given, start, 90, from);
    assert.ok(r.done, 'the read ended');
    const made = now.set(new Date(r.nowMs).toISOString().replace(/\.\d+Z$/, 'Z'), '8');
    const [his, mine] = [r.read, JSON.parse(JSON.stringify(keptReadOf(made.reads)))];
    // one that was frozen once and is a draft now gives no step: whether the phone knows of it is no difference
    const stand = (f) => Object.fromEntries(Object.entries(f.frozen).filter(([p]) => /^status: frozen/m.test(now.git(['show', `main:${p}`]))));
    assert.deepEqual([stand(his.facts), his.facts.words], [stand(mine.facts), mine.facts.words]);
    assert.deepEqual(his.branchCommits, mine.branchCommits);
    assert.deepEqual(his.pulls.list, mine.pulls.list);
    const [a, b] = [his.built.value, JSON.parse(JSON.stringify(made.list.built.value))].map((v) => ({ ...v, events: new Map(eventsAt(v.events, made.list.turns, r.nowMs).map((e) => [e.id, e])) }));
    assert.deepEqual([...a.events.keys()].sort(), [...b.events.keys()].sort(), 'the same steps');
    for (const [id, e] of b.events) assert.deepEqual(a.events.get(id), e, id);
    assert.deepEqual(a.sessions, b.sessions);
    // no more is asked of GitHub than what has changed
    const page = r.asked.flatMap((c) => c.page || []);
    if (!pushes) assert.deepEqual(page.map((x) => x.k).sort(), ['blob', 'branches', 'tree'], JSON.stringify(page)); // the blob: the one file no set can hold
    assert.ok(r.asked.filter((c) => c.pulls).length <= 2, 'the pull requests changed since, and no others');
    if (pushes === 50) assert.ok(page.length < 60, `${page.length} reads`);
  });
}

test('S-036: a list kept from a set of version 1, or by a desk before this one, is not drawn: one of this version is asked for first, and what the phone had read is kept for where none is to be had', async () => {
  const w = world(SD, OLD, pullsOld);
  const packed = await packSet(w.set(MADE, '7'));
  const commit = w.git(['rev-parse', 'main']).trim();
  const start = Date.parse(t(120));
  const first = (await deskRead(SD, w.dir, w.given, start, 90, { packed, commit, run: '7', at: MADE })).read;
  const strip = ({ facts, branchCommits, pulls, ...k }) => k;
  for (const kept of [{ ...strip(first), set: { ...first.set, version: 1 } }, { ...strip(first), set: undefined }]) {
    const taken = await deskRead(SD, w.dir, w.given, start, 90, { packed, commit, run: '7', at: MADE, kept });
    assert.deepEqual([taken.took, taken.read.set.version, Object.keys(taken.read.facts.frozen).length > 0], [['list', 'reads'], first.set.version, true]);
    const none = await deskRead(SD, w.dir, w.given, start, 90, { packed: null, kept });
    assert.ok(none.done);
    assert.deepEqual([...new Set(none.took)], ['list']);
    // main has moved and GitHub's file store fails, twice running: the phone's own is drawn at once, not after half a minute
    const moved = world(SD, [...OLD, ...NEW, ...many], pullsNew);
    await deskRead(SD, moved.dir, moved.given, start, 90, { packed: null, kept, first: async (d) => { for (let s = 0; s <= 40; s += 4) { assert.ok(d.desk.pageReads(d.name).drawable, `no list drawn ${s} seconds after`); await d.pass(4000); } } });
    assert.deepEqual(none.asked.flatMap((c) => c.page || []).filter((x) => x.k === 'history' || x.k === 'list'), [], 'nothing it holds is read again');
  }
  // one of this version is drawn as it is, and no other is asked for
  assert.deepEqual((await deskRead(SD, w.dir, w.given, start, 90, { packed, commit, run: '7', at: MADE, kept: first })).took, []);
});

test('S-036: a list from a set that holds no pull requests, its project having more than the job reads, is whole: a later opening draws it and asks for no other', async () => {
  const w = world(SD, OLD, pullsOld);
  const endless = { ...w.given, pages: w.given.pages.map((p) => p.replace('"hasNextPage":false', '"hasNextPage":true')) };
  const commit = w.git(['rev-parse', 'main']).trim();
  const set = await packSet(makeSet({ project: SD, dir: w.dir, commit, pulls: endless, at: MADE, run: '7' }));
  const from = { packed: set, commit, run: '7', at: MADE };
  const first = await deskRead(SD, w.dir, w.given, Date.parse(t(120)), 90, from);
  assert.deepEqual([first.took, first.read.pulls === undefined, first.read.set.noPulls], [['list', 'reads'], true, true]);
  let drawn = null;
  const again = await deskRead(SD, w.dir, w.given, Date.parse(t(240)), 90, { ...from, kept: first.read, first: async (d) => { drawn = d.desk.pageReads(d.name).drawable; } });
  assert.deepEqual([drawn, again.took], [true, []]);
});

// ---------- a page left, and pull requests that change while main stands still ----------
const rowsOf = (w, repo) => w.pages[repo].events || [];
const builtKept = async (d) => { d.desk.keepPages(); await d.pass(0); return (await d.pageStore.load(pageStoreName(d.name))).built; };
for (const project of [SD, OLDER_MODEL]) test(`S-036 AC6: ${project.model}, a page left keeps every pull request its list holds, on home, on the phone and back on the page, and nothing is built again where nothing moved`, async () => {
  const w = world(project, OLD, pullsOld);
  const packed = await packSet(w.set(MADE, '7'));
  const commit = w.git(['rev-parse', 'main']).trim();
  let seen = null;
  await deskRead(project, w.dir, w.given, Date.parse(t(120)), 90, { packed, commit, run: '7', at: MADE, then: async (d) => {
    await d.pass(120_000);
    const before = rowsOf(d.world(), d.repo);
    assert.equal(before.filter((e) => /\/pull\/1[1-7]$/.test((e.links || [])[0] || '') || /^Closed 1[1-7]/.test(e.title || '')).length > 0, true, 'its closed pull requests are rows');
    const kept = await builtKept(d);
    const asked = d.asked.length;
    d.desk.leavePage(d.name);
    for (let m = 0; m < 6; m += 1) { assert.equal(rowsOf(d.world(), d.repo), before, `home, ${m} minutes after`); await d.pass(60_000); }
    assert.deepEqual((await builtKept(d)).key, kept.key, 'the phone keeps the same list');
    assert.equal(d.asked.slice(asked).filter((c) => c.pulls).length, 0, 'nor are any read again');
    d.world().shown(d.repo);
    assert.equal(rowsOf(d.world(), d.repo), before, 'back on the page, at once');
    await d.pass(120_000);
    assert.equal(rowsOf(d.world(), d.repo), before);
    seen = d.desk.snapshot(d.name).pulls;
  } });
  assert.deepEqual([seen.reach, seen.unread, seen.current, seen.all.length > 7], ['whole', false, true, true]);
});

test('S-036 AC6: a closed pull request renamed while main stands still is read in the next opening before its list is confirmed, and once a day in one left open', async () => {
  const w = world(OLDER_MODEL, OLD, pullsOld);
  const packed = await packSet(w.set(MADE, '7'));
  const commit = w.git(['rev-parse', 'main']).trim();
  const from = { packed, commit, run: '7', at: MADE };
  const first = (await deskRead(OLDER_MODEL, w.dir, w.given, Date.parse(t(120)), 90, from)).read;
  const nodes = w.given.pages.flatMap((p) => JSON.parse(p).data.repository.pullRequests.nodes);
  const rename = (title, at) => {
    const l = [...nodes.filter((n) => n.number !== 14), { ...nodes.find((n) => n.number === 14), title, updatedAt: at }].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
    w.given.pages.splice(0, Infinity, ...Array.from({ length: Math.ceil(l.length / 3) }, (_, i) => JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: i * 3 + 3 < l.length, endCursor: String(i + 1) }, nodes: l.slice(i * 3, i * 3 + 3) } } } })));
  };
  const day = 24 * 60;
  rename('Another name', t(4 * day));
  let sure = null;
  await deskRead(OLDER_MODEL, w.dir, w.given, Date.parse(t(4 * day + 120)), 90, { ...from, kept: first, then: async (d) => {
    const title = () => d.desk.snapshot(d.name).pulls.all.find((x) => x.number === 14).title;
    await d.pass(60_000);
    sure = [title(), d.desk.snapshot(d.name).pulls.current];
    const pages = () => d.asked.filter((c) => c.pulls).length;
    assert.equal(pages(), 1, 'one read');
    rename('A third name', t(4 * day + 200));
    await d.pass(6 * 3_600_000);
    assert.equal(pages(), 1, 'and none in the hours after');
    await d.pass(19 * 3_600_000);
    assert.deepEqual([title(), pages()], ['A third name', 2]);
  } });
  assert.deepEqual(sure, ['Another name', true]);
});

test('S-036: a list a desk before this one kept without its records\' facts, branch commits or pull requests, though its set is of this version, is short: a ready-made one is asked for', async () => {
  const w = world(SD, OLD, pullsOld);
  const from = { packed: await packSet(w.set(MADE, '7')), commit: w.git(['rev-parse', 'main']).trim(), run: '7', at: MADE };
  const start = Date.parse(t(120));
  const whole = (await deskRead(SD, w.dir, w.given, start, 90, from)).read;
  for (const gone of [['facts', 'branchCommits', 'pulls'], ['facts'], ['branchCommits'], ['pulls']]) {
    const kept = Object.fromEntries(Object.entries(whole).filter(([k]) => !gone.includes(k)));
    const r = await deskRead(SD, w.dir, w.given, start, 90, { ...from, kept });
    assert.deepEqual([r.took, Object.keys(r.read.branchCommits).length, r.read.pulls.list.length], [['list', 'reads'], Object.keys(whole.branchCommits).length, whole.pulls.list.length], gone.join());
  }
});

// ---------- beside S-039: a confirmed list is greyed once for each push, and for nothing that brings it nothing new ----------
/** The project's page held open on a confirmed list. `drawn` gets every drawing the desk asks for from there on: whether it is greyed, its list and its checks. */
async function heldOpen(project, w, more, then) {
  const packed = await packSet(w.set(MADE, '7'));
  const commit = w.git(['rev-parse', 'main']).trim();
  const drawn = [];
  let on = false;
  const look = (world, repo = project.repo) => { const p = world().pages[repo]; drawn.push({ grey: p.unread.plan || p.unread.records || p.unread.branches || p.asOf != null, events: p.events, checks: p.checks }); };
  await deskRead(project, w.dir, w.given, Date.parse(t(120)), 90, { packed, commit, run: '7', at: MADE, ...more, drawn: (world) => { if (on) look(world); }, then: async (d) => {
    await d.pass(120_000);
    look(d.world);
    assert.deepEqual([drawn[0].grey, d.desk.pageReads(d.name).sure], [false, true], 'the setting: confirmed');
    on = true;
    await then(d, drawn);
    on = false;
  } });
}
for (const project of [SD, OLDER_MODEL]) test(`S-036 AC6 with S-039 AC1: ${project.model}, the day's read of the pull requests greys no page where nothing moved, nor where GitHub refuses it, nor does leaving the page and coming back`, async () => {
  const w = world(project, OLD, pullsOld);
  await heldOpen(project, w, {}, async (d, drawn) => {
    const reads = () => d.asked.filter((c) => c.pulls).length;
    const was = reads();
    for (let h = 0; h < 25; h += 1) await d.pass(3_600_000);
    assert.equal(reads(), was + 1, 'the setting: read once more in the day');
    w.given.pages.splice(0, Infinity, '{"data":null}');
    for (let h = 0; h < 24; h += 1) await d.pass(3_600_000);
    assert.ok(d.desk.snapshot(d.name).pulls.failure, 'the setting: refused');
    d.desk.leavePage(d.name);
    await d.pass(600_000);
    d.world().shown(d.repo);
    await d.pass(600_000);
    assert.ok(drawn.length > 50, `${drawn.length} drawings`);
    assert.deepEqual([drawn.filter((x) => x.grey).length, drawn.every((x) => x.events === drawn[0].events)], [0, true]);
  });
});

test('S-036 AC5 with S-039 AC1: the small file\'s arrival, the first and the later ones, greys no confirmed list and builds none again', async () => {
  const w = world(SD, OLD, pullsOld);
  const oid = w.git(['rev-parse', 'main']).trim();
  let n = 0;
  const small = async () => { n += 1; return n === 1 ? { failed: true } : { value: { project: SD.repo, version: READY_VERSION, run: String(n), made_at: t(120 + n), part: 'checks', pulls: [], main: n > 2 ? [{ run: '5', commit: oid.slice(0, 12), flow: 'governance', word: 'failed', ended: Date.parse(t(5)) / 1000 }] : [], deploys: [], left: 0 } }; };
  await heldOpen(SD, w, { small }, async (d, drawn) => {
    const { version } = d.desk.pageReads(d.name);
    for (let k = 0; k < 4; k += 1) await d.pass(SMALL_HOUR_MS + 60_000);
    assert.ok(n >= 4, `the setting: ${n} asked for`);
    assert.deepEqual([...new Set(drawn.map((x) => (x.checks && x.checks.value ? x.checks.value.main.length : null)))], [null, 0, 1], 'the setting: each is on the page');
    assert.deepEqual([drawn.filter((x) => x.grey).length, drawn.every((x) => x.events === drawn[0].events), d.desk.pageReads(d.name).version], [0, true, version]);
  });
});
