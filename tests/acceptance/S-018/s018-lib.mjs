// S-018 locked checks: shared helpers (Check author, written from specs/S-018.md, frozen 2026-12-03).
// Stdlib only. Not a test file: the *.test.mjs files beside it import it.
//
// Every check here reaches the Builder's code only through the one adapter the README's
// "The adapter contract" fixes:
//   node tests/desk/S-018/adapter.mjs <case file> <output file>   (from the repository root)
// The case file is a JSON object { "case", "kind", ... }; the output file is { "case", "result" }.
// Part 1 fixes the kinds "read" (J1, J16; result { "events", "sessions" }) and "colours" (J2; result
// { "colours" }). Parts 2 and 3 add kinds and result fields; they never change these.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(fileURLToPath(new URL('../../../', import.meta.url)));
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ADAPTER = 'tests/desk/S-018/adapter.mjs';
export const SPEC = 'specs/S-018.md';

// ---------- the closed sets (J1 line 266, J2 line 419) ----------
export const KINDS = ['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy', 'gate', 'decision',
  'research', 'stop', 'session start', 'handover', 'other'];
export const ELEVEN = KINDS.slice(0, 11);
export const STATES = ['queued', 'running', 'waiting on you', 'passed', 'failed', 'stalled', 'cancelled', 'done',
  'unknown', 'other'];
export const KEPT = ['kept', 'no longer kept', 'from a kept copy'];
export const NR = 'not recorded';
// J2: each state's one colour. Family names, read from a library token name by colourFamily().
export const STATE_COLOUR = {
  queued: 'grey', running: 'grey', 'waiting on you': 'amber', passed: 'green', failed: 'red', stalled: 'grey',
  cancelled: 'grey', done: 'green', unknown: 'grey', other: 'grey',
};

// ---------- the case files ----------
export function loadCases(sub) {
  const dir = path.join(HERE, 'cases', sub);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => {
    const file = path.join('tests/acceptance/S-018/cases', sub, f);
    return { file, data: JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')) };
  });
}

// ---------- running the adapter ----------
export class NotYet extends Error {}
let scratch;
function scratchDir() {
  if (!scratch) scratch = fs.mkdtempSync(path.join(os.tmpdir(), 's018-check-'));
  return scratch;
}
const cache = new Map();

