// S-018 locked checks, part 3 (D3; M8, and all deliverables): shared helpers. Check author, written from
// specs/S-018.md (frozen 2026-12-03) before any work exists. Stdlib only. Not a test file.
//
// Part 3 extends part 1's adapter contract (README.md, "The adapter contract") and never changes it: the
// same adapter, tests/desk/S-018/adapter.mjs, run the same way, on new case kinds that d3-README.md
// fixes. Part 1's s018-lib.mjs is used unchanged; this file only adds to it.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, HERE, ADAPTER, NotYet, RFC3339, NR, instant, loadCases } from './s018-lib.mjs';

export { ROOT, HERE, ADAPTER, NotYet, RFC3339, NR, instant, loadCases };
const TRAP = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'd3-trap.mjs')).href;

let scratch;
function scratchDir() {
  if (!scratch) scratch = fs.mkdtempSync(path.join(os.tmpdir(), 's018-d3-'));
  return scratch;
}
const cache = new Map();

// Runs one case through the adapter, as part 1's runCase does, with two additions: the network is refused
// (d3-trap.mjs), and any attempt fails the case (AC21, AC38); `shiftMs` runs it at another clock time
// (AC40). Throws NotYet while the adapter is absent.
export function runD3(caseData, { shiftMs = 0, root = ROOT, adapter = ADAPTER } = {}) {
  const body = JSON.stringify(caseData);
  const key = `${root}|${adapter}|${shiftMs}|${body.length}|${body.slice(0, 200)}|${body.slice(-200)}`;
  if (cache.has(key)) return cache.get(key);
  const abs = path.isAbsolute(adapter) ? adapter : path.join(root, adapter);
  if (!fs.existsSync(abs)) {
    throw new NotYet(`does not exist yet: the S-018 adapter ${adapter} is not there yet (README, "The adapter contract"; d3-README.md)`);
  }
  const dir = fs.mkdtempSync(path.join(scratchDir(), 'run-'));
  const cf = path.join(dir, 'case.json');
  const of = path.join(dir, 'out.json');
  const nl = path.join(dir, 'net.log');
  fs.writeFileSync(cf, body);
  const env = { ...process.env, S018_D3_NETLOG: nl, S018_D3_CLOCK_SHIFT_MS: String(shiftMs) };
  const p = spawnSync(process.execPath, ['--import', TRAP, abs, cf, of], { cwd: root, env, encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
  const diag = `exit ${p.status}${p.signal ? ' signal ' + p.signal : ''}${p.error ? ' ' + p.error.message : ''}\n${(p.stderr || '').slice(-1500)}`;
  const net = fs.existsSync(nl) ? fs.readFileSync(nl, 'utf8').trim() : '';
  if (net) throw new Error(`case ${caseData.case}: the adapter reached for the network, which the desk's code must not do here (AC21: "the desk writes nothing to any repository"; AC38; README: "with no network"):\n  ${net.split('\n').slice(0, 5).join('\n  ')}`);
  if (p.status !== 0) throw new Error(`case ${caseData.case}: the adapter failed (${diag})`);
  if (!fs.existsSync(of)) throw new Error(`case ${caseData.case}: no output written (${diag})`);
  let out;
  try { out = JSON.parse(fs.readFileSync(of, 'utf8')); } catch (e) { throw new Error(`case ${caseData.case}: output is not JSON: ${e.message}`); }
  if (!out || out.case !== caseData.case) throw new Error(`case ${caseData.case}: output's "case" is ${JSON.stringify(out && out.case)}`);
  if (!out.result || typeof out.result !== 'object') throw new Error(`case ${caseData.case}: output has no "result" object`);
  cache.set(key, out.result);
  return out.result;
}

export function caseByName(sub, name) {
  const c = loadCases(sub).find((x) => x.data.case === name);
  if (!c) throw new Error(`case ${name} is missing from cases/${sub}`);
  return c.data;
}
export const clone = (o) => JSON.parse(JSON.stringify(o));
const isStr = (v) => typeof v === 'string' && v.length > 0;
const isTime = (v) => typeof v === 'string' && RFC3339.test(v);
export const pair = (p, i) => `${p}\u0000${i}`;

// ---------- J4's entry (line 421) ----------
export const J4_KINDS = ['card', 'question', 'gate', 'pull request', 'deploy', 'handover'];
export const J4_NAMES = {
  card: ['Stop card', 'Readiness card', 'Failure card'],
  gate: ['Design gate', 'Build gate', 'Launch gate'],
  question: ['Question'], 'pull request': ['Pull request'], deploy: ['Deploy'], handover: ['Start the next session'],
};
// The id rule (J4): a card or gate card `<item>-<gate>-<n>`; `question:<name>`; `pr:<number>`;
// `deploy:<run id>/<run attempt>`; `handover:<session id>`.
export const ID_RULE = {
  card: /^[A-Z]-\d+-(stop|dor-fail|failure)-\d+$/,
  gate: /^[A-Z]-\d+-(dor|criteria|launch)-\d+$/,
  question: /^question:[^/\s]+$/,
  'pull request': /^pr:\d+$/,
  deploy: /^deploy:\d+\/\d+$/,
  handover: /^handover:\S+$/,
};
export const CARD_NAME = { stop: 'Stop card', 'dor-fail': 'Readiness card', failure: 'Failure card', dor: 'Design gate', criteria: 'Build gate', launch: 'Launch gate' };

export function entryFormErrors(e) {
  const v = [];
  if (!e || typeof e !== 'object' || Array.isArray(e)) return ['not an object'];
  for (const f of ['id', 'project', 'kind', 'name', 'title', 'due_at', 'changed_at', 'open_key', 'holds_up', 'order', 'rank']) if (!(f in e)) v.push(`missing field "${f}"`);
  if (!J4_KINDS.includes(e.kind)) v.push(`kind ${JSON.stringify(e.kind)} is not one of J4's six (${J4_KINDS.join(', ')})`);
  else {
    if (!J4_NAMES[e.kind].includes(e.name)) v.push(`name ${JSON.stringify(e.name)} is not J4's name for kind ${e.kind} (${J4_NAMES[e.kind].join(', ')})`);
    if (!isStr(e.id) || !ID_RULE[e.kind].test(e.id)) v.push(`id ${JSON.stringify(e.id)} does not follow J4's id rule for kind ${e.kind} (${ID_RULE[e.kind]})`);
    const g = /^[A-Z]-\d+-(stop|dor-fail|failure|dor|criteria|launch)-\d+$/.exec(e.id || '');
    if (g && (e.kind === 'card' || e.kind === 'gate') && CARD_NAME[g[1]] !== e.name) v.push(`name ${JSON.stringify(e.name)} is not ${CARD_NAME[g[1]]}, J4's one name for a \`${g[1]}\` card (AC53)`);
  }
  if (!isStr(e.project)) v.push('project is not a string');
  if (typeof e.title !== 'string') v.push('title is not a string');
  if (!isTime(e.due_at)) v.push(`due_at ${JSON.stringify(e.due_at)} is not RFC 3339`);
  if (!isTime(e.changed_at)) v.push(`changed_at ${JSON.stringify(e.changed_at)} is not RFC 3339`);
  if (isTime(e.due_at) && isTime(e.changed_at) && instant(e.changed_at) < instant(e.due_at)) v.push(`changed_at ${e.changed_at} is before due_at ${e.due_at} ("equals due_at when none has")`);
  if (!isStr(e.open_key)) v.push('open_key is not a string');
  const h = e.holds_up;
  if (!(h === NR || (h && typeof h === 'object' && (h.phase === null || isStr(h.phase)) && Array.isArray(h.milestones) && h.milestones.every((m) => /^M\S+$/.test(m))))) {
    v.push(`holds_up ${JSON.stringify(h)} is not { phase, milestones: ["M<n>", ...] } or "not recorded"`);
  }
  if (!Number.isInteger(e.order)) v.push('order is not an int');
  if (!Number.isInteger(e.rank)) v.push('rank is not an int');
  return v;
}

// The rank keys (J4 `rank`): a phase held up first; then more milestones; then gates and stop cards;
// then the earliest due_at; then id. An entry whose holds_up is "not recorded" holds up no phase and no
// milestone (d3-README open point d3-4).
export function rankKey(e) {
  const h = e.holds_up === NR ? { phase: null, milestones: [] } : e.holds_up;
  const gateOrStop = e.kind === 'gate' || e.name === 'Stop card';
  return [h.phase ? 0 : 1, -h.milestones.length, gateOrStop ? 0 : 1, instant(e.due_at), e.id];
}
export function byRankKeys(a, b) {
  const ka = rankKey(a), kb = rankKey(b);
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] < kb[i]) return -1;
    if (ka[i] > kb[i]) return 1;
  }
  return a.project < b.project ? -1 : a.project > b.project ? 1 : 0;
}

