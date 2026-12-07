// What waits on the owner, as the timeline's home needs it (S-020: J4, :708; AC18, AC54, AC16). Pure: no fetch, no clock,
// no store; the moment of the read is handed in.
//
// J4's list is one list, made once per read by the desk's card-making code. This module makes it in J4's form,
// { id, project, kind, name, title, due_at, changed_at, open_key, holds_up, order, rank }, from what the desk already
// lists today: the read model's waiting items (src/lib/model.js buildModel's `flagged`, S-009's one rule for decision
// cards, gate and pull-request cards as the desk lists them, the hold, merge and missing cards), with owner questions
// taken by J4's question rule instead of the read model's (the rule's path tests, below), and the portfolio's queue/
// cards listed while their file is in queue/. Every field is read from a record the read holds, or reads "not recorded"
// (AC1): a due time with no adding commit, pull request or deployment in the read is never filled from another moment.
// Not built of J4 here (M8's piece): AC59's handovers, the merge card's leaving on a tip merged by hand (it needs
// GitHub's compare, which a read hands in as `compare` only on the page), the alert route's filter (J5's), and the
// `views` of AC20.

import config from './config.js';
import { buildModel, recordKind, parseRecord } from './model.js';
import { flaggedWait, waitKey } from './waiting.js';
import { parseCardPath, questionName, parseQuestion } from './records.js';
import { specMilestones as specMs, GATE_PHASE } from './j11.js';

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

/**
 * Each file's commits among the read's (J1's commits): `added` the committer time of the commit that added it, when the
 * read holds that commit, else null; `touches` every committer time of a commit that touched it, oldest first; `oldest`
 * the adding time again (the read model's own field: null leaves the model unsure, as it is while the page reads a
 * file's history); `newest` the latest touch. `pr` the pull request number the adding commit names, if it names one.
 */
