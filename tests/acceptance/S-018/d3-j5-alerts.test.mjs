// join-test: S-018/J5
// J5 — the waiting list -> the alert route -> the owner's phone (specs/S-018.md line 422; D3), with AC23
// (line 187) and AC25 (line 189). The adapter's kind `alert-run` (d3-README.md) runs one run of the route:
// it is handed the run's id and start, the earlier runs' log lines the route can find, the Design test's
// result for Time Sensitive, and per project the waiting list the card-making code made or `read: false`;
// it returns the lines the run writes and the notices it sends. The test chains ten runs, each handed
// the lines the earlier ones wrote, as J5's test asks. The steps are real (cases/d3-steps, each naming
// its records); the sequence of lists the runs find is a sample, since no alert route has run yet
// (open point d3-8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, caseByName, clone, lineFormErrors, sameProject, instant } from './d3-lib.mjs';

const S = caseByName('d3-steps', 'S018-D3-steps').steps;
const SD = 'shumpmaster/Service-Desk';
const PO = 'shumpmaster/Personal-Org-Operating-Model';
const show = (x) => JSON.stringify(x);
const at = (m) => new Date(Date.parse('2026-12-01T10:00:00Z') + m * 60000).toISOString().replace('.000Z', 'Z');
const moved = (s, t) => ({ ...clone(s), changed_at: t });

// The lists each run finds. The handover H is Service-Desk's (its session's project), so it is in Service-
// Desk's lists (round 1's C3-A). r4b cannot read Service-Desk after r4 read it (round 1's C3-B), so r5
// takes r4's notified set (from_run r4). (S6 leaves at r4 and comes back unchanged by r5; PR66 goes back to draft at r4
// and is ready again at r5 with a new changed_at; Q1's changed_at moves at r3 and again at r8).
const Q1b = moved(S.Q1, at(6)), Q1c = moved(S.Q1, at(36));
const PR66b = moved(S.PR66, at(16));
const RUNS = [
  { run: 'r1', at: at(0), ts: 'allowed', p: { [SD]: [S.A, S.Q1, S.Q2], [PO]: null } },
  { run: 'r2', at: at(5), ts: 'not allowed', p: { [SD]: [S.A, S.Q1, S.Q2, S.S6], [PO]: [S.Q33] } },
  { run: 'r3', at: at(10), ts: 'allowed', p: { [SD]: [S.A, Q1b, S.Q2, S.S6, S.G3, S.H], [PO]: [S.Q33, S.PR66] } },
  { run: 'r4', at: at(15), ts: 'allowed', p: { [SD]: [S.A, Q1b, S.Q2, S.G3, S.H], [PO]: [S.Q33] } },
  // r4b cannot read Service-Desk, which already has a notified set (r4's): S6 comes back while it is unread.
  { run: 'r4b', at: at(17.5), ts: 'allowed', p: { [SD]: null, [PO]: [S.Q33] } },
  { run: 'r5', at: at(20), ts: 'not allowed', p: { [SD]: [S.A, Q1b, S.Q2, S.S6, S.G3, S.H], [PO]: [S.Q33, PR66b] } },
  { run: 'r6', at: at(25), ts: 'allowed', p: { [SD]: [S.A, Q1b, S.Q2, S.S6, S.G3, S.H, S.D1], [PO]: [S.Q33, PR66b] }, stopsBeforeLogging: SD },
  { run: 'r7', at: at(30), ts: 'allowed', p: { [SD]: [S.A, Q1b, S.Q2, S.S6, S.G3, S.H, S.D1], [PO]: [S.Q33, PR66b] } },
  { run: 'r8', at: at(40), ts: 'allowed', p: { [SD]: [S.A, Q1c, S.Q2, S.S6, S.G3, S.H, S.D1], [PO]: [S.Q33, PR66b] } },
  // r9 overlaps r8: it starts before r8 has logged, so it finds only the lines r1..r7 wrote.
  { run: 'r9', at: at(40.5), ts: 'allowed', p: { [SD]: [S.A, Q1c, S.Q2, S.S6, S.G3, S.H, S.D1], [PO]: [S.Q33, PR66b] }, overlapsPrevious: true },
];

// J5's rule, written out: the notified set from the latest earlier `read: true` line for the project
// (empty, from_run null, if none), and every entry whose (id, changed_at) is not in it is sent.
function expected(logs, project, entries) {
  const trues = logs.filter((l) => l.read === true && sameProject(l.project, project));
  trues.sort((a, b) => instant(a.at) - instant(b.at));
  const last = trues[trues.length - 1];
  const set = new Set((last ? last.notified : []).map((n) => `${n.id}|${instant(n.changed_at)}`));
  return { from_run: last ? last.run : null, send: entries.filter((e) => !set.has(`${e.id}|${instant(e.changed_at)}`)).map((e) => e.id).sort() };
}

