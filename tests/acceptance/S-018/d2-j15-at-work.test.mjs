// join-test: S-018/J15
// J15 — GitHub's run status -> At work now (specs/S-018.md line 432), with AC49 (line 163). AtWork is
// handed `{ "project", "runs": [ { "workflow", "status": "queued|in_progress|waiting", "since",
// "html_url" } ] }` with the session lines' open sessions (J16) beside it. Real-on-real:
// cases/d2/S018-D2-at-work.json holds a real Chief of Staff session with a start line and no end line,
// three real runs given the statuses of runs at work (no run was at work when read: "altered", d2-README
// open point D2-4), and a real finished governance run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, j4Of, has, flat, projectAddress, instant, iso, sameRepo, deskProject } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-at-work');
const active = data.projects[0].runs_active;
const SESSION = 'session_01QBwHGJtoNqbcm5CHZ4r84S';
const at = () => projectAddress(readOf(data)[0].project); const recording = stillRecording(); // S-036 AC1: at the end of this file

test('J15: each run GitHub reports as queued, in progress or waiting is handed to At work now by its workflow\'s name, status, since when and URL', () => {
  const r = view(data, { address: at() });
  assert.ok(r.at_work, `${file}: the project's page hands At work now nothing`);
  const errs = [];
  for (const run of active) {
    const got = r.at_work.runs.filter((x) => x.html_url === run.html_url);
    if (got.length !== 1) { errs.push(`run ${run.id}: ${got.length} entries, not 1`); continue; }
    const g = got[0];
    if (g.workflow !== run.name) errs.push(`run ${run.id}: workflow ${JSON.stringify(g.workflow)}, GitHub names it ${JSON.stringify(run.name)}`);
    if (g.status !== run.status) errs.push(`run ${run.id}: status ${JSON.stringify(g.status)}, GitHub gives ${JSON.stringify(run.status)}`);
    const okSince = [run.run_started_at, run.created_at].filter(Boolean).map(instant);
    if (!okSince.includes(instant(g.since))) errs.push(`run ${run.id}: since ${JSON.stringify(g.since)} is neither its run_started_at nor its created_at`);
  }
  if (r.at_work.runs.length !== active.length) errs.push(`${r.at_work.runs.length} runs at work, GitHub reported ${active.length}`);
  assert.deepEqual(errs, [], errs.join('\n'));
  for (const run of active) assert.ok(has(r, run.name), `At work now does not name the workflow ${JSON.stringify(run.name)} (AC49)`);
});

test('J15, AC49, S-036 AC1: the session lines\' open session is beside the runs, with its "Set out to:" line, while it still records work', () => {
  const r = view(recording, { address: at() });
  assert.ok(r.at_work.sessions.includes(SESSION), `the open session ${SESSION} is not at work: ${JSON.stringify(r.at_work.sessions)}`);
  const start = JSON.parse(data.projects[0].files[`sessions/chief-of-staff/${SESSION}.jsonl`].split('\n')[0]);
  assert.ok(has(r, 'Set out to:'), 'no "Set out to:" line (AC49)');
  assert.ok(has(r, start.doing), `the session's doing line is not shown: ${JSON.stringify(start.doing)}`);
  assert.ok(!/no AI session/i.test(flat(r.text)), 'At work now says "No AI session at work" while a session and runs are at work');
});

test('J15: a run started and finished between two reads is not at work, but is shown as its event', () => {
  const done = data.projects[0].runs[0];
  const r = view(data, { address: at(), do: Array(60).fill('load earlier') });
  assert.ok(!r.at_work.runs.some((x) => x.html_url === done.html_url), `the finished run ${done.id} is shown at work`);
  const ev = r.events.filter((e) => String(e.source).includes(String(done.id)) || e.id.includes(String(done.id)));
  assert.ok(ev.length >= 1, `the finished run ${done.id} is not an event`);
  assert.ok(r.rows.some((x) => ev.some((e) => e.id === x.event || x.rolled_up.includes(e.id))), `the finished run ${done.id}'s event is not in the list`);
});

test('J15, AC49: with no run and no open session, the row reads "No AI session at work"', () => {
  const quiet = JSON.parse(JSON.stringify(data));
  quiet.projects[0].runs_active = [];
  const path = `sessions/chief-of-staff/${SESSION}.jsonl`;
  const lines = quiet.projects[0].files[path].trim().split('\n');
  const start = JSON.parse(lines[0]);
  // the session's own end line, in the form its start line's neighbours use (J16 line 433): altered
  lines.push(JSON.stringify({ event: 'end', session: start.session, time: iso(instant(start.time) + 3600000), usage: {} }));
  quiet.projects[0].files[path] = lines.join('\n') + '\n';
  quiet.altered = [...(quiet.altered || []), { file: path, field: 'an end line added', note: 'so that no session is open' }];
  const r = view(quiet, { address: at() });
  assert.equal(r.at_work.runs.length, 0);
  assert.equal(r.at_work.sessions.length, 0);
  assert.ok(flat(r.text).includes('No AI session at work'), 'the row does not read "No AI session at work"');
  // it names which session was last there: with no plain name recorded (S1), by its role and the day its
  // start line gives, in Chicago time (AC55: "the session's tag shows its role and the day it began")
  const t = flat(r.text);
  const day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' }).formatToParts(new Date(start.time));
  const mon = day.find((x) => x.type === 'month').value;
  const d = day.find((x) => x.type === 'day').value;
  assert.ok(/Chief of Staff/i.test(t) && (new RegExp(`\\b${d} ${mon}`).test(t) || new RegExp(`${mon}\\w* ${d}\\b`).test(t)),
    `the row does not name the session last there (the Chief of Staff, ${d} ${mon}): ${t.slice(0, 300)}`);
});

