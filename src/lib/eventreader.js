// The event reader (spec S-020, J1 :551-705, J16 :720; AC1 to AC8, AC47). Pure: it is handed, per
// connected project, the records a read got and which it did not get, and hands on J1's list of events
// and J16's list of sessions. It fetches nothing and reads no clock: the moment of the read is handed in
// (`now`), and the same records always give the same list.
//
// Its parts: GitHub's own kinds (events.js), each project's own record files (recordevents.js), the
// session lines and handovers (sessionevents.js), and the numbers (eventnumbers.js).

import { readGithubEvents } from './events.js';
import { readRecordEvents } from './recordevents.js';
import { readSessions } from './sessionevents.js';
import { readReviewRounds } from './reviewrounds.js';
import { numberEvents, planSprints } from './eventnumbers.js';
import { lineMerges, rollsOf } from './pullcommits.js';

/** `{ events, sessions }` for a read: `input` is `{ now, projects: [ … ] }` as J1's read hands it. */
export function readTimeline(input, options = {}) {
  const github = readGithubEvents(input, options);
  const records = readRecordEvents(input, options);
  const { events: sessionEvents, sessions } = readSessions(input, options);
  const sofar = [...github, ...records];
  const reviews = readReviewRounds(input, { eventsOf: (project) => sofar.filter((e) => e.project === project) });
  const events = [...sofar, ...reviews, ...sessionEvents];
  rollCommitsIntoRowX(events);
  for (const p of ((input && input.projects) || [])) {
    const line = lineMerges(p.commits, p.main);
    rollCommitsIntoMerges(p, events, line);
    rollTipsIntoBranches(p, events);
    if (Array.isArray(options.offMain)) options.offMain.push(...offMainOf(p, events, line));
  }
  const filesByRepo = new Map(((input && input.projects) || []).map((p) => [p.project, p.files || {}]));
  const sprintsByRepo = new Map(((input && input.projects) || []).map((p) => [p.project, sprintsOf(p)]));
  numberEvents(events, (project) => filesByRepo.get(project) || {}, (project) => sprintsByRepo.get(project) || [], options.levels);
  return { events, sessions };
}

/**
 * The sprints a project's plans name (AC47), each with the test of which events it holds: the pull
 * request's own events (its page, its verdict files reviews/<n>/), its commits as the read got them and
 * its merge commit.
 */
function sprintsOf(p) {
  const pulls = Array.isArray(p.pulls) ? p.pulls : [];
  return planSprints(p.files || {}).map((s) => {
    const pr = pulls.find((x) => String(x && x.number) === s.pull);
    const shas = new Set([
      ...((p.pull_commits && p.pull_commits[s.pull]) || []).map((c) => c && c.sha).filter(Boolean),
      ...(pr && pr.merge_commit_sha ? [pr.merge_commit_sha] : []),
    ]);
    const pullRe = new RegExp(`/pull/${s.pull}(?![0-9])|(?:^|/)reviews/${s.pull}/`);
    const holds = (e) => [e.id, e.source, ...(e.links || [])].some((x) => typeof x === 'string'
      && (pullRe.test(x) || [...shas].some((sha) => x.includes(sha))));
    return { ...s, holds };
  });
}

/**
 * Table rule (x) (specs/S-020.md:581): "the commit's own event rolls into it". A commit whose files make
 * several (x) events rolls into the first of them (by the order the reader made them, which is by path).
 * Where the main-line commit that dates the (x) event is a merge, the merge keeps its own row in every
 * filter and on the branch map, and nothing rolls into the event, which takes the merge's time and names
 * it in its Records (the owner's answer "Keep merge its own row", questions/P-005-merge-rolls.md, L-0107).
 */
function rollCommitsIntoRowX(events) {
  const commits = new Map(events.filter((e) => e.kind === 'commit').map((e) => [`${e.project} ${e.source}`, e]));
  for (const x of events) {
    if (x.kind !== 'other') continue;
    for (const link of x.links) {
      const c = commits.get(`${x.project} ${link}`);
      if (c && c.rolls_into === null) c.rolls_into = x.id;
    }
  }
}

