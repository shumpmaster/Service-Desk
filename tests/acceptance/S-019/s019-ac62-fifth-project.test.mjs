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
// state_key, sealed, reads: { "<owner/repo>": { "job_key": <the responses>, "workflow_token": <the responses> } } }`
// -> alert-run's result. The responses are part 1's project entry or `{ "status": 404 }`, GitHub's answer to every
// read of that project made with that credential: the job's own read-only key (J5; the owner's answer to open
// question 33) or the workflow's own token. The adapter answers each read the code makes by the credential it makes
// it with. Every project's responses, Service-Desk's own included, are handed to the job's key only (AC62: "through
// the key's read path, handed sample responses"; J5 :660: "one run in Service-Desk reads every connected project
// with it"), so a build that still reads any project with the workflow's token reads a 404 (Chief of Staff, round
// 1's K2-I; round 2's R2-B). The same adapter, so the same code, runs every run here.
// The fifth project's expected steps are listed by hand in the case's `expect_sent` (the critic's review of these
// checks, finding 3): six steps read from its records, each with its `why`. They are two decision cards, two
// questions, the hold card and pull request #473. J4's alert route's filter (specs/S-019.md:659) is applied by hand:
// the fifth project is not marked `deploysNeedOwner` and holds no deploy; no question of it is held in a session (the
// case hands none); #473 is not one the automatic job may merge (P-003's work, which AGENTS.md §5's asks-merge does
// not let an agent merge; S-018's open point d3-7). What each run sends for the fifth project must be exactly that
// list. The same adapter's `waiting-list` on the fifth project's records at the case's `now`, filtered the same way,
// is kept as a cross-check (round 1's K2-A). It must equal the hand list too, so a mismatch says whether the list or
// the job is at fault. It also gives each step's title and open_key for the notice's words. Since the hand list does
// not come from the build, a build that drops a kind or a project from the list fails here.
// Real-on-real: cases/ac62/S019-AC62-five.json names its sources: the four projects as S-018's J4 cases hold them
// (Service-Desk at 8180f406, Personal-Org-Operating-Model at 2981b9d, Model-Lab's and the portfolio's main); the
// fifth project, ALTERED, is Service-Desk's main at 02e5c964 with pull request #473, renamed (no fifth project is
// connected today).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, waitingOf, lineFormErrors, sameProject, clone } from './d3-lib.mjs';
import { case19, ac62Reads, show } from './s019-lib.mjs';

const KEY = 's019-ac62-test-state-key-not-a-secret-01';
const SD = 'shumpmaster/Service-Desk';
let C = null;
const base = () => (C ||= (() => { const c = case19('ac62', 'S019-AC62-five'); return { c, reads: ac62Reads(c) }; })());
const config = (repos, marks = {}) => ({ projects: repos.map((repo) => ({ repo, deploysNeedOwner: !!marks[repo] })) });
const MARKS = { [SD]: true };
const NOT_READ = { status: 404 };

// What GitHub answers each credential: the job's key reads every connected project within its reach (J5 :660); the
// workflow's token is handed a 404 for every project, Service-Desk's own included, so each read must use the key
// (round 2's R2-B). `over`: a project's responses replaced.
function credentialed(repos, over = {}) {
  const { reads } = base();
  const r = {};
  for (const p of repos) {
    if (over[p]) { r[p] = over[p]; continue; }
    r[p] = { job_key: clone(reads[p]), workflow_token: NOT_READ };
  }
  return r;
}

function job(run, at, repos, sealed, over = {}) {
  const { c } = base();
  const res = runD3({ case: `S019-AC62-${run}`, kind: 'alert-job', run, at, now: c.now, interruption: 'allowed', config: config(repos, MARKS),
    state_key: KEY, sealed, reads: credentialed(repos, over), about: `alert job run ${run}`, spec: ['AC62 specs/S-019.md:429', 'J5 :660'] });
  if (!Array.isArray(res.lines) || !Array.isArray(res.notices) || typeof res.sealed !== 'string' || typeof res.clear_log !== 'string') {
    throw new Error(`run ${run}: result is not { lines, notices, sealed, clear_log } (README.md, the alert-job kind)`);
  }
  return res;
}
const sent = (res, p) => res.lines.filter((l) => !('read' in l) && sameProject(l.project, p)).map((l) => l.id).sort();
const trueOf = (res, p) => res.lines.find((l) => l.read === true && sameProject(l.project, p));

