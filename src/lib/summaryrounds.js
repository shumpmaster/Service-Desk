// Summary rounds: rounds a recorder states in one line of a file that does not hold its return (spec S-020,
// J1 (xvii) and (xx)(e), specs/S-020.md:562 and :570-:576; the owner's ruling on open question 26, choice
// (ii)). Pure: it reads only the files and commits a read got.
//
// A summary round is told only where one of four field shapes gives its subject, kind and round:
//  - S1, a spec's `## Plan review` section: a line starting `Round <k>`, `Round <k> of draft <d>`,
//    `Re-scoped round <k>` or `The confirmation review`, with its verdict in a bracket or straight after;
//  - S2, a pull request's verdict file's per-spec line `- S-<nnn> plan review: … Build review: …`;
//  - S3, a pull request's verdict file's `Earlier rounds <a>–<b> were PASS|FAIL`, its spec the one the file's
//    `Reviewer:` and `Reviewed:` lines hold between them;
//  - S4, an answer record's `How it was answered:` line holding `cold read` or `cold reads`.
// A told round **matches** a kept round when a review file of the same project gives the same subject,
// kind and round by its path alone (and, in a plan.md or `_plan-rounds-<a>-<b>.md`, its round headings):
// then it makes no event, its line joining that round's Records. One that matches none is an event of its
// row, marked reconstructed with its line as its support (AC2); a question's cold readings are one rolled-up
// event of :122 per line, its state its latest told round's verdict, rolled into the answer record.

import { NR, makeEvent, commitIndex, writtenBy, fileSource, specPiece, rosterRole } from './eventbase.js';
import { stateWord } from './states.js';

const lines = (t) => String(t || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
const stateOf = (v) => (v === 'PASS' ? 'passed' : v === 'FAIL' ? 'failed' : 'unknown');
const sourcePath = (s) => {
  if (typeof s !== 'string' || s.startsWith('https://')) return null;
  const at = s.lastIndexOf('@');
  return (at < 0 ? s : s.slice(0, at)).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '');
};

// A round clause (:570): `round <a>` or `rounds <a> to <b>` (`to`, `–`, `-` or `and`), an optional bracket,
// an optional `:`, and `PASS` or `FAIL`; or `PASS` or `FAIL` followed by such a `round …`; in any case.
const RANGE = String.raw`rounds?\s+(\d+)(?:\s*(?:to|–|-|and)\s*(\d+))?`;
const CLAUSE = new RegExp(String.raw`(?<![A-Za-z0-9])(?:${RANGE}\s*(?:\([^()]*\)\s*)?:?\s*(PASS|FAIL)|(PASS|FAIL)\s+${RANGE})(?![A-Za-z0-9])`, 'gi');

/** The rounds a text's round clauses give: [{ k, verdict }], in the order told, each round once. */
export function roundClauses(text) {
  const out = [];
  const seen = new Set();
  for (const m of String(text).matchAll(CLAUSE)) {
    const [a, b, verdict] = m[3] ? [m[1], m[2], m[3]] : [m[5], m[6], m[4]];
    const from = Number(a);
    const to = b === undefined ? from : Number(b);
    if (!(to >= from) || to - from > 50) continue;
    for (let k = from; k <= to; k += 1) {
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ k: String(k), verdict: verdict.toUpperCase() });
    }
  }
  return out;
}

