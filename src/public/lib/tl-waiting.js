// What waits on the owner, as the timeline's home needs it (S-020: J4, :708; AC18, AC54, AC16). Pure: no fetch, no clock,
// no store; the moment of the read is handed in.
//
// J4's list is one list, made once per read by the desk's card-making code. This module makes it in J4's form,
// { id, project, kind, name, title, due_at, changed_at, open_key, holds_up, order, rank }, from what the desk already
// lists today: the read model's waiting items (src/lib/model.js buildModel's `flagged`, S-009's one rule for decision
// cards, gate and pull-request cards as the desk lists them, the hold, merge and missing cards), with owner questions
// taken by J4's question rule instead of the read model's (the rule's path tests, below), and the portfolio's queue/
// cards listed while their file is in queue/. What is not built of J4 here is named in the brief's return (M8's
// piece): AC59's handovers (no batch 1 record exists yet, so J4 has none today), `changed_at`'s pull-request spell,
// the merge card's leaving on a tip merged by hand (it needs GitHub's compare, which a read hands in as `compare`
// only on the page), and the alert route's filter (J5's, not home's).

import config from './config.js';
import { buildModel, recordKind, parseRecord } from './model.js';
import { flaggedWait, waitKey } from './waiting.js';
import { parseCardPath, questionName, parseQuestion } from './records.js';

export const NR = 'not recorded';

/** J4's `name` of a card by its gate (one name per kind everywhere, AC53). */
export const GATE_NAMES = Object.freeze({
  'dor-fail': 'Readiness card', stop: 'Stop card', failure: 'Failure card',
  dor: 'Design gate', criteria: 'Build gate', launch: 'Launch gate',
});
/** The gates whose cards are gate cards (J4 `gate`); every other card is a decision card (`card`). */
export const GATE_KINDS = Object.freeze(['dor', 'criteria', 'launch']);
/** A gate holds up its phase (J4 `holds_up`): the phase it opens (src/lib/j11.js GATE_PHASE's words). */
export const GATE_HOLDS = Object.freeze({ dor: 'Design', criteria: 'Build', launch: 'Launch' });

const repoName = (p) => String(p).split('/').pop();
const list = (v) => (Array.isArray(v) ? v : []);
const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const ms = (t) => (typeof t === 'string' ? Date.parse(t) : NaN);
const iso = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString().replace(/\.000Z$/, 'Z') : null);

/** The desk's configuration entry for a repository (src/config/projects.json), or a v3 project's defaults (a project connected later, AC62). */
export function projectConfigOf(repo) {
  const r = repoName(repo).toLowerCase();
  const p = (config.projects || []).find((x) => repoName(x.repo).toLowerCase() === r);
  if (p) return p;
  const portfolio = Boolean(config.portfolio && repoName(config.portfolio.repo).toLowerCase() === r);
  return { name: repoName(repo), repo, defaultBranch: (portfolio && config.portfolio.defaultBranch) || 'main', model: 'v3', portfolio };
}

/** Each file's first and last commit in the read (J1's commits), as the read model's `history` holds them. */
function historyOf(p) {
  const h = new Map();
  for (const c of list(p.commits)) {
    const at = c && c.commit && c.commit.committer && c.commit.committer.date;
    if (!Number.isFinite(ms(at))) continue;
    for (const f of list(c.files)) {
      if (!f || typeof f.filename !== 'string') continue;
      const cur = h.get(f.filename) || { oldest: at, newest: at };
      if (ms(at) < ms(cur.oldest)) cur.oldest = at;
      if (ms(at) > ms(cur.newest)) cur.newest = at;
      h.set(f.filename, cur);
    }
  }
  return h;
}