// The fifth project's waiting list, from the same adapter's `waiting-list` on its records at the case's `now`, and
// what J4's alert route's filter hands on of it (see the header).
let FIFTH = null;
function fifthList() {
  if (FIFTH) return FIFTH;
  const { c, reads } = base();
  const all = waitingOf({ case: 'S019-AC62-fifth-waiting', kind: 'waiting-list', now: c.now, projects: [clone(reads[c.fifth])],
    about: 'the fifth project\'s waiting list at the case\'s now (AC62\'s expected steps)', spec: ['AC62 specs/S-019.md:429', 'J4 :659'] }).waiting
    .filter((e) => sameProject(e.project, c.fifth));
  const handed = all.filter((e) => !(e.kind === 'deploy' && !MARKS[c.fifth]));
  const hand = c.expect_sent;
  const want = hand.map((e) => e.id).sort();
  // the cross-check: the build's own list, filtered, is the hand list, each entry with its hand kind and name
  const listErrs = [];
  const got = handed.map((e) => e.id).sort();
  if (show(got) !== show(want)) listErrs.push(`the same adapter's waiting-list for the fifth project, filtered by J4's alert route, holds ${show(got)}, not the hand list ${show(want)} (the case's expect_sent; a fault of the waiting list, J4 :659)`);
  for (const h of hand) {
    const e = handed.find((x) => x.id === h.id);
    if (e && (e.kind !== h.kind || e.name !== h.name)) listErrs.push(`waiting-list: ${h.id} is ${show([e.kind, e.name])}, not ${show([h.kind, h.name])}`);
  }
  for (const n of c.expect_sent_not || []) if (n.kind && handed.some((e) => e.kind === n.kind)) listErrs.push(`waiting-list hands on a ${n.kind} for the fifth project: ${n.why}`);
  FIFTH = { all, handed, hand, want, listErrs };
  return FIFTH;
}
// J5's words (s019-j5-alerts.test.mjs): a notice carries its step's name and title; #473's author is the project's
// own account (`author_association` OWNER), so no title is left out here.
function wordsErrs(res, p, list, hand = []) {
  const errs = [];
  for (const n of res.notices) for (const s of n.steps || []) {
    if (!sameProject(s.project, p)) continue;
    const h = hand.find((x) => x.id === s.id);
    if (h && (typeof n.words !== 'string' || !n.words.includes(h.name))) errs.push(`the notice for ${h.id} does not carry its name ${show(h.name)} (the hand list; ${show(n.words)})`);
    const e = list.find((x) => x.id === s.id);
    if (!e) continue;
    if (typeof n.words !== 'string' || !n.words.includes(e.name)) errs.push(`the notice for ${e.id} does not carry its name ${show(e.name)} (${show(n.words)})`);
    else if (e.title && !n.words.includes(e.title)) errs.push(`the notice for ${e.id} does not carry its title ${show(e.title)} (J5 :660)`);
    if (n.opens !== e.open_key) errs.push(`the notice for ${e.id} opens ${show(n.opens)}, not its open_key ${show(e.open_key)}`);
  }
  return errs;
}

