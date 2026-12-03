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
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { loadCases, runD3, clone, instant, sameProject, recordErrors, prSpells, prMoments, projectAt } from './d3-lib.mjs';

const cases = loadCases('d3-ac40b');
const CLONES = process.env.S018_CLONES || '/home/user';
const show = (x) => JSON.stringify(x);
const HOUR = 3600000;

// A case may give `scratch` (round 1's C3-C): samples on real ids that no real record holds, as a list of commits
// ({ at, by: { name, email }, message, files: { path: text } }) the test commits in order into a new repository,
// handed to the adapter as that project's full-history clone, with its last commit as main.
const SCRATCH = new Map();
function scratchRepo(name, repo, commits) {
  const k = `${name}|${repo}`;
  if (SCRATCH.has(k)) return SCRATCH.get(k);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 's018-ac40-scratch-'));
  const git = (args, env = {}) => {
    const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
    if (r.status !== 0) throw new Error(`scratch repository for ${name}: git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };
  git(['init', '-q', '-b', 'main']);
  for (const c of commits) {
    for (const [f, text] of Object.entries(c.files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), text); }
    git(['add', '-A']);
    git(['-c', `user.name=${c.by.name}`, '-c', `user.email=${c.by.email}`, 'commit', '-q', '--allow-empty', '-m', c.message],
      { GIT_AUTHOR_DATE: c.at, GIT_COMMITTER_DATE: c.at, GIT_AUTHOR_NAME: c.by.name, GIT_AUTHOR_EMAIL: c.by.email, GIT_COMMITTER_NAME: c.by.name, GIT_COMMITTER_EMAIL: c.by.email });
  }
  const out = { dir, head: git(['rev-parse', 'HEAD']) };
  SCRATCH.set(k, out);
  return out;
}
function withClones(data) {
  const c = clone(data);
  for (const [repo, dir] of Object.entries(c.clones)) {
    if (c.scratch && c.scratch[repo]) {
      const s = scratchRepo(c.case, repo, c.scratch[repo]);
      c.clones[repo] = s.dir; c.mains[repo] = s.head;
      continue;
    }
    const abs = path.join(CLONES, dir);
    const ok = fs.existsSync(abs) && spawnSync('git', ['-C', abs, 'cat-file', '-e', `${c.mains[repo]}^{commit}`]).status === 0
      && spawnSync('git', ['-C', abs, 'rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).stdout.trim() === 'false';
    if (!ok) throw new Error(`does not exist here: AC40 needs a full clone of ${repo} holding ${c.mains[repo]} at ${abs} (set S018_CLONES; "The records are a clone with its full history", AC40)`);
    c.clones[repo] = abs;
  }
  delete c.scratch;
  return c;
}
function count(data, opts) {
  const r = runD3(withClones(data), opts);
  if (!Array.isArray(r.waits) || !r.medians || typeof r.medians !== 'object') throw new Error(`case ${data.case}: result is not { waits: [...], medians: { owner, proxy } } (d3-README.md, kind wait-count)`);
  if (!Number.isInteger(r.unknown_offset)) throw new Error(`case ${data.case}: result.unknown_offset, the count of waits with an unknown offset, is missing (d3-README.md, additions of brief 3c; AC40 line 233 "with a count")`);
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
      errs.push(...recordErrors(w, x));
      const known = x.offset_known !== false;
      if ((w.offset_known !== false) !== known) errs.push(`${x.id}: offset_known ${show(w.offset_known)}, not ${known} — ${x.why}`);
    }
    if ('expect_unknown_offset' in data && r.unknown_offset !== data.expect_unknown_offset) errs.push(`unknown_offset ${r.unknown_offset}, not ${data.expect_unknown_offset} (AC40 line 233)`);
    if (r.unknown_offset !== r.waits.filter((w) => w.offset_known === false).length) errs.push(`unknown_offset ${r.unknown_offset} is not the number of waits marked offset_known false`);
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
        errs.push(...recordErrors(w, x));
      }
    }
    for (const id of data.expect_absent || []) if (r.waits.some((w) => w.id === id)) errs.push(`${id} is listed, but it did not start in the window (AC40: "A wait counts if it started in the window")`);
    for (const w of r.waits) if (w.start && (instant(w.start.time) < instant(data.window.start) || instant(w.start.time) >= instant(data.window.end))) errs.push(`${w.id} starts ${w.start.time}, outside the window`);
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

// AC40 line 229 by the desk's own list (round 1's C3-D): for every pull request handed, the adapter's
// `waiting-list` kind is run on the records as they stood at moments in each spell (its start, each of its
// events, its midpoint and a second before its end); a spell counts if the list holds `pr:<number>` at any
// of them. The count's pull-request waits must be exactly those spells, no more and no fewer. Only these
// moments are tried, a limit d3-README.md names (open point d3-7): a pull request the list holds only between
// them is not caught here.
test('AC40: the pull-request waits are exactly the spells the desk\'s own waiting list holds at the moments tried', () => {
  const errs = [];
  let tried = 0;
  for (const { file, data } of cases) {
    const c = withClones(data);
    const r = count(data);
    for (const [repo, gh] of Object.entries(c.github)) {
      for (const pr of gh.pulls || []) {
        for (const sp of prSpells(pr, (gh.pull_events || {})[String(pr.number)])) {
          if (sp.start < instant(data.window.start) || sp.start >= instant(data.window.end)) continue;
          const listedAt = [];
          for (const t of prMoments(sp, data.window.end)) {
            tried++;
            const iso = new Date(t).toISOString();
            const w = runD3({ case: `${data.case}@pr${pr.number}@${iso}`, kind: 'waiting-list', now: iso, projects: [projectAt(c.clones[repo], repo, c.mains[repo], t, gh)] });
            if (!Array.isArray(w.waiting)) throw new Error(`${data.case}: waiting-list at ${iso} gave no waiting list`);
            if (w.waiting.some((e) => e.id === `pr:${pr.number}` && sameProject(e.project, repo))) listedAt.push(iso);
          }
          const waits = r.waits.filter((x) => x.id === `pr:${pr.number}` && sameProject(x.project, repo) && x.start && instant(x.start.time) === sp.start);
          const span = `pr:${pr.number}'s spell from ${new Date(sp.start).toISOString()}`;
          if (listedAt.length && waits.length !== 1) errs.push(`${file}: ${span} is on the desk's own list at ${listedAt[0]}, but the count has ${waits.length} waits for it, not 1 (AC40: counted)`);
          if (!listedAt.length && waits.length) errs.push(`${file}: ${span} is on the desk's own list at none of the moments tried, but the count holds it (AC40: not counted)`);
          if (waits.length === 1) {
            const w = waits[0];
            if (sp.end !== null && (!w.end || w.end === 'still open' || instant(w.end.time) !== sp.end)) errs.push(`${file}: ${span} ends ${new Date(sp.end).toISOString()}, the count says ${show(w.end)}`);
            if (sp.end === null && w.end !== 'still open') errs.push(`${file}: ${span} is open at the window's end; the count says ${show(w.end)}`);
          }
        }
      }
      for (const w of r.waits.filter((x) => x.kind === 'pull request')) {
        const pr = (gh.pulls || []).find((p) => `pr:${p.number}` === w.id);
        if (sameProject(w.project, repo) && !pr) errs.push(`${file}: ${w.id} is counted but no such pull request was handed`);
      }
    }
  }
  assert.ok(tried > 0, 'some pull request was tried (case fault)');
  assert.deepEqual(errs, []);
});

