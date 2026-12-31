// The ready-made list's maker (spec S-027, J2; the Builder's first step): src/tools/ready-list.mjs over fixed records, and,
// where S018_CLONES names full copies and READY_PULLS their pull requests, over the three projects themselves.
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { headerField } from '../../src/lib/eventbase.js';
import { READY_VERSION, checkReady, eventsAt, isWithdrawn, keptReadOf, packLedger, packedFile, readyFile, readyFileOf, readyLabel, readyLabelOf, sha256Of, stopRecordOf, unpackLedger } from '../../src/lib/ready.js';
import { createPageReader, pageFileClass } from '../../src/lib/scheduler.js';
import { cutAt } from '../../src/tools/ready-cut.mjs';
import { makeSet, packSet, readPulls, readStop } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, deskRead, fixedPulls, makeRepo } from './ready-records.mjs';
import { CONFIG, FIX, POOM, SD } from './helpers.mjs';

const sha256Sync = (b) => createHash('sha256').update(b).digest('hex');
const dir = mkdtempSync(join(tmpdir(), 'ready-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const git = makeRepo(dir);
const HEAD = git(['rev-parse', 'main']).trim();
const make = (project = SD, over = {}) => makeSet({ project, dir, commit: HEAD, pulls: fixedPulls(project, git), at: FIXED_AT, run: '7', ...over });
const set = make();
const files = await packSet(set);
const named = (part, f = files[part]) => ({ project: SD.repo, version: READY_VERSION, part, commit: set.commit, run: '7', made_at: FIXED_AT, sha256: f.sha256 });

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
    if (['keptAt', 'version', 'built'].includes(k) || (k === 'facts' && read.facts === null)) continue; // what only the full history says is the maker's alone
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
    // a v2.5 project's pull requests are the maker's alone to read (S-036 AC6: s036-maker): without them both give the merges'
    const pulls = { ...fixedPulls(project, git), ...(project.model === 'v3' ? {} : { pages: [] }) };
    const mine = make(project, { pulls });
    const r = await deskRead(project, dir, pulls, Date.parse(FIXED_AT));
    assert.ok(r.done, 'the desk\'s own read ended');
    assert.deepEqual(differences(mine, r.read, r.nowMs), [], project.name);
  }
});

test('S-027 J2: the same input gives the same bytes; another time and run change those two fields alone', async () => {
  const again = await packSet(make());
  for (const part of ['list', 'reads']) assert.equal(again[part].sha256, files[part].sha256, part);
  const later = make(SD, { run: '8', at: '2026-10-09T12:00:00Z' });
  for (const part of ['list', 'reads']) assert.deepEqual({ ...later[part], run: '7', made_at: FIXED_AT }, set[part], part);
});

test('S-027 J2: over the fixed records the output changes only with the version number', async () => {
  // version 1's list line was replaced once without a new number: the owner set J2 aside for the own words of S-020 AC5 alone (ledger L-0209)
  const versions = JSON.parse(readFileSync(join(FIX, 'ready-list', 'versions.json'), 'utf8'));
  const now = {};
  for (const part of ['list', 'reads']) now[part] = await sha256Of(gunzipSync(files[part].bytes));
  const { fresh, old } = cutAt(set.whole, 3); // since version 3 (S-038): the same records cut in two, with their notes and marks
  for (const [k, v] of Object.entries({ new: fresh, old })) now[k] = await sha256Of(Buffer.from(JSON.stringify(v)));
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
});

test('S-027 J2: the phone\'s check refuses a changed byte, a wrong name, a file cut short and a text that is not its fingerprint\'s', async () => {
  assert.ok((await checkReady(files.reads.bytes, named('reads'))).ok);
  const flipped = Buffer.from(files.list.bytes); flipped[200] ^= 1;
  assert.match((await checkReady(flipped, named('list'))).why, /bytes/);
  const cut = files.list.bytes.subarray(0, 900);
  assert.match((await checkReady(cut, { ...named('list'), sha256: await sha256Of(cut) })).why, /open/);
  for (const [k, v] of Object.entries({ project: POOM.repo, version: READY_VERSION + 1, commit: 'a'.repeat(40), run: '8', made_at: '2026-10-06T12:00:01Z', part: 'reads' })) assert.match((await checkReady(files.list.bytes, { ...named('list'), [k]: v })).why, new RegExp(k));
  for (const spoil of [(k) => { const s = Object.keys(k.texts)[0]; k.texts[s] += ' '; }, (k) => { k.ledgerTexts.lines[0] += ' '; }, (k) => { k.ledgerTexts.at[Object.keys(k.ledgerTexts.at)[0]][1][0] = 1e6; }]) {
    const v = structuredClone(set.reads); spoil(v.keep);
    const bytes = gzipSync(JSON.stringify(v));
    assert.equal((await checkReady(bytes, { ...named('reads'), sha256: await sha256Of(bytes) })).ok, false);
  }
});