function historyOf(p) {
  const h = new Map();
  const at = (c) => c && c.commit && c.commit.committer && c.commit.committer.date;
  for (const c of list(p.commits)) {
    const t = at(c);
    if (!Number.isFinite(ms(t))) continue;
    for (const f of list(c.files)) {
      if (!f || typeof f.filename !== 'string') continue;
      const cur = h.get(f.filename) || { oldest: null, newest: null, added: null, touches: [], pr: null };
      cur.touches.push(t);
      if (!cur.newest || ms(t) > ms(cur.newest)) cur.newest = t;
      if (f.status === 'added' || (f.status === 'renamed' && f.previous_filename !== f.filename)) {
        if (!cur.added || ms(t) < ms(cur.added)) {
          cur.added = t;
          const m = /\(#(\d+)\)\s*$/m.exec(String((c.commit && c.commit.message) || '').split('\n')[0]) || /^Merge pull request #(\d+)/.exec(String((c.commit && c.commit.message) || ''));
          cur.pr = m ? Number(m[1]) : null;
        }
      }
      h.set(f.filename, cur);
    }
  }
  for (const v of h.values()) {
    v.touches.sort((a, b) => ms(a) - ms(b));
    v.oldest = v.added;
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
  const history = historyOf(p);
  // The newest hold card is known only when the read holds every hold card's adding commit; otherwise the read model's
  // own rule for a newest it cannot tell applies (each hold card flagged), so none is chosen by a guess.
  const holds = [...tree.keys()].filter((x) => /^queue\/ci-hold-[0-9a-f]{12}\.md$/.test(x));
  if (holds.length > 1 && holds.some((x) => !(history.get(x) && history.get(x).added))) for (const x of holds) history.delete(x);
  const pulls = list(p.pulls).filter((x) => x && (x.state === undefined || x.state === 'open'));
  const runs = list(p.runs).filter((r) => r && (!p.main || !r.head_sha || r.head_sha === p.main));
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

/** The path of a spec's file among the paths read, or null. */
const specPathOf = (paths, spec) => (spec ? [...paths].find((x) => x === `specs/${spec}.md` || x.startsWith(`specs/${spec}-`)) || null : null);

/** The milestones of a spec's `milestones:` line, from its text when read, else from its parsed record (the page's). */
function specIds(spec, { files = {}, records = new Map() }) {
  const path = specPathOf([...Object.keys(files), ...records.keys()], spec);
  if (!path) return null;
  const got = typeof files[path] === 'string' ? specMs(files[path]) : records.get(path) && records.get(path).milestones;
  return got && got.state === 'ok' && got.ids.length ? got.ids : null;
}

/** What a step holds up (J4 `holds_up`): a gate its phase; a step of an item the milestones of that item's spec; else not recorded. */
function holdsUpOf({ gate, item, spec = null }, ctx) {
  if (gate && GATE_HOLDS[gate]) return { phase: GATE_HOLDS[gate], milestones: [] };
  let named = spec;
  if (!named && item) {
    const st = ctx.records.get(`status/${item}.toml`);
    named = st && st.ok && st.fields ? st.fields.spec : null;
  }
  const ids = named ? specIds(named, ctx) : null;
  return ids ? { phase: null, milestones: ids } : NR;
}

const DAY_MS = 24 * 3600 * 1000;
const hOf = (history, path) => (path && history.get(path)) || null;
/** When the read shows a file reached main: its adding commit's time (J1's read), or its path history's first (the page's). */
function addedAt(history, path) {
  const h = hOf(history, path);
  if (!h) return null;
  if ('added' in h) return h.added || null;
  return typeof h.oldest === 'string' ? h.oldest : iso(h.oldest);
}
const newestOf = (h) => (h ? (typeof h.newest === 'string' ? h.newest : iso(h.newest)) : null);

/**
 * When S-009's rule first shows a decision card (AC40): the earlier of its `card` entry plus 24 hours and its notes with
 * a recommended word reaching main. The notes' moment is known only when the read holds the notes file's adding commit
 * and no later commit touched it (its words now are its words then). Null (not recorded) when a moment is not in the read.
 */
function shownAt(c, raisedAt, history) {
  const raised = raisedAt instanceof Date && !Number.isNaN(raisedAt.getTime()) ? raisedAt.getTime() : null;
  if (raised == null) return null;
  const word = c.cos && c.cos.word;
  if (!word) return iso(new Date(raised + DAY_MS));
  const h = hOf(history, `decisions/${c.item}/${c.gate}-${c.n}-notes.md`);
  const added = addedAt(history, `decisions/${c.item}/${c.gate}-${c.n}-notes.md`);
  if (!added || !h || ms(newestOf(h)) !== ms(added)) return null;
  return iso(new Date(Math.min(raised + DAY_MS, ms(added))));
}

/**
 * `changed_at`: the latest record that changed the entry (its file, and a decision card's notes, which carry S-009's
 * flags), read from each file's latest commit; the due time when none is later. Not recorded when the due time is not,
 * or when the read holds no commit history for a file the entry is made from.
 */
function changedAt(due, history, paths, tree) {
  if (!due || due === NR) return NR;
  let at = ms(due);
  for (const path of paths) {
    if (tree && !tree.has(path)) continue;
    const n = newestOf(hOf(history, path));
    if (!n) return NR;
    if (ms(n) > at) at = ms(n);
  }
  return iso(new Date(at));
}
const orNR = (v) => v || NR;

/** A read model's waiting items as J4 entries, for one project (questions left to J4's question rule). */
export function entriesOfModel(repo, model, ctx = {}) {
  const { history = new Map(), deploys = false, runs = [], tree = null } = ctx;
  const c2 = { files: ctx.files || {}, records: ctx.records || new Map() };
  const out = [];
  const has = (path) => !tree || tree.has(path);
  for (const f of (model && model.flagged) || []) {
    // Questions are J4's question rule's (questionEntries); deploys from J1's runs are deployEntries'. On the page the
    // read model's own deploys are taken, with each run's attempt as the page's run list gives it.
    if (f.kind === 'question' || f.kind === 'pr-recording' || (f.kind === 'deploy' && !deploys)) continue;
    const w = flaggedWait(repo, f);
    if (f.kind === 'card') {
      const c = f.card;
      const kind = GATE_KINDS.includes(c.gate) ? 'gate' : 'card';
      const id = c.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const notes = `decisions/${c.item}/${c.gate}-${c.n}-notes.md`;
      // a gate waits from the main-line commit holding its gate case (AC40); a decision card from when S-009's rule shows it
      const gateCase = kind === 'gate' ? `docs/gates/${c.item}/${GATE_PHASE[c.gate]}-gate-${c.n}-case.md` : null;
      const due = orNR(kind === 'gate' ? addedAt(history, gateCase) : shownAt(c, f.raisedAt, history));
      out.push({ id, project: repo, kind, name: GATE_NAMES[c.gate] || NR, title: (c.parsed && c.parsed.title) || f.title,
        due_at: due, changed_at: changedAt(due, history, [c.path, ...(has(notes) && kind === 'card' ? [notes] : [])], null),
        open_key: waitKey(repo, 'card', c.path), holds_up: holdsUpOf({ gate: c.gate, item: c.item }, c2) });
    } else if (f.kind === 'hold') {
      const id = f.hold.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const due = orNR(addedAt(history, f.hold.path));
      out.push({ id, project: repo, kind: 'hold', name: 'Hold card', title: f.title, due_at: due, changed_at: changedAt(due, history, [f.hold.path]),
        open_key: w ? w.key : waitKey(repo, 'hold', f.hold.path), holds_up: NR });
    } else if (f.kind === 'merge') {
      const id = f.merge.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const due = orNR(addedAt(history, f.merge.path));
      out.push({ id, project: repo, kind: 'merge', name: f.merge.step === 'conflict' ? 'Merge conflict' : 'Merge by hand', title: f.title,
        due_at: due, changed_at: changedAt(due, history, [f.merge.path]), open_key: w ? w.key : waitKey(repo, 'merge', f.merge.path),
        holds_up: holdsUpOf({ item: f.merge.item }, c2) });
    } else if (f.kind === 'status-card') {
      const item = String(f.key).replace(/^status:/, '');
      const path = `status/${item}.toml`;
      // due at the main-line commit whose status file first shows it waiting on that card: known when the read holds
      // the status file's adding commit and no later commit touched it (its lines now are its lines then)
      const h = hOf(history, path);
      const added = addedAt(history, path);
      const due = orNR(added && h && ms(newestOf(h)) === ms(added) ? added : null);
      out.push({ id: `status:${item}`, project: repo, kind: 'missing card', name: 'Card file not found', title: f.title,
        due_at: due, changed_at: changedAt(due, history, [path]), open_key: waitKey(repo, 'missing-card', path), holds_up: holdsUpOf({ item }, c2) });
    } else if (f.kind === 'deploy' && f.deploy && f.deploy.id != null) {
      const r = list(runs).find((x) => x && x.id === f.deploy.id);
      const attempt = r && Number.isInteger(r.run_attempt) ? r.run_attempt : NR;
      out.push({ id: `deploy:${f.deploy.id}/${attempt}`, project: repo, kind: 'deploy', name: 'Deploy', title: f.title,
        due_at: NR, changed_at: NR, open_key: waitKey(repo, 'deploy', f.deploy.id), holds_up: NR });
    } else if (f.kind === 'pr') {
      const due = orNR(iso(f.raisedAt));
      out.push({ id: `pr:${f.pr.number}`, project: repo, kind: 'pull request', name: 'Pull request', title: f.title,
        due_at: due, changed_at: prChangedAt(f.pr, due, ctx.pullEvents), open_key: waitKey(repo, 'pr', f.pr.number),
        holds_up: holdsUpOf({ spec: specTrailer(f.pr, ctx.pullCommits) }, c2) });
    }
  }
  return out;
}

/** A pull request's `Spec:` trailer, from its body or its commits' messages as the read holds them. */
function specTrailer(pr, pullCommits) {
  const texts = [pr && pr.body, ...list(pullCommits && pullCommits[String(pr && pr.number)]).map((c) => c && c.commit && c.commit.message)];
  for (const t of texts) {
    const m = /^Spec:\s*(S-\d{3,})\b/m.exec(String(t || ''));
    if (m) return m[1];
  }
  return null;
}

/**
 * A pull request's `changed_at` (J4): never before its current spell's start, its latest move to ready for review, or
 * `created_at` when its events show it never was a draft. Not recorded when the read holds none of its events.
 */
function prChangedAt(pr, due, pullEvents) {
  const ev = pullEvents && pullEvents[String(pr && pr.number)];
  if (!Array.isArray(ev) || due === NR) return NR;
  const ready = ev.filter((e) => e && e.event === 'ready_for_review' && Number.isFinite(ms(e.created_at))).map((e) => ms(e.created_at));
  const start = ready.length ? Math.max(...ready) : ev.some((e) => e && e.event === 'convert_to_draft') ? NaN : ms(due);
  return Number.isFinite(start) ? iso(new Date(Math.max(start, ms(due)))) : NR;
}

/**
 * J4's deploys: in a project marked `deploysNeedOwner`, every run whose pending deployments name an environment
 * awaiting review, each run and attempt an entry of its own (`deploy:<run id>/<run attempt>`). Due at the deployment's
 * review request (AC40): the deployment for the run's commit and that environment, when the read holds it.
 */
export function deployEntries(repo, p) {
  if (projectConfigOf(repo).deploysNeedOwner !== true) return [];
  const out = [];
  const seen = new Set();
  const pending = map(p.pending_deployments);
  for (const r of list(p.runs)) {
    if (!r || r.status !== 'waiting' || !Number.isInteger(r.id) || !Number.isInteger(r.run_attempt)) continue;
    const envs = list(pending[String(r.id)]).map((d) => d && d.environment && d.environment.name).filter((x) => typeof x === 'string');
    if (!envs.length) continue;
    const id = `deploy:${r.id}/${r.run_attempt}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const dep = list(p.deployments).filter((d) => d && d.sha === r.head_sha && envs.includes(d.environment)
      && Number.isFinite(ms(d.created_at)) && (!r.run_started_at || ms(d.created_at) >= ms(r.run_started_at)))
      .sort((a, b) => ms(a.created_at) - ms(b.created_at))[0];
    const due = dep ? dep.created_at : NR;
    out.push({ id, project: repo, kind: 'deploy', name: 'Deploy', title: `${r.display_title || r.name || 'A deploy'}: waiting for your approval`,
      due_at: due, changed_at: due === NR ? NR : due, open_key: waitKey(repo, 'deploy', r.id), holds_up: NR });
  }
  return out;
}

/** J4's question entries for one project: its open questions by the question rule. Due at its file's pull request's `created_at` (AC40). */
export function questionEntries(repo, paths, ctx = {}) {
  const { files = {}, records = new Map(), history = new Map(), pulls = [] } = ctx;
  return openQuestionNames(paths).map(({ name, path }) => {
    const rec = records.get(path);
    const text = files[path];
    const title = rec && rec.title ? rec.title : typeof text === 'string' ? parseQuestion(text, name).title : name;
    const h = hOf(history, path);
    const pr = h && Number.isInteger(h.pr) ? list(pulls).find((x) => x && x.number === h.pr) : null;
    const due = pr && Number.isFinite(ms(pr.created_at)) ? pr.created_at : NR;
    const item = (/^([PQ]-\d{3})-/.exec(name) || [])[1] || null;
    return { id: `question:${name}`, project: repo, kind: 'question', name: 'Question', title, due_at: due,
      changed_at: changedAt(due, history, [path]), open_key: waitKey(repo, 'question', path), holds_up: holdsUpOf({ item }, { files, records }) };
  });
}

/** The portfolio's cards: each file in its queue/, listed while it is there (src/lib/portfolio.js QUEUE_FILE_RE's rule). */
export function portfolioEntries(repo, paths, { files = {}, history = new Map() } = {}) {
  const out = [];
  for (const path of [...paths].sort()) {
    const m = /^queue\/((?!README\.md$)[^/_][^/]*)\.md$/.exec(path);
    if (!m) continue;
    const c = parseCardPath(path);
    const gate = c ? c.gate : null;
    const due = orNR(addedAt(history, path));
    const text = files[path];
    const title = typeof text === 'string' ? (text.replace(/\r\n?/g, '\n').split('\n')[0] || '').replace(/^#\s*/, '') || m[1] : m[1];
    // its `name` by S-009's form, or not recorded ("Words used throughout")
    out.push({ id: m[1], project: repo, kind: gate && GATE_KINDS.includes(gate) ? 'gate' : 'card', name: (gate && GATE_NAMES[gate]) || NR,
      title, due_at: due, changed_at: changedAt(due, history, [path]), open_key: waitKey(repo, 'card', path),
      holds_up: gate && GATE_HOLDS[gate] ? { phase: GATE_HOLDS[gate], milestones: [] } : NR });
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

/** J4's list for one project of J1's read form. A read model that cannot be made from the read throws (never an empty list). */
export function projectWaiting(p, now) {
  const cfg = projectConfigOf(p.project);
  const files = map(p.files);
  const paths = Object.keys(files);
  const input = modelInputOf(p, now);
  const ctx = { files, records: input.records, history: input.history, pulls: list(p.pulls), tree: input.tree,
    pullEvents: map(p.pull_events), pullCommits: map(p.pull_commits) };
  if (cfg.portfolio) return [...portfolioEntries(p.project, paths, ctx), ...questionEntries(p.project, paths, ctx)];
  const model = buildModel(input);
  return [...entriesOfModel(p.project, model, ctx), ...questionEntries(p.project, paths, ctx), ...deployEntries(p.project, p)];
}

/**
 * J4's list for a read (`{ now, projects }`), in `rank` order, with the projects whose list could not be made
 * (`cantShow`: the desk's "Can't show this project"), so a taker never reads a failed project as one with nothing waiting.
 */
export function waitingRead(input) {
  const now = input && input.now;
  const all = [];
  const cantShow = [];
  for (const p of list(input && input.projects)) {
    if (!p || typeof p.project !== 'string') continue;
    try {
      all.push(...projectWaiting(p, now));
    } catch (e) {
      cantShow.push({ project: p.project, error: String((e && e.message) || e) });
    }
  }
  return { waiting: ranked(all), cantShow };
}

/** J4's list for a read: it throws when a project's list could not be made, so no list is short by a failed project. */
export function waitingList(input) {
  const r = waitingRead(input);
  if (r.cantShow.length) throw new Error(`J4: the list could not be made for ${r.cantShow.map((x) => `${x.project} (${x.error})`).join(', ')}`);
  return r.waiting;
}