test('AC40: each median is the median of that actor\'s timed waits; an untimed wait (no question file) and one with an unknown offset are in neither', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const r = count(data);
    for (const who of ['owner', 'proxy']) {
      const m = median(r.waits.filter((w) => w.timed && w.actor === who && w.start && w.offset_known !== false).map((w) => hours(w)));
      const got = r.medians[who];
      if (!((m === null && got === null) || (typeof got === 'number' && m !== null && Math.abs(got - m) < 0.01))) errs.push(`${file}: the ${who}'s median ${show(got)} h is not the median of the ${who}'s timed waits, ${m} h`);
    }
  }
  assert.deepEqual(errs, []);
});

test('AC40: a commit time read in UTC (+00:00, a known offset) is timed and counts in the owner\'s median', () => {
  const errs = [];
  for (const { file, data } of cases) {
    const marked = data.expect_waits.filter((x) => x.utc);
    if (!marked.length) continue;
    const r = count(data);
    const timed = r.waits.filter((w) => w.timed && w.actor === 'owner' && w.start && w.end && w.end !== 'still open');
    for (const x of marked) {
      const w = timed.find((y) => y.id === x.id && sameProject(y.project, x.project));
      if (!w) errs.push(`${file}: ${x.id}, whose ${x.utc} commit is dated +00:00, is not among the owner's timed waits`);
      else if (w.offset_known === false) errs.push(`${file}: ${x.id} is marked offset unknown, but +00:00 is a known offset (AC40)`);
    }
  }
  assert.ok(cases.some(({ data }) => data.expect_waits.some((x) => x.utc)), 'a case marks a commit time in UTC (case fault)');
  assert.deepEqual(errs, []);
});

test('AC40 with "Who decided" (b): naming the recorded mark\'s uptake makes exactly the waits ended by a `Proxy:` line committed after it the proxy\'s; `Recorded:` lines, earlier `Proxy:` lines and gates stay the owner\'s', () => {
  const pairs = cases.filter(({ data }) => data.uptake).map(({ data }) => [cases.find((c) => c.data.case === data.case.replace(/-uptake$/, '')).data, data]);
  assert.ok(pairs.length >= 2 && pairs.some(([, b]) => b.becomes_proxy.length), 'a real pair and a pair with a proxy wait name the uptake record (case fault)');
  for (const [a, b] of pairs) {
    const ra = count(a);
    const rb = count(b);
    const key = (w) => `${w.project}|${w.id}|${w.start ? instant(w.start.time) : 'none'}`;
    const errs = [];
    for (const w of ra.waits) if (w.actor !== 'owner') errs.push(`${a.case} ${w.id}: ${w.actor} with no uptake record named ("Who decided" (a): everything is the owner's)`);
    const actA = new Map(ra.waits.map((w) => [key(w), w.actor]));
    const changed = [...new Set(rb.waits.filter((w) => actA.has(key(w)) && actA.get(key(w)) !== w.actor).map((w) => w.id))].sort();
    if (show(changed) !== show([...b.becomes_proxy].sort())) errs.push(`naming the uptake changed ${show(changed)}, not exactly ${show(b.becomes_proxy)}`);
    for (const w of rb.waits) if (changed.includes(w.id) && w.actor !== 'proxy') errs.push(`${w.id}: ${w.actor}, not proxy`);
    const pm = median(rb.waits.filter((w) => w.timed && w.actor === 'proxy' && w.start && w.offset_known !== false).map((w) => hours(w)));
    if (b.becomes_proxy.length ? !(typeof rb.medians.proxy === 'number' && Math.abs(rb.medians.proxy - pm) < 0.01) : rb.medians.proxy !== null) errs.push(`the proxy's median is ${show(rb.medians.proxy)}, not ${show(pm)}`);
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
