// Review rounds and the review files read by their own words (spec S-020, J1 (v), (ix), (xi), (xiii),
// (xviii); specs/S-020.md:554-563). Pure: it reads only the files and commits a read got.
//
// Rule (xi), rounds and their verdicts (:556): a review file is read in rounds, told by its structure: a
// part under a step heading (`## A. Stage 2 …`); a part under a heading of level 1 or 2, not the file's
// first line, that starts `Round <k>` (not `Round <k> findings`), ends a phrase with `, round <k>`, or
// starts `Confirmation`, `Focused confirmation`, `Earlier round`, `First`, `Second` or `Third check`,
// `Deciding check`, `Review <k>`, `New draft`, `Re-check`, `Re-run`, `Check of the lines` or `The … return`;
// with no such heading, a label line `Round <k> …: PASS|FAIL`, each a round; otherwise the file itself is
// one round. A round's verdict is the first fixed verdict line in its part, in the census's spellings
// (specs/_S-018-census.md, "Every way a verdict is written": S01, S02, S04 to S07, S15; a verdict in the
// round's heading, S08 to S10), never the template line (S03), a mid-line quotation (S17), a heading
// naming a verdict with no verdict word (S18) or a check tool's pasted output (S20). A verdict line above
// the first round is a recorder's copy where rounds follow; where the latest round has no fixed verdict
// it is that round's.
//
// Read here:
//  - (v) and (xiii): a Critic's `critic.md` in a folder named for no pull request and no spec, or a
//    Critic's check filed among answer records (decisions/questions/<name>-critic[-<n>].md), told by its
//    own title: a cold reading (one rolled-up event, its latest round's verdict, rolled into the event of
//    the question or card its folder is named for); a readiness check in a project with no dispatch log
//    and no cards (one event per round); a problem pre-mortem (one event, (ix)(f)); anything else none;
//  - (ix)(a) a spec review's rounds set aside (`_plan-review-round<k>.md`, `_plan-rounds-<a>-<b>.md`);
//    (ix)(b) the Critic's review of the locked tests (`_critic-checks.md`) where no outcome line names it;
//    (ix)(c) the Reviewer's build review (`_reviewer-build.md`) and (ix)(d) a join-up review beside it;
//    (ix)(e) Triage's return (triage/<name>.md); (ix)(g) the launch review (reviews/<spec>/reviewer.md);
//    (ix)(h) a spec's or a build's round kept in any other directory, told by its heading;
//  - S-036 AC4: any file under reviews/ that main got since 6 December 2026 with a line that is exactly `Verdict: PASS` or
//    `Verdict: FAIL`, whatever its name (roundsSince).

import { NR, OWNER, ms, makeEvent, commitIndex, commitInfo, writtenBy, fileSource, specPiece, itemOfPath, rosterRole } from './eventbase.js';
import { verdictOutcome } from './recordevents.js';
import { stateWord } from './states.js';
import { summaryRoundEvents } from './summaryrounds.js';

const lines = (t) => String(t || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
const word = (re) => new RegExp(`(?<![A-Za-z0-9])(?:${re})(?![A-Za-z0-9])`, 'i');

/** A fixed verdict line's word (PASS, FAIL or the record's own word), or null (the census's spellings). */
export function verdictLine(l) {
  const s = String(l).replace(/^[\s\p{Cf}]+/u, '');
  if (/^Verdict: PASS \| FAIL/.test(s)) return null; // S03, the template line
  let m = /^Verdict(?: \([^)]*\))?:\s*(PASS|FAIL)\b/.exec(s); // S01, S06
  if (m) return m[1];
  m = /^\*\*Verdict:?\*\*:?\s*\**\s*(PASS|FAIL)\b/.exec(s) || /^\*\*Verdict:\s*(PASS|FAIL)\b/.exec(s); // S07
  if (m) return m[1];
  m = /^(?:ROUND \d+ (?:RE-REVIEW — )?)?VERDICT:\s*(PASS|FAIL)\b/.exec(s); // S04, S05
  if (m) return m[1];
  m = /^The round's verdict was (PASS|FAIL)\./.exec(s); // S15, the LL-68 sentence
  if (m) return m[1];
  m = /^\**Verdict:\**\s*([^*\n]+?)\**\s*$/.exec(s); // S02, another word (none, GAP, NOT JUDGED)
  if (m && !/PASS|FAIL/.test(m[1])) return m[1].trim().replace(/[.:]$/, '') || null;
  return null;
}

