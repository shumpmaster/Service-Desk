// S-033 J1, the job's second half: the order the files go up in, a run that dies between two of them, clearing old sets,
// and a withdrawn set, whose packed file goes too. The workflow's own steps are run here with a stand-in for `gh`. Check
// author, from specs/S-033.md (frozen 2026-12-24), before any work exists. Red today because the job puts up and clears
// two files. **The workflow is outside the Builder's lane:** each project's change is put to the owner on its own, so this
// file is red until Service-Desk's is in. S033D_WORKFLOW=<file> runs it on another project's. Changed as specs/S-037.md
// and specs/S-038.md name it (J1): a set is up to six files, its list packed too and its records cut in two, and goes up in
// S-037's order.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { HERE, ROOT, DESK, LIFTED } from './s033d-env.mjs';
import { scratch } from '../S-027/s027-projects.mjs';

const FILE = process.env.S033D_WORKFLOW || path.join(ROOT, '.github/workflows/desk-ready-list.yml');
const py = 'import sys,yaml,json\nd=yaml.safe_load(sys.stdin)\nprint(json.dumps(d,default=str))';
const parse = (t) => JSON.parse(execFileSync('python3', ['-c', py], { input: t, encoding: 'utf8' }));
// Today's job with the smallest right change (the proof's), and the same with one fault.
const RIGHT = [['reads=([1-9]*-reads.json.gz)', 'reads=([1-9]*-reads.json.gz); packs=([1-9]*-reads.json.br)'], ['for f in "$list" "$read"; do', 'for f in "$list" "$read" "${read%.gz}.br"; do'], ['gh release upload "$TAG" "$read#$GITHUB_RUN_ID $MADE"', 'for f in "$read" "${packs[@]}"; do gh release upload "$TAG" "$f#$GITHUB_RUN_ID $MADE"; done'], ['(?<part>list|reads)\\\\.json\\\\.gz$', '(?<part>list|reads)\\\\.json\\\\.(gz|br)$']];
const FAULTS = {
  'list-first': (t) => t.replace(/( *)(for f in "\$read" "\$\{packs[^\n]*)\n( *gh release upload "\$TAG" "\$list#[^\n]*)/, '$3\n$1$2'), 'packed-last': (t) => t.replace('"$read" "${packs[@]}"', '"$read"').replace(/( *gh release upload "\$TAG" "\$list#[^\n]*)/, '$1\n          for f in "${packs[@]}"; do gh release upload "$TAG" "$f#$GITHUB_RUN_ID $MADE"; done'),
  'at-once': (t) => t.replace(/ *for f in "\$read" "\$\{packs[^\n]*\n( *gh release upload "\$TAG") ("\$list#[^\n]*)/, '$1 "$read#$GITHUB_RUN_ID $MADE" "${packs[@]/%/#$GITHUB_RUN_ID $MADE}" $2'),
  'records-first': (t) => t.replace('| sort_by(.part)[]', '| sort_by(.part) | reverse | .[]'),
  'no-label': (t) => t.replace('"$f#$GITHUB_RUN_ID $MADE"', '"$f"'), 'old-kept': (t) => t.replace('\\\\.(gz|br)$', '\\\\.gz$'), 'left-there': (t) => t.replace(' "${read%.gz}.br"; do', '; do'), 'must-pack': (t) => t.replace('packs=([1-9]*-reads.json.br)', 'packs=([1-9]*-reads.json.br); [ "${#packs[@]}" = 1 ] || exit 1'),
};
const right = (t) => RIGHT.reduce((x, [a, b]) => { assert.ok(x.includes(a), `the proof: today's workflow no longer holds ${a}`); return x.replace(a, () => b); }, t);
const text = () => { const t = fs.readFileSync(FILE, 'utf8'); if (!DESK || LIFTED) return t; const x = right(t); const f = DESK.replace(/^job-/, ''); if (!FAULTS[f]) return x; const y = FAULTS[f](x); assert.notEqual(y, x, `the proof: ${f} changes nothing`); return y; };

// The job that writes to the release, its steps run in turn in a folder that holds what the first job handed on.
function job() {
  const jobs = Object.values(parse(text()).jobs); const j = jobs.find((x) => (x.permissions || {}).contents === 'write'); assert.ok(j, 'no job may write to the release'); const st = { there: false, assets: [], states: [], n: 100, up: 0, dies: null };
  const bin = fs.mkdtempSync(path.join(scratch(), 'gh-')); fs.symlinkSync(path.join(HERE, 's033d-gh.mjs'), path.join(bin, 'gh')); const S = path.join(bin, 'state.json'); const packed = new Map(); let run = 500;
  // packed: by each set's list, the other files it was handed on with. files: the names handed on; `withdrawn`: the stop record's, for a run by hand; `dies`: the machine is lost after that many uploads
  const go = (files, { withdrawn = null, dies = null } = {}) => {
    const dir = fs.mkdtempSync(path.join(scratch(), 'job-')); fs.mkdirSync(path.join(dir, 'set')); for (const l of files) if (l.endsWith('-list.json.gz')) packed.set(l, files.filter((f) => f !== l)); for (const f of files) fs.writeFileSync(path.join(dir, 'set', f), `${f} of run ${run += 1}`); fs.writeFileSync(path.join(dir, 'set/withdrawn.json'), JSON.stringify(withdrawn || [])); Object.assign(st, { up: 0, dies, states: [] }); fs.writeFileSync(S, JSON.stringify(st)); const made = '2026-12-24T12:00:00Z';
    const ctx = { 'needs.make.outputs.made': String(files.length > 0), 'needs.make.outputs.withdrawn': String(!!withdrawn), 'needs.make.outputs.at': made, 'github.token': 'sample', 'github.repository': 'shumpmaster/Service-Desk', 'github.run_id': String(run) }; /* S-036's small file, handed on by the same job: none here */ const small = (k) => /^needs\.\w+\.outputs\.\w*(check|small)\w*$/i.test(k); const fill = (v) => String(v).replace(/\$\{\{\s*([^}]*?)\s*\}\}/g, (_, k) => { if (small(k)) return ''; assert.ok(k in ctx, `the setting: this check doesn't know \${{ ${k} }} (s033d-job.test.mjs)`); return ctx[k]; });
    const yes = (c) => { if (c === undefined) return true; const e = String(c).replace(/^\$\{\{|\}\}$/g, '').replace(/always\(\)|success\(\)|!cancelled\(\)/g, 'true').replace(/[a-z]+(\.[a-z_]+)+/g, (k) => { if (small(k)) return "''"; assert.ok(k in ctx, `the setting: this check doesn't know ${k}`); return `'${ctx[k]}'`; }); assert.match(e, /^[\w\s'"&|()=!:.-]*$/, 'the setting: a condition this check can\'t read'); return Function(`return (${e})`)(); };
    let code = 0; let said = ''; for (const s of j.steps) {
      if (!s.run || code || !yes(s.if)) continue; const env = Object.fromEntries(Object.entries({ ...j.env, ...s.env }).map(([k, v]) => [k, fill(v)]));
      const r = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', fill(s.run)], { cwd: s['working-directory'] ? path.join(dir, fill(s['working-directory'])) : dir, encoding: 'utf8', env: { PATH: `${bin}:${process.env.PATH}`, HOME: dir, GH_STATE: S, GITHUB_REPOSITORY: 'shumpmaster/Service-Desk', GITHUB_RUN_ID: String(run), GITHUB_STEP_SUMMARY: path.join(dir, 'summary'), GITHUB_OUTPUT: path.join(dir, 'output'), ...env } }); code = r.signal ? 137 : r.status; said += r.stdout + r.stderr;
    }
    const now = JSON.parse(fs.readFileSync(S, 'utf8')); assert.ok(!/the setting:/.test(said), said); if (dies === null) assert.equal(code, 0, `the job ended with ${code}: ${said}`); else assert.ok(now.dead, `the setting: the machine was never lost: ${said}`); delete now.dead; Object.assign(st, now); return { packed, names: now.assets.map((x) => x.name), states: now.states, assets: now.assets, run: String(run), made };
  };
  return { go };
}
const C = (n) => n.toString(16).padStart(40, '0'); const set = (n, v = 1, packed = true, cut = true) => ['list', 'reads', ...(cut ? ['new'] : [])].flatMap((x) => [`${v}-${C(n)}-${x}.json.gz`, ...(packed ? [`${v}-${C(n)}-${x}.json.br`] : [])]); const sorted = (a) => [...a].sort();
// A list may never stand without its set's records, in every form it has them. (Without its own packed form it may: the
// phone then gets the plain one.)
const whole = (r) => { for (const s of r.states) for (const l of s.filter((x) => /-list\.json\.gz$/.test(x))) for (const f of r.packed.get(l).filter((x) => !/-list\.json\.br$/.test(x))) assert.ok(s.includes(f), `a list stood while its ${f.slice(-15)} was not there: ${s.map((x) => `${x.slice(0, 2)}…${x.slice(-15)}`)}`); };

describe('S-033, the job', () => {
  // join-test: S-033/J1
  // join-test: S-037/J1
  test('S-037 J1: the old records go up first, then the new ones, then the list, each packed form beside its plain one and the plain list last of all; each with the run and the time as its label', () => {
    const r = job().go(set(1)); assert.deepEqual(r.names.map((x) => x.split('-').at(-1).split('.')[0]), ['reads', 'reads', 'new', 'new', 'list', 'list'], 'the order'); assert.equal(r.names.at(-1), set(1)[0]); whole(r); for (const a of r.assets) assert.equal(a.label, `${r.run} ${r.made}`, a.name); assert.deepEqual(sorted(r.names), sorted(set(1)));
  });
  test('J1: a set not cut: both forms of the records go up first and today\'s list last, each with the run and the time as its label', () => {
    const mine = set(1, 1, true, false); const r = job().go(mine); assert.deepEqual(sorted(r.names), sorted(mine)); assert.equal(r.names.at(-1), mine[0], 'the list isn\'t the last to go up'); whole(r); for (const a of r.assets) assert.equal(a.label, `${r.run} ${r.made}`, a.name);
  });
  test('a set the maker made no packed file for goes up as today, two files', () => { const two = set(1, 1, false, false); const r = job().go(two); assert.deepEqual(r.names, [two[1], two[0]]); });
  test('S-037 AC5: a set one of whose packed files was left out goes up whole without it', () => { for (const x of ['reads', 'new', 'list']) { const l = set(1).filter((f) => !f.endsWith(`-${x}.json.br`)); const r = job().go(l); assert.deepEqual(sorted(r.names), sorted(l), x); whole(r); } });
  test('a run lost after any of its uploads but the last: no list stands without its records, and the next run puts the whole set up, each file once', () => {
    for (const dies of [1, 2, 3, 4, 5]) { const j = job(); const a = j.go(set(1), { dies }); assert.ok(!a.names.includes(set(1)[0]), `the list was up after ${dies}`); const b = j.go(set(1)); assert.deepEqual(sorted(b.names), sorted(set(1)), `after ${dies}`); whole(b); assert.deepEqual([...new Set(b.assets.map((x) => x.label.split(' ')[0]))], [b.run], 'a file of the lost run is left'); }
  });
  test('the same set put up again: at no moment does the list stand without its records', () => { const j = job(); j.go(set(1)); const r = j.go(set(1)); assert.deepEqual(sorted(r.names), sorted(set(1))); whole(r); });
  test('clearing: the newest three sets of each of the two newest versions stay, every file of each, six, three or two; of every older one nothing is left, its list gone first', () => {
    const j = job(); for (const [n, v] of [[1, 1], [2, 2], [3, 2], [4, 2], [5, 2], [6, 3]]) whole(j.go(set(n, v, true, n !== 4))); const r = j.go(set(7, 3, false, false)); assert.deepEqual(sorted(r.names), sorted([...set(3, 2), ...set(4, 2, true, false), ...set(5, 2), ...set(6, 3), ...set(7, 3, false, false)])); whole(r);
  });
  test('a withdrawn set, by hand: all its files go; for "all" of a version, every set\'s; the list goes first', () => {
    const j = job(); for (const n of [1, 2, 3]) j.go(set(n)); let r = j.go([], { withdrawn: [{ version: 1, commit: C(2) }] }); assert.deepEqual(sorted(r.names), sorted([...set(1), ...set(3)])); whole(r); r = j.go([], { withdrawn: [{ version: 1, commit: 'all' }] }); assert.deepEqual(r.names, []); whole(r);
  });
});
