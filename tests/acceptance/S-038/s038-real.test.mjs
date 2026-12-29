// S-038 AC2, AC3, AC5 and part of its bounds on the projects' real records: each step of the newest two weeks built again
// from its notes in all three projects, three points of Service-Desk's own history, the notes' weight, and the list word
// for word as before this work. The other two projects' records are under 1.5 MB, so for these checks the maker is given a
// lower limit, and cuts them. Check author, from specs/S-038.md (frozen 2026-12-27), before any work exists. Red today
// because there is no src/tools/ready-prove.mjs. It needs S018_CLONES, whose clones hold December's commits.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { scratch } from '../S-027/s027-projects.mjs';
import { add } from '../S-036/s036-repo.mjs';
import { makeGitHub, SD, ML, PO } from '../S-027/s027-github.mjs';
import { ofMain, put, forMaker } from '../S-027/s027-pulls.mjs';
import { make, cutLimit } from './s038-set.mjs';
import { prove, at } from './s038-prove.mjs';
import { filesOf, rebuilt, wrongOf, shareOf } from './s038-door.mjs';
import { LIST, POINTS, PINS, FREEZE } from './s038-points.mjs';
import { real as biting } from './s038-bites.mjs';

const clones = process.env.S018_CLONES; const DAY = 864e5; const need = () => assert.ok(clones, 'set S018_CLONES to the folder that holds the clones of the three projects: without them this goes unseen (README.md)');
const g = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim(); const timeOf = (dir, c) => Date.parse(g(dir, 'log', '-1', '--format=%cI', c));
// A light copy with main at `commit`, its branches as they are: what an old branch was then isn't on record.
function copyAt(name, commit) { need(); const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'r-')), name); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', path.join(clones, name), dir]); assert.doesNotThrow(() => g(dir, 'cat-file', '-e', `${commit}^{commit}`), `S018_CLONES's ${name} doesn't hold ${commit.slice(0, 8)}: fetch it first`); for (const r of g(dir, 'for-each-ref', '--format=%(refname)').split('\n')) if (r) g(dir, 'update-ref', '-d', r); g(dir, 'update-ref', 'refs/heads/main', commit); g(dir, 'update-ref', 'refs/remotes/origin/main', commit); g(dir, 'checkout', '-q', '--detach', commit); return { name, dir, shas: [], head: commit }; }
const pullsAt = (r, commit = r.head) => { const gh = makeGitHub({ [r.name]: r }, { now: Date.now }); put(gh, r.name, ofMain(r.dir)); return forMaker(gh, r.name, r.dir, commit); };
const AT = { [SD]: LIST, ...PINS }; const ready = new Map();
const projectAt = (name) => { if (!ready.has(name)) ready.set(name, (async () => { const r = copyAt(name, AT[name]); const now = timeOf(r.dir, AT[name]) + 6e5; const m = at({ r, pulls: pullsAt(r), now }); let whole = null; return { r, m, now, whole: () => (whole ||= prove('whole', m)) }; })()); return ready.get(name); };

