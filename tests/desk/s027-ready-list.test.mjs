// The ready-made list's maker (spec S-027, J2; the Builder's first step): src/tools/ready-list.mjs over fixed records, and,
// where S018_CLONES names full copies and READY_PULLS their pull requests, over the three projects themselves.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { headerField } from '../../src/lib/eventbase.js';
import { READY_VERSION, checkReady, eventsAt, isWithdrawn, keptReadOf, packLedger, readyFile, readyFileOf, readyLabel, readyLabelOf, sha256Of, stopRecordOf, unpackLedger } from '../../src/lib/ready.js';
import { createPageReader, pageFileClass } from '../../src/lib/scheduler.js';
import { makeSet, packSet, readPulls, readStop } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, deskRead, fixedPulls, makeRepo } from './ready-records.mjs';
import { CONFIG, FIX, POOM, SD } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'ready-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = makeRepo(dir);
const make = (project = SD, over = {}) => makeSet({ project, dir, pulls: fixedPulls(project, git), at: FIXED_AT, run: '7', ...over });
const set = make();
const files = await packSet(set);
const named = (part, f = files[part]) => ({ project: SD.repo, version: READY_VERSION, part, commit: set.commit, run: '7', at: FIXED_AT, sha256: f.sha256 });

/** What differs between a set and the desk's own read: the built list as it stands at `nowMs`, and the records, but for the bookkeeping. */
function differences(made, read, nowMs) {
  const same = (a, b) => { try { assert.deepStrictEqual(a, b); return true; } catch { return false; } };
  const out = [];
  const value = JSON.parse(JSON.stringify(made.list.built.value));
  value.events = eventsAt(value.events, made.list.turns, nowMs);
  const his = read.built.value;
  if (!same(value.events.map((e) => e.id), his.events.map((e) => e.id))) out.push('the events\' order');
  const by = new Map(his.events.map((e) => [e.id, e]));
  for (const e of value.events) if (!same(e, by.get(e.id))) out.push(`event ${e.id}`);
  for (const k of ['sessions', 'levels', 'offMain', 'plans']) if (!same(value[k], his[k])) out.push(k);
  const kept = JSON.parse(JSON.stringify(keptReadOf(made.reads)));
  for (const k of Object.keys(read)) {
    if (['keptAt', 'version', 'built'].includes(k)) continue;
    if (k === 'branches') { if (!same(kept.branches.list, read.branches.list)) out.push(k); } else if (k === 'texts') {
      // the text of the ledger as it stands, which some of the desk's own reads keep a second time beside its versions, is none of the page's
      for (const [s, t] of Object.entries(read.texts)) if (kept.texts[s] !== t && !made.left.includes(s) && s !== read.ledger.blob) out.push(`text ${s}`);
      for (const s of Object.keys(kept.texts)) if (!(s in read.texts)) out.push(`text ${s}, the maker's alone`);
    } else if (!same(kept[k], read[k])) out.push(k);
  }
  return out;
}

test('S-027 J2: the maker\'s list and records are the desk\'s own read of the same records, 0 different', async () => {
  for (const project of [SD, POOM]) {
    const mine = make(project);
    const r = await deskRead(project, dir, fixedPulls(project, git), Date.parse(FIXED_AT));
    assert.ok(r.done, 'the desk\'s own read ended');
    assert.deepEqual(differences(mine, r.read, r.nowMs), [], project.name);
  }
});

test('S-027 J2: the same input gives the same bytes; the time and the run are part of the input', async () => {
  const again = await packSet(make());
  for (const part of ['list', 'reads']) assert.equal(again[part].sha256, files[part].sha256, part);
  assert.notEqual((await packSet(make(SD, { run: '8' }))).list.sha256, files.list.sha256);
});

