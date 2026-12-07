// The reader of each project's own record files (spec S-020, J1 (i) to (xx); AC1 to AC8). Pure: it reads
// only the files and commits a read got, as the `read` case gives them, and fetches nothing.
//
// Read here, with the J1 rule each follows (specs/S-020.md:551-705):
//  - cards and their rulings (queue/<item>-<gate>-<n>.md, decisions/<item>/<gate>-<n>.md): J1's gate,
//    decision and stop kinds (:554 "gate:", "decision:", "stop:"), one event per card at the S-009 rule's
//    pick of its dispatch-log `card` lines (the earliest, :701); an open card waits on the owner (J2, AC8);
//  - rulings with no card (xvi) and answer records in decisions/questions/ told by their names (xii, xix);
//  - "Who decided" (:413-421): (a) Yours; (b) By proxy for a `Proxy:` line committed after the main-line
//    commit that put the recorded mark in force; (c) a gate always Yours; (d) a ledger ruling in a
//    project with no decisions/ folder, by its `decided_by:`;
//  - the dispatch log's outcome lines (iv) and (viii), and a step started with no ending record, running
//    for 2 hours and stalled after (AC8);
//  - verdict files: a pull request's (i), a spec's plan.md (ii), a Critic's view of a gate case (vi);
//  - research (xv): a question file, its memo and its source check.
// The review rounds read by their own words ((iii), (v), (ix), (xi), (xiii), (xiv)) are reviewrounds.js's.
// Not read yet (returned as undone): table rule (x)'s main-line commits and (xvii), (xx)(e)'s stated rounds.

import {
  NR, ms, repoName, first, list, map, makeEvent, commitIndex, commitInfo, writtenBy, fileSource, itemOfPath,
  specPiece, specMilestones, roleOf, OWNER, isOwnerName, rosterRole,
} from './eventbase.js';
import { stateWord } from './states.js';
import { rounds } from './reviewrounds.js';
import { T11_TAKEN } from './events.js';

/** AC8: an agent step with no ending record for more than this long shows `stalled` (decisions/P-005/stop-4.md, answer 2). */
export const STALL_MS = 2 * 60 * 60 * 1000;

/** Roles in a dispatch line that are no agent: their steps never stall (AC8). */
const NOT_AGENTS = new Set(['checks', 'owner']);

const GATE_KINDS = { dor: 'gate', criteria: 'gate', launch: 'gate', 'dor-fail': 'decision', failure: 'decision', stop: 'stop' };
const GATE_WORDS = { proceed: 'A gate passed: proceed', build: 'A gate passed: proceed', hold: 'A gate held', recycle: 'A gate recycled', kill: 'A gate killed' };