test('AC62: a fifth project added to the configuration: the next run sends each of its waiting steps in a notice of its own, sends none of the four again, keeps the sealed record in J5\'s form and keeps the fifth project out of its clear log', () => {
  const { c } = base();
  const four = c.four;
  const all = [...four, c.fifth];
  const F = fifthList();
  const a = job('a1', '2026-12-03T18:05:00Z', four, []);
  const errs = [];
  for (const p of four) if (!trueOf(a, p)) errs.push(`a1: no \`read: true\` line for ${p} (each read with the job's key; a read with the workflow's token reads GitHub's 404 for every project)`);
  if (!sent(a, SD).length) errs.push('a1 sent nothing for Service-Desk, whose records hold steps waiting (case fault or a miss)');
  const b = job('a2', '2026-12-03T18:10:00Z', all, [{ run: 'a1', artifact: a.sealed }]);
  if (show(sent(b, c.fifth)) !== show(F.want)) errs.push(`a2 sent ${show(sent(b, c.fifth))} for the fifth project, not each step the hand list holds ${show(F.want)} (the case's expect_sent, read from its records)`);
  errs.push(...F.listErrs);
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
  for (const m of wordsErrs(b, c.fifth, F.handed, F.hand)) errs.push(`a2: ${m}`);
  for (const res of [a, b]) for (const l of res.lines) for (const m of lineFormErrors(l)) errs.push(`${show(l).slice(0, 120)}: ${m}`);
  // AC62's case: a question, a decision card and a pull request among the fifth project's steps sent
  for (const k of [/^question:/, /^P-\d+-(stop|dor-fail)-\d+$/, /^pr:\d+$/]) if (!sent(b, c.fifth).some((i) => k.test(i))) errs.push(`a2 sent no step matching ${k} for the fifth project`);
  // its clear log: none of the fifth project's step ids, titles or paths, nor its name (round 1's K2-D: titles and
  // paths from its waiting list, not from the notices' words). Round 2's R2-C: no piece of a notice's words is added,
  // so a generic phrase that names no step ("Waiting for your decision") is not taken for a leak; the list's ids,
  // titles and paths and the project's name are AC62's "step ids, titles or name" (:429).
  const bad = new Set([c.fifth, c.fifth.split('/').pop()]);
  for (const h of F.hand) { bad.add(h.id); if (h.record.includes('/') && !h.record.startsWith('pulls/')) bad.add(h.record); }
  for (const e of F.all) {
    bad.add(e.id); if (e.title) bad.add(e.title);
    const path = String(e.open_key).split('|').pop(); if (path.includes('/')) bad.add(path);
  }
  for (const x of bad) if (x && String(x).length >= 4 && b.clear_log.toLowerCase().includes(String(x).toLowerCase())) errs.push(`a2's clear log holds ${show(x)}`);
  assert.deepEqual(errs, []);
});

test('AC62: the key\'s read path: each project is read with the job\'s own key; a project outside the key\'s reach is not read (its `read: false` line) and is sent for by the first run that reads it', () => {
  const { c } = base();
  const all = [...c.four, c.fifth];
  const F = fifthList();
  const a = job('k1', '2026-12-03T18:05:00Z', all, [], { [c.fifth]: { job_key: NOT_READ, workflow_token: NOT_READ } });
  const errs = [];
  const f = a.lines.filter((l) => sameProject(l.project, c.fifth));
  if (f.length !== 1 || f[0].read !== false) errs.push(`k1: the fifth project, outside the key's reach, has lines ${show(f)}, not one \`read: false\` line`);
  if (a.notices.some((n) => (n.steps || []).some((s) => sameProject(s.project, c.fifth)))) errs.push('k1 sent something for a project it could not read');
  for (const p of c.four) if (!trueOf(a, p)) errs.push(`k1: no \`read: true\` line for ${p}, within the key's reach`);
  const b = job('k2', '2026-12-03T18:10:00Z', all, [{ run: 'k1', artifact: a.sealed }]);
  if (show(sent(b, c.fifth)) !== show(F.want)) errs.push(`k2, the first run that reads the fifth project with the job's key, sent ${show(sent(b, c.fifth))}, not the hand list ${show(F.want)} (a read with the workflow's token reads GitHub's 404)`);
  for (const m of wordsErrs(b, c.fifth, F.handed, F.hand)) errs.push(`k2: ${m}`);
  for (const p of c.four) if (sent(b, p).length) errs.push(`k2 sent ${p}'s steps again`);
  assert.deepEqual(errs, []);
});