test('J15 awkward: the read fails -> the project\'s Can\'t read state and the pipeline "unknown", never "No AI session at work"', () => {
  const failed = JSON.parse(JSON.stringify(data));
  failed.projects[0].read_at = { ok: iso(instant(data.now) - 10 * 60000), failed: iso(instant(data.now) - 60000) };
  const r = view(failed, { address: at() });
  assert.equal(r.at_work.pipeline, 'unknown', 'the pipeline is not "unknown" after a failed read');
  assert.ok(!/no AI session/i.test(flat(r.text)), '"No AI session at work" shown after a failed read');
  assert.ok(/can(no|')t read since/i.test(flat(r.text)), 'the project\'s Can\'t read state is not shown (AC16)');
});

test('J15: nothing is stored; the next read replaces it (opened with three runs at work, then a read where GitHub reports none)', () => {
  const next = JSON.parse(JSON.stringify(data.projects));
  next[0].runs_active = [];
  const r = view(data, { address: at(), do: ['read'], next_reads: [next] });
  assert.equal(r.at_work.runs.length, 0, `runs from the earlier read are still shown at work: ${JSON.stringify(r.at_work.runs.map((x) => x.workflow))}`);
  const back = view(data, { address: at(), do: ['read'], next_reads: [JSON.parse(JSON.stringify(data.projects))] });
  assert.equal(back.at_work.runs.length, data.projects[0].runs_active.length, 'a read reporting the runs again does not show them');
});

// C2-Z: J15's awkward case, "a run waiting for the owner's deploy review → also a J4 `deploy` entry".
// Part 3's S018-D3-J4-deploy-waiting holds runs GitHub reports as waiting on a deployment review
// (altered there, part 3's open point d3-6), which J4 lists as `deploy`; handed as this read's
// `runs_active` (the runs GitHub gave with status waiting), each is both at work and waiting.
test('J15 awkward: a run waiting for the owner\'s deploy review is at work and is also a J4 deploy entry on the same page (part 3\'s S018-D3-J4-deploy-waiting)', () => {
  const d = JSON.parse(JSON.stringify(loadD2('from-d3/S018-D3-J4-deploy-waiting').data));
  const p = d.projects[0];
  p.runs_active = p.runs.filter((x) => ['queued', 'in_progress', 'waiting'].includes(x.status));
  const waitingRuns = p.runs_active.filter((x) => x.status === 'waiting');
  assert.ok(waitingRuns.length > 0, 'no run waiting in the case');
  const deploys = j4Of(d).filter((e) => e.kind === 'deploy' && sameRepo(e.project, p.project));
  assert.ok(deploys.length > 0, 'J4 lists no deploy entry');
  const r = view(d, { address: projectAddress(deskProject(d, p.project)) });
  const errs = [];
  for (const run of waitingRuns) {
    const got = (r.at_work ? r.at_work.runs : []).filter((x) => x.html_url === run.html_url);
    if (got.length !== 1 || got[0].status !== 'waiting') errs.push(`run ${run.id}: ${JSON.stringify(got)} in At work now, not once with status waiting`);
    const e = deploys.find((x) => x.id.startsWith(`deploy:${run.id}/`));
    if (!e) errs.push(`run ${run.id}: J4 lists no deploy entry for it`);
    else if (r.waiting.filter((x) => x.id === e.id).length !== 1) errs.push(`run ${run.id}: its deploy entry ${e.id} is not drawn once among what waits on the page`);
  }
  assert.deepEqual(errs, [], errs.join('\n'));
});

// S-036 AC1 (in place of J16's "a start and no end is at work"): the session is at work while it recorded something in
// the last 24 hours. The real sample's last record is of 3 November, 30 days before its read, so on its own it is not at
// work; the same with a helper's line of two hours before the read, in the form other real session files have, is.
function stillRecording() {
  const recording = JSON.parse(JSON.stringify(data));
  const path = `sessions/chief-of-staff/${SESSION}.jsonl`;
  const [a, b] = [3, 2].map((h) => iso(instant(data.now) - h * 3600000));
  recording.projects[0].files[path] = `${recording.projects[0].files[path].trimEnd()}\n${JSON.stringify({ event: 'helper', session: SESSION, role: 'critic', started: a, ended: b, reported: { tokens: 1000, tool_uses: 3, duration_ms: 3600000 } })}\n`;
  recording.altered = [...(recording.altered || []), { file: path, field: 'a helper line added', note: 'S-036 AC1: its last recorded work two hours before the read' }];
  return recording;
}

test('S-036 AC1: the same session as it really stood, with nothing recorded for 30 days, is not at work beside the runs', () => {
  const r = view(data, { address: at() });
  assert.deepEqual(r.at_work.sessions, [], 'a session silent for 30 days is at work');
  assert.ok(r.at_work.runs.length > 0, 'the setting: the runs are at work');
});