export function waitingOf(caseData) {
  const r = runD3(caseData);
  if (!Array.isArray(r.waiting)) throw new Error(`case ${caseData.case}: result.waiting is not a list (J4: "One list")`);
  const errs = r.waiting.flatMap((e, i) => entryFormErrors(e).map((m) => `waiting[${i}] (${e && e.id}): ${m}`));
  if (errs.length) throw new Error(`case ${caseData.case}: entries out of J4's form (line 421):\n  ${errs.slice(0, 40).join('\n  ')}`);
  return r;
}
export function sameProject(a, b) {
  return a === b || String(a).split('/').pop() === String(b).split('/').pop();
}

// ---------- J5's run-log lines (line 422) ----------
export function lineFormErrors(l) {
  const v = [];
  if (!l || typeof l !== 'object') return ['not an object'];
  if (!isStr(l.run)) v.push('no "run" (J5: every line a run writes carries "run")');
  if (!isTime(l.at)) v.push(`at ${JSON.stringify(l.at)} is not RFC 3339`);
  if (!isStr(l.project)) v.push('no "project"');
  if ('read' in l) {
    if (l.read === true) {
      if (!('from_run' in l) || !(l.from_run === null || isStr(l.from_run))) v.push('a `read: true` line has no from_run (a run id or null)');
      if (!Array.isArray(l.notified) || !l.notified.every((n) => n && isStr(n.id) && isTime(n.changed_at))) v.push('a `read: true` line\'s notified is not [ { id, changed_at } ]');
    } else if (l.read === false) {
      if ('notified' in l) v.push('a `read: false` line carries a notified set (J5: "with no set")');
    } else v.push('read is neither true nor false');
  } else {
    if (!isStr(l.id)) v.push('a notice line has no id');
    if (!isTime(l.changed_at)) v.push('a notice line has no changed_at (J5)');
  }
  return v;
}