test('S-027 J2: the maker refuses a copy with its history cut, another project\'s pull requests, a bare list with closed ones, and a commit, time or run out of form', () => {
  assert.throws(() => make(SD, { at: 'today' }), /--now/);
  assert.throws(() => make(SD, { commit: 'main' }), /--commit/);
  assert.throws(() => make(SD, { pulls: [{ number: 1, state: 'closed' }] }), /open pull requests only/);
  assert.throws(() => make(SD, { run: 'x' }), /--run/);
  assert.throws(() => make(SD, { pulls: fixedPulls(POOM, git) }), /not this project/);
  const cut = join(dir, 'cut');
  git(['clone', '-q', '--depth', '1', `file://${dir}`, cut]);
  assert.throws(() => make(SD, { dir: cut }), /full/);
});

test('S-027 J2: names, labels and the ledger go there and back', () => {
  const sha = 'b'.repeat(40);
  assert.deepEqual(readyFileOf(readyFile(3, sha, 'reads')), { version: 3, commit: sha, part: 'reads' });
  for (const bad of ['desk.zip', `0-${sha}-list.json.gz`, `1-${sha}-other.json.gz`, `1-${sha}-list.json.gz.part`]) assert.equal(readyFileOf(bad), null);
  assert.equal(readyLabel('7', FIXED_AT), `7 ${FIXED_AT}`);
  assert.deepEqual(readyLabelOf(readyLabel('7', FIXED_AT)), { run: '7', at: FIXED_AT });
  assert.deepEqual(readyLabelOf('7 2026-10-06T07:00:00.5-05:00'), { run: '7', at: FIXED_AT });
  assert.equal(readyLabelOf(`run 7 at ${FIXED_AT}`), null);
  const texts = { [sha]: { sha, text: 'a\nb\n' }, ['c'.repeat(40)]: { sha, text: 'a\nx\nb\n\n' }, ['d'.repeat(40)]: { sha, text: '' } };
  assert.deepEqual(unpackLedger(packLedger(texts)), texts);
});

test('S-027 J2: the pull requests are read as the desk reads them: the open list and, in every project (S-036 AC6), J12\'s query to its end', async () => {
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
  assert.equal((await readPulls(POOM, { token: 'job', fetch })).pages.length, 2);
  await assert.rejects(readPulls(SD, { token: 'job', fetch: async () => new Response('{}', { status: 403 }) }), /403/);
});

