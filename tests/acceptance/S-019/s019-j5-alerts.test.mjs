// join-test: S-019/J5
// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9) before any work
// exists. Stdlib only.
// J5 — the waiting list -> the alert route -> the owner's phone (specs/S-019.md:660), with AC23 and AC50 (the
// alerts, specs/S-019.md:736). It supersedes, for S-019, d3-j5-alerts.test.mjs:127-140 ("a grouping notice one
// line per step" -> no notice groups steps; every notice names exactly one step). d3-j5-alerts.test.mjs:79 and :104
// keep their logic and run from S-018 as they are, on lines handed as opened (`logs`); this test holds the same
// logic on the lines of the run's sealed record, with the cases J5 adds since S-019 (spec :736): three or more steps
// in one project, a sealed record whose signature does not match (one sealed under another state key), a project
// added between runs, a real hold card (d3-README.md:38 as specs/S-019.md:727 changes it) and a sample merge card,
// a pull request by the project's own account (its notice carries its title) and a sample one by an outside author
// (its title left out, J4 :659, src/lib/waiting.js:105-106 as the spec cites it), and J4's alert
// route's filter (a pull request the automatic job may still merge, then left for the owner; deploy entries by the
// `deploysNeedOwner` mark, and a run not on J4's list; an owner question held in a session, then no longer held);
// and that the run's log in the clear holds no step's id, title or path and no project's name.
// The adapter's kind `alert-run` with S-019's additions (README.md, "The adapter contract, S-019's additions"): the
// case hands `config` (the connected projects as src/config/projects.json would list them when the run starts,
// each with its `deploysNeedOwner` mark), `state_key` (the job's state key; a test value, no secret) and `sealed`
// (the artifacts of the earlier runs the route can find, each `{ run, artifact }` as that run gave it), in place of
// `logs`; per project, `may_merge` (the pull requests the automatic job may still merge), `held` (the questions
// held or being recorded in a session), `runs` (the GitHub run objects the read holds) and `pulls` (the GitHub pull
// request objects the read holds, by which the sender tells an outside author). The result adds
// `sealed` (this run's artifact, a string) and `clear_log` (its log in the clear, a string); `lines` is the sealed
// record's lines as the desk opens them, and each notice names one step with its `words`.
// Real-on-real: the steps are S-018's real steps (cases/d3-steps, each naming its records); a second deploy,
// deploy:37686411421/2, and run 45202613953 with no reviewer asked are S-018's J4 deploy cases' real runs
// (cases/d3-j4/S018-D3-J4-deploy-waiting.json, -deploy-no-reviewer.json); a deploy in Personal-Org-Operating-Model
// is a SAMPLE (that project deploys nothing awaiting review; marked `altered` in its title); the portfolio's card is
// S-019's cases/j4/S019-J4-pf-card.json's entry, as J4 gives it there; the hold card is Service-Desk's real
// queue/ci-hold-36132341d06c.md, the entry J4 gives it on S-019's cases/j4/S019-J4-sd-hold-open.json (main at
// 40d198f0, run 46428537474 failed on the head), as cases/j4 already lists it; the merge card is a SAMPLE, the entry J4
// gives the sample queue/Q-028-merge-by-hand.md on cases/j4/S019-J4-sd-merge-by-hand.json (no main has held one;
// README open point S19-7); a card that went missing is not put in, since its item's readiness card (P-004-dor-fail-1,
// step A) is on these lists. Pull request #66 is Personal-Org-Operating-Model's real one, opened by the project's own
// account (`author_association` OWNER; GitHub's object as S-018's cases/d3-ac40/S018-D3-AC40-po-29nov-1dec.json holds
// it, ALTERED to stand open as it did on 1 December); pr:9066 is a SAMPLE, a copy of it by an outside author
// (`author_association` NONE). The sequence of lists is a sample, since no alert route of S-019's form has run
// (S-018's open point d3-8 holds).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, caseByName, clone, lineFormErrors, sameProject, instant, waitingOf } from './d3-lib.mjs';
import { case19, show } from './s019-lib.mjs';

