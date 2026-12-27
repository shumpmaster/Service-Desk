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
//  - research (xv): a question file, its memo and its source check;
//  - table rule (x)'s main-line commits (:581): a spec drafted and frozen (:116, :120), a library entry
//    filed (:148) and an experiment registered (:151), each an `other` event.
// The review rounds read by their own words ((iii), (v), (ix), (xi), (xiii), (xiv)) and the summary
// rounds of (xvii) and (xx)(e) are reviewrounds.js's.

import {
  NR, ms, repoName, first, list, map, makeEvent, commitIndex, commitInfo, writtenBy, fileSource, itemOfPath,
  specPiece, specMilestones, roleOf, OWNER, isOwnerName, rosterRole, writerOfRole, sessionOf, runOf, filesOf, ROSTERS,
} from './eventbase.js';
import { stateWord } from './states.js';
import { rounds, roleNamed } from './reviewrounds.js';
import { T11_TAKEN } from './events.js';

/** AC8: an agent step with no ending record for more than this long shows `stalled` (decisions/P-005/stop-4.md, answer 2). */
export const STALL_MS = 2 * 60 * 60 * 1000;
const LAST_MS = 8.64e15; // the last moment a JavaScript date can hold

/** A step that waits on the owner never stalls (AC8); the automatic checks' step does (S-022 AC5). */
const NOT_AGENTS_STALL = new Set(['owner']);

const GATE_KINDS = { dor: 'gate', criteria: 'gate', launch: 'gate', 'dor-fail': 'decision', failure: 'decision', stop: 'stop' };
/** What a card file in queue/ is the card of: its own first line says, else its name; null for a file that is no card's. */
const cardOf = (path, text) => {
  const m = /^queue\/([PQ]-\d{3})-([a-z-]+?)-(\d+)\.md$/.exec(path);
  if (!m) return null;
  const [, item, gate, n] = /^item:\s*(\S+)\s+kind:\s*\S+\s+gate:\s*(\S+)\s+card:\s*(\d+)/m.exec(text || '') || m;
  return { item, gate, n };
};
/** The kind of the event a card file makes (one a card, its id `<project>/<kind>/<path>`), or null where it makes none (S-027 J1). */
export const cardEventKind = (path, text) => { const c = cardOf(path, text); return (c && GATE_KINDS[c.gate]) || null; };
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

