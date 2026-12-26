#!/usr/bin/env node
// The timeline's weekly sample (spec S-020 AC42, V9; S-027 AC9): for one week, 20 events and every step that waited on the
// owner, each with every field the timeline shows and the record it names, for someone who did not build the timeline to
// check by hand against the records.
//
//   node src/tools/weekly-sample.mjs --week <any day of it, YYYY-MM-DD> --clones <the folder holding a full copy of each repository>
//       --out <a folder outside any repository> [--seed <words>]
//
// It writes timeline-sample-<Monday>.txt and, for the projects GitHub does not call public, a file of their own with
// PRIVATE in its name. It ends with 0 when both are written, and 2, NOT DONE, when anything it needed could not be read:
// a sample short of something says so by not being there.
//
// It reads the records and the desk's own code, nothing else: Git, and GitHub through `gh api` with GET alone (the reads
// of ready-weekly.mjs), so nothing here can write, and the sign-in stays with gh. The copies are read, never changed.
//
// The events are those of the timeline's list as the desk makes it today (ready-list.mjs makeSet), whose place in time
// falls in the week, Monday to Sunday in the owner's time zone. How the 20 are drawn: drawn(), below.
// The steps that waited are found by running the desk's own waiting list (lib/tl-waiting.js) on the records as they stood
// at each moment of the week at which one of them changed, since a step answered within the week is on no list today.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { weekStart, nextWeekStart } from '../lib/metrics.js';
import { buildModel, missingCards, neededReads, parseRecord, recordKind } from '../lib/model.js';
import { PULLS_MAX } from '../lib/pulls.js';
import { DEPLOY_WORKFLOW, GOVERNANCE_WORKFLOW, classifyPull, parsePulls } from '../lib/records.js';
import { dayDateTime, dayKey, durationText } from '../lib/timefmt.js';
import { stateWord } from '../lib/states.js';
import { timeOf } from '../lib/tl-page.js';
import { NR, eventSheet, itTookOf, kindWord, linksOf, ownerMark, ownerWordsOf, recordsOf, refOf, sessionNameOf, waitSheet, whoWords, writerWords } from '../lib/tl-sheets.js';
import { entriesOfModel, openQuestionNames, portfolioEntries, questionEntries, reachedMainOf, splitWaiting } from '../lib/tl-waiting.js';
import { makeSet } from './ready-list.mjs';
import { NotDone, besides, clean, ghGet, mergeWords, pullsFor, reader, run, text } from './ready-weekly.mjs';