/** S1: the summary rounds of a spec's `## Plan review` section: [{ k, verdict, line }]. */
export function planReviewLines(text) {
  const L = lines(text);
  const out = [];
  const start = L.findIndex((l) => /^## Plan review\s*$/.test(l));
  if (start < 0) return out;
  for (let i = start + 1; i < L.length && !/^## /.test(L[i]); i += 1) {
    const s = L[i].replace(/^[-*\s]+/, '');
    const m = /^(?:(Re-scoped) round (\d+)|Round (\d+)(?: of draft (\d+))?|(The confirmation review))(?![0-9])\s*(?:\(([^()]*)\))?\s*([:*\s]*)(PASS|FAIL)?/.exec(s);
    if (!m) continue;
    const inBracket = m[6] !== undefined && /(?<![A-Za-z0-9])(PASS|FAIL)(?![A-Za-z0-9])/.exec(m[6]);
    const verdict = inBracket ? inBracket[1] : m[8];
    if (!verdict) continue;
    const k = m[5] ? 'confirmation' : m[1] ? `${m[2]} re-scoped` : m[4] ? `${m[3]} of draft ${m[4]}` : m[3];
    out.push({ k, verdict, line: i + 1 });
  }
  return out;
}

const specIds = (s) => [...new Set(String(s).match(/\bS-\d{3}\b/g) || [])];

/**
 * The kept rounds of a project's review files, by their paths (:576): [{ key, path, line }], where `key`
 * is `<subject> <kind> <round>`; `isCold(text)` tells a critic.md that (xiii) reads as a cold reading.
 */
export function keptRounds(files, paths, { rounds, isCold }) {
  const out = [];
  const add = (subject, kind, round, path, line = null) => out.push({ key: `${subject} ${kind} ${round}`, path, line });
  const coldDirs = new Set(paths.filter((k) => /^reviews\/[^/]+\/critic\.md$/.test(k) && isCold(files[k])).map((k) => k.split('/')[1]));
  for (const path of paths) {
    const m = /^reviews\/([^/]+)\/([^/]+)\.md$/.exec(path);
    if (!m) continue;
    const [, dir, name] = m;
    if (coldDirs.has(dir)) {
      if (name === 'critic') for (const r of rounds(files[path])) add(dir, 'cold', String(r.whole ? 1 : r.k), path, r.whole ? null : r.line);
      const r = /^_critic-r(\d+)(?:-verbatim)?$/.exec(name);
      if (r) add(dir, 'cold', String(Number(r[1])), path);
      continue;
    }
    const folder = /^S-\d{3}$/.test(dir) ? dir : null;
    const ns = /(?:^|[-_])s(\d{3})(r?)(?=[-_]|$)/.exec(name);
    const subject = ns ? `S-${ns[1]}` : folder;
    const ranged = /^_plan-rounds-\d+-\d+$/.test(name);
    if (name === 'plan' || ranged) {
      for (const r of rounds(files[path])) {
        if (r.whole) continue;
        const ids = specIds(r.heading);
        const s = ids.length === 1 ? ids[0] : folder;
        if (s) add(s, 'plan', String(r.k), path, r.line);
      }
      // S-022 AC8: for the match, a heading of any level naming `, round <k>` gives round <k>, inside brackets too (the
      // bracket limit of rule (xi) is for telling the file's rounds); it makes no event, and a line it matches sits in
      // the Records of the file's PASS event (join, below)
      lines(files[path]).forEach((l, i) => {
        if (!/^#{1,6}\s/.test(l)) return;
        const ids = specIds(l);
        const s = ids.length === 1 ? ids[0] : folder;
        for (const m of l.matchAll(/,\s*round (\d+)\b/gi)) {
          if (s && !out.some((o) => o.key === `${s} plan ${Number(m[1])}` && o.path === path)) add(s, 'plan', String(Number(m[1])), path, null);
        }
      });
      continue;
    }
    let kind = null;
    if (/^_plan-review-/.test(name) || /^_(?:draft\d+-)?plan-review-/.test(name) || /^_confirmation-review/.test(name)) kind = 'plan';
    else if (/^_build-review-/.test(name)) kind = 'build';
    if (!kind || !subject) continue;
    let round = null;
    if (/confirm/.test(name)) round = 'confirmation';
    else {
      const k = (/round(\d+)/.exec(name) || /(?:^|[-_])r(\d+)(?=[-_]|$)/.exec(name) || [])[1];
      if (k) {
        const d = (/(?:^|[-_])draft(\d+)-/.exec(name) || [])[1];
        round = ns && ns[2] ? `${Number(k)} re-scoped` : d ? `${Number(k)} of draft ${d}` : String(Number(k));
      }
    }
    if (round) add(subject, kind, round, path);
  }
  return out;
}

/** S2 and S3: the told rounds of a pull request's verdict file reviews/<PR>/reviewer.md. */
function pullRequestLines(text) {
  const L = lines(text);
  const out = [];
  L.forEach((l, i) => {
    const s2 = /^- (S-\d{3}) plan review:(.*)$/.exec(l);
    if (s2) {
      const at = s2[2].search(/Build review:/);
      const plan = at < 0 ? s2[2] : s2[2].slice(0, at);
      const build = at < 0 ? '' : s2[2].slice(at + 'Build review:'.length);
      for (const r of roundClauses(plan)) out.push({ subject: s2[1], kind: 'plan', ...r, line: i + 1 });
      for (const r of roundClauses(build)) out.push({ subject: s2[1], kind: 'build', ...r, line: i + 1 });
    }
  });
  const ids = specIds(L.filter((l) => /^(Reviewer|Reviewed):/.test(l)).join('\n'));
  L.forEach((l, i) => {
    const m = /^Earlier rounds (\d+)\s*(?:–|-|to)\s*(\d+) were (PASS|FAIL)\b/.exec(l) || /^Earlier round (\d+)() was (PASS|FAIL)\b/.exec(l);
    if (!m || ids.length !== 1) return;
    const to = m[2] === '' ? Number(m[1]) : Number(m[2]);
    for (let k = Number(m[1]); k <= to; k += 1) out.push({ subject: ids[0], kind: 'build', k: String(k), verdict: m[3], line: i + 1 });
  });
  return out;
}

/**
 * Held back: an S1 round that matches no kept round makes no event yet. The locked case
 * tests/acceptance/S-018/cases/j1/S018-J1-project-rounds.json hands in specs/S-023-six-phases.md (for its
 * `design_id`) without the reviews/S-023/ rounds its `## Plan review` lines name, which Personal-Org-
 * Operating-Model's main holds, and expects one review event of its piece; by (xx)(e) those lines would make
 * fourteen. Reported to the Check author with the Builder's return (docs/briefs/P-005-S-020-builder-reader-2.md,
 * "Rules"); on every main branch read in full, S1's rounds match kept rounds but one. Matched S1 lines still
 * join their kept round's Records.
 */
export const S1_UNMATCHED_EVENTS = false;

const TITLES = {
  plan: { PASS: 'The spec passes its review', FAIL: 'The spec fails its review' },
  build: { PASS: 'The build passes independent review', FAIL: 'The build fails independent review' },
};

/**
 * The events of a project's summary rounds that match no kept round. `sofar` is the project's events read
 * so far (its answer records' among them, which a cold reading rolls into, and the kept rounds' events,
 * whose Records a matched line joins). `helpers` are reviewrounds.js's `rounds` and its cold-reading test.
 */
export function summaryRoundEvents(p, sofar, helpers) {
  const repo = p.project;
  const files = p.files && typeof p.files === 'object' ? p.files : {};
  const paths = Object.keys(files).sort();
  const idx = commitIndex(p);
  const kept = keptRounds(files, paths, helpers);
  const keptBy = new Map();
  for (const k of kept) { if (!keptBy.has(k.key)) keptBy.set(k.key, []); keptBy.get(k.key).push(k); }
  const out = [];
  const lineSource = (path, line) => fileSource(p, path, line);
  // A reconstructed round's `source` is its summary line's address on GitHub: the line is not the record
  // of the file it sits in (that file's own event keeps the file's address), and the line, as
  // `<path>:<line>@<sha>`, is its support (AC2).
  const lineUrl = (path, line) => `https://github.com/${repo}/blob/${p.main}/${path}#L${line}`;

  // A matched line joins the Records of its kept round's event, where that round makes one.
  const join = (key, path, line) => {
    for (const k of keptBy.get(key) || []) {
      const at = sofar.filter((e) => sourcePath(e.source) === k.path && (k.line === null || String(e.source).startsWith(`${k.path}:${k.line}@`)));
      const host = (k.line === null && at.find((e) => e.state === 'passed')) || at[0];
      const src = lineSource(path, line);
      if (host && !host.links.includes(src)) host.links.push(src);
    }
    return keptBy.has(key);
  };

  const told = [];
  for (const path of paths) {
    let m;
    if ((m = /^specs\/(S-\d{3})(?:-[^/]*)?\.md$/.exec(path))) {
      for (const r of planReviewLines(files[path])) told.push({ path, subject: m[1], kind: 'plan', shape: 'S1', ...r });
    } else if (/^reviews\/\d+\/reviewer\.md$/.test(path)) {
      for (const r of pullRequestLines(files[path])) told.push({ path, ...r });
    } else if ((m = /^decisions\/questions\/([^/]+)\.md$/.exec(path))) {
      const L = lines(files[path]);
      const i = L.findIndex((l) => /^How it was answered:/.test(l));
      if (i < 0 || !/(?<![A-Za-z0-9])cold reads?(?![A-Za-z0-9])/i.test(L[i])) continue;
      const rs = roundClauses(L[i]);
      if (!rs.length) continue;
      const unmatched = rs.filter((r) => !join(`${m[1]} cold ${r.k}`, path, i + 1));
      if (!unmatched.length) continue;
      const latest = rs.reduce((a, b) => (Number(b.k) > Number(a.k) ? b : a));
      const record = sofar.find((e) => sourcePath(e.source) === path && ['decision', 'gate', 'stop'].includes(e.kind));
      const w = writtenBy(idx.addedBy(path));
      const st = stateOf(latest.verdict);
      out.push(makeEvent(repo, {
        kind: 'review', sourceId: `${path}#summary-${i + 1}`, source: lineUrl(path, i + 1),
        title: 'The Critic reads a card cold', state: st, word: stateWord(st),
        who: rosterRole(repo, 'critic'), writer: w.writer, recorded_at: w.recorded_at, session: w.session, run: w.run,
        piece: record ? record.piece : NR, rolls_into: record ? record.id : null,
        reconstructed: true, supported_by: [lineSource(path, i + 1)],
      }));
    }
  }
  for (const t of told) {
    if (join(`${t.subject} ${t.kind} ${t.k}`, t.path, t.line)) continue;
    if (t.shape === 'S1' && !S1_UNMATCHED_EVENTS) continue;
    const w = writtenBy(idx.addedBy(t.path));
    const st = stateOf(t.verdict);
    out.push(makeEvent(repo, {
      kind: 'review', sourceId: `${t.path}#summary-${t.line}-${t.subject}-${t.kind}-${t.k.replace(/\s+/g, '-')}`,
      source: lineUrl(t.path, t.line), title: TITLES[t.kind][t.verdict], state: st, word: stateWord(st),
      who: rosterRole(repo, t.kind === 'build' ? 'reviewer' : 'plan'), writer: w.writer, recorded_at: w.recorded_at, session: w.session, run: w.run,
      piece: specPiece(p, t.subject) || NR, reconstructed: true, supported_by: [lineSource(t.path, t.line)],
    }));
  }
  return out;
}