const S = caseByName('d3-steps', 'S018-D3-steps').steps;
const SD = 'shumpmaster/Service-Desk';
const PO = 'shumpmaster/Personal-Org-Operating-Model';
const PF = 'shumpmaster/portfolio';
const KEY = 's019-j5-test-state-key-not-a-secret-0001';
// Another state key: a record sealed under it is a record whose signature does not match under KEY, whatever the
// artifact's framing (round 1's K2-E).
const KEY2 = 's019-j5-test-state-key-not-a-secret-0002';
const at = (m) => new Date(Date.parse('2026-12-01T10:00:00Z') + m * 60000).toISOString().replace('.000Z', 'Z');

const D2 = { ...clone(S.D1), id: 'deploy:37686411421/2', open_key: `${SD}|deploy|37686411421/2`, title: 'deploy — run 37686411421, attempt 2 (S-018 cases/d3-j4/S018-D3-J4-deploy-waiting.json)' };
const DP = { ...clone(S.D1), project: PO, id: 'deploy:45202613953/9', open_key: `${PO}|deploy|45202613953/9`, title: 'deploy — SAMPLE, altered: no deploy of this project awaits review' };
const noReviewer = caseByName('d3-j4', 'S018-D3-J4-deploy-no-reviewer').projects[0].runs;
// Entries J4 gives on S-019's cases/j4, taken from J4's own list when first needed (the join J4 -> J5).
const fromJ4 = (name, id) => {
  const e = waitingOf(case19('j4', name)).waiting.find((x) => x.id === id);
  if (!e) throw new Error(`J4's list on ${name} holds no ${id}, which J5's chain takes from it (see s019-j4-waiting.test.mjs)`);
  return e;
};
const J4E = {};
const TOKENS = {
  PF: () => fromJ4('S019-J4-pf-card', 'Q-026-stop-1'),
  HOLD: () => fromJ4('S019-J4-sd-hold-open', 'ci-hold-36132341d06c'),
  MERGE: () => fromJ4('S019-J4-sd-merge-by-hand', 'Q-028-merge-by-hand'),
};
const ent = (x) => (typeof x === 'string' ? (J4E[x] ||= TOKENS[x]()) : x);
const HOLD_ID = 'ci-hold-36132341d06c';
const MERGE_ID = 'Q-028-merge-by-hand';

// Pull requests and their authors: #66 (real, the project's own account) and pr:9066 (SAMPLE, an outside author).
const PR66OBJ = (() => {
  const o = clone(caseByName('d3-ac40', 'S018-D3-AC40-po-29nov-1dec').github[PO].pulls.find((x) => x.number === 66));
  Object.assign(o, { state: 'open', merged: false, merged_at: null, closed_at: null, merged_by: null }); // altered: open on 1 December
  return o;
})();
const OUTSIDER = { login: 'sample-outside-author', id: 1, type: 'User', site_admin: false };
const OUTOBJ = (() => {
  const o = JSON.parse(JSON.stringify(PR66OBJ).split('/pulls/66').join('/pulls/9066').split('/pull/66').join('/pull/9066').split('/issues/66').join('/issues/9066'));
  Object.assign(o, { number: 9066, id: 9066, node_id: 'SAMPLE', title: 'SAMPLE, altered: a pull request opened by an outside author', user: OUTSIDER, author_association: 'NONE' });
  o.head = { ...o.head, label: `${OUTSIDER.login}:patch-1`, user: OUTSIDER };
  return o;
})();
const OUT = { ...clone(S.PR66), id: 'pr:9066', open_key: `${PO}|pull request|9066`, title: OUTOBJ.title };
const OUTSIDE = new Set([OUT.id]);

const C2 = { projects: [{ repo: SD, deploysNeedOwner: true }, { repo: PO, deploysNeedOwner: false }] };
const C3 = { projects: [...C2.projects, { repo: PF, deploysNeedOwner: false }] };