describe('S-038, the real records', { concurrency: 1 }, () => {
  for (const name of [SD, ML, PO]) {
    test(`AC5: ${name}: each step of the newest two weeks, built from its notes alone, is the full reading's own; at most 1 in 20 rests on everything`, { timeout: 1200000 }, async (t) => { const { m, now, whole } = await projectAt(name); const re = await prove('rebuild', m); t.diagnostic(`${re.steps.length} steps`); assert.deepEqual(rebuilt(await whole(), re, now - 14 * DAY), []); assert.ok(re.steps.filter((x) => x.everything).length <= re.steps.length / 20); for (const k of ['q', 'fz']) { const n = re.steps.filter((x) => x.notes.some((y) => y.kind === k)).length; t.diagnostic(`${n} steps ask ${k}`); if (n) assert.ok(rebuilt(await whole(), await prove('rebuild', { ...m, 'leave-out': k }), now - 14 * DAY).length, `without ${k} in their notes they still come out of them`); } });
    test(`AC5: ${name}: no key of the old records untold, the notes read back whole, and light enough`, { timeout: 1200000 }, async (t) => { const { r, m, now } = await projectAt(name); const pulls = pullsAt(r); const x = { pulls, at: new Date(now).toISOString() }; const set = await make(r, name === SD ? x : { ...x, limit: await cutLimit(r, x) }); assert.equal(set.code, 0, set.said.slice(-600)); assert.ok(set.cut, 'the maker cut nothing'); assert.ok(!set.open('new').unproved, `it failed its proof on ${set.open('new').unproved}`); const k = await prove('keys', { ...m, set: filesOf(set) }); t.diagnostic(`${k.marks} marks; notes and marks packed ${(k.packed / 1000).toFixed(1)} KB; the new records ${(set.files['new.br'].length / 1e6).toFixed(2)} MB`); assert.deepEqual(k.untold, []); assert.deepEqual(k.read_back, { notes: true, answers: true, marks: true }); assert.ok(k.packed <= 90e3, `${k.packed} bytes`); assert.ok(set.files['new.br'].length <= 1.5e6); });
    test(`AC2: ${name}: the list is word for word as the code before this work makes it`, { timeout: 1200000 }, async () => {
      const before = process.env.S038_BEFORE_DESK; assert.ok(before, 'set S038_BEFORE_DESK to a folder of the desk\'s code as main has it before S-038\'s build (README.md): without it this goes unseen'); const { r, now } = await projectAt(name); const o = { pulls: pullsAt(r), at: new Date(now).toISOString() };
      const mine = await make(r, o); const old = await make(r, { ...o, maker: path.join(before, 'src/tools/ready-list.mjs') }); assert.equal(mine.code, 0, mine.said.slice(-600)); assert.equal(old.code, 0, old.said.slice(-600)); assert.notEqual(old.version, mine.version, 'both sets are of one version: that is not the code before'); const words = (s) => JSON.stringify({ ...s.open('list'), version: 0 }); assert.equal(words(mine).length, words(old).length); assert.ok(words(mine) === words(old), 'the list differs');
    });
  }
  for (const again of [false, true]) test(`AC3 and AC5: Model-Lab at 40, a recent spec frozen, its day not given${again ? ', and changed once more' : ''}: no step confirmed wrongly; and with its versions since unread it goes wrong`, { timeout: 1200000 }, async (t) => {
    need(); const F = FREEZE; const line = g(path.join(clones, F.name), 'rev-list', '--first-parent', '--reverse', 'origin/main').split('\n'); assert.equal(line[F.i], F.commit, 'the setting: main\'s line'); const r = { ...copyAt(F.name, F.commit), of: {} }; const made = timeOf(r.dir, F.commit) + 6e5; const o = { pulls: pullsAt(r), at: new Date(made).toISOString() }; const set = await make(r, { ...o, limit: await cutLimit(r, o, 0.9999) }); assert.equal(set.code, 0, set.said.slice(-600)); assert.ok(set.cut, 'the maker cut nothing');
    const text = `${g(r.dir, 'show', `${F.commit}:${F.file}`)}\n`; assert.ok(text.includes(F.draft), 'the setting: a draft'); const ice = text.replace(F.draft, F.frozen); const push = (id, min, files) => add(r, [{ id, at: made + min * 6e4, who: 'chief-of-staff', message: `Change the spec, ${id}\n\nOutcome: a sample`, files }]); push('one', 10, { [F.file]: ice }); if (again) push('two', 15, { [F.file]: `${ice}\nOne line more.\n` });
    const next = g(r.dir, 'rev-parse', 'refs/heads/main'); assert.equal(g(r.dir, 'rev-list', '--count', `${F.commit}..${next}`), again ? '2' : '1', 'the setting: the pushes'); g(r.dir, 'update-ref', 'refs/remotes/origin/main', next); r.head = next; const m = at({ r, pulls: pullsAt(r), now: made + 25 * 6e4 }); const whole = await prove('whole', m); const dir = filesOf(set);
    const phone = await prove('phone', { ...m, set: dir }); assert.deepEqual(wrongOf(whole, phone), []); t.diagnostic(`${phone.steps.filter((x) => x.confirmed).length} of ${whole.steps.length} confirmed`); assert.ok(wrongOf(whole, await prove('phone', { ...m, set: dir, forget: 'freeze' })).length, 'planted, and nothing goes wrong: the freeze mend\'s first half is unguarded');
  });
  for (const p of POINTS) test(`AC5: Service-Desk at ${p.i}, ${p.ahead} push${p.ahead > 1 ? 'es' : ''} on: no step confirmed wrongly${p.least ? ', and half confirmed at least' : ''}${p.bites ? `; and without ${p.bites} it goes wrong` : ''}`, { timeout: 1800000 }, async (t) => {
    need(); const line = g(path.join(clones, SD), 'rev-list', '--first-parent', '--reverse', 'origin/main').split('\n'); assert.equal(line[p.i], p.commit, 'the setting: main\'s line'); const r = copyAt(SD, p.commit); const made = timeOf(r.dir, p.commit) + 6e5; const o = { pulls: pullsAt(r), at: new Date(made).toISOString() }; const set = await make(r, o); assert.equal(set.code, 0, set.said.slice(-600)); const cut = set.cut ? set : await make(r, { ...o, limit: await cutLimit(r, o) }); assert.ok(cut.cut, 'the maker cut nothing');
    const next = line[p.i + p.ahead]; for (const x of ['refs/heads/main', 'refs/remotes/origin/main']) g(r.dir, 'update-ref', x, next); r.head = next; const m = at({ r, pulls: pullsAt(r), now: Math.max(made, timeOf(r.dir, next)) + 6e5 }); const whole = await prove('whole', m); const dir = filesOf(cut); const phone = await prove('phone', { ...m, set: dir }); assert.deepEqual(wrongOf(whole, phone), []); const share = shareOf(phone, whole, made - 14 * DAY); t.diagnostic(`${(share * 100).toFixed(1)}% confirmed${phone.all_grey ? `; all grey: ${phone.all_grey}` : ''}`); if (p.least) assert.ok(share >= p.least, `${(share * 100).toFixed(1)}%`);
    const bites = biting.find((x) => x.name === `point ${p.i}`); if (bites && !bites.gone) assert.ok(wrongOf(whole, await prove('phone', { ...m, set: dir, ignore: 'notes' })).length, 'it bit without the notes, and no longer does'); if (p.bites) assert.ok(bites, 'it left its list');
  });
});
