// S-038 AC5: the trial's 147 made-up cases and those found since, on the desk's own code: what is newer than a list is made as real commits, a phone with
// the set alone says which of the newest steps it has checked, and the whole reading says whether it was right. It judges nothing.
//
//   node tests/desk/S-038/cases.mjs --on made-up|history --out <file> [--clones <folder>] [--only <words of a case's name>] [--at <place>]
//
// `made-up`: a small made-up project. `history`: 20 points of the three projects' own, in full clones in `--clones`, each with its
// pull requests beside it or beside the folder (history.mjs openRepo). Every place is a process of its own; S038_SIDE at a time (half
// the machine's). It writes { cases: [{ name, at, confirmed, wrong, without: { guards, notes, key }, otherwise: { rule, key } }] },
// its form in tests/acceptance/S-038/README.md. The third project is private: of it only counts are ever written.
import { spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordKind } from '../../../src/lib/model.js';
import { KINDS, SESSION } from '../../../src/lib/notes.js';
import { cantBe, commitTime, judged, momentAt, ms, openRepo, readAt, setAt, DAY } from './history.mjs';
import { kit } from './made-1.mjs';
import { ALL_CASES as CASES, BASED as SECOND } from './made-2.mjs';
import { NEW } from './made-3.mjs';
import { KEYED as FOURTH } from './made-4.mjs';
import { ADDED } from './made-5.mjs';
import { READS } from './made-6.mjs';
import { madeUp } from './made-up.mjs';

const KEYED = { ...FOURTH, ...ADDED, ...READS }; // each of these `needs` one kind of key
/** Of the kinds of key no case is made for: the case of the trial's that shows each, also run without that kind alone. */
const ALONE = {
  'branch: known only through a new pull request, its head a little older than the list': 'b',
  'new 6: a card stops naming its ruling, which an older card names too, and the ruling is reworded': 'card',
  'a fact filed in the library names a research memo that isn\'t here': 'f',
  'a critic\'s view of an old gate': 'gk',
  'an old question answered today': 'kr',
  'a verdict that tells earlier rounds of old and recent specs': 'kr',
  'merge: an old commit of main merged again by a pull request': 'm',
  'plans: a finished project\'s plan is not here, and new steps name its milestone and its sprint': 'ms',
  'new 1: a pull request with no Spec: line gains a commit that names a spec not here; its verdict is on record': 'p',
  'third 5: a merge whose pull request loses all its words, its spec too large to be here': 'pm',
  'opener: a branch new since at an old commit no record here holds, made by the session a pull request names': 's',
  'third 3: two files of one spec number, the one here deleted': 'sp',
  'by hand: a round that an older file already told in one line': 'tl',
  'a review in the folder of an old experiment': 'x',
};
/** Cases with a list of their own: `base` makes the commit it is made at, `next` what is newer. */
const BASED = { ...SECOND, ...Object.fromEntries(Object.entries(NEW).map(([n, c]) => [`new ${n}`, c])), ...KEYED };
const EVERY = [...Object.keys(CASES), 'all of them in one push after another', 'all of them but those that grey everything', 'the edge: cut exactly at a commit', 'the edge: cut just after it', ...Object.keys(BASED)];
const PLACES = { 'made-up': [['made-up', 48, 14]], history: [
  ...[237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109].map((i) => ['SD', i, 14]), ...[70, 85, 100, 114, 129].map((i) => ['ML', i, 3]), ...[8, 24, 40, 55, 71].map((i) => ['PO', i, 14])] };
const REPOS = { 'made-up': 'shumpmaster/Service-Desk', SD: 'shumpmaster/Service-Desk', ML: 'shumpmaster/Model-Lab', PO: 'shumpmaster/Personal-Org-Operating-Model' };

const must = (R, w, was) => { const no = cantBe(R, w, was); if (no.length) throw new Error(`GitHub can't give this: ${no.slice(0, 5).join('; ')}`); return w; };
/** A place's list and records as the cases take them (made-1.mjs kit). */
const kitOf = (R, { w, read, part }) => { const { x } = read; return kit(R, { ...w, tree: x.tree, sessions: x.sessions, base: { files: x.records.files, branches: w.heads.map(([name, sha]) => ({ name, commit: { sha } })) } },
  { cut: ms(part.from), files: Object.fromEntries(Object.keys(part.keep.files).map((p) => [p, x.records.files[p]])), commits: part.keep.commits, pulls: w.pulls.filter((p) => p.state === 'OPEN' || [ms(p.createdAt), ms(p.mergedAt), p.closedAt].some((t) => t >= ms(part.from))) }, new Map(read.list.built.value.events.map((e) => [e.id, e]))); };