/** The UTC day of an instant (or of a bare date), never the day its string is written in (round 3, finding 2). */
const dayOf = (t) => {
  if (typeof t !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(t)) return null;
  const n = ms(t);
  return Number.isFinite(n) ? new Date(n).toISOString().slice(0, 10) : null;
};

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
 * open point 12): the main-line commit that adds the docs/LEDGER.md entry naming model S-042 together with
 * governance/OPERATING_MODEL_VERSION at 3.9.0 or later. Its index on the first-parent line (oldest first),
 * or null while the desk cannot read such a record there ((a) applies).
 *
 * A read holds a commit's changed paths but not its diff (README:46), so the adding commit is told by the
 * entry's own `date:`: the first main-line commit, on or after that day, that changed both files. A later
 * model sync touching both files (Service-Desk's 3.10 sync, 9c50e328) never moves it, and a sync touching
 * only the version file never switches (b) off. The version is read where the read can tell it: main's
 * version file must read 3.9.0 or later.
 */
export function uptakeIndex(p, idx) {
  const files = map(p.files);
  const ledger = files['docs/LEDGER.md'];
  const version = files['governance/OPERATING_MODEL_VERSION'];
  if (typeof ledger !== 'string' || typeof version !== 'string') return null;
  const v = /^(\d+)\.(\d+)\.(\d+)/.exec(version.trim());
  if (!v || Number(v[1]) * 1000 + Number(v[2]) < 3009) return null;
  const names = (t) => typeof t === 'string' && ledgerEntries(t).some((e) => /\bS-042\b/.test(e.text));
  const at = (sha, f) => map(map(p.files_at)[sha])[f];
  // S-022 AC11, where the read holds the files at the commits (S-023's `files_at`): the first main-line commit whose
  // ledger holds the entry naming model S-042 while its first parent's does not, with the version at 3.9.0 or later; the
  // root commit included, which has no parent (round 2, finding 6)
  const exact = idx.mainLine.findIndex((c) => {
    const root = Array.isArray(c.parents) && c.parents.length === 0;
    const parent = list(c.parents)[0] && list(c.parents)[0].sha;
    const v3 = /^(\d+)\.(\d+)\./.exec(String(at(c.sha, 'governance/OPERATING_MODEL_VERSION') || '').trim());
    return names(at(c.sha, 'docs/LEDGER.md')) && (root || (parent && typeof at(parent, 'docs/LEDGER.md') === 'string' && !names(at(parent, 'docs/LEDGER.md'))))
      && v3 && Number(v3[1]) * 1000 + Number(v3[2]) >= 3009;
  });
  if (exact >= 0) return exact;
  const entry = ledgerEntries(ledger).find((e) => /\bS-042\b/.test(e.text) && dayOf(e.fields.date));
  if (!entry) return null;
  const date = dayOf(entry.fields.date);
  const touches = (c, f) => filesOf(c).some((x) => x && x.filename === f);
  const i = idx.mainLine.findIndex((c) => touches(c, 'docs/LEDGER.md') && touches(c, 'governance/OPERATING_MODEL_VERSION')
    && (dayOf(commitInfo(c).committerDate) || '') >= date);
  return i >= 0 ? i : null;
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

/** The T11 outcome of a verdict file: the `Outcome:` line after its `Verdict:` line, blank lines between them or none (S-036 AC3), on a record made after the project took the form. */
export function verdictOutcome(p, text, line, added) {
  if (!line) return NR;
  const taken = T11_TAKEN[repoName(p.project)];
  if (!taken || !added || !(ms(commitInfo(added).committerDate) >= ms(taken))) return NR;
  const m = /^Outcome:[ \t]*(\S.*?)\s*$/.exec(lines(text).slice(line).find((l) => l.trim()) || '');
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
  const known = new Set([...paths, ...list(p.known_paths)]); // and the files named but not read (a gate's case, a question's file)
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
    const c = cardOf(path, files[path]);
    if (!c) continue;
    const { item, gate, n } = c;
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
        piece: item, session: w.session, run: w.run,
        links: [src(path), ...(line ? [logSrc(line)] : [])],
      }));
    } else {
      // An open card waits on the owner (J4, J1 (xvi)): `waiting on you`, never failed or stalled (AC8).
      out.push(make({
        kind, sourceId: path, source: src(path), title,
        state: 'waiting on you', word: stateWord('waiting on you'), waits_on_owner: true,
        who: NR, writer: cardAdded.writer, run: cardAdded.run,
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
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, piece: m[1], session: w.session, run: w.run,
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
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, piece: item, session: w.session, run: w.run,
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
  if (!paths.some((k) => k.startsWith('decisions/'))) out.push(...ownerWordsEvents(p, idx, files, paths, make, src, uptake, [...known].sort()));

  // ---------- the dispatch log (iv), (viii), AC8 ----------
  out.push(...logEvents(p, idx, log, files, now, make, logSrc, src, options.turns));

  // ---------- verdict files (i), (ii), (vi) ----------
  out.push(...verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, out, known));

  // ---------- research (xv) ----------
  out.push(...researchEvents(p, idx, files, paths, log, make, src));

  // ---------- table rule (x): the main-line commits a card-map row names ----------
  out.push(...tableRuleXEvents(p, idx, files, paths, make, new Set(out.filter((e) => e.kind === 'research').map((e) => e.id.slice(`${repo}/research/`.length)))));

  return out;
}

// ---------- table rule (x) (specs/S-020.md:581, rows :116, :120, :148, :151) ----------

/**
 * The main-line commit after which a spec's line 3 starts `status: frozen` (:120). A read holds each
 * commit's changed paths but not its diff (tests/acceptance/S-018/README.md:46), so the commit is told by
 * the line itself, among the main-line commits that changed the spec (S-020:510: each commit that changed it,
 * placed by itself where it is on the first-parent line, else by the merge that brought it in): where its
 * `frozen_at:` names a commit, that commit's main-line commit; where it names a day, the last main-line commit to
 * change the spec on or before that day (UTC); otherwise, where only one main-line commit ever changed the spec,
 * that one (it came in frozen). Else none, and none where the read cannot tell the spec's changes (a page's read
 * without its history): no event (AC1, never a guess).
 * S-036 AC2: where the project's job read the spec's every version on main's line (`known`, record_facts.frozen), it is
 * the commit the job names. Else a spec main got only after its `frozen_at:` was frozen when main got it, or by the next
 * change of it there; and one whose `frozen_at:` names a commit that leaves the spec as it was, by the first after it.
 */
function frozenBy(idx, path, text, known = null) {
  const l3 = lines(text)[2] || '';
  if (!/^status:\s*frozen\b/.test(l3)) return null;
  if (known) return idx.get(known) || null;
  const touching = idx.placedChanges(path);
  if (!touching || !touching.length) return null;
  const at = (/\bfrozen_at:\s*(\S+)/.exec(l3) || [])[1] || '';
  if (/^[0-9a-f]{7,40}$/.test(at)) {
    const named = idx.changes(path).find((c) => c.sha.startsWith(at));
    if (named) return idx.placedBy(named);
    const by = idx.placedBy(idx.get(at));
    return (by && touching.find((c) => idx.lineOrder(c, by) >= 0)) || null;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(at)) {
    const by = touching.filter((c) => (dayOf(commitInfo(c).committerDate) || '9999') <= at);
    return by.length ? by[by.length - 1] : touching[0];
  }
  return touching.length === 1 ? touching[0] : null;
}

/**
 * The word a record's own status line starts with (`status: frozen   frozen_at: …`, line 3 of a spec), or null. An
 * experiment's registration has a `frozen:` line for it: filled in, the record is frozen (S-036 AC2); empty, or holding
 * the form's own sample text (`<commit …>`), it says nothing.
 */
export function statusWord(text) {
  const m = /^status:[ \t]*([A-Za-z][\w-]*)/.exec(lines(text)[2] || '');
  if (m) return m[1];
  const f = /^# Experiment\b/.test(lines(text)[0] || '') && lines(text).slice(0, 12).map((l) => /^frozen:[ \t]*(.*?)[ \t]*$/.exec(l)).find(Boolean);
  return f && f[1] && !/^<.*>\.?$/.test(f[1]) && !/^[-\u2013\u2014]+$/.test(f[1]) ? 'frozen' : null;
}

/** An experiment registration's id (J1 (iii)): the id its line 1 names, where the file is `<id>.md` or `<id>-<slug>.md`. */
function registrationId(path, text) {
  const m = /^experiments\/([^/_][^/]*)\.md$/.exec(path);
  if (!m) return null;
  const l1 = lines(text)[0] || '';
  const id = (/^# Experiment registration — (\S+)/.exec(l1) || /^# Experiment (\S+) —/.exec(l1) || [])[1];
  return id && (m[1] === id || m[1].startsWith(`${id}-`)) ? id : null;
}

/**
 * Table rule (x) (:581): a row marked (x) is an event of `kind` `other`, its `kind_name` the card map's
 * name for the row, made from the main-line commit the row names: `who`, `writer` and time that commit's,
 * as J1's line for it gives them (the merge line where it is a merge); `source` the file at that commit; its Records the file and the commit;
 * the commit's own event rolls into it (eventreader.js); its state `other` with the word the record's status line
 * holds, outside J2's list, or `unknown` where the record holds none or the word at that commit isn't known (J2, AC5;
 * ledger L-0207; `wordThen`). Read here: "A spec is drafted" (:116), "A spec is frozen" (:120), "A fact is filed
 * in the library" (:148, rolled up, `rolls_into` null where no record names the step it serves) and "An
 * experiment is registered" (:151).
 */
function tableRuleXEvents(p, idx, files, paths, make, memos) {
  const out = [];
  const facts = { frozen: map(map(p.record_facts).frozen), words: map(map(p.record_facts).words) };
  // S-020:510: the first commit on main's first-parent line whose tree holds the file, by its placing commit
  const addedOnMain = (path) => idx.placedFile(path);
  const mergePulls = new Map(list(p.pulls).filter((x) => x && x.merged_at && x.merge_commit_sha).map((x) => [x.merge_commit_sha, x]));
  /**
   * Who acted and when, as J1's line for that commit gives them: the commit line for a commit, the merge
   * line for a merge (a commit with two parents, or a pull request's merge commit; events.js), where a
   * merge commit's author is a GitHub who field, never `who` ("Who acted", :684): `Merged-By:`, else an
   * agent author with an `Agent-Session:` trailer (reconstructed), else `not recorded`.
   */
  const actedBy = (c) => {
    const i = commitInfo(c);
    const pr = mergePulls.get(c.sha);
    const session = sessionOf(i.tr['Agent-Session']);
    const run = runOf(i.tr['Agent-Session']);
    if (!(list(c.parents).length > 1 || pr)) {
      return { who: i.name, writer: i.agent ? writerOfRole(i.agent) : NR, occurred_at: i.authorDate, recorded_at: i.committerDate, session, run };
    }
    const base = { occurred_at: first(pr && pr.merged_at, i.authorDate), recorded_at: first(i.committerDate, pr && pr.merged_at), session, run };
    const mergedBy = i.tr['Merged-By'];
    if (mergedBy) return { ...base, who: roleOf(mergedBy), writer: writerOfRole(mergedBy) };
    if (i.agent) return { ...base, who: i.agent, writer: writerOfRole(i.agent), reconstructed: true, supported_by: [`https://github.com/${p.project}/commit/${c.sha}`] };
    return { ...base, who: NR, writer: 'GitHub' };
  };
  /**
   * The word a record held at an event's commit, or null. Only main's text of a file is read, so today's word is that
   * moment's in two cases alone: it is what the event itself says (a draft drafted, a registration registered), or no
   * main-line commit has changed the file since. Else the version that stood then isn't read, and no word is given.
   */
  const wordThen = (path, c, own) => {
    // S-036 AC2: the word its own file held as main got it, where the project's job read it there
    if (Object.prototype.hasOwnProperty.call(facts.words, path)) return facts.words[path];
    const word = statusWord(files[path]);
    if (!word || word === own) return word;
    const changed = idx.placedChanges(path);
    return changed && changed.length === 1 && changed[0].sha === c.sha ? word : null;
  };
  const push = (row, kindName, path, c, word, { titled = null, ...extra } = {}) => {
    // `title` is the record's own heading, or `not recorded` (AC1, J1 :552), never the row's name, which is
    // `kind_name`. A read holds each file only as main has it (tests/acceptance/S-018/README.md:31), which is
    // the file at the event's commit where that commit is the file's last change; no other version is read.
    out.push(make({
      kind: 'other', sourceId: `${path}@${c.sha}#${row}`, kind_name: kindName,
      source: `${path}@${c.sha}`, title: firstHeading(files[path]) || titled || NR,
      state: word ? 'other' : 'unknown', word: word ? stateWord('other', word) : stateWord('unknown'),
      ...actedBy(c),
      links: [fileSource(p, path), `https://github.com/${p.project}/commit/${c.sha}`],
      ...extra,
    }));
  };
  for (const path of paths) {
    const text = files[path];
    let m;
    if ((m = /^specs\/(S-\d+)(?:-[^/]*)?\.md$/.exec(path))) {
      const extra = { piece: specPiece(p, m[1]) || NR, milestones: specMilestones(p, m[1]) || NR };
      const added = addedOnMain(path);
      // `frozen_at` dates the word: from its commit on the record says frozen, and so does a spec that came in with it
      const frozen = frozenBy(idx, path, text, facts.frozen[path]);
      // one main had before it was frozen came in as a draft: the form has no other word before that one
      const word = !added ? null : wordThen(path, added, 'draft') || (frozen && idx.lineOrder(added, frozen) < 0 ? 'draft' : null);
      if (added) push(':116', 'A spec is drafted', path, added, frozen && frozen.sha === added.sha ? statusWord(text) : word, extra);
      if (frozen) push(':120', 'A spec is frozen', path, frozen, statusWord(text), extra);
      continue;
    }
    if (/^library\//.test(path)) {
      const added = addedOnMain(path);
      // S-036 AC5: it serves the research memo it names (`memo: research/Q-059-memo.md`), and is folded into that one's step
      const memo = (/^memo:[ \t]*["']?(research\/[^\s"'#]+\.md)/m.exec(text) || [])[1];
      if (added) push(':148', 'A fact is filed in the library', path, added, null, { titled: (/^id:[ \t]*(\S+)[ \t]*$/m.exec(text) || [])[1], rolls_into: memo && memos.has(memo) ? `${p.project}/research/${memo}` : null }); // its form has no heading, but an `id:` line; it holds a grade, a date and its sources, and no state
      continue;
    }
    if (registrationId(path, text)) {
      const added = addedOnMain(path);
      if (added) push(':151', 'An experiment is registered', path, added, wordThen(path, added, 'registered'), { piece: itemOfPath(path) || NR, milestones: milestonesLine(text) });
    }
  }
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
function ownerWordsEvents(p, idx, files, paths, make, src, uptake, known) {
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
      occurred_at: w.occurred_at, recorded_at: w.recorded_at, session: w.session, run: w.run,
      piece: (spec && specPiece(p, spec)) || NR,
      links: q ? known.filter((k) => new RegExp(`^questions/Q-${q[1]}-[^/]+\\.md$`).test(k)).map((k) => src(k)) : [],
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

/**
 * The main-line commit that added a ledger entry (J1 (xx)(f), specs/S-020.md:579), as far as a read can
 * tell it: a read holds each commit's changed paths but not its diff (tests/acceptance/S-018/README.md:46).
 * The entry's adding commit is (1) the one main-line commit changing docs/LEDGER.md on the entry's `date:`
 * whose message names the entry's id; else (2) the commit that added docs/LEDGER.md itself, where the
 * entry's date is on or before that commit's day and no other main-line commit changed the ledger by then
 * (the entry was in the file's first form). Otherwise none: its writer and time are `not recorded` (AC1),
 * never the ledger's latest change.
 */
function ledgerAdder(idx, entry, held = null) {
  // S-025 AC1, S-022 AC11 and AC12: where the read holds the ledger's versions on main's first-parent line (`files_at`),
  // the entry is tied to the first of them holding it
  if (held && held.has(entry.id)) return held.get(entry.id);
  const touching = idx.mainLine.filter((c) => filesOf(c).some((x) => x && x.filename === 'docs/LEDGER.md'));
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

/**
 * The first version of docs/LEDGER.md on main's first-parent line holding each entry, from the versions the read holds
 * (`files_at`, S-025 AC1): entry id -> that first-parent commit. Empty when the read holds no version.
 */
function ledgerFirstHeld(p, idx) {
  const fa = map(p.files_at);
  const out = new Map();
  for (const c of idx.mainLine) {
    const t = map(fa[c && c.sha])['docs/LEDGER.md'];
    if (typeof t !== 'string') continue;
    for (const line of lines(t)) {
      const h = /^##\s+(L-\d+)\b/.exec(line);
      if (h && !out.has(h[1])) out.set(h[1], c);
    }
  }
  return out;
}

function ledgerRulings(p, idx, text, make, src) {
  const out = [];
  const held = ledgerFirstHeld(p, idx);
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
    const added = ledgerAdder(idx, e, held);
    const w = writtenBy(added);
    out.push(make({
      kind: 'decision', sourceId: `docs/LEDGER.md#${e.id}`,
      source: added ? `docs/LEDGER.md:${e.line}@${added.sha}` : src('docs/LEDGER.md', e.line), title: e.title,
      state: 'done', word: stateWord('done'), who, on_behalf_of: onBehalf,
      // the commit's time, shown "recorded at" (:579): never `occurred_at`, even for the owner's commit
      writer: w.writer, recorded_at: added ? w.recorded_at : NR, session: w.session, run: w.run,
    }));
  }
  return out;
}

// ---------- the dispatch log ----------
// `turns`, where a caller hands one (S-027 J2's ready-made list): each step still `running` at `now` that will read
// `stalled` with time alone is named there with the moment it does: { id, after }.
function logEvents(p, idx, log, files, now, make, logSrc, src, turns = null) {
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

  // AC8 (specs/S-020.md:432), as S-022 AC4 and AC5 settle it (the owner's "Restart, checks too" and "Item, role and
  // route"): a step is a log line with a `role` and the `action` `dispatch` or `run-checks`. Its ending record is the
  // first outcome line after it whose `role` is the step's and whose `session` names the step's `item` and `route`
  // (`<item>:<route>:<time>`, the time need not be the step's), with no other step line for that item, role and route
  // between them; an ended step makes no event of its own. A step with no ending record is an event: its clock starts
  // at its dispatch and restarts at each later record for the same piece of work (a later log line naming the item, or
  // a file whose path names it, at its adding commit's time) up to the read; `stalled` once more than 2 hours have
  // passed since the last of those, `running` at 2 hours or less. A step of the automatic checks is such an event too,
  // the row "The automatic checks on the builder's work" (AC5). A step that waits on the owner never stalls.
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
  const isStep = (x) => x && x.role && x.item && (x.action === 'dispatch' || x.action === 'run-checks');
  const endsStep = (x, l) => isOutcome(x) && x.role === l.role && typeof x.session === 'string' && x.session.startsWith(`${l.item}:${l.route}:`);
  for (const l of log.filter(isStep)) {
    const i = log.indexOf(l);
    let ended = false;
    for (const x of log.slice(i + 1)) {
      if (isStep(x) && x.item === l.item && x.role === l.role && x.route === l.route) break;
      if (endsStep(x, l)) { ended = true; break; }
    }
    if (ended) continue;
    const t0 = ms(l.time);
    if (!Number.isFinite(nowMs) || !Number.isFinite(t0)) continue;
    const later = [
      ...log.slice(i + 1).filter((x) => x.item === l.item).map((x) => ms(x.time)),
      ...fileTimes.filter((f) => f.item === l.item).map((f) => f.t),
    ].filter((t) => Number.isFinite(t) && t > t0 && t <= nowMs);
    const last = Math.max(t0, ...later);
    const st = !NOT_AGENTS_STALL.has(String(l.role)) && nowMs - last > STALL_MS ? 'stalled' : 'running';
    const checks = l.role === 'checks';
    const kind = /^critic|^reviewer/.test(l.role) ? 'review' : checks ? 'check' : /^(researcher|source-checker)$/.test(l.role) ? 'research' : 'other';
    out.push(make({
      kind, kind_name: kind === 'other' ? NR : null, sourceId: `${l._path}:${l._line}`, source: logSrc(l), // the log names no kind for the step (AC1)
      title: checks ? "The automatic checks on the builder's work" : st === 'stalled' ? 'A step stalls' : NR,
      state: st, word: stateWord(st), who: roleWords[l.role] || l.role, writer: 'the Orchestrator',
      recorded_at: l.time, piece: l.item,
    }));
    // a time so late that JavaScript has none past it never comes, so the step never turns
    if (Array.isArray(turns) && st === 'running' && !NOT_AGENTS_STALL.has(String(l.role)) && last + STALL_MS < LAST_MS - 1000) turns.push({ id: out[out.length - 1].id, after: new Date(last + STALL_MS).toISOString() });
  }
  return out;
}

// ---------- verdict files ----------
function verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, sofar, known) {
  const ROLES = new Set(Object.values(ROSTERS).flat());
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
        who: owner ? OWNER : ROLES.has(m[2]) ? m[2] : roleNamed(path, p.project), writer: w.writer, // S-025 AC1: the writer is the adding commit's, the owner's verdict file's too
        occurred_at: owner ? first(w.occurred_at, added && commitInfo(added).authorDate) : NR, recorded_at: w.recorded_at,
        piece: piece || NR, reconstructed: Boolean(piece), supported_by: piece ? [`https://github.com/${p.project}/pull/${m[1]}`] : [],
        session: w.session, run: w.run,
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
        recorded_at: w.recorded_at, piece: specPiece(p, m[1]) || NR, milestones: specMilestones(p, m[1]) || NR, session: w.session, run: w.run,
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
        && known.has(casePath));
      const rolls = cardEvent ? cardEvent.id : (caseRuledOn.get(casePath) || null);
      const rounds = paths.filter((k) => k.startsWith(path.replace(/\.md$/, '-r')));
      out.push(make({
        kind: 'review', sourceId: path, source: src(path), title: firstHeading(text) || NR,
        state: st, word: stateWord(st), who: rosterRole(p.project, 'critic'), writer: w.writer,
        recorded_at: w.recorded_at, piece: m[1], session: w.session, run: w.run, rolls_into: rolls,
        links: [...(known.has(casePath) ? [src(casePath)] : []), ...rounds.map((k) => src(k))],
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
    // S-022 AC6: a research event's `title` is the file's first line starting `# `, and with none, not recorded (S-020
    // AC1); never the row's name (:144 to :147, a `kind_name`, which J1 gives only an `other` event), nor a `MEMO:` line.
    const title = firstHeading(text) || NR;
    const base = {
      kind: 'research', who, writer: w.writer, occurred_at: w.occurred_at, recorded_at: w.recorded_at,
      piece: m[1], milestones: milestonesLine(text), session: w.session, run: w.run,
    };
    if (part === 'source-check') {
      // (xv), (xi): one event per round; a file with one round makes one event.
      const rs = rounds(text).filter((r) => !r.whole && r.verdict && /^(PASS|FAIL)$/.test(r.verdict));
      if (rs.length > 1) {
        for (const r of rs) {
          const st = verdictState(r.verdict);
          out.push(make({
            ...base, sourceId: `${path}#round-${r.line}`, source: src(path, r.line),
            title, state: st, word: stateWord(st),
          }));
        }
        continue;
      }
    }
    let st = 'done';
    if (part === 'source-check') {
      // S-036 AC2: a first line that is a clean verdict is the check's own, whatever it quotes lower down
      const own = /^Verdict: (PASS|FAIL)$/.exec(lines(text)[0]);
      const v = own ? { verdict: own[1] } : deciding(text);
      st = v.verdict ? verdictState(v.verdict) : 'unknown';
    }
    out.push(make({ ...base, sourceId: path, source: src(path), title, state: st, word: stateWord(st) }));
  }
  return out;
}