// Runs one case through the adapter. Throws NotYet (a plain "does not exist yet" message) when the
// adapter is absent; throws an Error naming the case for a failed run or an output out of form.
export function runCase(caseData, { root = ROOT, adapter = ADAPTER } = {}) {
  const key = `${root}|${adapter}|${caseData.case}|${caseData.kind}|${JSON.stringify(caseData).length}`;
  if (cache.has(key)) return cache.get(key);
  const abs = path.isAbsolute(adapter) ? adapter : path.join(root, adapter);
  if (!fs.existsSync(abs)) {
    throw new NotYet(`does not exist yet: the S-018 adapter ${adapter} is not there yet (README, "The adapter contract")`);
  }
  const dir = fs.mkdtempSync(path.join(scratchDir(), 'run-'));
  const cf = path.join(dir, 'case.json');
  const of = path.join(dir, 'out.json');
  fs.writeFileSync(cf, JSON.stringify(caseData));
  const p = spawnSync(process.execPath, [abs, cf, of], { cwd: root, encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
  const diag = `exit ${p.status}${p.signal ? ' signal ' + p.signal : ''}${p.error ? ' ' + p.error.message : ''}\n${(p.stderr || '').slice(-1500)}`;
  if (p.status !== 0) throw new Error(`case ${caseData.case}: the adapter failed (${diag})`);
  if (!fs.existsSync(of)) throw new Error(`case ${caseData.case}: no output written (${diag})`);
  let out;
  try { out = JSON.parse(fs.readFileSync(of, 'utf8')); } catch (e) { throw new Error(`case ${caseData.case}: output is not JSON: ${e.message}`); }
  if (!out || out.case !== caseData.case) throw new Error(`case ${caseData.case}: output's "case" is ${JSON.stringify(out && out.case)}`);
  if (!out.result || typeof out.result !== 'object') throw new Error(`case ${caseData.case}: output has no "result" object`);
  cache.set(key, out.result);
  return out.result;
}

// A "read" case's events, each checked against J1's form first.
export function readEvents(caseData, opts) {
  const r = runCase(caseData, opts);
  if (!Array.isArray(r.events)) throw new Error(`case ${caseData.case}: result.events is not an array (J1: "a list of event records")`);
  const errs = r.events.flatMap((e, i) => eventFormErrors(e).map((m) => `events[${i}] (${e && e.id}): ${m}`));
  if (errs.length) throw new Error(`case ${caseData.case}: event records out of J1's form (line 266):\n  ${errs.slice(0, 40).join('\n  ')}`);
  return r.events;
}

// ---------- J1's form (line 266) ----------
const isStr = (v) => typeof v === 'string' && v.length > 0;
const isStrArr = (v) => Array.isArray(v) && v.every(isStr);
// RFC 3339 date-time: full date, time, optional fraction, and Z or a numeric offset (-00:00 included).
export const RFC3339 = /^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/;
const timeOrNR = (v) => v === NR || (typeof v === 'string' && RFC3339.test(v));
export const WRITER = /^(GitHub|the Orchestrator|agent \S.*|not recorded)$/;
export const FIELDS = ['id', 'project', 'kind', 'kind_name', 'title', 'plain_title', 'outcome', 'state', 'state_word', 'who',
  'on_behalf_of', 'writer', 'occurred_at', 'recorded_at', 'offset_known', 'piece', 'milestones', 'session', 'number',
  'source', 'links', 'reconstructed', 'supported_by', 'kept', 'waits_on_owner', 'follows', 'rolls_into'];

export function eventFormErrors(e) {
  const v = [];
  if (!e || typeof e !== 'object' || Array.isArray(e)) return ['not an object'];
  for (const f of FIELDS) if (!(f in e)) v.push(`missing field "${f}"`);
  if (!isStr(e.id)) v.push('id is not a string');
  else if (isStr(e.kind) && isStr(e.project) && !e.id.includes('/')) v.push(`id ${JSON.stringify(e.id)} is not "<project>/<kind>/<source id>"`);
  if (!isStr(e.project)) v.push('project is not a string');
  if (!KINDS.includes(e.kind)) v.push(`kind ${JSON.stringify(e.kind)} is not one of J1's (${KINDS.join(', ')})`);
  if (e.kind === 'other' ? !isStr(e.kind_name) : e.kind_name !== null) v.push(`kind_name ${JSON.stringify(e.kind_name)}: the record's own name for kind other, else null`);
  if (typeof e.title !== 'string') v.push('title is not a string');
  for (const f of ['plain_title', 'outcome']) if (typeof e[f] !== 'string') v.push(`${f} is not a string`);
  if (!STATES.includes(e.state)) v.push(`state ${JSON.stringify(e.state)} is not in J2's closed set`);
  if (!isStr(e.state_word)) v.push('state_word is not a string');
  if (!isStr(e.who)) v.push('who is not a string (a login, a role or "not recorded")');
  if (!(e.on_behalf_of === null || isStr(e.on_behalf_of))) v.push('on_behalf_of is not a string or null');
  if (typeof e.writer !== 'string' || !WRITER.test(e.writer)) v.push(`writer ${JSON.stringify(e.writer)} is not GitHub, the Orchestrator, agent <role> or not recorded (AC3)`);
  if (!timeOrNR(e.occurred_at)) v.push(`occurred_at ${JSON.stringify(e.occurred_at)} is not RFC 3339 or "not recorded"`);
  if (!timeOrNR(e.recorded_at)) v.push(`recorded_at ${JSON.stringify(e.recorded_at)} is not RFC 3339 or "not recorded"`);
  if (typeof e.offset_known !== 'boolean') v.push('offset_known is not a boolean');
  if (!isStr(e.piece)) v.push('piece is not a string (an item id or "not recorded")');
  if (!(e.milestones === NR || (Array.isArray(e.milestones) && e.milestones.every((m) => typeof m === 'string')))) v.push('milestones is not a list or "not recorded"');
  if (!(e.session === NR || (e.session && typeof e.session === 'object' && isStr(e.session.id) &&
    ['trailer', 'session lines', 'batch 1 record for T3'].includes(e.session.from)))) v.push(`session ${JSON.stringify(e.session)} is not { id, from } or "not recorded"`);
  if (!(e.number === null || (typeof e.number === 'string' && /^\d+(\.\d+)*$/.test(e.number)))) v.push(`number ${JSON.stringify(e.number)} is not "<n>[.<n>…]" or null`);
  if (!isStr(e.source) || !sourceOk(e.source)) v.push(`source ${JSON.stringify(e.source)} is not a GitHub URL or path@sha (AC1)`);
  if (!isStrArr(e.links) && !(Array.isArray(e.links) && e.links.length === 0)) v.push('links is not a list of strings');
  if (typeof e.reconstructed !== 'boolean') v.push('reconstructed is not a boolean');
  if (!Array.isArray(e.supported_by) || !e.supported_by.every(isStr)) v.push('supported_by is not a list of strings');
  if (!KEPT.includes(e.kept)) v.push(`kept ${JSON.stringify(e.kept)} is not one of ${KEPT.join(', ')}`);
  if (typeof e.waits_on_owner !== 'boolean') v.push('waits_on_owner is not a boolean');
  if (!Array.isArray(e.follows) || !e.follows.every(isStr)) v.push('follows is not a list of event ids');
  if (!(e.rolls_into === null || isStr(e.rolls_into))) v.push('rolls_into is not an event id or null');
  return v;
}
// "<GitHub URL, or path@sha>"
export function sourceOk(s) {
  return /^https:\/\/github\.com\/\S+$/.test(s) || /^[^@\s][^@]*@[0-9a-f]{7,40}$/.test(s);
}
// The path of a path@sha source (any ":<line>" or "#<part>" after the path is dropped), or null.
export function sourcePath(s) {
  if (typeof s !== 'string' || s.startsWith('https://')) return null;
  const at = s.lastIndexOf('@');
  const p = at < 0 ? s : s.slice(0, at);
  return p.replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '');
}

// ---------- reading values ----------
// A role or login compared loosely: case, a leading "agent " or "the ", and -/_/space are ignored.
export function norm(v) {
  return String(v).toLowerCase().replace(/^agent\s+/, '').replace(/^the\s+/, '').replace(/[-_\s]+/g, ' ').trim();
}
export const OWNER_NAMES = ['shumpmaster', 'owner'];
export function isOwner(v) { return typeof v === 'string' && OWNER_NAMES.includes(norm(v)); }
export function instant(t) { return typeof t === 'string' && RFC3339.test(t) ? Date.parse(t.replace(/-00:00$/, 'Z')) : NaN; }
export function times(e) { return [e.occurred_at, e.recorded_at].filter((t) => t !== NR); }

// The case's GitHub commit object for a sha (or its prefix), from any project of the case.
export function commitIn(caseData, prefix) {
  for (const p of caseData.projects || []) {
    for (const c of [...(p.commits || []), ...Object.values(p.pull_commits || {}).flat(), ...Object.values(p.branch_commits || {}).flat()]) {
      if (c && typeof c.sha === 'string' && c.sha.startsWith(prefix)) return c;
    }
  }
  return null;
}

// ---------- matching an expectation's events ----------
export function matches(e, m) {
  if (m.kind !== undefined && e.kind !== m.kind) return false;
  if (m.project !== undefined && e.project !== m.project && !e.project.endsWith('/' + m.project.split('/').pop())) return false;
  if (m.source_path !== undefined && sourcePath(e.source) !== m.source_path) return false;
  if (m.source_has !== undefined && !(String(e.source).includes(m.source_has) || e.id.includes(m.source_has))) return false;
  if (m.title_has !== undefined && !String(e.title).includes(m.title_has)) return false;
  if (m.piece !== undefined && e.piece !== m.piece) return false;
  if (m.time !== undefined && !times(e).some((t) => instant(t) === instant(m.time))) return false;
  if (m.kept !== undefined && e.kept !== m.kept) return false;
  return true;
}

// Checks one expected value; returns an error string or null.
export function checkValue(field, want, got, e, events, caseData) {
  const show = (x) => JSON.stringify(x);
  if (want === '@owner') return isOwner(got) ? null : `${field} ${show(got)} is not the owner (${OWNER_NAMES.join(' or ')})`;
  if (want === 'nonempty') return Array.isArray(got) && got.length > 0 ? null : `${field} ${show(got)} is empty`;
  if (want && typeof want === 'object' && !Array.isArray(want)) {
    if ('role' in want) return typeof got === 'string' && norm(got) === norm(want.role) ? null : `${field} ${show(got)} is not ${show(want.role)}`;
    if ('instant' in want) {
      let t = want.instant;
      const cm = /^commit:([0-9a-f]+):(author|committer)$/.exec(t);
      if (cm) { const c = commitIn(caseData, cm[1]); t = c && c.commit[cm[2]].date; }
      return instant(got) === instant(t) ? null : `${field} ${show(got)} is not the moment ${show(t)}`;
    }
    if ('not_in' in want) return want.not_in.includes(got) ? `${field} ${show(got)} is one of ${show(want.not_in)}` : null;
    if ('lacks_ci' in want) { const hit = want.lacks_ci.find((w) => String(got).toLowerCase().includes(w.toLowerCase())); return hit ? `${field} ${show(got)} holds ${show(hit)}` : null; }
    if ('contains_ci' in want) return typeof got === 'string' && got.toLowerCase().includes(want.contains_ci.toLowerCase()) ? null : `${field} ${show(got)} does not hold ${show(want.contains_ci)}`;
    if ('length' in want) {
      if (!Array.isArray(got)) return `${field} ${show(got)} is not a list`;
      if (got.length !== want.length) return `${field} has ${got.length} entries, not ${want.length}`;
      if (want.roles) {
        const roles = got.map((h) => norm(h && h.role));
        if (show(roles) !== show(want.roles.map(norm))) return `${field} roles ${show(roles)} are not ${show(want.roles)}`;
      }
      return null;
    }
    if ('has_event' in want) {
      const target = events.filter((x) => matches(x, want.has_event));
      // a list of event ids (follows) or one event id (rolls_into)
      const ids = Array.isArray(got) ? got : (typeof got === 'string' ? [got] : []);
      return target.some((t) => ids.includes(t.id)) ? null : `${field} ${show(got)} names no event matching ${show(want.has_event)}`;
    }
    if ('not_owner_unless_reconstructed' in want) {
      if (isOwner(got)) return `${field} ${show(got)} is the GitHub who field (the owner's login), which is never \`who\` (J1 line 408)`;
      if (got !== NR && e.reconstructed !== true) return `${field} ${show(got)} names an agent but the event is not marked reconstructed (J1 line 408, AC2)`;
      return null;
    }
  }
  return show(got) === show(want) ? null : `${field} ${show(got)} is not ${show(want)}`;
}

// Applies a case's "expect" list to its events; returns error strings.
export function expectErrors(caseData, events) {
  const errs = [];
  for (const x of caseData.expect || []) {
    const hit = events.filter((e) => matches(e, x.match));
    const want = x.count === undefined ? 1 : x.count;
    if (hit.length !== want) {
      errs.push(`${JSON.stringify(x.match)}: ${hit.length} event(s), not ${want} — ${x.why}\n    events: ${JSON.stringify(events.map((e) => ({ id: e.id, kind: e.kind, source: e.source })).slice(0, 30))}`);
      continue;
    }
    if (x.pair_follows) {
      const [a, b] = hit;
      if (!(a.follows.includes(b.id) || b.follows.includes(a.id))) errs.push(`${JSON.stringify(x.match)}: neither event follows the other — ${x.why}`);
    }
    for (const e of hit) {
      for (const [f, w] of Object.entries(x.fields || {})) {
        const m = checkValue(f, w, e[f], e, events, caseData);
        if (m) errs.push(`${e.id}: ${m} — ${x.why}`);
      }
    }
  }
  return errs;
}

// ---------- J16's per-session form (line 433) ----------
export function sessionFormErrors(s) {
  const v = [];
  if (!s || typeof s !== 'object') return ['not an object'];
  for (const f of ['session', 'role', 'started_at', 'ended_at', 'doing', 'name', 'projects', 'started_from', 'handover',
    'handover_needed', 'context_share', 'tokens', 'helpers']) if (!(f in s)) v.push(`missing field "${f}"`);
  if (!isStr(s.session)) v.push('session is not a string');
  if (!timeOrNR(s.started_at)) v.push('started_at is not RFC 3339');
  if (!(s.ended_at === null || timeOrNR(s.ended_at))) v.push('ended_at is not RFC 3339 or null');
  if (typeof s.doing !== 'string') v.push('doing is not a string');
  if (typeof s.name !== 'string') v.push('name is not a string');
  if (!(s.projects === NR || (Array.isArray(s.projects) && s.projects.every((p) => p && isStr(p.project))))) v.push('projects is not [ { project, part } ] or "not recorded"');
  if (typeof s.started_from !== 'string') v.push('started_from is not a path or "not recorded"');
  if (!(s.handover === null || isStr(s.handover))) v.push('handover is not a path or null');
  if (!(s.handover_needed === null || s.handover_needed === NR || (typeof s.handover_needed === 'object' && 'reason' in s.handover_needed))) v.push('handover_needed is not { reason }, null or "not recorded"');
  for (const f of ['context_share', 'tokens']) if (!(s[f] === NR || typeof s[f] === 'number')) v.push(`${f} is not a number or "not recorded"`);
  if (!Array.isArray(s.helpers)) v.push('helpers is not a list');
  return v;
}

// ---------- J2's colours ----------
// A library token name read as a colour family: status-ok* green, status-wait* amber, status-bad* or
// problem* red, accent* blue; any other token (text-2, the grey text tag) grey.
export function colourFamily(token) {
  const t = String(token).toLowerCase();
  if (t.startsWith('status-ok')) return 'green';
  if (t.startsWith('status-wait')) return 'amber';
  if (t.startsWith('status-bad') || t.startsWith('problem')) return 'red';
  if (t.startsWith('accent')) return 'blue';
  return 'grey';
}

// ---------- git, for the checks that read records directly ----------
export function git(args, cwd = ROOT) {
  const p = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
  return { ok: p.status === 0, out: p.stdout || '', err: p.stderr || '' };
}
// A file from the working tree, or else from Service-Desk's origin/main (the design records are on
// main and not yet on item/P-005; spec line 15).
export function readRecord(rel) {
  const abs = path.join(ROOT, rel);
  if (fs.existsSync(abs)) return { text: fs.readFileSync(abs, 'utf8'), from: rel };
  for (const ref of ['origin/main', 'main']) {
    const r = git(['show', `${ref}:${rel}`]);
    if (r.ok) return { text: r.out, from: `${ref}:${rel}` };
  }
  return null;
}
export function specText() { return fs.readFileSync(path.join(ROOT, SPEC), 'utf8'); }
