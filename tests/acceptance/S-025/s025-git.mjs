// S-025's git helpers. Check author, written from specs/S-025.md (frozen 2026-12-18 at draft 5) before any work
// exists. Stdlib only. Not a test file. Every figure the checks compare with is taken here from git on the clones
// under S018_CLONES (the form S-020's s020-supersede.mjs states), never from the build and never from GitHub.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const OWNER = 'shumpmaster';
export const SD = 'Service-Desk';

// The commits the spec names (specs/S-025.md, "What changes in the locked checks", item 2; Facts).
export const C = {
  main: '131984fab8baaef92b16d210cb91fad2e85a4868', // Service-Desk's origin/main the spec counts at
  e88: 'e88db7f8da9499b81f68b6b2adcd89359f3c5174', // 131984fa~10
  ede: 'ede68a5185b0f999c8115ac97c660866f18742fb', // 131984fa~5, 35 commits on from e88db7f8
  b9a: 'b9a001ee40939c5abb9514eac772650e45071cb2', // 131984fa~90
  s818: '818df643334b9719f5f7032e795cbfca825a53d8', // 131984fa less 1,862 commits
  item: '1ba2efd9caae1bac93a81668a007b27861c12e4f', // item/P-005 at the spec's citations: diverged 82 362 against main
  ahead: 'd2812dd5cfd8d0572cecea64f86a3054c140a513', // claude/chief-of-staff-p005-m3mm0f: ahead 31 0 of main
  fd1: 'fd1bc131c3ac085c571cddc6f01ac4017151f4a8', // a first-parent version of docs/LEDGER.md in ede68a51..131984fa
  l700: '70007a08fcaf4f821dace1cc96efd7e711fd46d2', // the other in b9a001ee..131984fa
};
export const LEDGER = 'docs/LEDGER.md';