/** The read model's input for one project of J1's read form (`{ project, main, files, commits, pulls, runs, … }`). */
export function modelInputOf(p, now) {
  const project = projectConfigOf(p.project);
  const files = map(p.files);
  const tree = new Map(Object.keys(files).map((path) => [path, { sha: `${path}@${p.main || ''}` }]));
  const records = new Map();
  for (const [path, text] of Object.entries(files)) {
    const kind = recordKind(path, project.model);
    if (!kind || typeof text !== 'string') continue;
    try {
      const rec = parseRecord(kind, text, path);
      if (rec) records.set(path, rec);
    } catch {
      // a record that can't be parsed is left unread, as the page leaves it
    }
  }
  const pulls = list(p.pulls).filter((x) => x && (x.state === undefined || x.state === 'open'));
  const runs = list(p.runs).filter((r) => r && (!p.main || !r.head_sha || r.head_sha === p.main));
  const history = historyOf(p);
  // A hold card whose adding commit is not among the read's commits was added before every commit read, so it is older
  // than any hold card the read saw added (the model's newestHold otherwise leaves the newest undecided).
  const holds = [...tree.keys()].filter((x) => /^queue\/ci-hold-[0-9a-f]{12}\.md$/.test(x));
  if (holds.some((x) => history.has(x))) for (const x of holds) if (!history.has(x)) history.set(x, { oldest: '1970-01-01T00:00:00Z', newest: '1970-01-01T00:00:00Z', beforeRead: true });
  return { project, config, tree, records, history, pullPages: [JSON.stringify(pulls)],
    checkPages: list(p.runs).length ? [JSON.stringify({ workflow_runs: runs })] : null, checksState: 'ok', now: new Date(now) };
}

/** J4's question rule (specs/S-020.md:708): the open owner questions of a project's main branch, by path tests alone. */
export function openQuestionNames(paths) {
  const all = new Set(paths);
  const keepsAnswers = [...all].some((x) => x.startsWith('decisions/'));
  const answeredQ = new Set();
  for (const x of all) {
    const m = /^reviews\/[^/]+\/_owner-answer-q(\d+)\.md$/.exec(x);
    if (m) answeredQ.add(Number(m[1]));
  }
  const out = [];
  for (const path of [...all].sort()) {
    const name = questionName(path);
    if (!name || name.startsWith('_')) continue;
    if (all.has(`decisions/questions/${name}.md`)) continue;
    if (!keepsAnswers) {
      const q = /^Q-(\d+)-/.exec(name);
      if (q && answeredQ.has(Number(q[1]))) continue;
    }
    out.push({ name, path });
  }
  return out;
}

/** The milestones of a spec's `milestones:` line, from the files read, or null. */
function specMilestones(files, spec) {
  if (!spec) return null;
  const path = Object.keys(files).find((x) => x === `specs/${spec}.md` || x.startsWith(`specs/${spec}-`));
  const m = path ? /^milestones:\s*(.+)$/m.exec(files[path]) : null;
  if (!m) return null;
  const ids = m[1].split(/[,\s]+/).map((x) => x.trim()).filter((x) => /^M[0-9A-Z]+$/.test(x));
  return ids.length ? ids : null;
}

/** What a step holds up (J4 `holds_up`): a gate its phase; a step of an item the milestones of that item's spec; else not recorded. */
function holdsUpOf({ gate, item }, files, records) {
  if (gate && GATE_HOLDS[gate]) return { phase: GATE_HOLDS[gate], milestones: [] };
  if (!item) return NR;
  const st = records.get(`status/${item}.toml`);
  const spec = st && st.ok && st.fields ? st.fields.spec : null;
  const ids = specMilestones(files, spec);
  return ids ? { phase: null, milestones: ids } : NR;
}

const DAY_MS = 24 * 3600 * 1000;
/**
 * When S-009's rule shows a card: a gate card at its `card` entry; a decision card at the first of its `card` entry plus
 * 24 hours and the commit that brought notes with a recommended word to main (that commit's time when the read holds it;
 * when it does not, the `card` entry's time, the earliest the notes could have shown it). Null when no entry is recorded.
 */
function shownAt(c, raisedAt, history) {
  const raised = raisedAt instanceof Date && !Number.isNaN(raisedAt.getTime()) ? raisedAt.getTime() : null;
  if (raised == null) return null;
  if (GATE_KINDS.includes(c.gate)) return iso(new Date(raised));
  const word = c.cos && c.cos.word;
  if (!word) return iso(new Date(raised + DAY_MS));
  const h = history.get(`decisions/${c.item}/${c.gate}-${c.n}-notes.md`);
  const notesAt = h && !h.beforeRead ? ms(h.newest) : NaN;
  if (!Number.isFinite(notesAt)) return iso(new Date(raised));
  return iso(new Date(Math.min(raised + DAY_MS, Math.max(raised, notesAt))));
}

