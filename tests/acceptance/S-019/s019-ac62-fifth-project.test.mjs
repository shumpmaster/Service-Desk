// join-test: S-019/AC62
// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9) before any work
// exists. Stdlib only.
// AC62 (specs/S-019.md:429; :742): "runs the alert job's run logic on sample records of the four connected projects,
// then adds a fifth project to the sample configuration, with steps waiting in it (a question, a decision card and
// a pull request), and runs it again with the same code: it finds each of the fifth project's steps sent in a
// notice of its own naming it, no step of the other four sent again, every line of the sealed record in J5's form,
// and none of the fifth project's step ids, titles or name in the run's clear log"; and "a case of its own for that
// read: the run reads the fifth project through the key's read path, handed sample responses, and a project outside
// the key's reach is a project the run could not read (its "read": false line, J5), sent for by the first run that
// reads it".
// The adapter's kind `alert-job` (README.md, S-019's additions): one whole run of the alert job, its waiting lists
// made by the card-making code from what it reads, not handed: `{ kind, run, at, now, interruption, config,
// state_key, sealed, reads: { "<owner/repo>": <part 1's project entry, the read's responses> | { "status": 404 } } }`
// -> alert-run's result. The same adapter, so the same code, runs every run here.
// Real-on-real: cases/ac62/S019-AC62-five.json names its sources: the four projects as S-018's J4 cases hold them
// (Service-Desk at 8180f406, Personal-Org-Operating-Model at 2981b9d, Model-Lab's and the portfolio's main); the
// fifth project, ALTERED, is Service-Desk's main at 02e5c964 with pull request #473, renamed (no fifth project is
// connected today).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, lineFormErrors, sameProject, clone } from './d3-lib.mjs';
import { case19, ac62Reads, show } from './s019-lib.mjs';

const KEY = 's019-ac62-test-state-key-not-a-secret-01';
let C = null;
const base = () => (C ||= (() => { const c = case19('ac62', 'S019-AC62-five'); return { c, reads: ac62Reads(c) }; })());
const config = (repos, marks = {}) => ({ projects: repos.map((repo) => ({ repo, deploysNeedOwner: !!marks[repo] })) });

function job(run, at, repos, sealed, readsOver = {}) {
  const { c, reads } = base();
  const r = {};
  for (const p of repos) r[p] = readsOver[p] || clone(reads[p]);
  const res = runD3({ case: `S019-AC62-${run}`, kind: 'alert-job', run, at, now: c.now, interruption: 'allowed', config: config(repos, { 'shumpmaster/Service-Desk': true }),
    state_key: KEY, sealed, reads: r, about: `alert job run ${run}`, spec: ['AC62 specs/S-019.md:429', 'J5 :660'] });
  if (!Array.isArray(res.lines) || !Array.isArray(res.notices) || typeof res.sealed !== 'string' || typeof res.clear_log !== 'string') {
    throw new Error(`run ${run}: result is not { lines, notices, sealed, clear_log } (README.md, the alert-job kind)`);
  }
  return res;
}
const sent = (res, p) => res.lines.filter((l) => !('read' in l) && sameProject(l.project, p)).map((l) => l.id).sort();
const trueOf = (res, p) => res.lines.find((l) => l.read === true && sameProject(l.project, p));