let chain = null;
function runChain() {
  if (chain) return chain;
  const logs = [];
  let before = [];
  const out = [];
  for (const r of RUNS) {
    const given = r.overlapsPrevious ? clone(before) : clone(logs);
    const projects = {};
    for (const [p, l] of Object.entries(r.p)) projects[p] = l === null ? { read: false } : { read: true, waiting: clone(l) };
    const c = { case: `S018-D3-J5-${r.run}`, kind: 'alert-run', run: r.run, at: r.at, interruption: r.ts, logs: given, projects,
      about: `alert route run ${r.run}`, spec: ['J5 line 422', 'AC23 line 187', 'AC25 line 189'] };
    const res = runD3(c);
    if (!Array.isArray(res.lines) || !Array.isArray(res.notices)) throw new Error(`run ${r.run}: result is not { lines: [...], notices: [...] } (d3-README.md, kind alert-run)`);
    out.push({ r, c, res, given });
    before = clone(logs);
    for (const l of res.lines) {
      if (r.stopsBeforeLogging && l.read === true && sameProject(l.project, r.stopsBeforeLogging)) continue; // the run stopped here
      logs.push(l);
    }
  }
  chain = out;
  return out;
}
const sentBy = (res, project) => res.lines.filter((l) => !('read' in l) && sameProject(l.project, project)).map((l) => l.id).sort();
const trueLine = (res, project) => res.lines.filter((l) => l.read === true && sameProject(l.project, project));

test('J5: every run follows the rule: the notified set from the latest earlier successful run, every entry not in it sent, then one `read: true` line holding every entry now waiting', () => {
  const errs = [];
  for (const { r, res, given } of runChain()) {
    for (const [p, l] of Object.entries(r.p)) {
      if (l === null) {
        const f = res.lines.filter((x) => sameProject(x.project, p));
        if (f.length !== 1 || f[0].read !== false) errs.push(`${r.run} ${p}: not read, so one line { run, at, project, read: false }, got ${show(f)}`);
        if (res.notices.some((n) => (n.steps || []).some((s) => sameProject(s.project, p)))) errs.push(`${r.run} ${p}: a run that cannot read a project sends nothing for it`);
        continue;
      }
      const want = expected(given, p, l);
      const got = sentBy(res, p);
      if (show(got) !== show(want.send)) errs.push(`${r.run} ${p}: sent ${show(got)}, J5's rule sends ${show(want.send)}`);
      const t = trueLine(res, p);
      if (t.length !== 1) { errs.push(`${r.run} ${p}: ${t.length} \`read: true\` lines, not 1`); continue; }
      if (t[0].from_run !== want.from_run) errs.push(`${r.run} ${p}: from_run ${show(t[0].from_run)}, not ${show(want.from_run)}`);
      const pairs = t[0].notified.map((n) => `${n.id}|${instant(n.changed_at)}`).sort();
      const now = l.map((e) => `${e.id}|${instant(e.changed_at)}`).sort();
      if (show(pairs) !== show(now)) errs.push(`${r.run} ${p}: notified ${show(pairs)} is not every entry now waiting ${show(now)}`);
      if (instant(t[0].at) !== instant(r.at)) errs.push(`${r.run} ${p}: the \`read: true\` line's at ${t[0].at} is not the run's start ${r.at}`);
    }
  }
  assert.deepEqual(errs, []);
});