/** A verdict a heading gives: `Verdict: PASS` in it (S08), `(PASS)` or `(FAIL, …)` (S09), or ending in one (S10). */
export function headingVerdict(h) {
  const s = String(h).replace(/^#+\s*/, '');
  let m = /Verdict:\s*(PASS|FAIL)\b/.exec(s);
  if (m) return m[1];
  m = /\((PASS|FAIL)\b[^)]*\)/.exec(s);
  if (m) return m[1];
  m = /(?::|—|-)\s*(PASS|FAIL)\b(?:\s+at\s+\S+)?\s*(?:\([^)]*\))?\s*$/.exec(s);
  if (m) return m[1];
  return null;
}

const ROUND_HEAD = /^#{1,2}\s+(?:Round \d+(?!\s+findings)\b|Confirmation|Focused confirmation|Earlier round|First\b|Second\b|Third check|Deciding check|Review \d+|New draft|Re-check|Re-run|Check of the lines|The .+ return)/i;
const STEP_HEAD = /^#{1,2}\s+[A-Z]\.\s+\S/;
const PHRASE_ROUND = /,\s*round \d+\b(?![^(]*\))/i;

/** The round a heading starts, if it is a round's heading (not the file's first line). */
function isRoundHeading(l, i) {
  if (i === 0 || !/^#{1,2}\s/.test(l)) return false;
  return STEP_HEAD.test(l) || ROUND_HEAD.test(l) || PHRASE_ROUND.test(l.replace(/^#+\s*/, ''));
}

/**
 * The rounds of a review file by rule (xi): [{ k, heading, line, verdict, verdictLine }], in file order.
 * `opts.labels` reads label lines `Round <k> …: PASS|FAIL` where no round heading is found.
 */
export function rounds(text, opts = {}) {
  const L = lines(text);
  const starts = [];
  L.forEach((l, i) => {
    if (!isRoundHeading(l, i)) return;
    const prev = starts[starts.length - 1];
    // A heading within four lines of the one before with no verdict between is the same round.
    if (prev && i - prev <= 4 && !L.slice(prev + 1, i).some((x) => verdictLine(x))) return;
    starts.push(i);
  });
  const out = [];
  if (starts.length) {
    starts.forEach((s, j) => {
      const end = j + 1 < starts.length ? starts[j + 1] : L.length;
      let v = null; let at = null;
      for (let i = s + 1; i < end; i += 1) { const w = verdictLine(L[i]); if (w) { v = w; at = i + 1; break; } }
      if (!v) { const hv = headingVerdict(L[s]); if (hv) { v = hv; at = s + 1; } }
      const k = (/round (\d+)/i.exec(L[s]) || [])[1];
      out.push({ k: k ? Number(k) : j + 1, heading: L[s].replace(/^#+\s*/, ''), line: s + 1, verdict: v, verdictLine: at, end });
    });
    // A verdict line above the first round, where the latest round has no fixed verdict, is that round's.
    const above = L.slice(0, starts[0]).map((x, i) => [verdictLine(x), i + 1]).find(([w]) => w);
    const latest = latestRound(out);
    if (above && latest && !latest.verdict) { latest.verdict = above[0]; latest.verdictLine = above[1]; }
    return out;
  }
  if (opts.labels) {
    const labelled = [];
    L.forEach((l, i) => {
      const m = /^(?:\*\*)?Round (\d+)\b[^:\n]*:\s*\**\s*(PASS|FAIL)\b/.exec(l.replace(/^[-*]\s+/, ''));
      if (m) labelled.push({ k: Number(m[1]), heading: l, line: i + 1, verdict: m[2], verdictLine: i + 1, end: i + 1 });
    });
    if (labelled.length > 1) return labelled;
  }
  let v = null; let at = null;
  for (let i = 0; i < L.length; i += 1) { const w = verdictLine(L[i]); if (w) { v = w; at = i + 1; break; } }
  return [{ k: 1, heading: firstHeading(text), line: 1, verdict: v, verdictLine: at, end: L.length, whole: true }];
}

/** The latest round: the last in the file, or the first where the file lists its rounds newest first. */
export function latestRound(rs) {
  if (!rs.length) return null;
  const ks = rs.map((r) => r.k);
  const newestFirst = ks.length > 1 && ks.every((k, i) => i === 0 || k < ks[i - 1]);
  return newestFirst ? rs[0] : rs[rs.length - 1];
}

export const stateOfVerdict = (v) => (v === 'PASS' ? 'passed' : v === 'FAIL' ? 'failed' : 'unknown');
const wordOf = (v) => {
  const st = stateOfVerdict(v);
  return st === 'unknown' && v ? stateWord('unknown') : stateWord(st);
};

export function firstHeading(text) {
  const l = lines(text).find((x) => /^#\s/.test(x));
  return l ? l.replace(/^#+\s*/, '') : '';
}

/** (xiii)'s title: the first `# ` line in the first ten, else the first line that is no verdict, cut at `: ` or `. `. */
export function checkTitle(text) {
  const L = lines(text);
  const h = L.slice(0, 10).find((x) => /^#\s/.test(x));
  let t = h ? h.replace(/^#\s+/, '') : L.find((x) => x.trim() && !verdictLine(x) && !/^(Reviewed|Outcome|Reviewer|Verdict):/.test(x.replace(/^[*_]+/, ''))) || '';
  t = t.replace(/^[*_]+/, '');
  const cut = /: |\. /.exec(t);
  return cut ? t.slice(0, cut.index) : t;
}

/** The spec ids a heading names. */
const specIds = (s) => [...new Set((String(s).match(/\bS-\d{3}\b/g) || []))];

/** Every review event of the review files read by their own words, for every project of a read. */
export function readReviewRounds(door) {
  const repo = door.project;
  const idx = commitIndex(door);
  const out = [];
  // whether a log line names a record, as a reader would look for it: by the line's own words, one that can't be read as well
  const logNames = (rec) => door.ask(`lr ${rec}`).some((l) => l._raw.includes(`"record":"${rec}"`));
  const add = (o) => { const e = makeEvent(door, o); out.push(e); return e; };
  const byWriter = (path) => writtenBy(idx.addedBy(path));
  const roundSource = (path, r) => fileSource(door, path, r && !r.whole ? r.line : null);
  const roundId = (path, r) => (r && !r.whole ? `${path}#round-${r.line}` : path);
  const pieceOf = (spec) => specPiece(door, spec) || NR;

  const outcomeAt = (path, line) => verdictOutcome(door, door.text(path), line, idx.addedBy(path));
  const roundEvent = (path, r, o) => {
    const w = byWriter(path);
    const st = stateOfVerdict(r.verdict);
    return add({
      kind: 'review', sourceId: roundId(path, r) + (o.idSuffix || ''), source: roundSource(path, r), title: o.title, outcome: outcomeAt(path, r.verdictLine),
      state: st, word: wordOf(r.verdict), who: o.who, writer: w.writer, recorded_at: w.recorded_at,
      piece: o.piece, session: w.session, run: w.run, rolls_into: o.rolls_into === undefined ? null : o.rolls_into, links: o.links || [],
    });
  };

  /**
   * (xiii) (specs/S-020.md:558): a Critic's check, `critic.md` in a folder under reviews/ or filed among
   * answer records as decisions/questions/<name>-critic[-<n>].md, told by its own title; `name` is its
   * folder's name, or the answer record's <name>, which a cold reading rolls into by a path.
   */
  const criticCheck = (path, text, name, keptPaths) => {
    if (/Reviewed:.*\bS-\d{3}\b/.test(text)) return; // (xx)(c), (l): numbered by its folder and brief, no event
    const kind = criticCheckKind(checkTitle(text));
    if (!kind) return;
    const rs = rounds(text);
    const real = rs.filter((r) => r.verdict);
    if (kind === 'readiness' && !door.has('dispatch-log/') && !door.has('queue/')) {
      const item = (/^([PQ]-\d{3})/.exec(name) || [])[1] || NR;
      for (const r of rs.filter((x) => /^(PASS|FAIL)$/.test(x.verdict || ''))) {
        roundEvent(path, r, { title: r.verdict === 'PASS' ? 'The brief passes its readiness check' : 'The brief fails its readiness check', who: rosterRole(repo, 'critic'), piece: item });
      }
      return;
    }
    if (kind === 'readiness') return; // in this repository readiness checks stay (viii)(a)'s
    const latest = latestRound(rs);
    const v = latest && latest.verdict ? latest.verdict : (real.length ? real[real.length - 1].verdict : null);
    let rolls = null; let piece = (/^([PQ]-\d{3})/.exec(name) || [])[1] || NR;
    if (kind === 'cold') {
      const target = [`decisions/questions/${name}.md`, `queue/${name}.md`, `questions/${name}.md`].filter((k) => door.text(k) !== undefined)[0];
      const ev = target && door.stepsAt(target, (e) => e.id === `${repo}/${e.kind}/${target}` || (e.source && e.source.startsWith(`${target}@`)))[0];
      if (ev) { rolls = ev.id; piece = ev.piece; }
    }
    roundEvent(path, { verdict: v, whole: true }, {
      title: kind === 'cold' ? 'The Critic reads a card cold' : 'The right problem, and its risks',
      who: rosterRole(repo, 'critic'), piece, rolls_into: rolls, links: keptPaths.map((k) => fileSource(door, k)),
    });
  };

  door.each('f', /^(decisions\/questions|triage|reviews)\//, ({ path, text }) => {
    door.mark(`own ${path}`); // what says whether the file makes a step of its own
    const keepsLog = door.has('dispatch-log/');
    let m;

    // (xiii): a Critic's check filed among answer records, told by its title as a critic.md is.
    if ((m = /^decisions\/questions\/([^/]+)-critic(?:-\d+)?\.md$/.exec(path))) {
      criticCheck(path, text, m[1], []);
      return;
    }

    // (ix)(e) Triage's return.
    if ((m = /^triage\/([^/]+)\.md$/.exec(path))) {
      const item = (/^([PQ]-\d{3})/.exec(m[1]) || [])[1] || NR;
      const r = rounds(text)[0];
      roundEvent(path, { ...r, whole: true }, { title: firstHeading(text) || 'Triage traces why it failed three times', who: rosterRole(repo, 'triage'), piece: item });
      return;
    }
    m = /^reviews\/([^/]+)\/([^/]+)\.md$/.exec(path);
    if (!m) return;
    const [, dir, name] = m;
    // (xiv) spec and build review rounds kept in a project's own names, in a project with no dispatch log.
    if (!keepsLog && xivFile(name)) {
      // a file byte for byte another's is read once (rule (xi)): the first of them, by path
      const same = door.alike(text).map((x) => x.path).filter((x) => xivFile((/^reviews\/[^/]+\/([^/]+)\.md$/.exec(x) || [])[1] || '')).sort();
      if (same[0] !== path) return;
      const folderSpec = /^S-\d{3}$/.test(dir) ? dir : null;
      const nameSpec = (/(?:^|[-_])s(\d{3})(?=r?-|$)/.exec(name) || [])[1];
      const cls = xivFile(name);
      if (cls === 'triage') {
        const r = { ...rounds(text)[0], whole: true };
        roundEvent(path, r, { title: 'Triage traces why it failed three times', who: rosterRole(repo, 'triage'), piece: pieceOf(folderSpec || (nameSpec && `S-${nameSpec}`)) });
        return;
      }
      for (const r of specParts(text)) {
        if (!r.verdict || !/^(PASS|FAIL)$/.test(r.verdict)) continue;
        const ids = specIds(r.heading);
        if (ids.length > 1) continue;
        const s = ids[0] || (nameSpec && `S-${nameSpec}`) || folderSpec;
        const title = cls === 'build' ? (r.verdict === 'PASS' ? 'The build passes independent review' : 'The build fails independent review')
          : (r.verdict === 'PASS' ? 'The spec passes its review' : 'The spec fails its review');
        roundEvent(path, r, { title, who: rosterRole(repo, cls === 'build' ? 'reviewer' : 'plan'), piece: s ? pieceOf(s) : NR });
      }
      return;
    }
    // (xiv) Model-Lab's plan.md: every round before the latest is an event of its own ((ii) draws the latest).
    if (!keepsLog && /^S-\d{3}$/.test(dir) && name === 'plan') {
      const rs = rounds(text).filter((r) => !r.whole);
      const latest = latestRound(rs);
      for (const r of rs) {
        if (r === latest || !r.verdict || !/^(PASS|FAIL)$/.test(r.verdict)) continue;
        roundEvent(path, r, { title: r.verdict === 'PASS' ? 'The spec passes its review' : 'The spec fails its review', who: rosterRole(repo, 'plan'), piece: pieceOf(dir) });
      }
      return;
    }
    if (/^\d+$/.test(dir)) return; // (i), read with the pull request's verdict files
    if (door.ask(`x ${dir}`, 'f').some((x) => registrationOf(x.text) === dir)) return; // (iii): an experiment's check makes no event of its own

    if (/^S-\d{3}$/.test(dir)) {
      const spec = dir;
      // (ix)(a) a spec review's rounds set aside.
      if (/^_plan-review-round\d+$/.test(name) || /^_plan-rounds-\d+-\d+$/.test(name)) {
        for (const r of rounds(text)) {
          if (!r.verdict || !/^(PASS|FAIL)$/.test(r.verdict)) continue; // (xx)(c), (j): a round with no fixed verdict makes no event
          const ids = specIds(r.whole ? firstHeading(text) : r.heading);
          if (ids.length > 1) continue; // open question 24's
          const s = ids[0] || spec;
          roundEvent(path, r, { title: r.verdict === 'PASS' ? 'The spec passes its review' : 'The spec fails its review', who: rosterRole(repo, 'plan'), piece: pieceOf(s) });
        }
        return;
      }
      // (ix)(b) the Critic's review of the locked tests, where no outcome line names it.
      if (name === '_critic-checks') {
        if (logNames(path)) return; // (viii)(b)'s lines make the events
        for (const r of rounds(text)) {
          if (!r.verdict || !/^(PASS|FAIL)$/.test(r.verdict)) continue;
          roundEvent(path, r, { title: r.verdict === 'PASS' ? 'The tests pass their review' : 'The tests fail their review', who: rosterRole(repo, 'critic'), piece: pieceOf(spec) });
        }
        return;
      }
      // (ix)(c) the Reviewer's build review, and (ix)(d) the join-up review beside it.
      if (name === '_reviewer-build') {
        const ids = specIds(firstHeading(text));
        if (ids.length > 1) return;
        const s = ids[0] || spec;
        const r = { ...rounds(text)[0], whole: true };
        if (!r.verdict) { const v = lines(text).map(verdictLine).find(Boolean); r.verdict = v || null; }
        roundEvent(path, r, { title: r.verdict === 'FAIL' ? 'The build fails independent review' : 'The build passes independent review', who: rosterRole(repo, 'reviewer'), piece: pieceOf(s) });
        const ju = lines(text).findIndex((l) => /^# Join-up review — /.test(l));
        if (ju >= 0) {
          const w = byWriter(path);
          const st = stateOfVerdict(r.verdict);
          add({
            kind: 'review', sourceId: `${path}#join-up`, source: fileSource(door, path, ju + 1), title: 'The pieces fit together',
            state: st, word: wordOf(r.verdict), who: rosterRole(repo, 'reviewer'), writer: w.writer, recorded_at: w.recorded_at, piece: pieceOf(s), session: w.session, run: w.run,
          });
        }
        return;
      }
      // (ix)(g) the launch review: reviews/<spec id>/reviewer.md whose title names `launch`.
      if (name === 'reviewer' && word('launch').test(checkTitle(text) + ' ' + firstHeading(text))) {
        const r = { ...rounds(text)[0], whole: true };
        if (!r.verdict) r.verdict = lines(text).map(verdictLine).find(Boolean) || null;
        roundEvent(path, r, { title: 'The launch review', who: rosterRole(repo, 'reviewer'), piece: pieceOf(spec) });
      }
      return;
    }

    // (v), (xiii): a Critic's check told by its own title.
    if (name === 'critic') {
      criticCheck(path, text, dir, door.ask(`d ${dir}`, 'f').map((x) => x.path).filter((k) => k.startsWith(`reviews/${dir}/_critic-r`)).sort());
      return;
    }

    // (ix)(h): a spec's or a build's round kept in any other directory, told by its own words.
    if (/^[PQ]-\d{3}$/.test(dir)) return; // an item's own directory: (vi) and (vii)
    if (dir.startsWith('_')) return;
    if (/^_(design|build|launch)-gate-\d+-critic/.test(name)) return;
    if (/^_critic-r\d+/.test(name) && door.text(`reviews/${dir}/critic.md`) !== undefined) return; // a check's kept rounds
    otherDirRounds(door, path, name, text, add, byWriter, pieceOf, outcomeAt);
  });
  // (xvii), (xx)(e): the summary rounds recorders state in one line, where they match no kept round.
  const isCold = (t) => !/Reviewed:.*\bS-\d{3}\b/.test(t) && criticCheckKind(checkTitle(t)) === 'cold';
  out.push(...summaryRoundEvents(door, { rounds, isCold }));
  // S-036 AC4: every other file with an exact verdict line, and the ones that make a step folded into their folder's final verdict
  roundsSince(door, idx, add);
  return out;
}

// ---------- every review round since 6 December 2026 (S-036 AC4) ----------
export const ROUNDS_SINCE = '2026-12-06T00:00:00-06:00'; // the day in the owner's time zone
const EXACT = /^Verdict: (PASS|FAIL)$/;
const pathOfSource = (s) => String(s).replace(/@[^@]*$/, '').replace(/#.*$/, '').replace(/:\d+$/, '');
/** The role a review file's name, else its folder, gives: `null` where neither names one. */
export function roleNamed(path, repo) {
  const of = (s) => {
    const w = String(s).toLowerCase();
    if (/(?:^|[^a-z])design(?:er)?(?:[^a-z]|$)/.test(w) && !/design-gate/.test(w)) return rosterRole(repo, 'design-reviewer');
    if (/(?:^|[^a-z])owner(?:[^a-z]|$)/.test(w)) return OWNER;
    for (const [re, role] of [[/critic/, 'critic'], [/triage/, 'triage'], [/source-check/, 'source-checker'], [/check-author/, 'check-author'], [/user-rep/, 'user-rep'], [/plan-review/, 'plan'], [/(?:^|[^a-z])review(?:er)?(?:[^a-z]|$)/, 'reviewer']]) if (re.test(w)) return rosterRole(repo, role);
    return NR;
  };
  const parts = path.replace(/^reviews\//, '').replace(/\.[^./]+$/, '').split('/');
  for (const s of parts.reverse()) { const r = of(s); if (r !== NR) return r; }
  return NR;
}
/** The final verdicts of a review folder, by name, the first there the one a round of no role of its own is folded into. */
const FINALS = ['reviewer', 'plan', 'critic', 'design-reviewer', 'user-rep'];
/**
 * A step for each such file that makes none yet, and the ones that make one folded, as it is, into the final verdict of
 * its folder: that of its own role where the folder has one, else the first of FINALS there. A file that is a word-for-word
 * copy of a verdict told already makes none: of the files with the same words (`vw`, filing.js), one that makes a step of its
 * own tells it, else the first by path.
 */
function roundsSince(door, idx, add) {
  const since = ms(ROUNDS_SINCE);
  const made = new Set(); // the steps made here: none of them is a file's own, nor a folder's final verdict
  const own = (path) => door.stepsAt(path, (e) => e.kind === 'review' && !made.has(e.id) && pathOfSource(e.source) === path);
  const found = (path) => { const c = idx.placedFile(path); return Boolean(c) && ms(commitInfo(c).committerDate) >= since; };
  const tell = (path, text, mine) => {
    const L = lines(text); const at = L.findIndex((l) => EXACT.test(l));
    const dir = path.slice(0, path.lastIndexOf('/'));
    const name = path.slice(dir.length + 1).replace(/\.md$/, '');
    const who = roleNamed(path, door.project);
    const isFinal = FINALS.includes(name) || name === 'owner';
    const finals = isFinal ? [] : FINALS.map((n) => {
      const file = `${dir}/${n}.md`;
      if (!door.ask(`f ${file}`, 'f').length) return { n };
      const e = own(file)[0]; if (!e) door.asIn(`own ${file}`); // it's there and makes no step
      return { n, e };
    }).filter((x) => x.e);
    const into = (finals.find((x) => x.n === who) || finals[0] || {}).e;
    const roll = into ? into.id : null;
    if (mine) { if (mine.rolls_into === null && roll && mine.id !== roll) mine.rolls_into = roll; return; }
    for (const x of door.ask(door.verdict(text), 'f').map((f) => f.path).filter((p) => p !== path).sort()) {
      if (own(x).length || (x < path && found(x))) return;
      door.asIn(`own ${x}`); // a copy that makes no step of its own
    }
    door.asIn(`own ${path}`); // nor does this one
    const c = idx.addedBy(path);
    const w = writtenBy(c);
    const st = stateOfVerdict(EXACT.exec(L[at])[1]);
    const folder = dir.split('/')[1] || '';
    const spec = (/^(S-\d+)(?:-|$)/.exec(folder) || [])[1];
    made.add(add({
      kind: 'review', sourceId: path, source: fileSource(door, path), title: firstHeading(text) || NR,
      outcome: verdictOutcome(door, text, at + 1, c), state: st, word: wordOf(EXACT.exec(L[at])[1]),
      who, writer: w.writer, recorded_at: w.recorded_at,
      piece: (into && into.piece) || (spec && specPiece(door, spec)) || itemOfPath(dir) || NR, session: w.session, run: w.run, rolls_into: roll,
    }).id);
  };
  door.each('f', /^reviews\//, ({ path, text }) => {
    if (!door.verdict(text)) return;
    const mine = own(path);
    if (!mine.length) { if (found(path)) tell(path, text, null); return; }
    for (const e of mine) door.on(e, () => { if (found(path)) tell(path, text, e); });
  });
}

/** The experiment a registration's line 1 names, or null. */
const registrationOf = (text) => { const l1 = lines(text)[0] || ''; const m = /^# Experiment registration — (\S+)/.exec(l1) || /^# Experiment (\S+) —/.exec(l1); return m ? m[1] : null; };

/** (xiv)'s file names: 'plan' for a spec's review round, 'build' for a build's, 'triage' for a Triage return, else null. */
export function xivFile(name) {
  if (/^_plan-review-s\d{3}r?-round\d+-verbatim$/.test(name)) return 'plan';
  if (/^_(?:draft\d+-)?plan-review-(?:round\d+|confirm)-verbatim$/.test(name)) return 'plan';
  if (/^_confirmation-review/.test(name)) return 'plan';
  if (/^_build-review-round\d+-verbatim$/.test(name) || /^_build-review-s\d{3}(?:-round\d+)?(?:-verbatim)?$/.test(name)) return 'build';
  if (/^_triage-[\w-]+-verbatim$/.test(name)) return 'triage';
  return null;
}

/** A (xiv) file's rounds: its parts under headings naming a spec and a round where two or more, else rule (xi)'s. */
function specParts(text) {
  const L = lines(text);
  const heads = [];
  L.forEach((l, i) => { if (/^#{1,2}\s/.test(l) && specIds(l).length === 1 && /round \d+/i.test(l)) heads.push(i); });
  if (heads.length < 2) {
    const rs = rounds(text);
    if (rs.length === 1 && rs[0].whole) {
      const h = L.find((l) => /^#{1,2}\s/.test(l)) || '';
      rs[0].heading = h.replace(/^#+\s*/, '');
    }
    return rs;
  }
  return heads.map((h, j) => {
    const end = j + 1 < heads.length ? heads[j + 1] : L.length;
    let v = null; let at = null;
    for (let i = h + 1; i < end; i += 1) { const w = verdictLine(L[i]); if (w) { v = w; at = i + 1; break; } }
    return { k: Number((/round (\d+)/i.exec(L[h]) || [])[1]) || j + 1, heading: L[h].replace(/^#+\s*/, ''), line: h + 1, verdict: v, verdictLine: at, end };
  });
}


/** (xiii)'s six tests on a Critic's check's title: 'cold', 'readiness', 'premortem', or null (no event). */
export function criticCheckKind(title) {
  const t = String(title);
  const pathQ = /(?<![/\w-])(?:questions|queue)\/[\w.-]+\.md/.test(t.replace(/decisions\/questions\//g, ''));
  const wordQ = /(?<![A-Za-z0-9/-])(questions?|cards?)(?![A-Za-z0-9/-])/i.test(t) && !/research question/i.test(t);
  if (pathQ || wordQ) return 'cold';
  if (/definition-of-ready/i.test(t) || word('readiness').test(t) || briefOfProjectDocument(t)) return 'readiness';
  if (word('pre-mortems?|premortems?').test(t) && word('problems?').test(t)) return 'premortem';
  if (word('lines?|neutral|neutrality|neutral-phrasing|research|experiments?|registrations?|dry runs?').test(t) || /docs\/PROJECT\.md/.test(t)) return null;
  if (word('cold read|cold reading|cold readings|read cold').test(t)) return 'cold';
  return null;
}

/** Test (2)'s third form: `brief` or `briefs` whose next path is the project document. */
function briefOfProjectDocument(t) {
  const re = /(?<![A-Za-z0-9])briefs?(?![A-Za-z0-9])/gi;
  let m;
  while ((m = re.exec(t))) {
    const next = /[\w.-]*\/[\w./-]+/.exec(t.slice(m.index + m[0].length));
    if (next && /^docs\/(PROJECT|projects\/[\w-]+)\.md/.test(next[0])) return true;
  }
  return false;
}

const EXCLUDE = word('Design reviewers?|pictures?|security|dry runs?|lines?|experiments?|checks');
const BUILD_WHO = word('Reviewers?|build reviews?');
const BUILD_WHAT = word('stages?|builds?');
const SPEC_WHO = word('Critics?|Reviewers?|plan reviews?');
const SPEC_WHAT = word('plans?|drafts?|amendments?');

/** (ix)(h)'s class of a heading: 'build', 'spec' or null. */
function roundClass(h) {
  if (EXCLUDE.test(h)) return null;
  if (BUILD_WHO.test(h) && BUILD_WHAT.test(h)) return 'build';
  if (SPEC_WHO.test(h) && !BUILD_WHAT.test(h) && (specIds(h).length || SPEC_WHAT.test(h))) return 'spec';
  return null;
}

function otherDirRounds(door, path, name, text, add, byWriter, pieceOf, outcomeAt) {
  const L = lines(text);
  const top = firstHeading(text);
  const vls = L.map((l, i) => [verdictLine(l), i]).filter(([v]) => v && /^(PASS|FAIL)$/.test(v));
  const out = [];
  const make = (cls, verdict, heading, line, suffix, at) => {
    const ids = specIds(heading).length ? specIds(heading) : specIds(top);
    if (ids.length > 1) return; // open question 24's
    const w = byWriter(path);
    const st = stateOfVerdict(verdict);
    const title = cls === 'build' ? (verdict === 'PASS' ? 'The build passes independent review' : 'The build fails independent review')
      : (verdict === 'PASS' ? 'The spec passes its review' : 'The spec fails its review');
    add({
      kind: 'review', sourceId: path + suffix, source: fileSource(door, path, suffix ? line : null), title, outcome: outcomeAt(path, at),
      state: st, word: stateWord(st), who: NR, writer: w.writer, recorded_at: w.recorded_at,
      piece: ids.length ? pieceOf(ids[0]) : NR, session: w.session, run: w.run,
    });
  };
  if (!top) {
    // A file with no heading is told by its name alone.
    let cls = null;
    if (/^_plan-review-|^_plan-critic-/.test(name)) cls = 'spec';
    else if (/^_build-review-/.test(name) && !/security/.test(name)) cls = 'build';
    if (!cls || !vls.length) return out;
    make(cls, vls[0][0], '', 1, '', vls[0][1] + 1);
    return out;
  }
  if (vls.length <= 1) {
    const cls = roundClass(top);
    const v = vls.length ? vls[0][0] : headingVerdict(top);
    if (cls && v && /^(PASS|FAIL)$/.test(v)) make(cls, v, top, 1, '', vls.length ? vls[0][1] + 1 : null);
    return out;
  }
  // Several verdict lines: each its own part, under the nearest heading above it below the previous one.
  if (EXCLUDE.test(top)) return out;
  let prev = -1;
  const parts = [];
  for (const [v, i] of vls) {
    let h = -1;
    for (let j = i - 1; j > prev; j -= 1) if (/^#/.test(L[j])) { h = j; break; }
    if (h < 0) return out; // a verdict line with no heading of its own: open question 24's
    parts.push({ v, h, i });
    prev = i;
  }
  for (const part of parts) {
    const heading = L[part.h].replace(/^#+\s*/, '');
    const cls = roundClass(`${top} ${heading}`);
    if (cls) make(cls, part.v, heading, part.h + 1, `#part-${part.h + 1}`, part.i + 1);
  }
  return out;
}