const lines = (t) => String(t || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');

/** The two marks "Who decided" reads on a decision record's line 2, and nothing after them (:413). */
function line2Mark(text) {
  const l = lines(text)[1] || '';
  if (/^Proxy:/.test(l)) return 'proxy';
  if (/^Recorded:/.test(l)) return 'recorded';
  return null;
}

/**
 * The verdict of a verdict file, as governance/checks/review_check.py `parse_verdict` reads it (J1 :554):
 * one leading byte-order mark dropped; the deciding line is the first that, after leading whitespace and
 * format (Cf) characters, starts `Verdict:`; it must read exactly `Verdict: PASS` or `Verdict: FAIL`
 * (trailing spaces or tabs allowed); a line holding `Verdict:` anywhere but at its start makes the file
 * malformed. Returns { verdict: 'PASS'|'FAIL'|null, line: <1-based>|null }.
 */
export function deciding(text) {
  const L = lines(text);
  let found = null;
  for (let i = 0; i < L.length; i += 1) {
    const s = L[i].replace(/^[\s\p{Cf}]+/u, '');
    if (s.startsWith('Verdict:')) {
      if (found === null) found = i;
    } else if (L[i].includes('Verdict:')) {
      return { verdict: null, line: null, malformed: true };
    }
  }
  if (found === null) return { verdict: null, line: null };
  const m = /^Verdict: (PASS|FAIL)[ \t]*$/.exec(L[found].replace(/^[\s\p{Cf}]+/u, ''));
  return { verdict: m ? m[1] : null, line: found + 1 };
}

const verdictState = (v) => (v === 'PASS' ? 'passed' : v === 'FAIL' ? 'failed' : 'unknown');

/** The dispatch log's lines, each with its file and line number, in log order. */
function readLog(files) {
  const out = [];
  for (const path of Object.keys(files).filter((k) => /^dispatch-log\/\d{4}-\d{2}\.jsonl$/.test(k)).sort()) {
    lines(files[path]).forEach((raw, i) => {
      if (!raw.trim()) return;
      let o;
      try { o = JSON.parse(raw); } catch { return; }
      if (o && typeof o === 'object') out.push({ ...o, _path: path, _line: i + 1 });
    });
  }
  return out;
}

/**
 * The uptake of the recorded mark ("Who decided" (b), specs/S-020.md:415; tests/acceptance/S-018/README.md:144,
 * open point 12): the one main-line commit that adds a docs/LEDGER.md entry naming model S-042 together with
 * governance/OPERATING_MODEL_VERSION reading 3.9.0 or later at that commit. Its index on the first-parent
 * line (oldest first), or null while the desk cannot read such a record there ((a) applies).
 *
 * A read holds a commit's changed paths but not its diff (README:46), and the files only as main holds
 * them. So the version at a commit is known only from the last main-line commit that changed the version
 * file (main's version is what it set); that commit is the uptake when the version reads 3.9.0 or later,
 * it also changed docs/LEDGER.md, and main's ledger holds an entry naming S-042. Any other commit touching
 * both files (an earlier model sync) is never the uptake; where the last version change did not touch the
 * ledger, the uptake cannot be read and (a) applies.
 */
function uptakeIndex(p, idx) {
  const files = map(p.files);
  const ledger = files['docs/LEDGER.md'];
  const version = files['governance/OPERATING_MODEL_VERSION'];
  if (typeof ledger !== 'string' || typeof version !== 'string') return null;
  const v = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  if (!v || Number(v[1]) * 1000 + Number(v[2]) < 3009) return null;
  if (!ledgerEntries(ledger).some((e) => /\bS-042\b/.test(e.text))) return null;
  const touches = (c, f) => list(c.files).some((x) => x && x.filename === f);
  let last = -1;
  idx.mainLine.forEach((c, i) => { if (touches(c, 'governance/OPERATING_MODEL_VERSION')) last = i; });
  if (last < 0 || !touches(idx.mainLine[last], 'docs/LEDGER.md')) return null;
  return last;
}

/** A ledger's entries: { id, title, line, text, fields }. */
function ledgerEntries(text) {
  const out = [];
  let cur = null;
  lines(text).forEach((line, i) => {
    const h = /^##\s+(L-\d+)\b/.exec(line);
    if (h) { cur = { id: h[1], title: line.replace(/^##\s+/, ''), line: i + 1, text: line, fields: {} }; out.push(cur); return; }
    if (!cur) return;
    cur.text += `\n${line}`;
    const f = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (f && !(f[1] in cur.fields)) cur.fields[f[1]] = f[2];
  });
  return out;
}

/** "Who decided" (:413-421) for a decision record at `path`: { who, on_behalf_of, mark }. */
function whoDecided(p, idx, path, { gate = false, uptake = null } = {}) {
  const yours = { who: OWNER, on_behalf_of: null, mark: 'Yours' };
  if (gate) return yours; // (c): a gate is never answered by proxy
  if (uptake === null) return yours; // (a): until the desk can read the uptake record
  if (line2Mark(map(p.files)[path]) !== 'proxy') return yours;
  const at = idx.mainLineIndex(path);
  if (at === null || at <= uptake) return yours; // committed at or before the commit that put the mark in force
  const added = writtenBy(idx.addedBy(path));
  if (!added.author || isOwnerName(added.author)) return yours;
  return { who: roleOf(added.author), on_behalf_of: OWNER, mark: 'By proxy' };
}

/** The T11 outcome of a verdict file: the `Outcome:` line after its `Verdict:` line, on a record made after the project took the form. */
function verdictOutcome(p, text, line, added) {
  if (!line) return NR;
  const taken = T11_TAKEN[repoName(p.project)];
  if (!taken || !added || !(ms(commitInfo(added).committerDate) >= ms(taken))) return NR;
  const m = /^Outcome:[ \t]*(.+?)\s*$/.exec(lines(text)[line] || '');
  return m ? m[1] : NR;
}

export function readRecordEvents(input, options = {}) {
  const out = [];
  for (const p of (input && input.projects) || []) out.push(...readProjectRecords(p, input, options));
  return out;
}

function readProjectRecords(p, input, options) {
  const repo = p.project; // J1's `project`: the repository as the read names it (`<owner>/<repo>`)
  const files = map(p.files);
  const paths = Object.keys(files).sort();
  const idx = commitIndex(p);
  const log = readLog(files);
  const now = first(input && input.now, options.now);
  const uptake = uptakeIndex(p, idx);
  const out = [];
  const make = (o) => makeEvent(repo, o);
  const src = (path, line) => fileSource(p, path, line);
  const logSrc = (l) => src(l._path, l._line);

  // ---------- cards and their rulings (J1 :554 gate, decision, stop; :701 two card lines; AC8, J2) ----------
  const cardLines = log.filter((l) => l.action === 'card' && l.item && l.gate && l.card !== undefined);
  const cardLineOf = (item, gate, n) => cardLines.filter((l) => l.item === item && l.gate === gate && String(l.card) === String(n))
    .sort((a, b) => (ms(a.time) - ms(b.time)) || (a._path < b._path ? -1 : a._path > b._path ? 1 : a._line - b._line))[0] || null;
  const cards = new Map(); // ruling path -> card
  for (const path of paths) {
    const m = /^queue\/([PQ]-\d{3})-([a-z-]+?)-(\d+)\.md$/.exec(path);
    if (!m) continue;
    const head = /^item:\s*(\S+)\s+kind:\s*\S+\s+gate:\s*(\S+)\s+card:\s*(\d+)/m.exec(files[path]);
    const item = head ? head[1] : m[1];
    const gate = head ? head[2] : m[2];
    const n = head ? head[3] : m[3];
    const kind = GATE_KINDS[gate];
    if (!kind) continue;
    const ruling = `decisions/${item}/${gate}-${n}.md`;
    cards.set(ruling, { path, item, gate, n, kind });
    const line = cardLineOf(item, gate, n);
    const cardAdded = writtenBy(idx.addedBy(path));
    const title = (lines(files[path])[0] || '').replace(/^#\s*/, '');
    const ruled = typeof files[ruling] === 'string' && /^Decision:/.test(files[ruling]);
    if (ruled) {
      const word = (/^Decision:\s*(\S+)/.exec(files[ruling]) || [])[1] || '';
      const w = writtenBy(idx.addedBy(ruling));
      const d = whoDecided(p, idx, ruling, { gate: kind === 'gate', uptake });
      out.push(make({
        kind, sourceId: path, source: src(ruling), title,
        state: 'done', word: kind === 'gate' && GATE_WORDS[word] ? GATE_WORDS[word] : stateWord('done'),
        who: d.who, on_behalf_of: d.on_behalf_of, writer: w.writer,
        occurred_at: w.occurred_at, recorded_at: w.recorded_at,
        piece: item, session: w.session,
        links: [src(path), ...(line ? [logSrc(line)] : [])],
      }));
    } else {
      // An open card waits on the owner (J4, J1 (xvi)): `waiting on you`, never failed or stalled (AC8).
      out.push(make({
        kind, sourceId: path, source: src(path), title,
        state: 'waiting on you', word: stateWord('waiting on you'), waits_on_owner: true,
        who: NR, writer: cardAdded.writer,
        recorded_at: first(line && line.time, cardAdded.recorded_at),
        piece: item,
        links: line ? [logSrc(line)] : [],
      }));
    }
  }

  // ---------- rulings with no card (xvi) ----------
  for (const path of paths) {
    const m = /^decisions\/([PQ]-\d{3})\/([^/]+)\.md$/.exec(path);
    if (!m || cards.has(path) || !/^Decision:/.test(files[path])) continue;
    const w = writtenBy(idx.addedBy(path));
    const d = whoDecided(p, idx, path, { uptake });
    out.push(make({
      kind: 'decision', sourceId: path, source: src(path), title: lines(files[path])[0],
      state: 'done', word: stateWord('done'),
      who: d.who, on_behalf_of: d.on_behalf_of, writer: w.writer,
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, piece: m[1], session: w.session,
    }));
  }

  // ---------- answer records told by their names (xii, xix) ----------
  const caseRuledOn = new Map(); // gate case path -> event id of the graduation ruling that names it (vi)
  for (const path of paths) {
    const m = /^decisions\/questions\/([^/]+)\.md$/.exec(path);
    if (!m || /-notes$/.test(m[1])) continue;
    const text = files[path];
    if (!/^(Ruling|Decision):/.test(text)) continue;
    const name = m[1];
    const item = (/^([PQ]-\d{3})-/.exec(name) || [])[1] || null;
    const parts = name.split('-');
    let kind = 'decision';
    let gateWord = null;
    if (/^Ruling:/.test(text) && /-(design|build|launch)-gate(-\d+)?$/.test(name)) kind = 'gate';
    else if (/^Ruling:/.test(text) && (parts.includes('stop') || /-third-fail$/.test(name))) kind = 'stop';
    if (kind === 'gate' && /\bproceed\b/i.test(lines(text)[0])) gateWord = GATE_WORDS.proceed;
    const w = writtenBy(idx.addedBy(path));
    const d = whoDecided(p, idx, path, { gate: kind === 'gate', uptake });
    const ev = make({
      kind, sourceId: path, source: src(path), title: lines(text)[0],
      state: 'done', word: gateWord || stateWord('done'),
      who: d.who, on_behalf_of: d.on_behalf_of, writer: w.writer,
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, piece: item, session: w.session,
      milestones: milestonesLine(text),
    });
    out.push(ev);
    if (/-graduation$/.test(name)) {
      const c = /^Case ruled on:\s*(\S+)/m.exec(text);
      if (c) caseRuledOn.set(c[1].replace(/[.,;]$/, ''), ev.id);
    }
  }

  // ---------- ledger rulings in a project that keeps no answer records ("Who decided" (d); J1 (xx)(f)) ----------
  if (typeof files['docs/LEDGER.md'] === 'string' && !paths.some((k) => k.startsWith('decisions/'))) {
    out.push(...ledgerRulings(p, idx, files['docs/LEDGER.md'], make, src));
  }
  if (!paths.some((k) => k.startsWith('decisions/'))) out.push(...ownerWordsEvents(p, idx, files, paths, make, src, uptake));

  // ---------- the dispatch log (iv), (viii), AC8 ----------
  out.push(...logEvents(p, idx, log, files, now, make, logSrc, src));

  // ---------- verdict files (i), (ii), (vi) ----------
  out.push(...verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, out));

  // ---------- research (xv) ----------
  out.push(...researchEvents(p, idx, files, paths, log, make, src));

  return out;
}

/**
 * J1 (xx)(f), specs/S-020.md:579, and "Who decided" (:413): in a project that keeps no answer records (no
 * decisions/ folder), each file holding the owner's words in a review folder is a decision record and a
 * `decision` event of :165, "Your ruling is recorded": the owner's answer to a filed question
 * (`_owner-answer-q<nnn>.md`, PO-F04), the owner's answers collected (`_owner-answers[-<date>].md`,
 * PO-F05), the owner's choice at a stop (`_owner-answer-<topic>.md`, PO-F06) and the owner's instruction
 * (`_owner-instruction-<date>.md`, PO-F07). `who` by "Who decided" (its line 2 read only for the marks);
 * writer and time its adding commit's; two files byte for byte the same are one record (J1 (xi)).
 */
function ownerWordsEvents(p, idx, files, paths, make, src, uptake) {
  const out = [];
  const seen = new Set();
  for (const path of paths) {
    const m = /^reviews\/([^/]+)\/_owner-(answer-[\w-]+|answers(?:-[\w-]+)?|instruction-[\w-]+)\.md$/.exec(path);
    if (!m) continue;
    const text = files[path];
    if (seen.has(text)) continue;
    seen.add(text);
    const w = writtenBy(idx.addedBy(path));
    const d = whoDecided(p, idx, path, { uptake });
    const spec = /^S-\d{3}$/.test(m[1]) ? m[1] : null;
    const q = /^answer-q(\d{3})$/.exec(m[2]);
    out.push(make({
      kind: 'decision', sourceId: path, source: src(path), title: firstHeading(text) || NR,
      state: 'done', word: stateWord('done'),
      who: d.who, on_behalf_of: d.on_behalf_of, writer: w.writer,
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, session: w.session,
      piece: (spec && specPiece(p, spec)) || NR,
      links: q ? paths.filter((k) => new RegExp(`^questions/Q-${q[1]}-[^/]+\\.md$`).test(k)).map((k) => src(k)) : [],
    }));
  }
  return out;
}

function milestonesLine(text) {
  const m = /^Milestone:[ \t]*(.+?)\s*$/m.exec(String(text || ''));
  if (!m) return NR;
  const l = m[1].split(',').map((x) => x.trim()).filter(Boolean);
  return l.length ? l : NR;
}

// ---------- the ledger ----------
const dayOf = (t) => (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(0, 10) : null);

/**
 * The main-line commit that added a ledger entry (J1 (xx)(f), specs/S-020.md:579), as far as a read can
 * tell it: a read holds each commit's changed paths but not its diff (tests/acceptance/S-018/README.md:46).
 * The entry's adding commit is (1) the one main-line commit changing docs/LEDGER.md on the entry's `date:`
 * whose message names the entry's id; else (2) the commit that added docs/LEDGER.md itself, where the
 * entry's date is on or before that commit's day and no other main-line commit changed the ledger by then
 * (the entry was in the file's first form). Otherwise none: its writer and time are `not recorded` (AC1),
 * never the ledger's latest change.
 */
function ledgerAdder(idx, entry) {
  const touching = idx.mainLine.filter((c) => list(c.files).some((x) => x && x.filename === 'docs/LEDGER.md'));
  const date = dayOf(entry.fields.date);
  if (!date) return null;
  const re = new RegExp(`(?<![A-Za-z0-9-])${entry.id}(?![0-9])`);
  const named = touching.filter((c) => dayOf(commitInfo(c).committerDate) === date && re.test(commitInfo(c).message));
  if (named.length === 1) return named[0];
  const first = idx.addedBy('docs/LEDGER.md');
  if (!first || !touching.includes(first)) return null;
  const firstDay = dayOf(commitInfo(first).committerDate);
  if (!firstDay || date > firstDay) return null;
  if (touching.some((c) => c !== first && dayOf(commitInfo(c).committerDate) <= firstDay)) return null;
  return first;
}

function ledgerRulings(p, idx, text, make, src) {
  const out = [];
  for (const e of ledgerEntries(text)) {
    if (!/^ruling\b/i.test(e.fields.type || '')) continue;
    const by = String(e.fields.decided_by || '').trim();
    let who = NR; let onBehalf = null;
    if (/^owner\b/i.test(by)) who = OWNER;
    else {
      const d = /^delegate:\s*([A-Za-z][\w-]*)/i.exec(by);
      // "Who decided" (d), :419: `who` the role J1 (xviii) gives for <role>; `orchestrator`, the Orchestrator.
      if (d) { who = d[1].toLowerCase() === 'orchestrator' ? 'the Orchestrator' : rosterRole(p.project, d[1].toLowerCase()); onBehalf = OWNER; }
    }
    const added = ledgerAdder(idx, e);
    const w = writtenBy(added);
    out.push(make({
      kind: 'decision', sourceId: `docs/LEDGER.md#${e.id}`,
      source: added ? `docs/LEDGER.md:${e.line}@${added.sha}` : src('docs/LEDGER.md', e.line), title: e.title,
      state: 'done', word: stateWord('done'), who, on_behalf_of: onBehalf,
      // the commit's time, shown "recorded at" (:579): never `occurred_at`, even for the owner's commit
      writer: w.writer, recorded_at: added ? w.recorded_at : NR, session: w.session,
    }));
  }
  return out;
}

// ---------- the dispatch log ----------
function logEvents(p, idx, log, files, now, make, logSrc, src) {
  const out = [];
  const nextForItem = (l) => {
    const i = log.indexOf(l);
    return log.slice(i + 1).find((x) => x.item === l.item) || null;
  };
  const isOutcome = (l) => l.trigger === 'outcome';
  const roleWords = { critic: 'critic', checks: 'the automatic checks' };

  // (iv): one event for each outcome line of a failed plan review.
  for (const l of log.filter(isOutcome)) {
    if (l.result === 'error' && !l.record && !l.verdict) continue; // no row's record
    const rec = String(l.record || '');
    const usage = /usage-limit/.test(JSON.stringify(l));
    if (usage) {
      out.push(make({ kind: 'other', kind_name: 'usage-limit', sourceId: `${l._path}:${l._line}`, source: logSrc(l), title: 'usage-limit',
        state: 'other', word: 'usage-limit', who: l.role || NR, writer: 'the Orchestrator', recorded_at: l.time, piece: l.item || NR }));
      continue;
    }
    let row = null;
    if (l.role === 'critic' && /^reviews\/S-\d+\/plan\.md$/.test(rec)) {
      if (l.verdict !== 'FAIL') continue; // a PASS line counts only in (iv)'s numbering
      const nx = nextForItem(l);
      const third = nx && nx.action === 'dispatch' && nx.route === 'third-fail';
      row = { kind: 'review', title: third ? 'The spec fails its review a third time' : 'The spec fails its review' };
    } else if (l.role === 'critic' && /^reviews\/[PQ]-\d{3}\/_critic-dor\.md$/.test(rec)) {
      if (l.verdict !== 'PASS') continue; // a FAIL line is in its card's Records (viii)(a)
      row = { kind: 'review', title: 'The brief passes its readiness check' };
    } else if (l.role === 'critic' && /^reviews\/S-\d+\/_critic-checks\.md$/.test(rec)) {
      const nx = nextForItem(l);
      const third = l.verdict === 'FAIL' && nx && nx.action === 'dispatch' && nx.route === 'third-fail';
      row = { kind: 'review', title: l.verdict === 'PASS' ? 'The tests pass their review' : third ? 'The tests fail their review a third time' : 'The tests fail their review' };
    } else if (l.role === 'checks') {
      row = { kind: 'check', title: "The automatic checks on the builder's work" };
    }
    if (!row) continue;
    const st = verdictState(l.verdict);
    out.push(make({
      kind: row.kind, sourceId: `${l._path}:${l._line}`, source: logSrc(l), title: row.title,
      state: st, word: stateWord(st),
      who: roleWords[l.role] || l.role, writer: 'the Orchestrator', recorded_at: l.time, piece: l.item || NR,
      links: typeof files[rec] === 'string' ? [src(rec)] : [],
    }));
  }

  // AC8 (specs/S-020.md:432): an agent step started (its dispatch-log entry) with no ending record shows
  // `stalled` when no later record for the same piece of work (any record the read holds for it: a later
  // log line naming the item, or a file whose path names it, at its adding commit's time) falls within 2
  // hours of the dispatch, once those 2 hours have passed; `running` before. A later record within the 2
  // hours means the work went on: no event of its own. Only an agent's step stalls; the automatic checks
  // (`checks`) are no agent, so their step shows `running` until a record ends it.
  const nowMs = ms(now);
  const fileTimes = [];
  for (const path of Object.keys(files)) {
    if (/^dispatch-log\//.test(path)) continue;
    const item = itemOfPath(path);
    if (!item) continue;
    const c = idx.addedBy(path);
    const t = c ? ms(commitInfo(c).committerDate) : NaN;
    if (Number.isFinite(t)) fileTimes.push({ item, t });
  }
  for (const l of log.filter((x) => x.action === 'dispatch' && x.role && x.item)) {
    const session = `${l.item}:${l.route}:${l.time}`;
    const ended = log.some((x) => isOutcome(x) && x.session === session);
    if (ended) continue;
    const t0 = ms(l.time);
    if (!Number.isFinite(nowMs) || !Number.isFinite(t0)) continue;
    const i = log.indexOf(l);
    const laterTimes = [
      ...log.slice(i + 1).filter((x) => x.item === l.item).map((x) => ms(x.time)),
      ...fileTimes.filter((f) => f.item === l.item).map((f) => f.t),
    ].filter((t) => Number.isFinite(t) && t > t0);
    const agent = !NOT_AGENTS.has(String(l.role));
    if (laterTimes.some((t) => t - t0 <= STALL_MS)) continue;
    const st = agent && nowMs - t0 > STALL_MS ? 'stalled' : 'running';
    if (st === 'running' && laterTimes.length) continue; // a later record, after the 2 hours, for a step that cannot stall
    const kind = /^critic|^reviewer/.test(l.role) ? 'review' : l.role === 'checks' ? 'check' : /^(researcher|source-checker)$/.test(l.role) ? 'research' : 'other';
    out.push(make({
      kind, kind_name: kind === 'other' ? NR : null, sourceId: `${l._path}:${l._line}`, source: logSrc(l), // the log names no kind for the step (AC1)
      title: st === 'stalled' ? 'A step stalls' : NR,
      state: st, word: stateWord(st), who: roleWords[l.role] || l.role, writer: 'the Orchestrator',
      recorded_at: l.time, piece: l.item,
    }));
  }
  return out;
}

// ---------- verdict files ----------
function verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, sofar) {
  const out = [];
  for (const path of paths) {
    // (i) a pull request's verdict file: reviews/<number>/<name>.md, neither part starting `_`.
    let m = /^reviews\/(\d+)\/([^_/][^/]*)\.md$/.exec(path);
    if (m) {
      const text = files[path];
      const v = deciding(text);
      const added = idx.addedBy(path);
      const w = writtenBy(added);
      const owner = m[2] === 'owner';
      const st = verdictState(v.verdict);
      const spec = prSpec(p, idx, m[1]);
      const piece = spec ? specPiece(p, spec) : null;
      out.push(make({
        kind: 'review', sourceId: path, source: src(path), title: firstHeading(text) || NR,
        outcome: verdictOutcome(p, text, v.line, added),
        state: st, word: stateWord(st),
        who: owner ? OWNER : m[2], writer: owner ? NR : w.writer,
        occurred_at: owner ? first(w.occurred_at, added && commitInfo(added).authorDate) : NR, recorded_at: w.recorded_at,
        piece: piece || NR, reconstructed: Boolean(piece), supported_by: piece ? [`https://github.com/${p.project}/pull/${m[1]}`] : [],
        session: w.session,
        links: [`https://github.com/${p.project}/pull/${m[1]}`],
      }));
      continue;
    }
    // (ii) a spec's plan review: reviews/<spec id>/plan.md.
    m = /^reviews\/(S-\d+)\/plan\.md$/.exec(path);
    if (m) {
      const text = files[path];
      const v = deciding(text);
      const added = idx.addedBy(path);
      const w = writtenBy(added);
      const st = verdictState(v.verdict);
      out.push(make({
        kind: 'review', sourceId: path, source: src(path), title: firstHeading(text) || NR,
        outcome: verdictOutcome(p, text, v.line, added),
        state: st, word: stateWord(st),
        who: rosterRole(p.project, 'plan'), writer: w.writer,
        recorded_at: w.recorded_at, piece: specPiece(p, m[1]) || NR, milestones: specMilestones(p, m[1]) || NR, session: w.session,
      }));
      continue;
    }
    // (vi) a Critic's view of a gate case: reviews/<item>/_<gate>-gate-<n>-critic.md.
    m = /^reviews\/([PQ]-\d{3})\/_(design|build|launch)-gate-(\d+)-critic\.md$/.exec(path);
    if (m) {
      const text = files[path];
      const v = deciding(text);
      const added = idx.addedBy(path);
      const w = writtenBy(added);
      const st = verdictState(v.verdict);
      const casePath = `docs/gates/${m[1]}/${m[2]}-gate-${m[3]}-case.md`;
      const gateKind = { design: 'dor', build: 'criteria', launch: 'launch' }[m[2]];
      const cardEvent = sofar.find((e) => e.kind === 'gate' && e.piece === m[1] && new RegExp(`/${m[1]}-${gateKind}-\\d+\\.md$`).test(e.id)
        && casePath in files);
      const rolls = cardEvent ? cardEvent.id : (caseRuledOn.get(casePath) || null);
      const rounds = paths.filter((k) => k.startsWith(path.replace(/\.md$/, '-r')));
      out.push(make({
        kind: 'review', sourceId: path, source: src(path), title: firstHeading(text) || NR,
        state: st, word: stateWord(st), who: rosterRole(p.project, 'critic'), writer: w.writer,
        recorded_at: w.recorded_at, piece: m[1], session: w.session, rolls_into: rolls,
        links: [...(casePath in files ? [src(casePath)] : []), ...rounds.map((k) => src(k))],
      }));
    }
  }
  return out;
}

function firstHeading(text) {
  const l = lines(text).find((x) => /^#\s/.test(x));
  return l ? l.replace(/^#+\s*/, '') : '';
}

/** A pull request's spec, from its commits' `Spec:` trailers (J1 (i): "the PR number in the path → its commits' `Spec:`"). */
function prSpec(p, idx, n) {
  const cs = list(map(p.pull_commits)[n]);
  for (const c of cs) {
    const s = commitInfo(c).tr.Spec;
    if (s && /^S-\d+$/.test(s.trim())) return s.trim();
  }
  return null;
}

// ---------- research (xv) ----------
function researchEvents(p, idx, files, paths, log, make, src) {
  const out = [];
  const keepsLog = paths.some((k) => /^dispatch-log\//.test(k));
  for (const path of paths) {
    const m = /^research\/(Q-\d{3})(?:-to-Q-\d{3})?(?:-(memo|source-check)(?:-\d+)?)?\.md$/.exec(path);
    if (!m) continue;
    if (!m[2] && /-to-Q-/.test(path)) continue;
    const text = files[path];
    const part = m[2] || 'question';
    const added = idx.addedBy(path);
    const w = writtenBy(added);
    const roleLine = log.find((l) => l.trigger === 'outcome' && l.record === path);
    // (xv): `who` the role the dispatch log's line names where the project keeps one, else not recorded.
    const who = roleLine ? roleLine.role : !keepsLog ? NR : rosterRole(p.project, part === 'source-check' ? 'source-checker' : part === 'memo' ? 'researcher' : '');
    // :144 and :145 name the question's and the memo's rows; a source check's title is its verdict's row (:146, :147) or not recorded.
    const titles = { question: 'A research question is filed', memo: 'A research memo comes back' };
    const base = {
      kind: 'research', who, writer: w.writer, occurred_at: w.occurred_at, recorded_at: w.recorded_at,
      piece: m[1], milestones: milestonesLine(text), session: w.session,
    };
    if (part === 'source-check') {
      // (xv), (xi): one event per round; a file with one round makes one event.
      const rs = rounds(text).filter((r) => !r.whole && r.verdict && /^(PASS|FAIL)$/.test(r.verdict));
      if (rs.length > 1) {
        for (const r of rs) {
          const st = verdictState(r.verdict);
          out.push(make({
            ...base, sourceId: `${path}#round-${r.line}`, source: src(path, r.line),
            title: r.verdict === 'PASS' ? 'A source check passes' : 'A source check fails', state: st, word: stateWord(st),
          }));
        }
        continue;
      }
    }
    let st = 'done';
    if (part === 'source-check') {
      const v = deciding(text);
      st = v.verdict ? verdictState(v.verdict) : 'unknown';
    }
    const title = part === 'source-check'
      ? (st === 'passed' ? 'A source check passes' : st === 'failed' ? 'A source check fails' : (firstHeading(text) || NR))
      : (firstHeading(text) || titles[part]);
    out.push(make({ ...base, sourceId: path, source: src(path), title, state: st, word: stateWord(st) }));
  }
  return out;
}