test('S-027 J2: over the fixed records the output changes only with the version number', async () => {
  const versions = JSON.parse(readFileSync(join(FIX, 'ready-list', 'versions.json'), 'utf8'));
  const now = {};
  for (const part of ['list', 'reads']) now[part] = await sha256Of(gunzipSync(files[part].bytes));
  assert.equal(Math.max(...Object.keys(versions).map(Number)), READY_VERSION, 'the newest version recorded is the code\'s');
  assert.deepEqual(now, versions[READY_VERSION], 'What a ready-made set holds has changed. If that is meant, raise READY_VERSION in src/lib/ready.js and add the new version\'s line '
    + `to tests/desk/fixtures/ready-list/versions.json, leaving the old lines as they are: ${JSON.stringify(now)}`);
  const seen = Object.values(versions).map((v) => JSON.stringify(v));
  assert.equal(new Set(seen).size, seen.length, 'no two versions hold the same');
});

test('S-027 J2: what the parts hold: the numbers, sessions, levels, plans and later work; every text by its fingerprint; each ledger line once', () => {
  const { list, reads } = set;
  assert.equal(list.commit, git(['rev-parse', 'main']).trim());
  assert.ok(list.built.value.events.length > 20);
  assert.ok(list.built.value.sessions.length === 1 && Object.keys(list.built.value.plans).length === 1);
  assert.match(list.later, /A quieter bell/);
  assert.equal(reads.keep.commits.length, Number(git(['rev-list', '--count', 'main']).trim()));
  assert.equal(Object.keys(reads.keep.ledgerTexts.at).length, 3);
  assert.equal(new Set(reads.keep.ledgerTexts.lines).size, reads.keep.ledgerTexts.lines.length);
  assert.equal(set.left.length, 1, 'the one file that is not UTF-8 is left for the phone to read');
  assert.ok(!(set.left[0] in reads.keep.texts));
  const reader = createPageReader({ classOf: pageFileClass, now: () => 0 });
  assert.ok(reader.restore(keptReadOf(reads, list.built)));
  assert.deepEqual(reader.plan(30, { cycle: 1, head: reader.cur, tree: null }).map((x) => x.k), ['branches', 'blob'], 'restored, the page asks only for the branches again and the file left out');
});

test('S-027 AC2: a step that will read Stalled with time alone is told with its moment, and turns on the phone', () => {
  const { built, turns } = set.list;
  assert.equal(turns.length, 1);
  assert.equal(turns[0].after, '2026-10-06T13:30:00.000Z');
  const of = (at) => eventsAt(built.value.events, turns, Date.parse(at)).find((e) => e.id === turns[0].id);
  assert.equal(of('2026-10-06T13:30:00Z').state, 'running');
  assert.equal(of('2026-10-06T13:30:01Z').state, 'stalled');
  const later = make(SD, { at: '2026-10-06T14:00:00Z' }).list;
  assert.deepEqual(later.turns, []);
  assert.deepEqual(eventsAt(built.value.events, turns, Date.parse('2026-10-06T14:00:00Z')), later.built.value.events);
});

test('S-027 J2: the phone\'s check refuses a changed byte, a wrong name, a file cut short and a text that is not its fingerprint\'s', async () => {
  assert.ok((await checkReady(files.reads.bytes, named('reads'))).ok);
  const flipped = Buffer.from(files.list.bytes); flipped[200] ^= 1;
  assert.match((await checkReady(flipped, named('list'))).why, /bytes/);
  const cut = files.list.bytes.subarray(0, 900);
  assert.match((await checkReady(cut, { ...named('list'), sha256: await sha256Of(cut) })).why, /open/);
  for (const [k, v] of Object.entries({ project: POOM.repo, version: 2, commit: 'a'.repeat(40), run: '8', at: '2026-10-06T12:00:01Z', part: 'reads' })) assert.match((await checkReady(files.list.bytes, { ...named('list'), [k]: v })).why, new RegExp(k));
  for (const spoil of [(k) => { const s = Object.keys(k.texts)[0]; k.texts[s] += ' '; }, (k) => { k.ledgerTexts.lines[0] += ' '; }, (k) => { k.ledgerTexts.at[Object.keys(k.ledgerTexts.at)[0]][1][0] = 1e6; }]) {
    const v = structuredClone(set.reads); spoil(v.keep);
    const bytes = gzipSync(JSON.stringify(v));
    assert.equal((await checkReady(bytes, { ...named('reads'), sha256: await sha256Of(bytes) })).ok, false);
  }
});