/**
 * EventWeight ("a merge to main"): the ids of the project's merges the commits held show a merge on main's own line brought
 * in, so each went into another branch. A merge no such commit accounts for is left out: nothing held says where it went.
 * Handed out beside the events (`options.offMain`), as the level rows are: J1's form has no field for it.
 */
function offMainOf(p, events, line) {
  const brought = new Set(line.flatMap((x) => x.brought.map((c) => c && c.sha)));
  return events.filter((e) => e.project === p.project && e.kind === 'merge' && brought.has(e.id.slice(e.id.lastIndexOf('/') + 1))).map((e) => e.id);
}

/**
 * RolledUp (S-020 AC4; docs/design/library/components/RolledUp/README.md): a pull request's commits roll into its merge, and
 * a build branch's commits into the merge that handed them back, by what the read holds (pullcommits.js rollsOf). A commit
 * already in its (x) step stays there, a merge keeps its own row, and one no such merge brought in keeps `rolls_into` null.
 */
function rollCommitsIntoMerges(p, events, line) {
  const list = (v) => (Array.isArray(v) ? v : []);
  const byPull = p.pull_commits && typeof p.pull_commits === 'object' ? p.pull_commits : {};
  const pulls = list(p.pulls).filter((x) => x && x.merged_at && x.merge_commit_sha)
    .map((x) => ({ merge: x.merge_commit_sha, shas: list(byPull[x.number]).map((c) => c && c.sha).filter(Boolean) }));
  if (!pulls.length && !line.length) return;
  const rolls = rollsOf(line, pulls);
  const mine = events.filter((e) => e.project === p.project);
  const merges = new Set(mine.filter((e) => e.kind === 'merge').map((e) => e.id));
  for (const e of mine) {
    if (e.kind !== 'commit' || e.rolls_into !== null) continue;
    const to = rolls.get(e.id.slice(e.id.lastIndexOf('/') + 1));
    const id = to ? `${p.project}/merge/${to}` : null;
    if (id && merges.has(id)) e.rolls_into = id;
  }
}

/**
 * A branch and its commits told once (AC4; S-036 AC5): each commit of an open branch rolls into that branch's row. One main
 * holds is not the branch's to tell: a merge brought it in and it belongs there, or it was made on main. A head two
 * branches both stand at rolls into neither: no record says which it serves. Any other commit two branches hold rolls into
 * the one whose head is the fewest commits on, the first by name where two are alike.
 */
function rollTipsIntoBranches(p, events) {
  const list = (v) => (Array.isArray(v) ? v : []);
  const at = new Map(); // a head's sha -> its branch's name, null where two share it
  for (const b of list(p.branches)) if (b && b.name && b.commit && b.commit.sha) at.set(b.commit.sha, at.has(b.commit.sha) ? null : b.name);
  if (!at.size) return;
  const bySha = new Map(list(p.commits).filter((c) => c && c.sha).map((c) => [c.sha, c]));
  const holds = new Map(); // a commit's sha -> the open branch it is folded into
  const near = new Map();
  for (const b of list(p.branches).filter((x) => x && x.name).sort((x, y) => (x.name < y.name ? -1 : 1))) {
    const cs = list((p.branch_commits || {})[b.name]);
    cs.forEach((c, i) => { const n = cs.length - i; if (c && !(near.get(c.sha) <= n)) { near.set(c.sha, n); holds.set(c.sha, b.name); } });
  }
  const stack = [p.main];
  const onMain = new Set();
  while (stack.length) {
    const sha = stack.pop();
    if (!sha || onMain.has(sha)) continue;
    onMain.add(sha);
    const c = bySha.get(sha);
    if (c) stack.push(...list(c.parents).map((x) => x && x.sha));
  }
  const mine = events.filter((e) => e.project === p.project);
  const branches = new Set(mine.filter((e) => e.kind === 'branch').map((e) => e.id));
  for (const e of mine) {
    if (e.kind !== 'commit' || e.rolls_into !== null) continue;
    const sha = e.id.slice(e.id.lastIndexOf('/') + 1);
    const name = at.has(sha) ? at.get(sha) : holds.get(sha);
    if (name && !onMain.has(sha) && branches.has(`${p.project}/branch/${name}`)) e.rolls_into = `${p.project}/branch/${name}`;
  }
}