/** The branches a case gives, with those of the pull requests it opened without naming one. */
const withOpened = (k, branches) => [...branches, ...[...k.opened].filter(([n]) => !branches.some(([x]) => x === n))];
/** A moment after the list's: main at `head`, the pull requests a case changed (GitHub says so) and its branches. */
const later = (R, set, k, { head, pulls = [], branches = null }) => {
  const t = Math.max(k.clock(), commitTime(R, head)) + 60_000; const by = new Map(set.w.pulls.map((p) => [p.number, p])); for (const p of pulls || []) by.set(p.number, { ...p, updated: t - 30_000 });
  return must(R, momentAt(R, head, { t, pulls: [...by.values()].sort((a, b) => b.number - a.number), branches: withOpened(k, branches || k.branchesOf()) }), set.w);
};
/** Whether what a case pushes holds a session's file the desk reads nothing of in this project (its operating model has none): with one in it, the whole check waits. */
const unread = (R, files) => files.some((p) => SESSION.test(p) && !recordKind(p, R.project.model));
/** Every case's change put on the one before; where the desk reads no session's file, those that push one are left out, or nothing would be tried. */
function allOfThem(R, set, k, most) {
  let head = set.w.commit; const pulls = []; let branches = null;
  for (const [name, f] of Object.entries(CASES)) {
    if (most && /revert of an old|experiment|who decided/.test(name)) continue; const x = f(k); if (!x || unread(R, R.g('diff-tree', '-r', '--no-renames', '--name-only', '-z', set.w.commit, x.head).split('\0'))) continue; if (x.pulls) pulls.push(...x.pulls); if (x.branches) branches = x.branches; if (x.head === set.w.commit) continue;
    const diff = R.g('diff-tree', '-r', '--no-renames', '--raw', '-z', '--abbrev=40', set.w.commit, x.head).split('\0'); const files = {};
    for (let z = 0; z + 1 < diff.length; z += 2) files[diff[z + 1]] = diff[z].split(' ')[4] === 'D' ? null : R.g('show', `${x.head}:${diff[z + 1]}`);
    for (const p of Object.keys(files)) if (files[p] === null && !R.g('ls-tree', head, '--', p)) delete files[p];
    const at = k.commit({ parents: [head, ...(/long branch/.test(name) ? [R.g('rev-parse', `${x.head}^2`).trim()] : [])], files, msg: R.g('log', '-1', '--format=%B', x.head).trim() });
    for (const p of pulls) if (p.mergeCommit === x.head) p.mergeCommit = at; head = at;
  }
  const by = new Map(); for (const p of pulls) by.set(by.has(p.number) && p.number > k.maxPr ? p.number + 100 + by.size : p.number, p);
  return { head, pulls: [...by].map(([number, p]) => ({ ...p, number })), branches };
}
/** One case at a place: { set, w }, or null where the place has nothing of the kind. */
function make(R, name, own, days) {
  let set = own; let k = kitOf(R, set); let v;
  if (BASED[name]) {
    const made = BASED[name].base(k); if (!made) return null; const ps = new Map(set.w.pulls.map((p) => [p.number, p])); const t = commitTime(R, made.head) + 1000;
    for (const p of made.pulls || []) ps.set(p.number, { ...p, updated: Math.min(ms(p.createdAt), t - 1000) });
    const w = must(R, momentAt(R, made.head, { t, pulls: [...ps.values()].sort((a, b) => b.number - a.number), branches: withOpened(k, made.branches || k.branchesOf()) }));
    set = setAt(R, w, readAt(R, w), days); k = kitOf(R, set); v = BASED[name].next(k, made);
  } else if (name.startsWith('the edge')) {
    const line = new Set(R.line); const here = set.part.keep.commits.filter((c) => line.has(c.sha)); const mid = here[here.length >> 1]; if (!mid) return null;
    const cut = ms(mid.commit.committer.date) + (name.endsWith('it') ? 1000 : 0);
    set = setAt(R, set.w, set.read, (Math.floor(set.read.x.now / DAY) * DAY - cut) / DAY); k = kitOf(R, set); v = CASES['a new round for an old spec, in its folder'](k) || { head: set.w.commit };
  } else v = name.startsWith('all of them') ? allOfThem(R, set, k, name.endsWith('grey everything')) : CASES[name](k);
  return v && { set, w: later(R, set, k, v) };
}
/**
 * What a phone gets wrong with the rule, and without its guards, its notes or one kind of key alone. Three rules of newest.js came
 * after the trial, that a row waits for the merge that gives it its pull request (`pull`) and a session's start for its commits (`part`), and that what a commit filed waits with it (`filed`). They
 * hide what the notes hold back, so they are off where the notes are.
 */
function told(of, kinds) {
  const skip = new Set(['filed', 'pull', 'part']); const ways = { rule: {}, guards: { bare: true }, notes: { drop: new Set(KINDS), skip }, ...Object.fromEntries(kinds.map((k) => [`key ${k}`, { drop: new Set([k]), skip }])) };
  return Object.fromEntries(Object.entries(ways).map(([n, o]) => [n, of(o)]));
}
/** A push that does nothing, one file the desk reads nothing of: what goes wrong without a guard there is no case's doing. */
const nothing = (R, set) => { const k = kitOf(R, set); return judged(R, set, later(R, set, k, { head: k.commit({ files: { 'src/trial-nothing.js': '1' }, msg: `Nothing to do with it${k.T('session_01TRIALNOTHING')}` }) })); };