/** A read model's waiting items as J4 entries, for one project (questions left to J4's question rule). */
export function entriesOfModel(repo, model, { files = {}, records = new Map(), history = new Map(), deploys = false, headAt = null } = {}) {
  const out = [];
  const firstAt = (path) => {
    const h = path && history.get(path);
    return h && h.oldest && !h.beforeRead ? h.oldest : headAt || NR;
  };
  for (const f of (model && model.flagged) || []) {
    // Questions are J4's question rule's (questionEntries); deploys are every run awaiting review (deployEntries).
    // On the page, where J1's runs are not at hand, `deploys` takes the read model's own (its run's attempt not read: 1).
    if (f.kind === 'question' || f.kind === 'pr-recording' || (f.kind === 'deploy' && !deploys)) continue;
    const w = flaggedWait(repo, f);
    if (f.kind === 'card') {
      const c = f.card;
      const kind = GATE_KINDS.includes(c.gate) ? 'gate' : 'card';
      const id = c.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const due = shownAt(c, f.raisedAt, history) || firstAt(c.path);
      out.push({ id, project: repo, kind, name: GATE_NAMES[c.gate] || c.gate, title: (c.parsed && c.parsed.title) || f.title,
        due_at: due, changed_at: due, open_key: waitKey(repo, 'card', c.path), holds_up: holdsUpOf({ gate: c.gate, item: c.item }, files, records) });
    } else if (f.kind === 'hold') {
      const id = f.hold.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const due = firstAt(f.hold.path);
      out.push({ id, project: repo, kind: 'hold', name: 'Hold card', title: f.title, due_at: due, changed_at: due,
        open_key: w ? w.key : waitKey(repo, 'hold', f.hold.path), holds_up: NR });
    } else if (f.kind === 'merge') {
      const id = f.merge.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const due = firstAt(f.merge.path);
      out.push({ id, project: repo, kind: 'merge', name: f.merge.step === 'conflict' ? 'Merge conflict' : 'Merge by hand', title: f.title,
        due_at: due, changed_at: due, open_key: w ? w.key : waitKey(repo, 'merge', f.merge.path), holds_up: holdsUpOf({ item: f.merge.item }, files, records) });
    } else if (f.kind === 'status-card') {
      const item = String(f.key).replace(/^status:/, '');
      const due = firstAt(`status/${item}.toml`);
      out.push({ id: `status:${item}`, project: repo, kind: 'missing card', name: 'Card file not found', title: f.title,
        due_at: due, changed_at: due, open_key: waitKey(repo, 'missing-card', `status/${item}.toml`), holds_up: holdsUpOf({ item }, files, records) });
    } else if (f.kind === 'deploy' && f.deploy && f.deploy.id != null) {
      out.push({ id: `deploy:${f.deploy.id}/1`, project: repo, kind: 'deploy', name: 'Deploy', title: f.title,
        due_at: headAt || NR, changed_at: headAt || NR, open_key: waitKey(repo, 'deploy', f.deploy.id), holds_up: NR });
    } else if (f.kind === 'pr') {
      const due = iso(f.raisedAt) || headAt || NR;
      out.push({ id: `pr:${f.pr.number}`, project: repo, kind: 'pull request', name: 'Pull request', title: f.title,
        due_at: due, changed_at: due, open_key: waitKey(repo, 'pr', f.pr.number), holds_up: NR });
    }
  }
  return out;
}

/**
 * J4's deploys: in a project marked `deploysNeedOwner`, every run awaiting the owner's review, each run and attempt an
 * entry of its own (`deploy:<run id>/<run attempt>`, a re-run raising its attempt is a new wait), from J1's runs.
 */