// The runs. `p`: per project the list J4 made, or null (not read); `mm` may_merge, `held` held questions.
// `pulls`: the GitHub pull request objects the read holds. `key`: the state key the run holds (s4's is another,
// so the records it finds do not open under it, and its own does not open under KEY).
const P12 = () => [PR66OBJ];
const P35 = () => [PR66OBJ, OUTOBJ];
const SD3 = () => [S.A, S.Q1, S.Q2, 'HOLD', S.D1, D2, S.S6, 'MERGE'];
const RUNS = () => [
  { run: 's1', at: at(0), ts: 'allowed', key: KEY, config: C2, p: { [SD]: [S.A, S.Q1, S.Q2], [PO]: [S.Q33, S.PR66] }, mm: { [PO]: ['pr:66'] }, held: { [PO]: ['question:Q-033-approve-s041'] }, pulls: { [PO]: P12() } },
  { run: 's2', at: at(5), ts: 'not allowed', key: KEY, config: C2, p: { [SD]: [S.A, S.Q1, S.Q2, 'HOLD'], [PO]: [S.Q33, S.PR66, DP] }, runs: { [SD]: noReviewer }, pulls: { [PO]: P12() } },
  { run: 's3', at: at(10), ts: 'allowed', key: KEY, config: C3, p: { [SD]: SD3(), [PO]: [S.Q33, S.PR66, DP, OUT], [PF]: ['PF'] }, pulls: { [PO]: P35() } },
  { run: 's4', at: at(15), ts: 'allowed', key: KEY2, config: C3, p: { [SD]: SD3(), [PO]: [S.Q33, S.PR66, DP, OUT], [PF]: ['PF'] }, pulls: { [PO]: P35() } },
  { run: 's5', at: at(20), ts: 'allowed', key: KEY, config: C3, p: { [SD]: SD3(), [PO]: [S.Q33, S.PR66, DP, OUT], [PF]: ['PF'] }, pulls: { [PO]: P35() } },
];
const entries = (l) => l.map(ent);

// J4's alert route's filter (spec :659): left out while it holds.
function leftOut(r, project, e) {
  const mark = (r.config.projects.find((x) => sameProject(x.repo, project)) || {}).deploysNeedOwner === true;
  if (e.kind === 'deploy' && !mark) return 'a deploy in a project not marked deploysNeedOwner';
  if (e.kind === 'pull request' && ((r.mm || {})[project] || []).includes(e.id)) return 'a pull request the automatic job may still merge';
  if (e.kind === 'question' && ((r.held || {})[project] || []).includes(e.id)) return 'a question held in a session';
  return null;
}
const pair = (e) => `${e.id}|${instant(e.changed_at)}`;

let chain = null;
function runChain() {
  if (chain) return chain;
  const out = [];
  const arts = [];
  for (const r of RUNS()) {
    const sealed = arts.map((a) => ({ run: a.run, artifact: a.artifact }));
    const projects = {};
    for (const [p, l] of Object.entries(r.p)) {
      projects[p] = l === null ? { read: false } : { read: true, waiting: clone(entries(l)) };
      if (l !== null) for (const k of ['mm', 'held', 'runs', 'pulls']) if ((r[k] || {})[p]) projects[p][{ mm: 'may_merge', held: 'held', runs: 'runs', pulls: 'pulls' }[k]] = clone(r[k][p]);
    }
    const c = { case: `S019-J5-${r.run}`, kind: 'alert-run', run: r.run, at: r.at, interruption: r.ts, config: clone(r.config), state_key: r.key, sealed, projects,
      about: `alert route run ${r.run}`, spec: ['J5 specs/S-019.md:660', 'J4 :659 (the alert route\'s filter)', 'AC23', 'AC50', 'AC62'] };
    const res = runD3(c);
    if (!Array.isArray(res.lines) || !Array.isArray(res.notices) || typeof res.sealed !== 'string' || !res.sealed || typeof res.clear_log !== 'string') {
      throw new Error(`run ${r.run}: result is not { lines, notices, sealed: "<artifact>", clear_log: "<text>" } (README.md, S-019's additions to alert-run)`);
    }
    // The lines of the earlier runs' sealed records that open under this run's state key: a record sealed under
    // another key does not match, and is not used (J5: "used only when its signature matches").
    const found = out.filter((x) => x.r.key === r.key).flatMap((x) => x.res.lines);
    out.push({ r, c, res, found });
    arts.push({ run: r.run, artifact: res.sealed });
  }
  chain = out;
  return out;
}
const sentBy = (res, p) => res.lines.filter((l) => !('read' in l) && sameProject(l.project, p)).map((l) => l.id).sort();
const trueLine = (res, p) => res.lines.filter((l) => l.read === true && sameProject(l.project, p));