test('J5/AC23: the named paths: first run sends all (from_run null); an unreadable project\'s step goes out once with the next run that reads it; a late record, a moved changed_at, a return seen by a run and a pull request ready again are sent; a handover once', () => {
  const ch = runChain();
  const R = Object.fromEntries(ch.map((x) => [x.r.run, x.res]));
  const all = (id) => ch.flatMap((x) => sentBy(x.res, SD).concat(sentBy(x.res, PO)).filter((i) => i === id).map(() => x.r.run));
  const errs = [];
  const eq = (what, got, want) => { if (show(got) !== show(want)) errs.push(`${what}: ${show(got)}, not ${show(want)}`); };
  eq('r1 sends every waiting step of Service-Desk (first run)', sentBy(R.r1, SD), [S.A.id, S.Q1.id, S.Q2.id].sort());
  eq('r1 Service-Desk from_run', (trueLine(R.r1, SD)[0] || {}).from_run, null);
  eq('Q-033 (Personal-Org-Operating-Model unread at r1) is sent once, by r2', all(S.Q33.id), ['r2']);
  eq('P-005-dor-3, due before r2 (its record showed up late), is sent once, by r3', all(S.G3.id), ['r3']);
  eq('Q1 is sent at r1, again when its changed_at moves (r3), and again when it moves again (r8, r9 overlapping)', all(S.Q1.id), ['r1', 'r3', 'r8', 'r9']);
  eq('P-005-stop-6: sent at r2; gone at r4; back while r4b could not read Service-Desk; r5 carries r4\'s set, in which it is not, and sends it once', all(S.S6.id), ['r2', 'r5']);
  eq('r4b could not read Service-Desk: one `read: false` line, and r5\'s from_run names r4, the latest run that read it (J5: "a project a run could not read is sent for by the next run that reads it")', [(R.r4b.lines.filter((l) => sameProject(l.project, SD)).map((l) => l.read)), (trueLine(R.r5, SD)[0] || {}).from_run], [[false], 'r4']);
  eq('r5 sends for Service-Desk only what is not in r4\'s set: the carried step P-005-stop-6, once', sentBy(R.r5, SD), [S.S6.id]);
  eq('Q2, never seen gone by a run, is sent once', all(S.Q2.id), ['r1']);
  eq('pull request #66: sent at r3; back to draft at r4; ready again at r5 with a new changed_at, sent again', all(S.PR66.id), ['r3', 'r5']);
  eq('the handover entry is sent once', all(S.H.id), ['r3']);
  eq('the deploy, sent by r6, which stopped before logging, is sent again by r7', all(S.D1.id), ['r6', 'r7']);
  eq('r7\'s from_run, the run before r6', (trueLine(R.r7, SD)[0] || {}).from_run, 'r5');
  eq('r9, overlapping r8, takes the set r8 also took: its from_run names the run before the first', (trueLine(R.r9, SD)[0] || {}).from_run, 'r7');
  assert.deepEqual(errs, []);
});

test('J5: every line names its run; each notice line carries project, id, changed_at and when it was sent; each step a notice names has one line, a grouping notice one line per step', () => {
  const errs = [];
  for (const { r, res } of runChain()) {
    for (const l of res.lines) {
      for (const m of lineFormErrors(l)) errs.push(`${r.run}: ${show(l).slice(0, 160)}: ${m}`);
      if (l.run !== r.run) errs.push(`${r.run}: a line names run ${show(l.run)}`);
    }
    const named = res.notices.flatMap((n) => (n.steps || []).map((s) => `${s.project}|${s.id}`)).sort();
    const lined = res.lines.filter((l) => !('read' in l)).map((l) => `${l.project}|${l.id}`).sort();
    const norm = (a) => a.map((x) => x.split('|').map((y, i) => (i === 0 ? y.split('/').pop() : y)).join('|'));
    if (show(norm(named)) !== show(norm(lined))) errs.push(`${r.run}: notices name ${show(named)} but notice lines are ${show(lined)} (one line per step a notice names)`);
    for (const n of res.notices) if (!Array.isArray(n.steps) || n.steps.length === 0) errs.push(`${r.run}: a notice that names no step (AC23: "none is only counted")`);
  }
  assert.deepEqual(errs, []);
});

test('J5/AC24: a notice for one step opens that step\'s open_key', () => {
  const errs = [];
  for (const { r, res } of runChain()) {
    for (const n of res.notices.filter((x) => (x.steps || []).length === 1)) {
      const s = Object.values(r.p).flat().filter(Boolean).find((e) => e.id === n.steps[0].id && sameProject(e.project, n.steps[0].project));
      if (s && n.opens !== s.open_key) errs.push(`${r.run}: notice for ${s.id} opens ${show(n.opens)}, not its open_key ${show(s.open_key)}`);
    }
  }
  assert.deepEqual(errs, []);
});

// AC25: the sender is handed each result of the Design test and marks the level by it.
test('AC25: with Time Sensitive allowed every notice is marked time-sensitive; with it not allowed every notice arrives at the normal (active) level', () => {
  const errs = [];
  for (const { r, res } of runChain()) {
    const want = r.ts === 'allowed' ? 'time-sensitive' : 'active';
    for (const n of res.notices) if (n.level !== want) errs.push(`${r.run} (${r.ts}): level ${show(n.level)}, not ${want}`);
  }
  const ran = new Set(runChain().filter((x) => x.res.notices.length).map((x) => x.r.ts));
  assert.ok(ran.has('allowed') && ran.has('not allowed'), 'both branches carried notices');
  assert.deepEqual(errs, []);
});