export function deployEntries(repo, runs) {
  if (projectConfigOf(repo).deploysNeedOwner !== true) return [];
  const out = [];
  const seen = new Set();
  for (const r of list(runs)) {
    if (!r || r.status !== 'waiting' || !Number.isInteger(r.id)) continue;
    const id = `deploy:${r.id}/${Number.isInteger(r.run_attempt) ? r.run_attempt : 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const due = typeof r.created_at === 'string' ? r.created_at : NR;
    out.push({ id, project: repo, kind: 'deploy', name: 'Deploy', title: `${r.display_title || r.name || 'A deploy'}: waiting for your approval`,
      due_at: due, changed_at: due, open_key: waitKey(repo, 'deploy', r.id), holds_up: NR });
  }
  return out;
}

/** J4's question entries for one project: its open questions by the question rule. */
export function questionEntries(repo, paths, { files = {}, records = new Map(), history = new Map(), headAt = null } = {}) {
  return openQuestionNames(paths).map(({ name, path }) => {
    const rec = records.get(path);
    const text = files[path];
    const title = rec && rec.title ? rec.title : typeof text === 'string' ? parseQuestion(text, name).title : name;
    const h = history.get(path);
    const due = h && h.oldest ? h.oldest : headAt || NR;
    const item = (/^([PQ]-\d{3})-/.exec(name) || [])[1] || null;
    // its piece's spec: the one its name names (`…-S-009-…`), else its item's
    const named = (/(?:^|-)(S-\d{3})(?:-|$)/.exec(name) || [])[1];
    const ids = named ? specMilestones(files, named) : null;
    return { id: `question:${name}`, project: repo, kind: 'question', name: 'Question', title, due_at: due, changed_at: due,
      open_key: waitKey(repo, 'question', path), holds_up: ids ? { phase: null, milestones: ids } : holdsUpOf({ item }, files, records) };
  });
}

/** The portfolio's cards: each file in its queue/, listed while it is there (src/lib/portfolio.js QUEUE_FILE_RE's rule). */
export function portfolioEntries(repo, paths, { files = {}, history = new Map(), headAt = null } = {}) {
  const out = [];
  for (const path of [...paths].sort()) {
    const m = /^queue\/((?!README\.md$)[^/_][^/]*)\.md$/.exec(path);
    if (!m) continue;
    const c = parseCardPath(path);
    const gate = c ? c.gate : null;
    const h = history.get(path);
    const due = h && h.oldest ? h.oldest : headAt || NR;
    const text = files[path];
    const title = typeof text === 'string' ? (text.replace(/\r\n?/g, '\n').split('\n')[0] || '').replace(/^#\s*/, '') || m[1] : m[1];
    out.push({ id: m[1], project: repo, kind: gate && GATE_KINDS.includes(gate) ? 'gate' : 'card', name: (gate && GATE_NAMES[gate]) || gate || 'Card',
      title, due_at: due, changed_at: due, open_key: waitKey(repo, 'card', path), holds_up: gate && GATE_HOLDS[gate] ? { phase: GATE_HOLDS[gate], milestones: [] } : NR });
  }
  return out;
}

const phaseOf = (e) => (e.holds_up !== NR && e.holds_up && e.holds_up.phase ? 1 : 0);
const msOf = (e) => (e.holds_up !== NR && e.holds_up ? list(e.holds_up.milestones).length : 0);
const hardOf = (e) => (e.kind === 'gate' || e.name === 'Stop card' ? 1 : 0);
const dueOf = (e) => (Number.isFinite(ms(e.due_at)) ? ms(e.due_at) : Infinity);

/** J4's `rank` (home's order, PriorityList): a phase first, then the most milestones, then gates and stop cards, then the earliest due, then id. */
export function rankCompare(a, b) {
  return (phaseOf(b) - phaseOf(a)) || (msOf(b) - msOf(a)) || (hardOf(b) - hardOf(a)) || (dueOf(a) - dueOf(b))
    || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) || (a.project < b.project ? -1 : a.project > b.project ? 1 : 0);
}

/** Gives each entry its `order` (the order made, project by project, as the desk publishes it) and its `rank` (1 first). */
export function ranked(entries) {
  const withOrder = entries.map((e, i) => ({ ...e, order: i + 1 }));
  const byRank = [...withOrder].sort(rankCompare);
  byRank.forEach((e, i) => { e.rank = i + 1; });
  return byRank;
}

/** J4's list for one project of J1's read form. */
export function projectWaiting(p, now) {
  const cfg = projectConfigOf(p.project);
  const files = map(p.files);
  const paths = Object.keys(files);
  const input = modelInputOf(p, now);
  const head = list(p.commits).find((c) => c && c.sha === p.main);
  const headAt = head && head.commit && head.commit.committer && typeof head.commit.committer.date === 'string' ? head.commit.committer.date : null;
  const ctx = { files, records: input.records, history: input.history, headAt: headAt || iso(new Date(now)) };
  if (cfg.portfolio) return [...portfolioEntries(p.project, paths, ctx), ...questionEntries(p.project, paths, ctx)];
  let model = null;
  try {
    model = buildModel(input);
  } catch {
    model = null; // the read model could not be made from this read: its cards are not listed, its questions still are
  }
  return [...entriesOfModel(p.project, model, ctx), ...questionEntries(p.project, paths, ctx), ...deployEntries(p.project, p.runs)];
}

/** J4's list for a read (`{ now, projects }`), in `rank` order. */
export function waitingList(input) {
  const now = input && input.now;
  const all = [];
  for (const p of list(input && input.projects)) if (p && typeof p.project === 'string') all.push(...projectWaiting(p, now));
  return ranked(all);
}