// d3-j5-alerts.test.mjs:79's logic on the sealed record's lines, J4's filter applied, and S-019's `notified`
// (spec :660: "the pairs of the steps it sent in this run plus the pairs already in the notified set it took whose
// entries are still on the waiting list"; "an entry the filter left out is in it only if its pair was already in the set").
test('J5: on the sealed record\'s lines, every run takes the notified set from the latest earlier successful run, sends every entry the filter does not leave out and not in it, and records `notified` as J5 says', () => {
  const errs = [];
  for (const { r, res, found } of runChain()) {
    for (const [p, l0] of Object.entries(r.p)) {
      const l = entries(l0);
      const trues = found.filter((x) => x.read === true && sameProject(x.project, p)).sort((a, b) => instant(a.at) - instant(b.at));
      const last = trues[trues.length - 1];
      const set = new Set((last ? last.notified : []).map(pair));
      const send = l.filter((e) => !leftOut(r, p, e) && !set.has(pair(e))).map((e) => e.id).sort();
      const got = sentBy(res, p);
      if (show(got) !== show(send)) errs.push(`${r.run} ${p}: sent ${show(got)}, J5's rule with J4's filter sends ${show(send)}`);
      const t = trueLine(res, p);
      if (t.length !== 1) { errs.push(`${r.run} ${p}: ${t.length} \`read: true\` lines, not 1`); continue; }
      if (t[0].from_run !== (last ? last.run : null)) errs.push(`${r.run} ${p}: from_run ${show(t[0].from_run)}, not ${show(last ? last.run : null)}`);
      const notified = new Set((t[0].notified || []).map(pair));
      const onList = new Set(l.map((e) => e.id));
      for (const e of l) {
        if (send.includes(e.id) && !notified.has(pair(e))) errs.push(`${r.run} ${p}: ${e.id} was sent but its pair is not in \`notified\``);
        if (set.has(pair(e)) && !notified.has(pair(e))) errs.push(`${r.run} ${p}: ${e.id}'s pair was in the set taken and is still on the list, but dropped from \`notified\``);
        if (leftOut(r, p, e) && !set.has(pair(e)) && notified.has(pair(e))) errs.push(`${r.run} ${p}: ${e.id} was left out by the filter (${leftOut(r, p, e)}) yet is in \`notified\``);
      }
      for (const n of t[0].notified || []) if (!onList.has(n.id)) errs.push(`${r.run} ${p}: \`notified\` holds ${n.id}, which is no longer on the list`);
      if (instant(t[0].at) !== instant(r.at)) errs.push(`${r.run} ${p}: the \`read: true\` line's at ${t[0].at} is not the run's start ${r.at}`);
    }
  }
  assert.deepEqual(errs, []);
});