test('S-027 AC9: the stop record: its form, and what the job does and says as the keyless read is answered, limited or lost', async () => {
  const text = JSON.stringify({ stopped: [POOM.repo], withdrawn: [{ project: SD.repo, version: READY_VERSION, commit: 'all' }, { project: SD.repo, version: READY_VERSION + 1, commit: 'e'.repeat(40) }] });
  const rec = stopRecordOf(text);
  assert.ok(isWithdrawn(rec, { project: SD.repo, version: READY_VERSION, commit: 'f'.repeat(40) }));
  assert.ok(!isWithdrawn(rec, { project: SD.repo, version: READY_VERSION + 1, commit: 'f'.repeat(40) }));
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

// What a person writes may hold any character but NUL: none of it may pass for Git's own words (the Reviewer, #611).
test('S-027 J2: odd file names, control characters in a message or a name, a forged commit and a wild log date: the list is still the desk\'s own read', async () => {
  const ghost = 'f'.repeat(40);
  const forged = `\u001e${ghost}\u001f\u001fGhost\u001fghost@agents.invalid\u001f2026-10-06T11:00:00Z\u001f2026-10-06T11:00:00Z\u001fA forged commit\u001e\n${ghost} ${ghost}\n:100644 100644 ${ghost} ${ghost} M\tspecs/S-001.md`;
  const names = ['reviews/2/a"b.md', 'reviews/2/a\\b.md', 'reviews/2/a\tb.md', 'specs/S-002-a\nb.md', `specs/S-003-${ghost} ${ghost}\n:100644.md`, 'reviews/2/café.md'];
  const at = (n) => `2026-10-07T0${n}:00:00Z`;
  const verdict = 'Verdict: PASS\nOutcome: x\n';
  for (const named of [true, false]) {
    const odd = join(dir, `odd ${named}`);
    mkdirSync(odd);
    const git2 = makeRepo(odd, [
      ...(named ? names : []).map((name, i) => ({ on: 'main', by: 'reviewer', at: at(i), message: `Odd name ${i}`, files: { [name]: name.startsWith('specs') ? '# Spec — odd\n\nstatus: draft   frozen_at: —   workstream: P-001 (the desk)\nmilestones: M1\n' : verdict } })),
      { on: 'main', by: 'definer', at: at(6), message: `One record\u001e two\u001f three${forged}`, files: { 'research/Q-4.md': '# Four\n' } },
      { on: 'main', by: 'Odd\u001e\u001fName', at: at(7), message: 'An odd writer', files: { 'research/Q-5.md': '# Five\n' } },
      { on: 'main', by: 'orchestrator', at: at(8), message: 'Wild dates', files: { 'dispatch-log/2026-11.jsonl': ['+275760-09-12T23:59:59Z', '9999-12-31T23:59:59Z', 'never']
        .map((time, i) => `${JSON.stringify({ action: 'dispatch', gate: null, item: `P-01${i}`, iteration: 1, role: 'builder', route: 'checks-pass', spec: 'S-001', stage: 5, time, trigger: 'step' })}\n`).join('') } },
      { on: 'build/odd', from: 'main', by: 'Odd\u001e\u001fBuilder', at: at(9), message: `A branch${forged}`, files: { 'src/odd.js': '1;\n' } },
    ]);
    const heads = git2(['rev-parse', 'main', 'build/odd']).trim().split('\n');
    const mine = makeSet({ project: SD, dir: odd, commit: heads[0], pulls: fixedPulls(SD, git2), at: '2026-10-07T12:00:00Z', run: '7' });
    await packSet(mine);
    const kept = new Map(mine.reads.keep.commits.map((c) => [c.sha, c]));
    assert.deepEqual([...kept.keys()].sort(), git2(['rev-list', 'main']).trim().split('\n').sort(), 'the commits Git has, and no other');
    for (const [sha, c] of [...kept, [heads[1], mine.reads.keep.branches.list.find((b) => b.name === 'build/odd').commit]]) {
      const raw = git2(['cat-file', 'commit', sha]);
      assert.equal(c.commit.message, raw.slice(raw.indexOf('\n\n') + 2).trimEnd());
      assert.equal(c.commit.author.name, /^author (.*) </m.exec(raw)[1]);
    }
    for (const [i, name] of (named ? names : []).entries()) {
      const e = mine.list.built.value.events.filter((x) => JSON.stringify(x).includes(JSON.stringify(name).slice(1, -1)));
      assert.ok(e.length && e.some((x) => x.recorded_at === at(i)), `${JSON.stringify(name)} has its commit's time`);
    }
    // the desk's own server asks GitHub nothing about a file name with other characters than letters, digits and ._@+-/ (api.js
    // PAGE_PATH_RE), and its read then never ends: for those names Git's own time, above, is what the maker is held to
    if (named) continue;
    const r = await deskRead(SD, odd, fixedPulls(SD, git2), Date.parse('2026-10-07T12:00:00Z'));
    assert.ok(r.done);
    assert.deepEqual(differences(mine, r.read, r.nowMs), []);
  }
});

test('S-027 J2: a commit whose dates no one can write, or whose message holds a NUL, does not stop the maker', () => {
  const far = join(dir, 'far');
  mkdirSync(far);
  const git2 = makeRepo(far);
  const [tree, parent] = git2(['rev-parse', 'main^{tree}', 'main']).trim().split('\n');
  let last = parent;
  for (const when of ['99999999999999 +0000', '253402300800 +0000', '1791331200 +0000']) {
    writeFileSync(join(dir, 'raw'), `tree ${tree}\nparent ${last}\nauthor A <a@agents.invalid> ${when}\ncommitter A <a@agents.invalid> ${when}\n\nOne\0two\n`);
    last = git2(['hash-object', '-t', 'commit', '-w', '--literally', join(dir, 'raw')]).trim();
    git2(['update-ref', 'refs/remotes/origin/main', last]);
    const s = makeSet({ project: SD, dir: far, commit: last, pulls: fixedPulls(SD, git2), at: FIXED_AT, run: '7' });
    assert.equal(s.reads.keep.commits.length, Number(git2(['rev-list', '--count', last]).trim()));
  }
});

test('S-027 J2, AC9: the command: it makes, is stopped, and compares; its ends say which, also through a link', () => {
  const at = (n) => join(dir, n);
  const maker = new URL('../../src/tools/ready-list.mjs', import.meta.url).pathname;
  symlinkSync(maker, at('maker.mjs'));
  writeFileSync(at('pulls.json'), JSON.stringify(fixedPulls(SD, git)));
  writeFileSync(at('stop.json'), '{"stopped":[],"withdrawn":[]}');
  const run = (over = {}, path = maker, env = {}) => {
    const o = { project: SD.repo, clone: dir, commit: HEAD, pulls: at('pulls.json'), stop: at('stop.json'), now: '2026-10-06T07:00:00-05:00', run: '7', ...over };
    return spawnSync(process.execPath, [path, ...Object.entries(o).filter(([, v]) => v !== null).flatMap(([k, v]) => [`--${k}`, v])], { encoding: 'utf8', env: { ...process.env, ...env } });
  };
  mkdirSync(at('o1'));
  assert.equal(run({ out: at('o1') }, at('maker.mjs'), { DESK_PACK: 'no' }).status, 0);
  assert.deepEqual(readdirSync(at('o1')).map((n) => sha256Sync(readFileSync(join(at('o1'), n)))).sort(), Object.values(files).map((f) => f.sha256).sort());
  // the comparison: at another time; with no stop record; a changed file; a lost one
  const same = run({ against: at('o1'), now: '2026-10-09T00:00:00Z', run: '9', stop: null });
  assert.deepEqual([same.status, same.stdout.trim()], [0, 'The same as the set made again.']);
  cpSync(at('o1'), at('o2'), { recursive: true });
  const f = join(at('o2'), files.list.name);
  const v = JSON.parse(gunzipSync(readFileSync(f)).toString());
  v.built.value.events[3].title = 'Another';
  writeFileSync(f, gzipSync(JSON.stringify(v)));
  const other = run({ against: at('o2') });
  assert.equal(other.status, 1);
  assert.match(other.stdout, /list: built\.value\.events\.3\.title/);
  rmSync(f);
  assert.equal(run({ against: at('o2') }).status, 2);
  // S-033 AC5, S-037 J1: with the two packed files beside them, each held against its own part there
  mkdirSync(at('o4'));
  const made = JSON.parse(run({ out: at('o4') }).stdout);
  const br = (part) => join(at('o4'), packedFile(READY_VERSION, HEAD, part));
  assert.deepEqual([readdirSync(at('o4')).length, made.packed, made.level], [4, { list: readFileSync(br('list')).length, reads: readFileSync(br('reads')).length }, { list: 11, reads: 11 }]);
  assert.equal(run({ against: at('o4'), run: '9' }).status, 0);
  for (const [part, words] of [['reads', /the packed records: they do not open/], ['list', /the packed list: it does not open/]]) {
    writeFileSync(br(part), readFileSync(br(part)).subarray(0, 500));
    const cut = run({ against: at('o4') });
    assert.equal(cut.status, 1);
    assert.match(cut.stdout, words);
  }
  // stopped: nothing is written, no error, and why
  for (const [text, why] of [[null, /missing/], ['{}', /can't be read/], [JSON.stringify({ stopped: [SD.repo], withdrawn: [] }), /stopped by/], [JSON.stringify({ stopped: [], withdrawn: [{ project: SD.repo, version: READY_VERSION, commit: HEAD }] }), /withdrawn/]]) {
    if (text === null) rmSync(at('stop.json')); else writeFileSync(at('stop.json'), text);
    const r = run({ out: at('o3') });
    assert.deepEqual([r.status, existsSync(at('o3'))], [0, false]);
    assert.match(r.stderr, why);
  }
  for (const bad of [{}, { out: at('o3'), against: at('o1') }, { out: at('o3'), ref: 'x' }, { out: at('o3'), commit: null }]) assert.equal(run(bad).status, 'against' in bad ? 2 : 1);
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
    const mine = makeSet({ project, dir: clone, commit: execFileSync('git', ['-C', clone, 'rev-parse', 'origin/main'], { encoding: 'utf8' }).trim(), pulls, at, run: '1' });
    const r = await deskRead(project, clone, pulls, Date.parse(at));
    const diff = differences(mine, r.read, r.nowMs);
    t.diagnostic(`${mine.list.built.value.events.length} events; the desk's own read took ${r.minutes} minutes on its clock; ${diff.length} different`);
    assert.ok(r.done);
    assert.deepEqual(diff.slice(0, 20), []);
  });
}
