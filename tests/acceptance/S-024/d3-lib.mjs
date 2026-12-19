// S-024: a copy of tests/acceptance/S-020/d3-lib.mjs (locked, unchanged) with only the lines specs/S-024.md item 8
// (:148-154) changes: S-020's :294, `projectAt`'s `return`, where `commits: []` becomes the moment's first-parent adding
// commits and `not_got` becomes `[]`; and one helper, `addingCommits`, added directly after `projectAt`, which builds
// that list from the clone. `runs` stays `[]` and `DIRS` is unchanged, so a moment holds no status file (README.md).
// S-024's hooks (s024-hooks.mjs) send every import that resolves to tests/acceptance/S-020/d3-lib.mjs here, so one
// module instance serves the run. The lines below the next one are S-020's file, line for line, but for those
// (s024-ledger.test.mjs).
// ---- tests/acceptance/S-020/d3-lib.mjs ----
// S-020: a copy of tests/acceptance/S-018/d3-lib.mjs (locked, unchanged) with only the lines specs/S-020.md:778
// and :781 change: :72 (`J4_KINDS`, six -> nine), :73-77 (`J4_NAMES`, adding "Hold card", "Merge by hand", "Merge
// conflict" and "Card file not found"), :80-87 (`ID_RULE`, adding `ci-hold-<12 hex>`, `<item>-merge-by-hand|conflict`
// and `status:<item>`), :94-96 (`entryFormErrors`, failing any kind outside the nine, and a merge card named for its
// step), and :207-216 (`unseen()`, moved with AC41's count). Its imports of s018-lib.mjs (:13) and d3-trap.mjs (:16)
// name S-018's files, which stand (:803). S-018's standing test files import this copy in place of their own
// (s020-hooks.mjs). The lines below the next one are S-018's file, line for line, but for those (s020-ledger.test.mjs).
// ---- tests/acceptance/S-018/d3-lib.mjs ----
// S-018 locked checks, part 3 (D3; M8, and all deliverables): shared helpers. Check author, written from
// specs/S-018.md (frozen 2026-12-03) before any work exists. Stdlib only. Not a test file.
//
// Part 3 extends part 1's adapter contract (README.md, "The adapter contract") and never changes it: the
// same adapter, tests/desk/S-018/adapter.mjs, run the same way, on new case kinds that d3-README.md
// fixes. Part 1's s018-lib.mjs is used unchanged; this file only adds to it.
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, HERE, ADAPTER, NotYet, RFC3339, NR, instant, loadCases } from '../S-018/s018-lib.mjs';

export { ROOT, HERE, ADAPTER, NotYet, RFC3339, NR, instant, loadCases };
const TRAP = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../S-018/d3-trap.mjs')).href;

let scratch;
function scratchDir() {
  if (!scratch) scratch = fs.mkdtempSync(path.join(os.tmpdir(), 's018-d3-'));
  return scratch;
}
const cache = new Map();