// d3-j5-alerts.test.mjs:104's named paths, as S-019 adds them (spec :660, the test's list "since S-019").
test('J5/AC23/AC62: three steps in one project, three notices; the filter\'s cases; a hold card and a merge card sent once each; a project added between runs and a record whose signature does not match take the fallback', () => {
  const ch = runChain();
  const R = Object.fromEntries(ch.map((x) => [x.r.run, x.res]));
  const all = (id) => ch.filter((x) => Object.keys(x.r.p).some((p) => sentBy(x.res, p).includes(id))).map((x) => x.r.run);
  const errs = [];
  const eq = (what, got, want) => { if (show(got) !== show(want)) errs.push(`${what}: ${show(got)}, not ${show(want)}`); };
  eq('s1, the first run, sends Service-Desk\'s three steps', sentBy(R.s1, SD), [S.A.id, S.Q1.id, S.Q2.id].sort());
  eq('s1 sends them in three notices, each naming its one step', R.s1.notices.filter((n) => (n.steps || []).some((s) => sameProject(s.project, SD))).map((n) => (n.steps || []).length), [1, 1, 1]);
  const upTo3 = (id) => all(id).filter((r) => ['s1', 's2', 's3'].includes(r));
  eq('pull request #66: left out at s1 (the job may still merge it), left for the owner and sent at s2, once before s4\'s fallback', upTo3(S.PR66.id), ['s2']);
  eq('#66\'s pair is in s2\'s `notified` and in none before', [ch.filter((x) => (trueLine(x.res, PO)[0] || { notified: [] }).notified.some((n) => n.id === S.PR66.id)).map((x) => x.r.run)[0]], ['s2']);
  eq('Q-033: held in a session at s1 (not sent), no longer held at s2 (sent), once before s4\'s fallback', upTo3(S.Q33.id), ['s2']);
  eq('the deploy in Personal-Org-Operating-Model, not marked deploysNeedOwner: never sent', all(DP.id), []);
  eq('run 45202613953 awaiting review with no reviewer asked, not on J4\'s list at s2: not sent', sentBy(R.s2, SD).filter((i) => i.startsWith('deploy:')), []);
  // d3-README.md:38 as specs/S-019.md:727 changes it: a real hold card among the steps the route is handed.
  eq('the hold card ci-hold-36132341d06c (real, J4\'s entry on S019-J4-sd-hold-open): sent at s2 alone of Service-Desk\'s steps', sentBy(R.s2, SD), [HOLD_ID]);
  eq('the hold card: sent once before s4\'s fallback', upTo3(HOLD_ID), ['s2']);
  eq('the hold card\'s pair is in s2\'s `notified` and in the next run\'s, s3\'s, which took it', ['s2', 's3'].map((x) => (trueLine(R[x], SD)[0] || { notified: [] }).notified.some((n) => n.id === HOLD_ID && instant(n.changed_at) === instant(ent('HOLD').changed_at))), [true, true]);
  eq('the s2 notice for the hold card names it alone', R.s2.notices.filter((n) => (n.steps || []).some((s) => s.id === HOLD_ID)).map((n) => n.steps.length), [1]);
  eq('the sample merge card Q-028-merge-by-hand: sent at s3, once before s4\'s fallback', upTo3(MERGE_ID), ['s3']);
  eq('the sample pull request by an outside author: sent at s3, once before s4\'s fallback (leaving out its title changes its words, not whether it is sent, J4 :659)', upTo3(OUT.id), ['s3']);
  eq('two of J4\'s deploy entries in Service-Desk, marked: each sent at s3', sentBy(R.s3, SD).filter((i) => i.startsWith('deploy:')), [S.D1.id, D2.id].sort());
  eq('the two deploys go in a notice each', R.s3.notices.filter((n) => (n.steps || []).some((s) => String(s.id).startsWith('deploy:'))).map((n) => n.steps.length), [1, 1]);
  eq('the portfolio, connected between s2 and s3: s3 reads it with no earlier `true` line (from_run null) and sends its card', [(trueLine(R.s3, PF)[0] || {}).from_run, sentBy(R.s3, PF)], [null, ['Q-026-stop-1']]);
  eq('s4, holding another state key, finds only records whose signature does not match: from_run null for every project', [SD, PO, PF].map((p) => (trueLine(R.s4, p)[0] || {}).from_run), [null, null, null]);
  eq('s4 sends every waiting step of Service-Desk the filter does not leave out, the hold and merge cards included', sentBy(R.s4, SD), [S.A.id, S.Q1.id, S.Q2.id, HOLD_ID, S.D1.id, D2.id, S.S6.id, MERGE_ID].sort());
  eq('s4 still leaves out the unmarked project\'s deploy', sentBy(R.s4, PO), [S.Q33.id, S.PR66.id, OUT.id].sort());
  eq('s5, under the job\'s key again, does not use s4\'s record (its signature does not match) and takes s3\'s: from_run s3, nothing sent', [[SD, PO, PF].map((p) => (trueLine(R.s5, p)[0] || {}).from_run), [SD, PO, PF].flatMap((p) => sentBy(R.s5, p))], [['s3', 's3', 's3'], []]);
  assert.deepEqual(errs, []);
});

