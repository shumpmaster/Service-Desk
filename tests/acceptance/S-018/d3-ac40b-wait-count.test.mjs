// AC40 — Monitoring V7: the wait count (specs/S-018.md lines 224-236), the scenarios d3-ac40-wait-count.test.mjs
// does not hold (brief P-005-S-018-check-author-3b.md, item 1). Kind `wait-count` (d3-README.md), as there,
// with two optional case fields: `uptake` (the record of the recorded mark's uptake, model S-042, in the form
// this test names: a repository's governance/OPERATING_MODEL_VERSION reading 3.9.0 or later, first on its
// main's first-parent line at the commit that put the mark in force) and the deploy objects `deployments` and
// `deployment_statuses` beside `runs` and `approvals`. Real-on-real: cases/d3-ac40b hold real waits of
// Service-Desk and Model-Lab, each worked out by hand from the clones and GitHub's objects (each `why` says
// how). Scenarios no record holds are open points in d3-README.md (d3-12), with the searches run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { loadCases, runD3, clone, instant, sameProject } from './d3-lib.mjs';

const cases = loadCases('d3-ac40b');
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
  if (w.timed && !(w.end === 'still open' || (w.end && typeof w.end.record === 'string' && typeof w.end.time === 'string'))) v.push('end is not { record, time } or "still open"');
  if (w.end === 'still open' && typeof w.so_far_hours !== 'number') v.push('a still-open wait has no so_far_hours');
  if (!['owner', 'proxy'].includes(w.actor)) v.push(`actor ${show(w.actor)}`);
  if (typeof w.timed !== 'boolean') v.push('timed is not a boolean');
  if (!w.timed && !(typeof w.reason === 'string' && w.reason)) v.push('an untimed wait gives no reason');
  if (w.timed && w.start === null) v.push('a timed wait has no start');
  return v;
}
const hours = (w) => (w.end === 'still open' ? w.so_far_hours : (instant(w.end.time) - instant(w.start.time)) / HOUR);
function median(xs) {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const at = (list, t) => list.some((x) => instant(x) === instant(t));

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
      if (w.actor !== x.actor) errs.push(`${x.id}: actor ${w.actor}, not ${x.actor} — ${x.why}`);
      const timed = x.timed !== false;
      if (w.timed !== timed) errs.push(`${x.id}: timed ${w.timed}, not ${timed} — ${x.why}`);
      if (!timed) {
        if (w.start !== null) errs.push(`${x.id}: start ${show(w.start)}; it has no start record (AC40)`);
        if (x.reason_has && !String(w.reason).toLowerCase().includes(x.reason_has)) errs.push(`${x.id}: reason ${show(w.reason)} does not say "${x.reason_has}" (AC40: "asked only in a session; no question file")`);
        continue;
      }
      if (!w.start || !at(x.start, w.start.time)) errs.push(`${x.id}: starts ${show(w.start)}, not ${x.start.join(' or ')} — ${x.why}`);
      if (!w.end || w.end === 'still open' || !at(x.end, w.end.time)) errs.push(`${x.id}: ends ${show(w.end)}, not at ${x.end.join(' or ')} — ${x.why}`);
    }
    for (const x of data.expect_if_listed) {
      const h = r.waits.filter((w) => w.id === x.id && sameProject(w.project, x.project));
      const used = new Set();
      for (const w of h) {
        if (w.kind !== 'pull request') errs.push(`${x.id}: kind ${w.kind}, not "pull request"`);
        if (w.actor !== x.actor) errs.push(`${x.id}: actor ${w.actor}, not ${x.actor} — ${x.why}`);
        if (w.timed !== true) errs.push(`${x.id}: a pull request's spell is timed from GitHub's own times`);
        const i = x.spells.findIndex((s) => w.start && instant(s.start) === instant(w.start.time)
          && w.end && w.end !== 'still open' && instant(s.end) === instant(w.end.time));
        if (i < 0) errs.push(`${x.id}: a wait from ${show(w.start)} to ${show(w.end)} is no spell of it (${show(x.spells)}) — ${x.why}`);
        else if (used.has(i)) errs.push(`${x.id}: the spell from ${x.spells[i].start} is counted twice`);
        else used.add(i);
      }
    }
    for (const id of data.expect_absent || []) if (r.waits.some((w) => w.id === id)) errs.push(`${id} is listed, but it did not start in the window (AC40: "A wait counts if it started in the window")`);
    for (const w of r.waits) if (w.start && (instant(w.start.time) < instant(data.window.start) || instant(w.start.time) >= instant(data.window.end))) errs.push(`${w.id} starts ${w.start.time}, outside the window`);
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('AC40: each median is the median of that actor\'s timed waits; an untimed wait (no question file) is in neither', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const r = count(data);
    for (const who of ['owner', 'proxy']) {
      const m = median(r.waits.filter((w) => w.timed && w.actor === who && w.start).map((w) => hours(w)));
      const got = r.medians[who];
      if (!((m === null && got === null) || (typeof got === 'number' && m !== null && Math.abs(got - m) < 0.01))) errs.push(`${file}: the ${who}'s median ${show(got)} h is not the median of the ${who}'s timed waits, ${m} h`);
    }
  }
  assert.deepEqual(errs, []);
});

test('AC40: a commit time read in UTC (+00:00, a known offset) is timed and counts in the owner\'s median', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const marked = data.expect_waits.filter((x) => x.utc_start);
    if (!marked.length) continue;
    const r = count(data);
    const timed = r.waits.filter((w) => w.timed && w.actor === 'owner' && w.start);
    for (const x of marked) {
      const w = timed.find((y) => y.id === x.id && sameProject(y.project, x.project));
      if (!w) errs.push(`${file}: ${x.id}, whose start commit is in UTC, is not among the owner's timed waits`);
    }
  }
  assert.ok(cases.some(({ data }) => data.expect_waits.some((x) => x.utc_start)), 'a case marks a UTC commit time (case fault)');
  assert.deepEqual(errs, []);
});

test('AC40 with "Who decided" (b): naming the recorded mark\'s uptake changes no actor on records with no `Proxy:` line committed after it; `Recorded:` and earlier `Proxy:` lines stay the owner\'s', () => {
  const pairs = cases.filter(({ data }) => data.uptake).map(({ data }) => [cases.find((c) => c.data.case === data.case.replace(/-uptake$/, '')).data, data]);
  assert.ok(pairs.length, 'a case names the uptake record (case fault)');
  for (const [a, b] of pairs) {
    const ra = count(a);
    const rb = count(b);
    const key = (w) => `${w.project}|${w.id}|${w.start ? instant(w.start.time) : 'none'}`;
    const actA = new Map(ra.waits.map((w) => [key(w), w.actor]));
    const errs = [];
    for (const w of rb.waits) if (actA.has(key(w)) && actA.get(key(w)) !== w.actor) errs.push(`${w.id}: ${actA.get(key(w))} without the uptake record, ${w.actor} with it`);
    if (rb.medians.proxy !== null) errs.push(`the proxy's median is ${show(rb.medians.proxy)}: no ending record here carries a \`Proxy:\` line committed after d4b8f1bd`);
    assert.deepEqual(errs, [], `${b.case}`);
  }
});

test('AC40: run again on the same records and window at another clock time, every figure is the same', () => {
  for (const { data } of cases) {
    const a = count(data);
    const b = count(data, { shiftMs: -(41 * 86400000 + 5 * 3600000 + 23000) });
    assert.deepEqual(b, a, `${data.case}: a second run at another clock time gave other figures`);
  }
});