export function clonesRoot() {
  const r = process.env.S018_CLONES;
  if (!r) throw new Error('S018_CLONES is not set: S-025\'s checks read full clones of Service-Desk (and the others) under it, as S-020\'s s020-supersede.mjs states; they fail, never skip, without them');
  return r;
}
export function clonePath(repo = SD) {
  const p = path.join(clonesRoot(), repo);
  if (!fs.existsSync(path.join(p, '.git')) && !fs.existsSync(path.join(p, 'HEAD'))) throw new Error(`no clone of ${repo} at ${p} (S018_CLONES): S-025's checks need it and fail, never skip, without it`);
  const shallow = spawnSync('git', ['-C', p, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' });
  if ((shallow.stdout || '').trim() === 'true') throw new Error(`the clone of ${repo} at ${p} is shallow: S-025's checks need its whole history`);
  return p;
}

export function git(dir, args, { input, allowFail = false } = {}) {
  const p = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', input, maxBuffer: 1 << 30, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } });
  if (p.status !== 0 && !allowFail) throw new Error(`git ${args.join(' ')} in ${dir}: exit ${p.status}: ${(p.stderr || '').slice(0, 500)}`);
  return p.status === 0 ? p.stdout : null;
}
export const lines = (s) => (s || '').split('\n').filter(Boolean);

// Runs many git commands, n at a time; resolves to their outputs in order.
export function gitPool(dir, argsList, n = 8) {
  return new Promise((resolve, reject) => {
    const out = new Array(argsList.length);
    let next = 0; let running = 0; let done = 0;
    if (!argsList.length) { resolve(out); return; }
    const start = () => {
      while (running < n && next < argsList.length) {
        const i = next++; running += 1;
        const ch = spawn('git', ['-C', dir, ...argsList[i]], { env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } });
        let s = ''; let e = '';
        ch.stdout.on('data', (d) => { s += d; });
        ch.stderr.on('data', (d) => { e += d; });
        ch.on('close', (code) => {
          if (code !== 0) { reject(new Error(`git ${argsList[i].join(' ')}: exit ${code}: ${e.slice(0, 300)}`)); return; }
          out[i] = s; running -= 1; done += 1;
          if (done === argsList.length) resolve(out); else start();
        });
      }
    };
    start();
  });
}

export const full = (dir, ref) => git(dir, ['rev-parse', '--verify', `${ref}^{commit}`]).trim();
export const isAncestor = (dir, a, b) => spawnSync('git', ['-C', dir, 'merge-base', '--is-ancestor', a, b]).status === 0;
export const treePaths = (dir, ref) => lines(git(dir, ['ls-tree', '-r', '--name-only', ref]));
export const revList = (dir, ref) => lines(git(dir, ['rev-list', ref]));
export const revCount = (dir, range) => Number(git(dir, ['rev-list', '--count', ...range.split(' ')]).trim());

// The oldest commit of a path's history from a ref, as `git log <ref> -- <path>` gives it (the history GitHub's
// `commits?path=&sha=` gives: specs/_S-025-github-checks.md, section 2). One process a path, n at a time.
export async function oldestCommits(dir, ref, paths, n = 8) {
  const outs = await gitPool(dir, paths.map((p) => ['log', '--format=%H', ref, '--', p]), n);
  const m = new Map();
  paths.forEach((p, i) => { const l = lines(outs[i]); m.set(p, l.length ? l[l.length - 1] : null); });
  return m;
}

// "Adding commits across the locked ranges" (item 2): for every file in the tree at both a range's start and its
// end, the last line of `git log --format=%H <start> -- <path>` against that of `git log --format=%H <end> -- <path>`
// (the Facts' check, all files, not only record files). Returns the files whose oldest commits differ.
export async function rangeDiffers(dir, start, end, cache = new Map()) {
  const a = new Set(treePaths(dir, start));
  const both = treePaths(dir, end).filter((p) => a.has(p));
  const get = async (ref) => {
    const want = both.filter((p) => !cache.has(`${ref}|${p}`));
    const m = await oldestCommits(dir, ref, want);
    for (const [p, c] of m) cache.set(`${ref}|${p}`, c);
  };
  await get(start); await get(end);
  const diff = both.filter((p) => cache.get(`${start}|${p}`) !== cache.get(`${end}|${p}`))
    .map((p) => ({ path: p, at_start: cache.get(`${start}|${p}`), at_end: cache.get(`${end}|${p}`) }));
  return { files: both.length, diff };
}

// The Check author's superset of a project's record files (specs/S-025.md, Words, "A record file"): every file under
// the folders the census's record forms live in, whatever the Builder's `pageFileClass` picks among them. It is a
// superset on purpose: the push figure's k and m are counted over it, so a build is never held to fewer requests
// than its own record files allow; it can only be looser than pageFileClass's set, never tighter. src/ is never read.
export const RECORD_SUPERSET = /^(docs\/projects\/|specs\/|decisions\/|queue\/|questions\/|dispatch-log\/|docs\/LEDGER\.md$|reviews\/|research\/|experiments\/|triage\/|docs\/handoff\/|docs\/handover\/|sessions\/|status\/|intake\/|docs\/gates\/|docs\/research\/|docs\/sprints\/|docs\/checkpoints\/|value\/)/;
export const isRecordish = (p) => RECORD_SUPERSET.test(p);
// The Check author's closest reading of the record files, from the Facts' counts alone (specs/S-025.md, Facts, "Record
// files": 1,550 at 131984fa, {0: 3, 1: 3, 2: 519, 3: 1025}): the plans (docs/projects/*.md but _TEMPLATE.md), the spec
// files (specs/S-*.md), every decisions/**/*.md, the queue's cards but the hold cards (queue/*.md but
// queue/ci-hold-*.md), the dispatch log and the ledger (class 2), and every reviews/**/*.md, research/*.md,
// experiments/*.md, triage/*.md and docs/handoff/*.md (class 3). It gives exactly those counts at 131984fa
// (s025-github.test.mjs checks it). The stand-in desk reads it; the locked figures count over RECORD_SUPERSET instead,
// since pageFileClass is the Builder's and this is a reading of it, not it.
export const RECORD_LIKELY = [
  /^docs\/projects\/(?!_)[^/]+\.md$/, /^specs\/S-[^/]+\.md$/,
  /^decisions\/.+\.md$/, /^queue\/(?!ci-hold-)[^/]+\.md$/, /^dispatch-log\/[^/]+\.jsonl$/, /^docs\/LEDGER\.md$/,
  /^reviews\/.+\.md$/, /^research\/[^/]+\.md$/, /^experiments\/[^/]+\.md$/, /^triage\/[^/]+\.md$/, /^docs\/handoff\/[^/]+\.md$/,
];
export const LIKELY_CLASS = (p) => (RECORD_LIKELY[0].test(p) ? 0 : RECORD_LIKELY[1].test(p) ? 1 : RECORD_LIKELY.slice(2, 6).some((r) => r.test(p)) ? 2 : RECORD_LIKELY.slice(6).some((r) => r.test(p)) ? 3 : null);
export const isLikelyRecord = (p) => LIKELY_CLASS(p) != null;
// The record files since S-036 AC5, which has the event reader make a step from each library fact and pattern: the same, and
// every library/**/*.md but a README or a file whose name begins with `_`. At 131984fa that is 210 more, and the reader makes
// a step from each of them. The push figures of s025-reads count over these (S-025's Words: a file the reader makes an event
// from); RECORD_LIKELY stays what the Facts counted.
export const isRecordNow = (p) => isLikelyRecord(p) || (/^library\/(?:[^/]+\/)*(?!_)[^/]+\.md$/.test(p) && !/(^|\/)README\.md$/i.test(p));

// A range's files by `git diff --name-status` (rename detection as git's default), split as AC7's push figure counts
// them: k added or renamed, m changed (the ledger apart), removed; over RECORD_SUPERSET.
export function rangeFiles(dir, a, b, isRecord = isRecordish) {
  const out = lines(git(dir, ['diff', '--name-status', '-M', a, b]));
  const r = { added: [], renamed: [], changed: [], removed: [], all: out.length };
  for (const l of out) {
    const [st, p1, p2] = l.split('\t');
    const p = p2 || p1;
    if (!isRecord(p) && !(st[0] === 'R' && isRecord(p1))) continue;
    if (st[0] === 'A' || st[0] === 'C') r.added.push(p);
    else if (st[0] === 'R') r.renamed.push(p);
    else if (st[0] === 'M' || st[0] === 'T') { if (p !== LEDGER) r.changed.push(p); } else if (st[0] === 'D') r.removed.push(p);
  }
  return r;
}

// AC7's push figure for one move a..b: ⌈n/100⌉ + t + 2k + m + ℓ, every term from git (specs/S-025.md:99).
export function pushFigure(dir, a, b, isRecord = isRecordish) {
  const n = revCount(dir, `${a}..${b}`);
  const f = rangeFiles(dir, a, b, isRecord);
  const files = lines(git(dir, ['diff', '--name-only', '-M', a, b])).length;
  const t = files >= 300 ? 1 : 0;
  const k = f.added.length + f.renamed.length;
  const m = f.changed.length;
  const ledgerTouched = lines(git(dir, ['diff', '--name-only', a, b, '--', LEDGER])).length > 0;
  const v = lines(git(dir, ['log', '--first-parent', '--format=%H', `${a}..${b}`, '--', LEDGER])).length;
  const l = ledgerTouched ? 1 + v : 0;
  return { n, t, k, m, l, v, files, figure: Math.ceil(n / 100) + t + 2 * k + m + l };
}