// Runs one case through the adapter, as part 1's runCase does, with two additions: the network is refused
// (d3-trap.mjs), and any attempt fails the case (AC21, AC38); `shiftMs` runs it at another clock time
// (AC40). Throws NotYet while the adapter is absent.
export function runD3(caseData, { shiftMs = 0, root = ROOT, adapter = ADAPTER, fresh = false } = {}) {
  const body = JSON.stringify(caseData);
  // The whole body is hashed, so two different cases never share a cached result; `fresh` reruns the
  // adapter even for the same body (a second run on the same records, round 1's C3-L).
  const key = `${root}|${adapter}|${shiftMs}|${crypto.createHash('sha256').update(body).digest('hex')}`;
  if (!fresh && cache.has(key)) return cache.get(key);
  const abs = path.isAbsolute(adapter) ? adapter : path.join(root, adapter);
  if (!fs.existsSync(abs)) {
    throw new NotYet(`does not exist yet: the S-018 adapter ${adapter} is not there yet (README, "The adapter contract"; d3-README.md)`);
  }
  const dir = fs.mkdtempSync(path.join(scratchDir(), 'run-'));
  const cf = path.join(dir, 'case.json');
  const of = path.join(dir, 'out.json');
  const nl = path.join(dir, 'net.log');
  fs.writeFileSync(cf, body);
  const dead = 'http://127.0.0.1:9';
  const env = { ...process.env, S018_D3_NETLOG: nl, S018_D3_CLOCK_SHIFT_MS: String(shiftMs),
    HTTPS_PROXY: dead, HTTP_PROXY: dead, ALL_PROXY: dead, https_proxy: dead, http_proxy: dead, all_proxy: dead, NO_PROXY: '', no_proxy: '',
    GIT_ALLOW_PROTOCOL: 'file', GIT_TERMINAL_PROMPT: '0' };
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
  if (!fresh) cache.set(key, out.result);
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
export const J4_KINDS = ['card', 'question', 'gate', 'pull request', 'deploy', 'handover', 'hold', 'merge', 'missing card'];
export const J4_NAMES = {
  card: ['Stop card', 'Readiness card', 'Failure card'],
  gate: ['Design gate', 'Build gate', 'Launch gate'],
  question: ['Question'], 'pull request': ['Pull request'], deploy: ['Deploy'], handover: ['Start the next session'],
  hold: ['Hold card'], merge: ['Merge by hand', 'Merge conflict'], 'missing card': ['Card file not found'],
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
  // S-019's three (J4's id rule, specs/S-020.md:708): a hold card's file name in queue/; a merge card's file name;
  // a missing card the read model's own key for it, `status:<item>`.
  hold: /^ci-hold-[0-9a-f]{12}$/,
  merge: /^[A-Z]-\d+-merge-(by-hand|conflict)$/,
  'missing card': /^status:[A-Z]-\d+$/,
};
export const CARD_NAME = { stop: 'Stop card', 'dor-fail': 'Readiness card', failure: 'Failure card', dor: 'Design gate', criteria: 'Build gate', launch: 'Launch gate' };

export function entryFormErrors(e) {
  const v = [];
  if (!e || typeof e !== 'object' || Array.isArray(e)) return ['not an object'];
  for (const f of ['id', 'project', 'kind', 'name', 'title', 'due_at', 'changed_at', 'open_key', 'holds_up', 'order', 'rank']) if (!(f in e)) v.push(`missing field "${f}"`);
  if (!J4_KINDS.includes(e.kind)) v.push(`kind ${JSON.stringify(e.kind)} is not one of J4's nine (${J4_KINDS.join(', ')})`);
  else {
    if (!J4_NAMES[e.kind].includes(e.name)) v.push(`name ${JSON.stringify(e.name)} is not J4's name for kind ${e.kind} (${J4_NAMES[e.kind].join(', ')})`);
    const mg = /-merge-(by-hand|conflict)$/.exec(e.id || '');
    if (e.kind === 'merge' && mg && e.name !== (mg[1] === 'by-hand' ? 'Merge by hand' : 'Merge conflict')) v.push(`name ${JSON.stringify(e.name)} is not J4's name for a merge card's step \`${mg[1]}\` ("Merge by hand" or "Merge conflict" by the card's step)`);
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

export function waitingOf(caseData, opts = {}) {
  const r = runD3(caseData, opts);
  if (!Array.isArray(r.waiting)) throw new Error(`case ${caseData.case}: result.waiting is not a list (J4: "One list")`);
  const errs = r.waiting.flatMap((e, i) => entryFormErrors(e).map((m) => `waiting[${i}] (${e && e.id}): ${m}`));
  if (errs.length) throw new Error(`case ${caseData.case}: entries out of J4's form (line 421):\n  ${errs.slice(0, 40).join('\n  ')}`);
  return r;
}
// AC40 "checks every field" (line 236; round 1's C3-K): a wait's `start.record` and `end.record` must name the
// record its time comes from. A case gives, per wait, the forms that record may take (`start_record`,
// `end_record`: a path with its short sha, a pull request's number, a deployment's id); the record must hold one.
export function recordErrors(w, x) {
  const v = [];
  const has = (rec, alts) => typeof rec === 'string' && alts.some((a) => rec.toLowerCase().includes(String(a).toLowerCase()));
  if (!x.start_record) v.push(`${x.id}: the case gives no start_record (case fault)`);
  else if (w.start && !has(w.start.record, x.start_record)) v.push(`${x.id}: start.record ${JSON.stringify(w.start.record)} names none of ${x.start_record.join(', ')}`);
  if (x.end_record && w.end && w.end !== 'still open' && !has(w.end.record, x.end_record)) v.push(`${x.id}: end.record ${JSON.stringify(w.end.record)} names none of ${x.end_record.join(', ')}`);
  return v;
}

// J4 `holds_up` compared as a value: the phase, and the milestones as a set.
export function holdsUpEqual(got, want) {
  if (want === NR || got === NR) return got === want;
  if (!got || typeof got !== 'object' || !Array.isArray(got.milestones)) return false;
  return (got.phase ?? null) === (want.phase ?? null) && JSON.stringify([...got.milestones].sort()) === JSON.stringify([...want.milestones].sort());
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

// ---------- AC41's count: moved with the weekly count to its own spec (specs/S-020.md:781; L-0073) ----------
// S-020 keeps the name only so that S-018's d3-j9-device-log.test.mjs:10, whose `unseen` import moves with the count,
// still loads; the four tests that called it (:109-126) are not run for S-020 (s020-supersede.mjs).
export function unseen() {
  throw new Error('moved: AC41\'s count is the weekly count\'s own spec (L-0073; specs/S-020.md:781); no check S-020 runs reads it');
}

// ---- AC40's pull-request rule by the desk's own list (round 1's C3-D) ----
// AC40 (line 229): "A pull request that needs the owner is one that the desk's card-making code would have put on
// its waiting list (J4) at any moment while it was open, judged on the records as they stood at that moment".
// The rule the code uses is in src/ (open point d3-7), so the check asks the code itself: `prSpells` gives a
// pull request's spells from GitHub's objects, `prMoments` the moments tried in each, and `projectAt` the
// project's records as they stood at a moment (main's files at the last first-parent commit at or before it,
// and each pull request as it then stood), for the adapter's `waiting-list` kind.
export function prSpells(pr, events) {
  const evs = (events || []).filter((e) => ['ready_for_review', 'convert_to_draft', 'merged', 'closed', 'reopened'].includes(e.event))
    .map((e) => ({ e: e.event, t: instant(e.created_at) }));
  // A pull request's own merged_at or closed_at ends its spell when no event says so.
  if (!evs.some((x) => x.e === 'merged' || x.e === 'closed')) {
    if (pr.merged_at) evs.push({ e: 'merged', t: instant(pr.merged_at) });
    else if (pr.closed_at) evs.push({ e: 'closed', t: instant(pr.closed_at) });
  }
  evs.sort((a, b) => a.t - b.t);
  const firstDraftEv = evs.find((x) => x.e === 'ready_for_review' || x.e === 'convert_to_draft');
  let draft = firstDraftEv ? firstDraftEv.e === 'ready_for_review' : !!pr.draft;
  const spells = [];
  let cur = draft ? null : { start: instant(pr.created_at), events: [] };
  for (const x of evs) {
    if (x.e === 'ready_for_review' && !cur) cur = { start: x.t, events: [] };
    else if ((x.e === 'convert_to_draft' || x.e === 'merged' || x.e === 'closed') && cur) { cur.end = x.t; spells.push(cur); cur = null; }
    else if (cur) cur.events.push(x.t);
  }
  if (cur) { cur.end = null; spells.push(cur); }
  return spells;
}
export function prMoments(spell, windowEnd) {
  const end = spell.end === null ? instant(windowEnd) : spell.end;
  const ms = new Set([spell.start, ...spell.events.filter((t) => t > spell.start && t < end), end - 1000, Math.floor((spell.start + end) / 2)]);
  return [...ms].filter((t) => t >= spell.start && t < end).sort((a, b) => a - b);
}
const DIRS = ['queue', 'questions', 'decisions', 'dispatch-log', 'specs', 'docs/projects', 'docs/gates', 'sessions'];
const AT = new Map();
export function projectAt(cloneDir, repo, tip, t, gh) {
  const iso = new Date(t).toISOString().replace('.000Z', 'Z');
  const git = (args, input) => {
    const r = spawnSync('git', ['-C', cloneDir, ...args], { encoding: 'utf8', input, maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} in ${cloneDir}: ${r.stderr}`);
    return r.stdout;
  };
  const main = git(['rev-list', '--first-parent', '-1', `--before=${iso}`, tip]).trim();
  if (!main) throw new Error(`${repo}: no main-line commit at or before ${iso}`);
  let files = AT.get(`${cloneDir}|${main}`);
  if (!files) {
    const names = git(['ls-tree', '-r', '--name-only', main, '--', ...DIRS]).split('\n').filter((f) => f && f !== 'specs/S-001.md');
    files = {};
    for (const f of names) files[f] = git(['show', `${main}:${f}`]);
    AT.set(`${cloneDir}|${main}`, files);
  }
  const pulls = [];
  const pull_events = {};
  for (const pr of gh.pulls || []) {
    if (instant(pr.created_at) > t) continue;
    const evs = ((gh.pull_events || {})[String(pr.number)] || []).filter((e) => instant(e.created_at) <= t);
    const sp = prSpells(pr, (gh.pull_events || {})[String(pr.number)]);
    const inSpell = sp.some((s) => s.start <= t && (s.end === null || t < s.end));
    const merged = pr.merged_at && instant(pr.merged_at) <= t;
    const closed = pr.closed_at && instant(pr.closed_at) <= t;
    pulls.push({ ...pr, state: closed || merged ? 'closed' : 'open', draft: !inSpell && !(closed || merged), merged: !!merged,
      merged_at: merged ? pr.merged_at : null, closed_at: closed ? pr.closed_at : null, updated_at: iso });
    pull_events[String(pr.number)] = evs;
  }
  return { project: repo, main, files, commits: addingCommits(cloneDir, main, files), branches: [], branch_commits: {}, pulls, pull_commits: {}, reviews: {}, runs: [], approvals: {}, statuses: {}, deployments: [], deployment_statuses: {}, not_got: [], pull_events };
}
// ---- S-024 (specs/S-024.md:151): the moment's adding commits ----
// For each file of the moment's `files` under queue/ and questions/, and each decisions/**/*-notes.md, the first
// first-parent commit at or before the moment's `main` that adds it (`git log --first-parent --diff-filter=A <main> --
// <path>`, last line; taken here for every path in one `git log`, the diff of a merge against its first parent, with
// rename detection off so that a file brought in under a new name counts as added). Each is a commit object in S-018's
// form, built from git: `sha`, `commit.author` and `commit.committer` with name, e-mail (a personal address reads
// `redacted@invalid`) and date (RFC 3339, UTC), `commit.message`, `parents`, and `files` naming each such path it adds,
// `added`. A commit adding several of these files is one object naming each. Kept per clone and main.
const ADDING = new Map();
export function addingCommits(cloneDir, main, files) {
  const key = `${cloneDir}|${main}`;
  if (ADDING.has(key)) return JSON.parse(ADDING.get(key));
  const git = (args) => {
    const r = spawnSync('git', ['-C', cloneDir, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} in ${cloneDir}: ${r.stderr}`);
    return r.stdout;
  };
  const want = Object.keys(files).filter((f) => /^(queue|questions)\//.test(f) || /^decisions\/.+-notes\.md$/.test(f));
  const first = new Map();
  if (want.length) {
    const log = git(['log', '--first-parent', '--diff-merges=first-parent', '--no-renames', '--diff-filter=A', '--name-only', '--format=%x00%H', main, '--', 'queue', 'questions', 'decisions']);
    for (const block of log.split('\0').slice(1)) {
      const [sha, ...names] = block.split('\n');
      for (const n of names) if (n) first.set(n, sha.trim());
    }
  }
  const byCommit = new Map();
  for (const f of want) {
    const sha = first.get(f);
    if (!sha) throw new Error(`${f} is in the tree at ${main} in ${cloneDir}, but no first-parent commit adds it`);
    if (!byCommit.has(sha)) byCommit.set(sha, []);
    byCommit.get(sha).push(f);
  }
  const out = [];
  if (byCommit.size) {
    const shown = git(['show', '-s', '--format=%x01%H%x00%P%x00%an%x00%ae%x00%aI%x00%cn%x00%ce%x00%cI%x00%B', ...byCommit.keys()]);
    const utc = (s) => new Date(s).toISOString().replace('.000Z', 'Z');
    const mail = (e) => (/@agents\.invalid$|noreply\.github\.com$|^noreply@github\.com$/.test(e) ? e : 'redacted@invalid');
    for (const rec of shown.split('\x01').slice(1)) {
      const [sha, parents, an, ae, ad, cn, ce, cd, ...msg] = rec.split('\0');
      out.push({
        sha,
        commit: { author: { name: an, email: mail(ae), date: utc(ad) }, committer: { name: cn, email: mail(ce), date: utc(cd) }, message: msg.join('\0').replace(/\s+$/, '') },
        parents: parents.trim() ? parents.trim().split(' ').map((p) => ({ sha: p })) : [],
        files: byCommit.get(sha).map((filename) => ({ filename, status: 'added' })),
      });
    }
  }
  ADDING.set(key, JSON.stringify(out));
  return out;
}