test('AC62: a fifth project added to the configuration: the next run sends each of its waiting steps in a notice of its own, sends none of the four again, keeps the sealed record in J5\'s form and keeps the fifth project out of its clear log', () => {
  const { c } = base();
  const four = c.four;
  const all = [...four, c.fifth];
  const a = job('a1', '2026-12-03T18:05:00Z', four, []);
  const errs = [];
  for (const p of four) if (!trueOf(a, p)) errs.push(`a1: no \`read: true\` line for ${p}`);
  if (!sent(a, 'shumpmaster/Service-Desk').length) errs.push('a1 sent nothing for Service-Desk, whose records hold steps waiting (case fault or a miss)');
  const b = job('a2', '2026-12-03T18:10:00Z', all, [{ run: 'a1', artifact: a.sealed }]);
  const want = [...c.expect_fifth].sort();
  if (show(sent(b, c.fifth)) !== show(want)) errs.push(`a2 sent ${show(sent(b, c.fifth))} for the fifth project, not each of its waiting steps ${show(want)}`);
  const t = trueOf(b, c.fifth);
  if (!t || t.from_run !== null) errs.push(`a2: the fifth project's \`read: true\` line ${show(t)} does not have from_run null (its first run: J5's fallback)`);
  for (const p of four) {
    if (sent(b, p).length) errs.push(`a2 sent ${show(sent(b, p))} again for ${p}, already connected`);
    if ((trueOf(b, p) || {}).from_run !== 'a1') errs.push(`a2: ${p}'s from_run ${show((trueOf(b, p) || {}).from_run)}, not a1`);
  }
  const kinds = new Set(b.notices.filter((n) => (n.steps || []).some((s) => sameProject(s.project, c.fifth))).map((n) => (n.steps || []).length));
  if (show([...kinds]) !== show([1])) errs.push(`a2: the fifth project's notices name ${show([...kinds])} steps each, not one`);
  const fifthLines = b.lines.filter((l) => !('read' in l) && sameProject(l.project, c.fifth)).map((l) => l.id);
  const named = b.notices.flatMap((n) => (n.steps || []).filter((s) => sameProject(s.project, c.fifth)).map((s) => s.id));
  if (show(fifthLines.sort()) !== show(named.sort())) errs.push(`a2: the fifth project's notice lines ${show(fifthLines)} are not its notices ${show(named)} (one notice and one line per step)`);
  for (const res of [a, b]) for (const l of res.lines) for (const m of lineFormErrors(l)) errs.push(`${show(l).slice(0, 120)}: ${m}`);
  // the waiting list of the fifth: question, decision card, pull request among its steps (AC62's case)
  for (const k of [/^question:/, /^P-\d+-(stop|dor-fail)-\d+$/, /^pr:\d+$/]) if (!sent(b, c.fifth).some((i) => k.test(i))) errs.push(`a2 sent no step matching ${k} for the fifth project`);
  const bad = [c.fifth, c.fifth.split('/').pop(), ...want];
  for (const n of b.notices) for (const s of n.steps || []) if (sameProject(s.project, c.fifth) && n.words) bad.push(...String(n.words).split(/\s+[—-]\s+|\n/).filter((x) => x.length >= 12));
  for (const x of bad) if (b.clear_log.toLowerCase().includes(String(x).toLowerCase())) errs.push(`a2's clear log holds ${show(x)}`);
  assert.deepEqual(errs, []);
});

test('AC62: the key\'s read path: a project outside the key\'s reach is not read (its `read: false` line) and is sent for by the first run that reads it', () => {
  const { c } = base();
  const all = [...c.four, c.fifth];
  const a = job('k1', '2026-12-03T18:05:00Z', all, [], { [c.fifth]: { status: 404 } });
  const errs = [];
  const f = a.lines.filter((l) => sameProject(l.project, c.fifth));
  if (f.length !== 1 || f[0].read !== false) errs.push(`k1: the fifth project, outside the key's reach, has lines ${show(f)}, not one \`read: false\` line`);
  if (a.notices.some((n) => (n.steps || []).some((s) => sameProject(s.project, c.fifth)))) errs.push('k1 sent something for a project it could not read');
  const b = job('k2', '2026-12-03T18:10:00Z', all, [{ run: 'k1', artifact: a.sealed }]);
  if (show(sent(b, c.fifth)) !== show([...c.expect_fifth].sort())) errs.push(`k2, the first run that reads the fifth project, sent ${show(sent(b, c.fifth))}, not ${show([...c.expect_fifth].sort())}`);
  for (const p of c.four) if (sent(b, p).length) errs.push(`k2 sent ${p}'s steps again`);
  assert.deepEqual(errs, []);
});