// Supersedes d3-j5-alerts.test.mjs:127-140 (spec :736): no notice groups steps; each step sent has one notice and
// one line; each notice names its step with its name and title (AC53's words), but for a pull request by an outside
// author, whose title the sender leaves out (J4 :659, src/lib/waiting.js:105-106 as the spec cites it: round 1's
// K2-B); and opens its open_key.
test('J5/AC23: every line names its run; each notice line carries project, id and changed_at; every notice names exactly one step, with its name and title (an outside author\'s pull request without its title), and each step sent has one notice and one line', () => {
  const errs = [];
  for (const { r, res } of runChain()) {
    for (const l of res.lines) {
      for (const m of lineFormErrors(l)) errs.push(`${r.run}: ${show(l).slice(0, 160)}: ${m}`);
      if (l.run !== r.run) errs.push(`${r.run}: a line names run ${show(l.run)}`);
    }
    const norm = (p, id) => `${String(p).split('/').pop()}|${id}`;
    const named = res.notices.flatMap((n) => (n.steps || []).map((s) => norm(s.project, s.id))).sort();
    const lined = res.lines.filter((l) => !('read' in l)).map((l) => norm(l.project, l.id)).sort();
    if (show(named) !== show(lined)) errs.push(`${r.run}: notices name ${show(named)} but notice lines are ${show(lined)}`);
    if (new Set(named).size !== named.length) errs.push(`${r.run}: a step is named by two notices`);
    for (const n of res.notices) {
      if (!Array.isArray(n.steps) || n.steps.length !== 1) { errs.push(`${r.run}: a notice names ${show((n.steps || []).length)} steps, not exactly one (S-019: no notice groups steps or only counts them)`); continue; }
      const e = Object.values(r.p).flat().filter(Boolean).map(ent).find((x) => x.id === n.steps[0].id && sameProject(x.project, n.steps[0].project));
      if (!e) continue;
      if (n.opens !== e.open_key) errs.push(`${r.run}: notice for ${e.id} opens ${show(n.opens)}, not its open_key`);
      if (typeof n.words !== 'string' || !n.words.includes(e.name)) { errs.push(`${r.run}: notice for ${e.id} does not carry its name ${show(e.name)} in \`words\` (${show(n.words)})`); continue; }
      const outside = e.kind === 'pull request' && OUTSIDE.has(e.id);
      if (outside && e.title && n.words.includes(e.title)) errs.push(`${r.run}: notice for ${e.id}, a pull request by an outside author, carries its title ${show(e.title)}, which the sender leaves out (J4 :659)`);
      if (!outside && e.title && !n.words.includes(e.title)) errs.push(`${r.run}: notice for ${e.id} does not carry its title ${show(e.title)} (J5 :660: its \`name\` and \`title\`)`);
    }
  }
  assert.deepEqual(errs, []);
});

// J5: "The log in the clear keeps counts, reasons and keyed hashes only …: never a step's id, title, path or
// number, nor a project's name"; the sealed record holds "No title, path, number … in clear" (src/notify/state.mjs).
test('J5/AC50: the run\'s log in the clear and its sealed artifact hold no step\'s id, title or path and no project\'s name', () => {
  const errs = [];
  for (const { r, res } of runChain()) {
    const es = Object.values(r.p).flat().filter(Boolean).map(ent);
    const bad = new Set();
    for (const e of es) {
      bad.add(e.id); if (e.title) bad.add(e.title);
      const path = String(e.open_key).split('|').pop(); if (path.includes('/')) bad.add(path);
      bad.add(e.project); bad.add(String(e.project).split('/').pop());
    }
    for (const p of r.config.projects) { bad.add(p.repo); bad.add(p.repo.split('/').pop()); }
    for (const [what, text] of [['clear_log', res.clear_log], ['sealed', res.sealed]]) {
      const low = String(text).toLowerCase();
      for (const b of bad) if (b && String(b).length >= 4 && low.includes(String(b).toLowerCase())) errs.push(`${r.run}: its ${what} holds ${show(b)} in clear`);
    }
    if (!/\d/.test(res.clear_log)) errs.push(`${r.run}: its log in the clear holds no count (projects read, steps sent, already notified)`);
  }
  assert.deepEqual(errs, []);
});