// ---------- weeks (J9: "the ISO week, Monday to Sunday on AC6's clock (Chicago time)") ----------
// Chicago's offset at an instant: -5 h from the second Sunday of March 08:00 UTC to the first Sunday of
// November 07:00 UTC, else -6 h (the US rule since 2007).
function nthSunday(y, m, n) { const d = new Date(Date.UTC(y, m, 1)); const first = (7 - d.getUTCDay()) % 7 + 1; return first + 7 * (n - 1); }
export function chicagoOffsetMin(ms) {
  const y = new Date(ms).getUTCFullYear();
  const start = Date.UTC(y, 2, nthSunday(y, 2, 2), 8);
  const end = Date.UTC(y, 10, nthSunday(y, 10, 1), 7);
  return ms >= start && ms < end ? -300 : -360;
}
export function isoWeekChicago(ms) {
  const local = new Date(ms + chicagoOffsetMin(ms) * 60000);
  const d = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const y = d.getUTCFullYear();
  const w = Math.ceil(((d - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}
export function lastCompleteWeek(ms) {
  // the week before the one holding ms: step back 7 days
  return isoWeekChicago(ms - 7 * 86400000);
}

// ---------- AC41's count, on the one AC41 case (also J9's reading side) ----------
export function unseen() {
  const c = loadCases('d3-ac41')[0];
  if (!c) throw new Error('cases/d3-ac41 holds no case');
  const r = runD3(c.data);
  for (const f of ['misses', 'banner', 'handovers', 'covered', 'missing_weeks', 'repeats']) {
    if (!Array.isArray(r[f])) throw new Error(`case ${c.data.case}: result.${f} is not a list (d3-README.md, kind unseen-count)`);
  }
  return r;
}