test('S-027 J2: the maker refuses a copy with its history cut, another project\'s pull requests, and a time or run out of form', () => {
  assert.throws(() => make(SD, { at: 'today' }), /--at/);
  assert.throws(() => make(SD, { run: 'x' }), /--run/);
  assert.throws(() => make(SD, { pulls: fixedPulls(POOM, git) }), /not this project/);
  const cut = join(dir, 'cut');
  git(['clone', '-q', '--depth', '1', `file://${dir}`, cut]);
  assert.throws(() => make(SD, { dir: cut, ref: 'HEAD' }), /full/);
});

test('S-027 J2: names, labels and the ledger go there and back', () => {
  const sha = 'b'.repeat(40);
  assert.deepEqual(readyFileOf(readyFile(3, sha, 'reads')), { version: 3, commit: sha, part: 'reads' });
  for (const bad of ['desk.zip', `0-${sha}-list.json.gz`, `1-${sha}-other.json.gz`, `1-${sha}-list.json.gz.part`]) assert.equal(readyFileOf(bad), null);
  assert.deepEqual(readyLabelOf(readyLabel('7', FIXED_AT)), { run: '7', at: FIXED_AT });
  assert.equal(readyLabelOf('by hand'), null);
  const texts = { [sha]: { sha, text: 'a\nb\n' }, ['c'.repeat(40)]: { sha, text: 'a\nx\nb\n\n' }, ['d'.repeat(40)]: { sha, text: '' } };
  assert.deepEqual(unpackLedger(packLedger(texts)), texts);
});

test('S-027 J2: the pull requests are read as the desk reads them: the open list and, in a v3 project, J12\'s pages', async () => {
  const asked = [];
  const node = (n) => ({ number: n, title: 't', body: '', state: 'OPEN', createdAt: '2026-10-01T00:00:00Z', files: { nodes: [] }, commits: { nodes: [] } });
  const fetch = async (url, init) => {
    asked.push([url, init.headers.Authorization, init.body ? JSON.parse(init.body).variables.after : null]);
    if (!/graphql/.test(url)) return new Response('[]');
    const first = JSON.parse(init.body).variables.after == null;
    return new Response(JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: first, endCursor: 'c1' }, nodes: [node(first ? 2 : 1)] } } } }));
  };
  const v3 = await readPulls(SD, { token: 'job', fetch });
  assert.deepEqual([v3.open.length, v3.pages.length, asked.map((a) => a[2])], [1, 2, [null, null, 'c1']]);
  assert.ok(asked.every((a) => a[1] === 'Bearer job'));
  assert.equal((await readPulls(POOM, { token: 'job', fetch })).pages.length, 0);
  await assert.rejects(readPulls(SD, { token: 'job', fetch: async () => new Response('{}', { status: 403 }) }), /403/);
});