/** S038_WRONG, a file: each wrong step is written there the moment it is found, with its case and what is wrong of it; of the private project the fields alone. */
function found(key, at, name, { wrong, untouched, why }) {
  if (!process.env.S038_WRONG) return; const fields = (id) => (/: (its number|the part|confirmed without)/.test(id) ? id.replace(/^.*?: (?=its number|the part|confirmed without)/, '') : why(id).join(', '));
  appendFileSync(process.env.S038_WRONG, [...wrong, ...untouched.filter((id) => !wrong.includes(id))].map((id) => (key === 'PO' ? `${at} | ${name} | ${fields(id).replace(/"[^"]*"/g, '""')}\n` : `${at} | ${name} | ${id} | ${fields(id)}\n`)).join(''));
}
function place([key, i, days], { clones, only, say }) {
  const dir = mkdtempSync(join(tmpdir(), 's038-cases-')); const at = key === 'made-up' ? key : `${key} ${i}`;
  try {
    const toy = key === 'made-up' ? madeUp(join(dir, 'made')) : null; const repo = REPOS[key];
    const R = openRepo(toy ? { repo, from: toy.dir, dir: toy.dir, pulls: toy.pulls } : { repo, from: join(clones, repo.split('/')[1]), dir: join(dir, 'copy') });
    const w = must(R, momentAt(R, R.line[i])); const own = setAt(R, w, readAt(R, w), days); const still = nothing(R, own);
    for (const name of EVERY) {
      if (only && !name.includes(only)) continue; if (!toy && name.startsWith('key up')) continue; // no project has it, by the trial's own rule
      const made = make(R, name, own, days); if (!made) { say({ name, at, none: true }); continue; }
      const kinds = [KEYED[name]?.needs || ALONE[name]].filter(Boolean); const got = told(judged(R, made.set, made.w), kinds); const each = (f) => Object.fromEntries(kinds.map((k) => [k, f(`key ${k}`)]));
      if (got.rule.wrong.length || got.rule.untouched.length) found(key, at, name, got.rule);
      let was = null; const less = (n) => { if (!got[n].wrong.length && process.env.S038_PLAIN !== '1') return 0; was ??= told(made.set === own ? still : nothing(R, made.set), kinds); return got[n].wrong.filter((id) => !was[n].wrong.includes(id)).length; }; // with nothing wrong, what goes wrong of itself isn't asked
      say({ name, at, confirmed: got.rule.ok, wrong: got.rule.wrong.length, without: { guards: less('guards'), notes: less('notes'), key: each(less) },
        otherwise: { rule: got.rule.untouched.length, key: each((k) => got[k].untouched.length) } });
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const o = {}; for (let i = 2; i < process.argv.length; i += 2) { const k = /^--(on|out|clones|only|at)$/.exec(process.argv[i]); if (!k || process.argv[i + 1] === undefined) throw new Error(`can't read ${process.argv[i]}`); o[k[1]] = process.argv[i + 1]; }
if (process.env.S038_PLACE) { const out = []; place(JSON.parse(process.env.S038_PLACE), { clones: o.clones, only: o.only, say: (x) => { out.push(x); writeFileSync(o.out, JSON.stringify(out)); } }); } else {
  if (!PLACES[o.on] || !o.out || (o.on === 'history' && !existsSync(o.clones || ''))) throw new Error('usage: --on made-up|history --out <file> [--clones <folder>]');
  const places = PLACES[o.on].filter(([k, i]) => !o.at || o.at === `${k} ${i}` || o.at === k); const dir = mkdtempSync(join(tmpdir(), 's038-places-')); const cases = places.map(() => []); let next = 0; let failed = null;
  const one = (n) => new Promise((done) => { const out = join(dir, `${n}.json`); const c = spawn(process.execPath, ['--max-old-space-size=5000', fileURLToPath(import.meta.url), '--on', o.on, '--out', out, ...(o.clones ? ['--clones', o.clones] : []), ...(o.only ? ['--only', o.only] : [])], { env: { ...process.env, S038_PLACE: JSON.stringify(places[n]) }, stdio: ['ignore', 'inherit', 'pipe'] });
    let said = ''; c.stderr.on('data', (d) => { said += d; }); c.on('close', (code) => { if (code !== 0) failed ??= `${places[n].slice(0, 2).join(' ')}: ${places[n][0] === 'PO' ? 'it stopped (its words are not shown: the project is private)' : said.slice(-1500)}`; else if (existsSync(out)) cases[n] = JSON.parse(readFileSync(out, 'utf8')); console.log(`${places[n].slice(0, 2).join(' ')}: ${cases[n].length} cases`); done(); }); });
  const side = async () => { while (next < places.length && !failed) { const n = next; next += 1; await one(n); } };
  await Promise.all(Array.from({ length: Number(process.env.S038_SIDE) || Math.max(1, availableParallelism() >> 1) }, side)); rmSync(dir, { recursive: true, force: true });
  if (failed) { console.error(failed); process.exitCode = 1; } else writeFileSync(o.out, JSON.stringify({ cases: cases.flat() }));
}