export const SAMPLE = 20;
const DAY_MS = 24 * 3600 * 1000;
const REVIEW_DAYS = 30; // GitHub fails a run whose review is not given within 30 days, so an older one can't have waited in the week
const ms = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? t : null; };
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const plural = (k, one, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
const shown = (v) => v !== null && v !== undefined && v !== '';

// ---------- the draw ----------
/**
 * The sample: `size` of `events` ([{ id, project, kind }]), by `seed` alone. Each turn goes to the project with the fewest
 * drawn so far, within it to the kind with the fewest drawn, and there to the event whose id comes first; every tie, and
 * that order, is by the SHA-256 of the seed, a line break and the name. So the same events and seed give the same sample
 * on any machine, in whatever order the events come.
 */
export function drawn(events, seed, size = SAMPLE) {
  const rank = (name) => createHash('sha256').update(`${seed}\n${name}`).digest('hex');
  const groups = new Map();
  for (const e of events) {
    const k = `${e.project}\n${e.kind}`;
    if (!groups.has(k)) groups.set(k, { project: e.project, rank: rank(k), taken: 0, left: [] });
    groups.get(k).left.push({ e, rank: rank(e.id) });
  }
  const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  for (const g of groups.values()) g.left.sort((a, b) => cmp(a.rank, b.rank));
  const projects = new Map([...groups.values()].map((g) => [g.project, { taken: 0, rank: rank(g.project) }]));
  const out = [];
  while (out.length < size) {
    const g = [...groups.values()].filter((x) => x.left.length).sort((a, b) => (projects.get(a.project).taken - projects.get(b.project).taken)
      || cmp(projects.get(a.project).rank, projects.get(b.project).rank) || (a.taken - b.taken) || cmp(a.rank, b.rank))[0];
    if (!g) break;
    g.taken += 1;
    projects.get(g.project).taken += 1;
    out.push(g.left.shift().e);
  }
  return out;
}

// ---------- the records as they stood ----------
/** One repository's records at any of its commits, from Git: each file parsed once, by its fingerprint. */
export function recordsIn(git, model, repo) {
  const parsed = new Map();
  const texts = new Map();
  const histories = new Map();
  const textsOf = (shas) => {
    const want = [...new Set(shas)].filter((sha) => !texts.has(sha));
    if (!want.length) return;
    const all = run(git, ['cat-file', '--batch'], `${want.join('\n')}\n`);
    let i = 0;
    for (const sha of want) {
      const nl = all.indexOf(10, i);
      const size = Number(all.toString('utf8', i, nl).split(' ')[2]);
      texts.set(sha, new TextDecoder().decode(all.subarray(nl + 1, nl + 1 + size)));
      i = nl + 1 + size + 1;
    }
  };
  /** A path's commits up to `head`, newest first, in the form of GitHub's list. */
  const commitsOn = (head, path) => {
    const f = text(git, ['log', '-z', '--format=%H%x00%P%x00%ct%x00%s', head, ...(path ? ['--', `:(literal)${path}`] : [])]).split('\0');
    const out = [];
    for (let i = 0; i + 3 < f.length; i += 4) out.push({ sha: f[i], parents: f[i + 1].split(' ').filter(Boolean).map((sha) => ({ sha })), commit: { message: f[i + 3], committer: { date: iso(Number(f[i + 2]) * 1000) } } });
    return out;
  };
  /** The commit of main that brought the file `head` holds at `path` (S-023 AC1): the newest on its first-parent line to add it. */
  const broughtOn = (head, path) => {
    const [sha, t] = text(git, ['log', '-1', '--first-parent', '-m', '--no-renames', '--diff-filter=A', '--format=%H %ct', head, '--', `:(literal)${path}`]).trim().split(' ');
    return sha ? { at: iso(Number(t) * 1000), sha } : null;
  };
  return {
    textsOf, texts, commitsOn,
    fileAt: (sha, path) => { try { return text(git, ['cat-file', 'blob', `${sha}:${path}`]); } catch { return null; } },
    merged: (tip, head) => { try { run(git, ['merge-base', '--is-ancestor', tip, head]); return 'merged'; } catch { return 'failed'; } },
    /** What the desk's scheduler holds of a commit: { tree, records }. */
    at(head) {
      const tree = new Map(text(git, ['ls-tree', '-r', '-z', '--full-tree', head]).split('\0').filter(Boolean).map((l) => [l.slice(l.indexOf('\t') + 1), l.slice(0, l.indexOf('\t')).split(' ')])
        .filter(([, m]) => m[1] === 'blob').map(([path, m]) => [path, { sha: m[2] }]));
      const kinds = [...tree].map(([path, e]) => [path, e.sha, model ? recordKind(path, model) : /^(?:queue|questions)\/.*\.md$/.test(path) ? 'text' : null]).filter(([, , kind]) => kind);
      textsOf(kinds.map(([, sha]) => sha));
      const records = new Map();
      for (const [path, sha, kind] of kinds) {
        const k = `${path}\n${sha}`;
        if (!parsed.has(k)) parsed.set(k, kind === 'text' ? { text: texts.get(sha) } : parseRecord(kind, texts.get(sha), path));
        if (parsed.get(k)) records.set(path, parsed.get(k));
      }
      return { tree, records };
    },
    /** The histories of `paths` as the desk keeps GitHub's (its scheduler's: a path's oldest and newest commits, and the one of main that brought it). */
    histories(head, tree, paths, onMain) {
      for (const path of histories.keys()) if (!tree.has(path)) histories.delete(path); // one that comes back has a new history
      const out = new Map();
      for (const path of paths) {
        const e = tree.get(path);
        if (!e) continue;
        let h = histories.get(path);
        if (!h || h.sha !== e.sha) {
          const all = commitsOn(head, path);
          if (!all.length) throw new NotDone(`Git holds no history of a file of ${repo}`);
          const oldest = all[all.length - 1];
          histories.set(path, h = { sha: e.sha, oldest: oldest.commit.committer.date, newest: all[0].commit.committer.date, oldestSha: oldest.sha });
          // the steps the desk dates by main: a project's own files (it reads no main line of the portfolio's)
          if (model && /^(queue|questions|decisions)\//.test(path)) h.main = broughtOn(head, path);
        }
        const { sha, ...kept } = h;
        out.set(path, onMain.has(h.oldestSha) ? { ...kept, oldestMain: true } : kept);
      }
      return out;
    },
  };
}

/**
 * The project's waiting list as the desk's own code makes it (public/timeline.js deskWorld, the same calls) from the records
 * at `head`, at the moment `now`. `more`: { pulls, runs, deployments, statuses } as GitHub gives them, those that count at
 * that moment. Returns { entries, needs, tree }: `needs` the steps the desk could not date.
 */
function waitingAt({ project, portfolio, held, head, line, now, config, more }) {
  const { tree, records } = held.at(head);
  const paths = [...tree.keys()];
  const questions = openQuestionNames(paths).map((q) => q.path);
  if (portfolio) {
    const history = held.histories(head, tree, [...paths.filter((p) => /^queue\//.test(p)), ...questions], line);
    const ctx = { records, history };
    const { dated, needs } = splitWaiting([...portfolioEntries(project.repo, paths, ctx), ...questionEntries(project.repo, paths, ctx)]);
    return { entries: dated, needs, tree };
  }
  const need = neededReads(project, tree, records, new Date(now), { head });
  const history = held.histories(head, tree, new Set([...need.history, ...need.dates.history, ...questions]), line);
  const compare = new Map(need.compare.map((c) => [c.base, held.merged(c.base, head)]));
  const checkPages = [JSON.stringify({ workflow_runs: more.runs })];
  const model = buildModel({ project, config, tree, records, history, compare, pullPages: [JSON.stringify(more.pulls)], checkPages, checksState: 'ok', now: new Date(now) });
  // a card that went missing: its status file's history, and the file at each commit's first parent, as the desk reads them
  const gone = new Map(missingCards(tree, records).map((x) => [x.path, held.commitsOn(head, x.path)]));
  const filesAt = {};
  for (const [path, commits] of gone) for (const c of commits) if (c.parents.length) (filesAt[c.parents[0].sha] ||= {})[path] = held.fileAt(c.parents[0].sha, path);
  const missing = gone.size ? { filesAt, fileHistory: (path) => gone.get(path) || null, reachedMain: reachedMainOf({ main: head, commits: held.commitsOn(head) }) } : {};
  const ctx = { records, history, tree, pullEvents: more.pullEvents, runs: more.runs, deployments: more.deployments, deploymentStatuses: more.statuses, ...missing };
  const { dated, needs } = splitWaiting([...entriesOfModel(project.repo, model, { ...ctx, deploys: true }), ...questionEntries(project.repo, paths, ctx)]);
  return { entries: dated, needs, tree };
}

/** The spells in which a pull request was open and not a draft: [{ from, to (null while it lasts), end }], from GitHub's record of it. */
export function spellsOf(p, events) {
  const moves = events.map((e) => ({ t: ms(e.created_at), what: e.event })).filter((e) => ['ready_for_review', 'convert_to_draft', 'closed', 'reopened'].includes(e.what)).sort((a, b) => a.t - b.t);
  const first = moves.find((e) => /draft|ready/.test(e.what));
  let draft = first ? first.what === 'ready_for_review' : p.draft === true;
  let open = true;
  let from = draft ? null : ms(p.created_at);
  const out = [];
  for (const e of moves) {
    if (e.what === 'closed') open = false; else if (e.what === 'reopened') open = true; else draft = e.what === 'convert_to_draft';
    if (from != null && (!open || draft)) { out.push({ from, to: e.t, end: open ? 'it went back to draft' : p.merged_at && ms(p.merged_at) >= e.t - 5000 && ms(p.merged_at) <= e.t + 5000 ? 'it was merged' : 'it was closed' }); from = null; }
    else if (from == null && open && !draft) from = e.t;
  }
  if (from != null) out.push({ from, to: null, end: null });
  return out;
}

/** What GitHub alone says of a project's waits in the week: its pull requests' spells, the deploys that waited for a review, and the governance runs that clear a hold card. */
function fromGitHub({ project, read, from, to, holds }) {
  const repo = `repos/${project.repo}`;
  const all = (path, what, pick = (v) => v, until = () => false) => {
    const out = [];
    for (let next = path; next;) {
      const r = read.json(next, what);
      const page = pick(r.v);
      if (!Array.isArray(page)) throw new NotDone(`GitHub's answer for ${what} is not a list`);
      out.push(...page);
      next = page.length && until(page[page.length - 1]) ? null : r.next;
    }
    return out;
  };
  const open = all(`${repo}/pulls?state=open&per_page=100`, 'the open pull requests');
  const changed = all(`${repo}/pulls?state=all&sort=updated&direction=desc&per_page=100`, 'the pull requests changed since', (v) => v, (p) => ms(p.updated_at) < from);
  const pulls = [];
  for (const p of new Map([...changed, ...open].map((x) => [x.number, x])).values()) {
    if (ms(p.created_at) >= to || (p.closed_at && ms(p.closed_at) < from)) continue;
    const asOpen = { ...p, state: 'open', draft: false };
    if (!classifyPull(parsePulls([JSON.stringify([asOpen])]).pulls[0], project).flagged) continue;
    const events = all(`${repo}/issues/${p.number}/events?per_page=100`, `pull request #${p.number}'s record`);
    const spells = spellsOf(p, events).filter((s) => s.from < to && (s.to == null || s.to > from));
    if (spells.length) pulls.push({ p: asOpen, events, spells });
  }
  const between = (a, b) => `${iso(a)}..${iso(b)}`;
  const runsOf = (path, a, b, more = '') => all(`${repo}/actions/workflows/${path.split('/').pop()}/runs?${more}created=${encodeURIComponent(between(a, b))}&per_page=100`, `the runs of ${path}`, (v) => v.workflow_runs);
  const deploys = [];
  if (project.model === 'v3' && project.deploysNeedOwner === true) {
    for (const r of runsOf(DEPLOY_WORKFLOW, from - REVIEW_DAYS * DAY_MS, to)) {
      if (r.status === 'completed' && ms(r.updated_at) < from) continue;
      const near = all(`${repo}/deployments?sha=${r.head_sha}&per_page=100`, 'the deployments of a commit')
        .filter((d) => ms(d.created_at) >= ms(r.run_started_at) && (r.status !== 'completed' || ms(d.created_at) <= ms(r.updated_at)));
      const statuses = {};
      for (const d of near) statuses[String(d.id)] = all(`${repo}/deployments/${d.id}/statuses?per_page=100`, 'a deployment\'s record');
      for (const d of near) {
        const said = statuses[String(d.id)].filter((s) => String(s.target_url).includes(`/actions/runs/${r.id}/`)).sort((a, b) => ms(a.created_at) - ms(b.created_at));
        const asked = said.find((s) => s.state === 'waiting');
        if (!asked) continue;
        const next = said.find((s) => s.state !== 'waiting' && ms(s.created_at) >= ms(asked.created_at));
        const spell = { from: ms(asked.created_at), to: next ? ms(next.created_at) : null, end: next ? `its deployment went on to "${next.state}"` : null };
        if (spell.from < to && (spell.to == null || spell.to > from)) deploys.push({ run: { ...r, status: 'waiting', conclusion: null }, deployments: near, statuses, spells: [spell] });
      }
    }
  }
  const governance = holds ? runsOf(GOVERNANCE_WORKFLOW, from - 7 * DAY_MS, to, `branch=${encodeURIComponent(project.defaultBranch)}&`) : [];
  return { pulls, deploys, governance };
}

/** Every step of a project on the owner's list at any moment of [from, to): [{ project, entry, fields, records, head, tree, spells, before }], and those the desk could not date. */
function waitsIn({ project, portfolio, git, read, from, to, config, tz }) {
  const f = text(git, ['log', '-z', '--first-parent', '--format=%H%x00%ct%x00%s', `refs/remotes/origin/${project.defaultBranch}`]).split('\0');
  const line = [];
  for (let i = 0; i + 2 < f.length; i += 3) line.push({ sha: f[i], t: Number(f[i + 1]) * 1000, words: f[i + 2] });
  line.reverse();
  for (let i = 1; i < line.length; i += 1) line[i].t = Math.max(line[i].t, line[i - 1].t); // main never moves back in time
  const onMain = new Set(line.map((c) => c.sha));
  const before = line.filter((c) => c.t <= from).pop();
  const moves = line.filter((c) => c.t > from && c.t < to);
  const heads = [...(before ? [{ ...before, t: from }] : []), ...moves];
  const held = recordsIn(git, portfolio ? null : project.model, project.repo);
  const holds = !portfolio && heads.some((h) => /^queue\/ci-hold-/m.test(text(git, ['ls-tree', '--name-only', h.sha, 'queue/'])));
  const hub = portfolio ? { pulls: [], deploys: [], governance: [] } : fromGitHub({ project, read, from, to, holds });

  const spells = [...hub.pulls.map((x) => ({ key: `pr:${x.p.number}`, x })), ...hub.deploys.map((x) => ({ key: `deploy:${x.run.id}`, x }))];
  // the moments: each change of a record, with what changed
  const at = new Map([[from, []]]);
  const mark = (t, why) => { if (t == null || t < from || t >= to) return; if (!at.has(t)) at.set(t, []); at.get(t).push(why); };
  for (const c of moves) mark(c.t, { of: 'records', words: `main moved to ${c.sha.slice(0, 8)}, "${c.words}"` });
  for (const g of hub.governance) if (g.status === 'completed') mark(ms(g.updated_at), { of: 'records', words: `the rules check on ${g.head_sha.slice(0, 8)} ended: ${g.conclusion}` });
  for (const { key, x } of spells) for (const s of x.spells) { mark(s.from, { of: key }); if (s.to != null) mark(s.to, { of: key, words: s.end }); }
  const times = [...at.keys()].sort((a, b) => a - b);

  const out = new Map();
  const undated = new Map();
  times.forEach((t, i) => {
    const until = times[i + 1] ?? to;
    const head = heads.filter((h) => h.t <= t).pop();
    if (!head) return; // the repository was not there yet
    const now = until - 1000 >= t ? until - 1000 : t;
    const on = (x) => x.spells.some((s) => s.from <= t && (s.to == null || s.to > t));
    const deploys = hub.deploys.filter(on);
    const governance = hub.governance.filter((g) => g.head_sha === head.sha && ms(g.created_at) <= t)
      .map((g) => (g.status === 'completed' && ms(g.updated_at) > t ? { ...g, status: 'in_progress', conclusion: null } : g));
    const up = hub.pulls.filter(on);
    // each wait counts from its last move to ready by then (S-034 AC4)
    const pullEvents = Object.fromEntries(up.map((x) => [x.p.number, x.events.filter((e) => ms(e.created_at) <= t)]));
    const more = { pulls: up.map((x) => x.p), pullEvents, runs: [...governance, ...deploys.map((d) => d.run)], deployments: deploys.flatMap((d) => d.deployments), statuses: Object.assign({}, ...deploys.map((d) => d.statuses)) };
    const { entries, needs, tree } = waitingAt({ project, portfolio, held, head: head.sha, line: onMain, now, config, more });
    for (const n of needs) undated.set(n.id, { project: project.repo, id: n.id, kind: n.kind, needs: n.needs });
    for (const entry of entries) {
      let w = out.get(entry.id);
      if (!w) out.set(entry.id, w = { project: project.repo, spells: [], before: [] });
      const last = w.spells[w.spells.length - 1];
      if (last && last.to === t) last.to = until; else w.spells.push({ from: t, to: until, began: t === from });
      const sheet = sheetOf(entry, { project, tree, held, now, tz });
      const fields = fieldsOfWait(entry, sheet.node, now, tz);
      if (w.fields) for (const [k, v] of w.fields) { const next = fields.find((x) => x[0] === k); if ((next ? next[1] : null) !== v && !w.before.some((x) => x[0] === k && x[1] === v)) w.before.push([k, v]); }
      Object.assign(w, { entry, fields, records: sheet.card.records, head: head.sha, tree });
    }
  });
  for (const w of out.values()) {
    for (const s of w.spells) {
      const why = s.to < to ? (at.get(s.to) || []).filter((x) => x.words && (/^(pr|deploy):/.test(w.entry.id) ? w.entry.id.split('/')[0] === x.of : x.of === 'records')) : [];
      s.end = s.to >= to ? null : why.map((x) => x.words).join('; ') || 'time alone, or a record this can\'t name';
    }
  }
  return { waits: [...out.values()].sort((a, b) => a.spells[0].from - b.spells[0].from || (a.entry.id < b.entry.id ? -1 : 1)), undated: [...undated.values()] };
}

/** The step's own sheet, by the desk's code, with the records it stands on as the page holds them. */
function sheetOf(entry, { project, tree, held, now, tz }) {
  // a step's sheet reads its card or question, its gate's case and its notes, and no other file
  const paths = [...tree.keys()].filter((p) => /^(?:queue|questions|decisions|docs\/gates|reviews)\/.*\.md$/.test(p) && (/^(?:queue|questions)\//.test(p) || p.includes(String(entry.id).slice(0, 5))));
  held.textsOf(paths.map((p) => tree.get(p).sha));
  const files = Object.fromEntries(paths.map((p) => [p, held.texts.get(tree.get(p).sha)]));
  return waitSheet(entry, { files, project, now, tz, closeHref: '#', url: `https://github.com/${project.repo}` });
}

// ---------- the rows ----------
const at = (v, now, tz) => { const t = ms(v); return t == null ? NR : `${dayDateTime(t, now, tz)} Chicago time (${v})`; };
/** The address that opens a record a row names, at the version the list read, or at `head`. */
export function addressOf(project, ref, head) {
  const s = String(ref);
  if (/^https?:\/\//.test(s)) return s;
  const r = refOf(project, s);
  if (!r || !r.path) return null;
  const l = /:(\d+)(?:-(\d+))?(?:#[^@]*)?(?:@[0-9a-f]{7,40})?$/.exec(s);
  return `https://github.com/${project}/blob/${r.version || head}/${r.path.split('/').map(encodeURIComponent).join('/')}${l ? `?plain=1#L${l[1]}${l[2] ? `-L${l[2]}` : ''}` : ''}`;
}
/** An event's fields as its row and its sheet show them: [[label, words]]. */
export function fieldsOfEvent(e, { now, tz, sessions = [], files = {}, pullHead = () => null, rolled = [], titleOfId = () => null }) {
  const { places, session, tag } = eventSheet(e, { now, tz, closeHref: '#', sessions, files, pullHead });
  const s = sessions.find((x) => x && x.session === session);
  const you = ownerMark(e);
  const quote = ownerWordsOf(e, files);
  const kinds = new Map();
  for (const r of rolled) kinds.set(kindWord(r), (kinds.get(kindWord(r)) || 0) + 1);
  const placed = timeOf(e);
  return [
    ['Kind', kindWord(e)], ['Title', places.title], ['State', e.state_word || NR],
    [e.occurred_at === NR ? 'When (as recorded; when it happened is not recorded)' : 'When', placed == null ? NR : at(iso(placed), now, tz)],
    ['Recorded at', e.recorded_at === NR ? NR : at(e.recorded_at, now, tz)],
    ['Who acted', whoWords(e.who)], ['On behalf of', shown(e.on_behalf_of) ? whoWords(e.on_behalf_of) : null], ['Record written by', writerWords(e.writer)],
    ['Whose decision', you && you.words], ['Your words, quoted', quote && `${quote.said} "${quote.words}"`],
    ['Project', e.project], ['Piece of work', e.piece], ['Milestone', places.milestone], ['Outcome', places.outcome], ['Number in the list', e.number],
    ['Session', tag === 'Claude' ? `${session}${s && sessionNameOf(s) !== NR ? `, "${s.name}"` : ''}` : tag ? `${NR} (it opens the ${tag === 'Run' ? 'run' : 'pull request'})` : 'none shown'],
    ['Session\'s name', s ? sessionNameOf(s) : null], ['Session set out to', s && s.doing], ['Session took', tag === 'Claude' ? (s ? itTookOf(s) : NR) : null],
    ['Its branch', places['pull branch']],
    ['Reconstructed', e.reconstructed ? 'yes: worked out from the records below, not stated by one' : null], ['Kept', e.kept === 'kept' ? null : e.kept],
    ['Rolled into', shown(e.rolls_into) ? titleOfId(e.rolls_into) || e.rolls_into : null],
    ['Steps rolled into it', rolled.length ? [...kinds].map(([k, n]) => `${n} ${k}`).join(', ') : null],
  ].filter(([, v]) => shown(v));
}
/** What a waiting step's sheet draws in its middle part, line by line in its own order: [[label, words]]; its buttons are left out. */
function linesOfSheet(node) {
  const is = (n, c) => String((n.attrs && n.attrs.class) || '').split(' ').includes(c);
  const words = (n) => (n && typeof n === 'object' ? (n.children || []).map(words).join('') : String(n ?? '')).replace(/\s+/g, ' ');
  const out = [];
  const walk = (n, choice) => {
    if (!n || typeof n !== 'object') return;
    const c = n.attrs && n.attrs['data-choice'] ? `Choice ${n.attrs['data-choice']}` : choice;
    if (is(n, 'ab') || is(n, 'acts') || is(n, 'ck') || n.tag === 'pre') return;
    if (n.tag !== 'p') { for (const x of n.children || []) walk(x, c); return; }
    const [first, ...rest] = n.children;
    if (is(n, 'ln') && first && first.tag === 'b') out.push([`${c ? `${c}, ` : ''}${words(first).replace(/:$/, '')}`, words({ children: rest }).trim()]);
    else out.push([is(n, 'cw') ? `${c}, in full` : c || (is(n, 'om') ? 'Outlook' : 'The sheet says'), n.children.map((x) => words(x).trim()).filter(Boolean).join(is(n, 'cl') || is(n, 'om') ? ' · ' : ' ')]);
  };
  const part = (n, want) => (n && typeof n === 'object' ? [...(want(n) ? [n] : []), ...(n.children || []).flatMap((x) => (want(n) ? [] : part(x, want)))] : []);
  for (const n of part(node, (x) => is(x, 'om') || is(x, 'tl-dc'))) walk(n, null);
  // each label its own, so that a field that changed in the week is told from another of its name
  const met = new Map();
  return out.map(([k, v]) => { met.set(k, (met.get(k) || 0) + 1); return [met.get(k) > 1 ? `${k} (${met.get(k)})` : k, v]; });
}
/** A waiting step's fields as the list and its sheet show them: [[label, words]]. */
function fieldsOfWait(e, node, now, tz) {
  const h = e.holds_up;
  return [
    ['Kind', e.name && e.name !== NR ? e.name : e.kind], ['Title', e.title], ['State', stateWord('waiting on you')], ['Project', e.project], ['Its id', e.id],
    ['Waiting since', at(e.due_at, now, tz)], ['Last changed', e.changed_at === NR ? NR : at(e.changed_at, now, tz)],
    ['Holds up', !h || h === NR ? NR : [h.phase && `the ${h.phase} phase`, ...(h.milestones || [])].filter(Boolean).join(', ') || NR],
    ...linesOfSheet(node),
  ].filter(([, v]) => shown(v));
}

const line = (k, v) => `   ${k}: ${String(v).replace(/\s*\n\s*/g, ' / ')}`;
/** A row's fields, its kind left to its heading; those "not recorded" named together at the end, so that a phone shows the rest. */
function fieldLines(fields) {
  const said = fields.slice(1).filter(([, v]) => v !== NR);
  const not = fields.slice(1).filter(([, v]) => v === NR).map(([k]) => k);
  return [...said.map(([k, v]) => line(k, v)), ...(not.length ? [line('Shown as "not recorded"', not.join('; '))] : [])];
}
function eventRow(i, x) {
  const { e, head } = x;
  const named = (refs, words) => refs.flatMap((ref) => { const a = addressOf(e.project, ref, head); return a ? [`   - ${words}: ${a}`] : []; });
  const records = new Set(recordsOf(e).map((r) => r.opens));
  const has = (ref) => { const r = refOf(e.project, ref); return r && records.has(r.opens); };
  const links = linksOf(e).map((r) => (/^https?:/.test(r.opens) ? r.opens : r.version ? `${r.path}@${r.version}` : r.path));
  return [`${i}. ${kindWord(e)}`, ...fieldLines(x.fields), '   Check it against:', ...named([e.source], 'the record it names'), ...named((e.supported_by || []).filter((r) => r !== e.source && has(r)), 'what else it rests on'),
    ...named(links, 'a link it shows'), '   Right? ____   What differs: ____', ''];
}
function waitRow(i, w, { now, tz }) {
  const spell = (s) => `${s.began ? 'already waiting when the week began' : `from ${at(iso(s.from), now, tz)}`}, ${s.end == null ? 'still waiting when the week ended' : `to ${at(iso(s.to), now, tz)}, ${durationText(s.to - s.from)}${s.began ? ' into the week' : ''}. It ended when ${s.end}`}`;
  const [, pr] = /^pr:(\d+)$/.exec(w.entry.id) || [];
  const [, runId] = /^deploy:(\d+)/.exec(w.entry.id) || [];
  const [, item] = /^status:(.+)$/.exec(w.entry.id) || [];
  const own = [...w.records, ...(item ? [`status/${item}.toml`] : [])].filter((p) => w.tree.has(p));
  const refs = pr ? [`https://github.com/${w.project}/pull/${pr}`] : runId ? [`https://github.com/${w.project}/actions/runs/${runId}`] : own.map((p) => addressOf(w.project, p, w.head));
  return [`${i}. ${w.fields[0][1]}`, ...fieldLines(w.fields),
    ...w.before.map(([k, v]) => line(`Earlier in the week, ${k}`, v)),
    ...(w.spells.length === 1 ? [line('On the list', spell(w.spells[0]))] : [`   On the list ${w.spells.length} times:`, ...w.spells.map((s) => `   - ${spell(s)}`)]),
    '   Check it against:', ...(refs.length ? refs.map((r) => `   - the record it names: ${r}`) : ['   - it names no record: that is a fault, write it down']), '   Right? ____   What differs: ____', ''];
}

/** The file's words. `part`: { events, waits, undated, choice, notes, others }. */
function fileOf(title, part, ctx) {
  const { week, seed, now, tz } = ctx;
  const n = part.events.length;
  return [title, `The week: ${week}. Times are Chicago time, with the record's own beside them.`, `Made ${iso(now)} with the desk's code ${ctx.code}.`, '',
    'WHAT TO DO', 'Each row\'s heading is its kind. For each row, open the record it names and compare each field. "not recorded" is right only where no record says. Write down each field that differs, and any step you know waited on the owner that is not here.',
    'V9 counts, over both of the week\'s files: a wrong kind, state, who or time; an event no record supports; a reconstructed step not marked as one; a value shown where the records say nothing.', '',
    'HOW THE EVENTS WERE DRAWN', `There were ${ctx.total} events in the week to choose from, in every project; ${ctx.taken} were drawn. ${part.others}`,
    `Seed: ${seed}`, 'Each turn went to the project with the fewest drawn, then to the kind with the fewest, then to the event first in the order of the seed\'s fingerprints (SHA-256). The same seed and records draw the same events.',
    ...part.choice, '', ...part.notes, '',
    `PART 1: ${n} OF THE EVENTS`, '', ...(n ? part.events.flatMap((x, i) => eventRow(i + 1, x)) : ['None.', '']),
    `PART 2: EVERY STEP THAT WAITED ON THE OWNER (${part.waits.length})`, '', ...(part.waits.length ? part.waits.flatMap((w, i) => waitRow(i + 1, w, { now, tz })) : ['None.', '']),
    ...(part.undated.length ? [`STEPS THE DESK COULD NOT DATE, SO DID NOT LIST (${part.undated.length})`, '', ...part.undated.map((u) => `- ${u.project}, ${u.kind} ${u.id}: it needs ${u.needs.join(', ')}`), ''] : []),
  ].join('\n').replace(/\b(?:gh[a-z]_|github_pat_)\w+/g, '(a token, left out)');
}

const NOTES = ['WHAT THIS CAN\'T SHOW',
  '- The rows are what the desk\'s code of today shows for that week\'s records, not a picture of the owner\'s screen that week.',
  '- A pull request\'s words are today\'s: GitHub\'s lists do not say what they were then.',
  '- A deploy that waited is looked for among the runs of desk-deploy.yml alone, and a run started again shows only its last start.',
  '- A run on GitHub (a check, a deploy) is not an event of the list this reads, as on the owner\'s phone. A handover waiting to be started is no step of the desk\'s list yet.',
  '- A question being asked in a session, or whose answer is being recorded: the desk then takes it off the owner\'s list, and this still lists it. So a step may look as if it waited longer than the owner saw.'];

/** One week's sample. Returns { files: [{ name, body }], counts }. */
export async function sampleOf({ week, clones, seed, get = ghGet, config, now = Date.now(), work, say = () => {}, code = 'at an unknown commit' }) {
  const tz = config.ownerTimeZone;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(week)) ? ms(`${week}T18:00:00Z`) : null; // noon or 13:00 in Chicago, whatever the season
  if (day == null || iso(day).slice(0, 10) !== week) throw new NotDone('--week is a day of the week wanted, such as 2026-12-16');
  const from = weekStart(day, tz);
  const end = nextWeekStart(day, tz);
  if (from >= now) throw new NotDone('that week has not begun');
  const to = Math.min(end, now);
  const monday = dayKey(new Date(from), tz);
  const drawBy = seed || `V9 ${monday}`;
  const read = reader(get);
  const { v: limit } = read.json('rate_limit', 'its limit');
  const left = limit?.resources?.core?.remaining;
  if (!(left >= 500)) throw new NotDone(`GitHub's hourly limit is too near: ${left ?? 'an unknown number of'} calls are left`);

  const all = [];
  const waits = [];
  const undated = [];
  const isPrivate = new Map();
  const unplaced = new Map();
  const portfolio = config.portfolio ? [{ name: 'portfolio', defaultBranch: 'main', ...config.portfolio, portfolio: true }] : [];
  for (const project of [...config.projects, ...portfolio]) {
    const repo = `repos/${project.repo}`;
    // only one GitHub itself calls public goes in the public file
    isPrivate.set(project.repo, read.json(repo, 'the repository').v.private !== false);
    say(`Reading ${project.repo}.`);
    const name = project.repo.split('/').pop();
    const git = besides(join(clones, name), join(work, `${name}.git`), project.repo);
    try { run(git, ['fetch', '-q', '--no-tags', 'origin', '+refs/heads/*:refs/remotes/origin/*']); } catch (e) { throw new NotDone(`Git could not fetch from GitHub (${clean(e.stderr)})`); }
    const found = waitsIn({ project, portfolio: Boolean(project.portfolio), git, read, from, to, config, tz });
    waits.push(...found.waits);
    undated.push(...found.undated);
    if (project.portfolio) continue; // its page keeps no list of events

    const head = text(git, ['rev-parse', `refs/remotes/origin/${project.defaultBranch}`]).trim();
    const pulls = { all: [], open: [] };
    for (let next = `${repo}/pulls?state=open&per_page=100`; next;) { const r = read.list(next, 'the open pull requests'); pulls.open.push(...r.v); next = r.next; }
    if (project.model === 'v3') for (let next = `${repo}/pulls?state=all&base=${encodeURIComponent(project.defaultBranch)}&sort=created&direction=desc&per_page=100`; next && pulls.all.length <= PULLS_MAX;) { const r = read.list(next, 'its pull requests'); pulls.all.push(...r.v); next = r.next; }
    const { value } = makeSet({ project, dir: git, commit: head, pulls: pullsFor(project, pulls, () => true, mergeWords(git, pulls.all)), at: iso(now - (now % 1000)), run: '1' }).list.built;
    // a pull request on the owner's list now reads so on its own row (tl-page.js asListed)
    const listed = new Set(parsePulls([JSON.stringify(pulls.open)]).pulls.filter((p) => classifyPull(p, project).flagged).map((p) => `https://github.com/${project.repo}/pull/${p.number}`));
    const asListed = (e) => (e.kind === 'pull request' && listed.has(e.source) ? { ...e, state: 'waiting on you', state_word: stateWord('waiting on you'), waits_on_owner: true } : e);
    const byId = new Map(value.events.map((e) => [e.id, e]));
    const branch = new Map([...pulls.all, ...pulls.open].map((p) => [p.number, p.head && p.head.ref]));
    unplaced.set(project.repo, value.events.filter((e) => timeOf(e) == null).length);
    for (const e of value.events) {
      const t = timeOf(e);
      if (t == null || t < from || t >= to) continue;
      all.push({ id: e.id, project: project.repo, kind: kindWord(e), t, head, draw: () => {
        const r = refOf(e.project, e.source);
        const own = r && r.path ? { [r.path]: (() => { try { return text(git, ['cat-file', 'blob', `${r.version || head}:${r.path}`]); } catch { return undefined; } })() } : {};
        const row = asListed(e);
        const parent = byId.get(e.rolls_into);
        return { e: row, head, t, fields: fieldsOfEvent(row, { now, tz, sessions: value.sessions || [], files: own, pullHead: (n) => branch.get(n) || null, rolled: value.events.filter((x) => x.rolls_into === e.id), titleOfId: () => parent && `${kindWord(parent)}: ${parent.plain_title !== NR ? parent.plain_title : parent.title}` }) };
      } });
    }
  }

  const taken = drawn(all, drawBy);
  const dayWords = (t) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t));
  const ctx = { week: `${dayWords(from)} to ${dayWords(end - DAY_MS / 2)}${to < end ? ', WHICH IS NOT OVER YET' : ''}`, seed: drawBy, now, tz, code, total: all.length, taken: taken.length };
  const partOf = (hidden) => {
    const mine = (x) => isPrivate.get(x.project) === hidden;
    const groups = new Map();
    for (const x of all.filter(mine)) { const k = `${x.project}, ${x.kind}`; const g = groups.get(k) || { of: 0, n: 0 }; g.of += 1; if (taken.includes(x)) g.n += 1; groups.set(k, g); }
    const events = taken.filter(mine).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1)).map((x) => x.draw());
    const others = taken.length - events.length;
    const lost = [...unplaced].filter(([p, n]) => n && isPrivate.get(p) === hidden);
    return { events, waits: waits.filter(mine), undated: undated.filter(mine), notes: NOTES,
      others: `${plural(events.length, 'is', 'are')} in this file${others ? ` and ${others} in the ${hidden ? 'public' : 'private'} projects' own` : ''}.`,
      choice: ['Drawn, of how many:', ...[...groups].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, g]) => `- ${k}: ${g.n} of ${g.of}`), ...lost.map(([p, n]) => `- ${p}: ${plural(n, 'event')} of its whole list ${n === 1 ? 'has' : 'have'} no recorded time, so could not be placed in a week`)] };
  };
  const [open, hidden] = [partOf(false), partOf(true)];
  return { counts: { events: all.length, drawn: taken.length, waits: waits.length, undated: undated.length, calls: read.seen.calls },
    files: [{ name: `timeline-sample-${monday}.txt`, body: fileOf('THE TIMELINE\'S WEEKLY SAMPLE (V9): the public projects', open, ctx) },
      { name: `timeline-sample-${monday}-PRIVATE.txt`, body: fileOf('THE TIMELINE\'S WEEKLY SAMPLE (V9): PRIVATE. Never put this file, or words from it, in a public repository', hidden, ctx) }] };
}

export async function main(argv, { get = ghGet, log = console.log, config = null, now = Date.now() } = {}) {
  const o = {};
  let work = null;
  try {
    for (let i = 0; i < argv.length; i += 2) {
      const k = /^--(week|clones|out|seed)$/.exec(argv[i]);
      if (!k || !argv[i + 1]) throw new NotDone(`can't read ${argv[i]}`);
      o[k[1]] = argv[i + 1];
    }
    for (const k of ['week', 'clones', 'out']) if (!o[k]) throw new NotDone(`--${k} is needed`);
    const out = resolve(o.out);
    mkdirSync(out, { recursive: true });
    // outside only where Git itself says there is no repository; any other failure (a folder of another user, a repository
    // that is gone) doesn't tell
    let inside = true;
    try {
      execFileSync('git', ['-C', out, 'rev-parse', '--git-dir'], { stdio: 'pipe', env: { ...process.env, LC_ALL: 'C' } });
    } catch (e) {
      if (!/^fatal: not a git repository \(or any /.test(String(e.stderr))) throw new NotDone(`Git can't tell whether --out is inside a repository (${clean((/^fatal: .*$/m.exec(String(e.stderr)) || [e.message])[0])})`);
      inside = false;
    }
    if (inside) throw new NotDone('--out is inside a repository. Choose a folder outside any, since one file is private');
    let code = 'at an unknown commit';
    try { code = `at ${text(dirname(fileURLToPath(import.meta.url)), ['rev-parse', 'HEAD']).trim()}`; } catch { /* not a repository's copy */ }
    work = mkdtempSync(join(tmpdir(), 'weekly-sample-'));
    const { files, counts } = await sampleOf({ week: o.week, clones: resolve(o.clones), seed: o.seed, get, config: config || (await import('../lib/config.js')).default, now, work, say: log, code });
    for (const f of files) writeFileSync(join(out, f.name), f.body, { mode: 0o600 });
    for (const f of files) log(`Written: ${join(out, f.name)}`);
    log(`DONE: ${counts.drawn} of ${plural(counts.events, 'event')}, and ${plural(counts.waits, 'step')} that waited on the owner${counts.undated ? `; ${counts.undated} more the desk could not date` : ''}. ${counts.calls} calls to GitHub.`);
    return 0;
  } catch (e) {
    log(`NOT DONE: no sample was made: ${e instanceof NotDone ? e.message : clean(e.message)}.`);
    return 2;
  } finally {
    if (work) rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
