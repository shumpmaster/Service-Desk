// S-019 locked checks: helpers for S-019's own test files. Check author, written from specs/S-019.md (frozen
// 2026-12-05 at draft 9) before any work exists. Stdlib only. Not a test file.
//
// S-019's checks reach the Builder's code only through S-018's one adapter, tests/desk/S-018/adapter.mjs, run as
// S-018's README fixes it (node <adapter> <case file> <output file>, from the repository root), through S-019's
// copies of the S-018 helpers (d2-lib.mjs, d3-lib.mjs: runCase, runD3, view). S-019 adds case fields and result
// fields to S-018's kinds and two kinds of its own; README.md here, "The adapter contract, S-019's additions",
// fixes them. Every addition is optional for S-018's cases, so they stay valid.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, NR, runCase, instant } from '../S-018/s018-lib.mjs';
import { runD3, clone, sameProject, entryFormErrors, J4_KINDS, NotYet } from './d3-lib.mjs';

export const HERE19 = path.dirname(fileURLToPath(import.meta.url));
export { ROOT, NR, instant, clone, sameProject, NotYet };
export const NEW3 = ['hold', 'merge', 'missing card'];
export const SIX = J4_KINDS.filter((k) => !NEW3.includes(k));
export const show = (x) => JSON.stringify(x);

// S-019's own case files, tests/acceptance/S-019/cases/<sub>/.
export function loadCases19(sub) {
  const dir = path.join(HERE19, 'cases', sub);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const file = path.join('tests/acceptance/S-019/cases', sub, f);
    return { file, data: JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')) };
  });
}
export function case19(sub, name) {
  const c = loadCases19(sub).find((x) => x.data.case === name);
  if (!c) throw new Error(`case ${name} is missing from tests/acceptance/S-019/cases/${sub}`);
  return c.data;
}

// ---------- the core screens (J13; AC9) ----------
// S-019 adds `surface` to the `view` kind's result: "timeline" for a place of the timeline's screens (under
// `#/t/`), "core" for a core screen (`#/`, `#/p/<name>` and the rest the core screens keep until M10). Of a core
// place the checks read only `address`, `surface`, `screen` (the core screen's own name: "home" for the core home,
// "project" for the core project page), `project` and `text`; the timeline's fields (README.md, d2-README.md) are
// not asked of it. An `address` of "" is the start address with no fragment (src/public/manifest.webmanifest:5,
// `/`), and "#" an empty fragment: the bare open (J13).
let serial = 0;
export function placeOf(caseData, place = {}) {
  serial += 1;
  const c = { ...caseData, kind: 'view', case: `${caseData.case}~s019view${serial}` };
  for (const k of ['address', 'do', 'device', 'feed', 'next_reads']) if (place[k] !== undefined) c[k] = place[k];
  if (c.device === undefined) c.device = { last_look: null };
  const r = runCase(c);
  const v = [];
  if (typeof r.address !== 'string' || !r.address.startsWith('#/')) v.push(`address ${show(r.address)} is not a fragment "#/…"`);
  if (!['timeline', 'core'].includes(r.surface)) v.push(`surface ${show(r.surface)} is not "timeline" or "core" (README.md, S-019's additions to the view kind)`);
  if (typeof r.screen !== 'string' || !r.screen) v.push(`screen ${show(r.screen)} is not a screen's name`);
  if (!(r.project === null || typeof r.project === 'string')) v.push('project is not a string or null');
  if (typeof r.text !== 'string') v.push('text is not a string');
  if (v.length) throw new Error(`case ${caseData.case} at ${show(c.address)}: view result out of S-019's form:\n  ${v.join('\n  ')}`);
  return r;
}

// ---------- J4's list with S-019's views ----------
export function waiting19(caseData, opts = {}) {
  const r = runD3(caseData, opts);
  if (!Array.isArray(r.waiting)) throw new Error(`case ${caseData.case}: result.waiting is not a list (J4: "One list")`);
  const errs = r.waiting.flatMap((e, i) => entryFormErrors(e).map((m) => `waiting[${i}] (${e && e.id}): ${m}`));
  if (errs.length) throw new Error(`case ${caseData.case}: entries out of J4's form (specs/S-019.md:659):\n  ${errs.slice(0, 40).join('\n  ')}`);
  return r;
}
export const key = (x) => `${String(x.project).split('/').pop()}|${x.id}`;

// ---------- reading src/ at check time (AC62, AC63) ----------
// The Check author never opened src/; these read it only when the check runs, in the checkout it runs in.
export function srcFiles(rel) {
  const dir = path.join(ROOT, rel);
  if (!fs.existsSync(dir)) throw new NotYet(`does not exist yet: ${rel} is not in this checkout`);
  return fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.(m?js|cjs)$/.test(f)).map((f) => path.join(dir, f)).sort();
}

// ---------- AC62's records (cases/ac62) ----------
// The four connected projects' project entries from S-018's J4 cases, and the fifth project built from them as
// the case's `fifth_from` says: one S-018 project entry with one pull request of another added, every name renamed.
import { caseByName } from './d3-lib.mjs';
export function ac62Reads(c) {
  const reads = {};
  for (const [repo, [sub, name]] of Object.entries(c.reads_from)) {
    const p = caseByName(sub, name).projects.find((x) => x.project === repo);
    if (!p) throw new Error(`case fault: ${name} holds no ${repo}`);
    reads[repo] = clone(p);
  }
  const f = c.fifth_from;
  const base = clone(caseByName(f.records[0], f.records[1]).projects.find((x) => x.project === f.records[2]));
  const src = caseByName(f.pull[0], f.pull[1]).projects.find((x) => x.project === f.pull[2]);
  const n = f.pull[3];
  base.pulls = src.pulls.filter((x) => x.number === n);
  for (const k of ['pull_events', 'pull_commits', 'reviews']) {
    const v = src[k];
    // an array item is the pull request's only by its number field, matched exactly: `number` or `pull_number`, or
    // the pull request its `pull_request_url` names (GitHub's review objects)
    if (Array.isArray(v)) base[k] = v.filter((x) => x && (x.number === n || x.pull_number === n || (/\/pulls\/(\d+)$/.exec(String(x.pull_request_url || '')) || [])[1] === String(n)));
    else if (v && typeof v === 'object') base[k] = Object.fromEntries(Object.entries(v).filter(([kk]) => kk === String(n)));
  }
  const [from, to] = f.rename;
  const fifth = JSON.parse(JSON.stringify(base).split(from).join(to));
  fifth.project = c.fifth;
  reads[c.fifth] = fifth;
  return reads;
}
