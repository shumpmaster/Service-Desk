// AC40 — Monitoring V7: the wait count (specs/S-018.md lines 224-236).
// The adapter's kind `wait-count` (d3-README.md) runs the count on a window, handing it full clones of the
// connected projects (their main branches' first-parent line and every tree on it) and GitHub's objects
// for the pull requests it times. Real-on-real: cases/d3-ac40 hold real waits of Service-Desk and
// Personal-Org-Operating-Model, each checked against the records by hand (each `why` says how).
// The clones are found under S018_CLONES (default /home/user), as part 1's AC61 finds them; without full
// clones there, the test says so and fails (README open point 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadCases, runD3, clone, instant, sameProject, recordErrors } from './d3-lib.mjs';

const cases = loadCases('d3-ac40');
const CLONES = process.env.S018_CLONES || '/home/user';
const show = (x) => JSON.stringify(x);
const HOUR = 3600000;

function withClones(data) {
  const c = clone(data);
  for (const [repo, dir] of Object.entries(c.clones)) {
    const abs = path.join(CLONES, dir);
    const ok = fs.existsSync(abs) && spawnSync('git', ['-C', abs, 'cat-file', '-e', `${c.mains[repo]}^{commit}`]).status === 0
      && spawnSync('git', ['-C', abs, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).stdout.trim() === 'false';
    if (!ok) throw new Error(`does not exist here: AC40 needs a full clone of ${repo} holding ${c.mains[repo]} at ${abs} (set S018_CLONES; "The records are a clone with its full history", AC40)`);
    c.clones[repo] = abs;
  }
  return c;
}
function count(data, opts) {
  const r = runD3(withClones(data), opts);
  if (!Array.isArray(r.waits) || !r.medians || typeof r.medians !== 'object') throw new Error(`case ${data.case}: result is not { waits: [...], medians: { owner, proxy } } (d3-README.md, kind wait-count)`);
  return r;
}
function waitFormErrors(w) {
  const v = [];
  for (const f of ['kind', 'project', 'id', 'start', 'end', 'actor', 'timed', 'reason']) if (!(f in w)) v.push(`missing "${f}"`);
  if (!['card', 'question', 'gate', 'pull request', 'deploy', 'handover'].includes(w.kind)) v.push(`kind ${show(w.kind)}`);
  if (!(w.start === null || (w.start && typeof w.start.record === 'string' && typeof w.start.time === 'string'))) v.push('start is not { record, time } or null');
  if (!(w.end === 'still open' || (w.end && typeof w.end.record === 'string' && typeof w.end.time === 'string'))) v.push('end is not { record, time } or "still open"');
  if (w.end === 'still open' && typeof w.so_far_hours !== 'number') v.push('a still-open wait has no so_far_hours');
  if (!['owner', 'proxy'].includes(w.actor)) v.push(`actor ${show(w.actor)}`);
  if (typeof w.timed !== 'boolean') v.push('timed is not a boolean');
  if (!w.timed && !(typeof w.reason === 'string' && w.reason)) v.push('an untimed wait gives no reason');
  return v;
}
const hours = (w, end) => (w.end === 'still open' ? w.so_far_hours : (instant(w.end.time) - instant(w.start.time)) / HOUR);
function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

for (const { file, data } of cases) {
  test(`AC40 ${data.case}: ${data.about}`, () => {
    const r = count(data);
    const errs = [];
    r.waits.forEach((w, i) => waitFormErrors(w).forEach((m) => errs.push(`waits[${i}] (${w.id}): ${m}`)));
    for (const x of data.expect_waits) {
      const h = r.waits.filter((w) => w.id === x.id && sameProject(w.project, x.project));
      if (h.length !== 1) { errs.push(`${x.id}: ${h.length} waits, not 1 — ${x.why}\n    waits: ${show(r.waits.map((w) => w.id))}`); continue; }
      const w = h[0];
      if (w.kind !== x.kind) errs.push(`${x.id}: kind ${w.kind}, not ${x.kind}`);
      if (!w.start || !x.start.some((t) => instant(t) === instant(w.start.time))) errs.push(`${x.id}: starts ${show(w.start)}, not ${x.start.join(' or ')} — ${x.why}`);
      if (x.end === 'still open') {
        if (w.end !== 'still open') errs.push(`${x.id}: ends ${show(w.end)}, not "still open" — ${x.why}`);
        else if (Math.abs(w.so_far_hours - x.so_far_hours) > 0.01) errs.push(`${x.id}: so far ${w.so_far_hours} h, not ${x.so_far_hours.toFixed(3)} h (to the window's end)`);
      } else if (!w.end || w.end === 'still open' || instant(w.end.time) !== instant(x.end)) errs.push(`${x.id}: ends ${show(w.end)}, not at ${x.end} — ${x.why}`);
      if (w.actor !== x.actor) errs.push(`${x.id}: actor ${w.actor}, not ${x.actor} — "Who decided" (a)`);
      errs.push(...recordErrors(w, x));
      if (w.timed !== true) errs.push(`${x.id}: not timed`);
    }
    for (const id of data.expect_absent || []) if (r.waits.some((w) => w.id === id)) errs.push(`${id} is listed, but it did not start in the window (AC40: "A wait counts if it started in the window")`);
    for (const w of r.waits) if (w.start && (instant(w.start.time) < instant(data.window.start) || instant(w.start.time) >= instant(data.window.end))) errs.push(`${w.id} starts ${w.start.time}, outside the window`);
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('AC40: under "Who decided" (a), which holds today, every wait is the owner\'s and the proxy\'s median has no waits; the owner\'s median is the median of the owner\'s timed waits', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const r = count(data);
    for (const w of r.waits) if (w.actor !== 'owner') errs.push(`${file} ${w.id}: actor ${w.actor}`);
    if (r.medians.proxy !== null) errs.push(`${file}: the proxy's median is ${show(r.medians.proxy)}, not null (no proxy waits)`);
    const xs = r.waits.filter((w) => w.timed && w.actor === 'owner' && w.start).map((w) => hours(w));
    const m = median(xs);
    if (!((m === null && r.medians.owner === null) || (typeof r.medians.owner === 'number' && Math.abs(r.medians.owner - m) < 0.01))) errs.push(`${file}: the owner's median ${show(r.medians.owner)} h is not the median of its timed waits, ${m} h`);
  }
  assert.deepEqual(errs, []);
});

test('AC40: no handover wait is timed or put in a median (batch 1\'s S3 and T32 are not in force)', () => {
  const errs = [];
  for (const { file, data } of cases) for (const w of count(data).waits) if (w.kind === 'handover' && w.timed) errs.push(`${file}: ${w.id} is timed`);
  assert.deepEqual(errs, []);
});

test('AC40: run again on the same records and window at another clock time, every figure is the same', () => {
  for (const { data } of cases) {
    const a = count(data);
    const b = count(data, { shiftMs: 97 * 86400000 + 3 * 3600000 + 17000 });
    assert.deepEqual(b, a, `${data.case}: a second run at another clock time gave other figures`);
  }
});