test('S-027 AC9: the stop record: its form, and what the job does and says as the keyless read is answered, limited or lost', async () => {
  const text = JSON.stringify({ stopped: [POOM.repo], withdrawn: [{ project: SD.repo, version: 1, commit: 'all' }, { project: SD.repo, version: 2, commit: 'e'.repeat(40) }] });
  const rec = stopRecordOf(text);
  assert.ok(isWithdrawn(rec, { project: SD.repo, version: 1, commit: 'f'.repeat(40) }));
  assert.ok(!isWithdrawn(rec, { project: SD.repo, version: 2, commit: 'f'.repeat(40) }));
  for (const bad of ['', '{}', '[]', '{"stopped":"all","withdrawn":[]}', '{"stopped":[],"withdrawn":[{"project":"x","version":"1","commit":"all"}]}']) assert.equal(stopRecordOf(bad), null, bad);
  const empty = '{"stopped":[],"withdrawn":[]}';
  const limited = () => new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-limit': '60' } });
  const ask = async (project, ...answers) => {
    const keys = [];
    const r = await readStop(project, { commit: 'f'.repeat(40), fetch: async (u, init) => { keys.push(new Headers(init.headers).get('Authorization')); const a = answers.shift(); if (!a) throw new TypeError('lost'); return a; } });
    assert.ok(keys.every((k) => k === null), 'no key is sent');
    return r;
  };
  let r = await ask(SD, new Response(empty, { headers: { 'x-ratelimit-remaining': '41', 'x-ratelimit-limit': '60' } }));
  assert.ok(r.go && r.read); assert.match(r.words, /41 of 60 keyless reads left/);
  r = await ask(SD, limited(), new Response(empty));
  assert.ok(r.go); assert.match(r.words, /limited by GitHub \(403, 0 of 60.*plain file address: read/);
  r = await ask(SD, limited(), new Response('', { status: 429 }));
  assert.ok(!r.go && !r.read); assert.match(r.words, /^Nothing was made: the stop record could not be read.*limited by GitHub \(429\)/);
  r = await ask(SD);
  assert.ok(!r.go && !r.read); assert.match(r.words, /no answer/);
  r = await ask(POOM, new Response(text));
  assert.ok(!r.go && r.read); assert.match(r.words, /stopped by the stop record/);
  r = await ask(SD, new Response(text));
  assert.ok(!r.go && r.read); assert.match(r.words, /withdrawn/); assert.equal(r.withdrawn.length, 2);
});

test('S-027: headerField reads the first 12 lines as before, without splitting the whole text', () => {
  const before = (text, key) => {
    const head = String(text || '').split('\n').slice(0, 12).join('\n');
    const m = new RegExp(`(?:^|\\s)${key}:[ \\t]*([^\\n]*?)(?=\\s{3,}|\\s+[a-z_-]+:\\s|$)`, 'm').exec(head);
    return m ? m[1].trim() : null;
  };
  const at = (n, end = '') => `${Array.from({ length: n }, (_, i) => `line ${i}`).join('\n')}${n ? '\n' : ''}design_id: P-00${n % 10}   x: y${end}`;
  for (const t of [null, undefined, '', '\n', 'design_id: P-1', '\n'.repeat(11), '\n'.repeat(12), ...Array.from({ length: 15 }, (_, n) => [at(n), at(n, '\n'), at(n, '\r\nmore: z\n\n')]).flat()]) {
    for (const k of ['design_id', 'x', 'more']) assert.equal(headerField(t, k), before(t, k), JSON.stringify(t));
  }
});

// The three projects, opt-in: S018_CLONES holds full copies, READY_PULLS their pull requests (`ready-list.mjs pulls`, one <name>.json each).
for (const project of CONFIG.projects.concat(CONFIG.projects.some((p) => p.name === 'Model-Lab') ? [] : [{ name: 'Model-Lab', repo: 'shumpmaster/Model-Lab', defaultBranch: 'main', model: 'v3' }])) {
  const clone = join(process.env.S018_CLONES || '', project.name);
  const pullsAt = join(process.env.READY_PULLS || '', `${project.name}.json`);
  const have = process.env.S018_CLONES && process.env.READY_PULLS && existsSync(clone) && existsSync(pullsAt);
  test(`S-027 J2: ${project.name} itself, the maker against the desk's own read`, { skip: !have && 'S018_CLONES and READY_PULLS hold no copy of it' }, async (t) => {
    const pulls = JSON.parse(readFileSync(pullsAt, 'utf8'));
    const at = '2026-12-22T00:00:00Z';
    const mine = makeSet({ project, dir: clone, pulls, at, run: '1' });
    const r = await deskRead(project, clone, pulls, Date.parse(at));
    const diff = differences(mine, r.read, r.nowMs);
    t.diagnostic(`${mine.list.built.value.events.length} events; the desk's own read took ${r.minutes} minutes on its clock; ${diff.length} different`);
    assert.ok(r.done);
    assert.deepEqual(diff.slice(0, 20), []);
  });
}
