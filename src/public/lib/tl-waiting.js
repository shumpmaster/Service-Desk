// What waits on the owner, as the timeline's home needs it (S-020: J4, :708; AC18, AC54, AC16). Pure: no fetch, no clock,
// no store; the moment of the read is handed in.
//
// J4's list is one list, made once per read by the desk's card-making code. This module makes it in J4's form,
// { id, project, kind, name, title, due_at, changed_at, open_key, holds_up, event, order, rank }, from what the desk already
// lists today: the read model's waiting items (src/lib/model.js buildModel's `flagged`, S-009's one rule for decision
// cards, gate and pull-request cards as the desk lists them, the hold, merge and missing cards), with owner questions
// taken by J4's question rule instead of the read model's (the rule's path tests, below), and the portfolio's queue/
// cards listed while their file is in queue/. Every field is read from a record the read holds (AC1). `due_at` is
// always a time from a record, by S-023 AC1 and AC2 for its kind: an entry whose record the read does not hold yet is
// not an entry (S-023 AC3): it is kept aside with the record it needs (`needs`), its project stays being read
// ("Checking <project>…"), and it is never shown, ranked, sent or counted with a due time "not recorded".
// Not built of J4 here (M8's piece): AC59's handovers, the merge card's leaving on a tip merged by hand (it needs
// GitHub's compare, which a read hands in as `compare` only on the page), the alert route's filter (J5's), and the
// `views` of AC20.

import config from './config.js';
import { buildModel, recordKind, parseRecord, heldMilestones } from './model.js';
import { flaggedWait, waitKey } from './waiting.js';
import { parseCardPath, questionName, parseQuestion, cardMilestoneLine } from './records.js';
import { everyCommit, firstParents } from './pullcommits.js';
import { cardEventKind } from './recordevents.js';
import { parseCard } from './records.js';

export const NR = 'not recorded';

/** J4's `name` of a card by its gate (one name per kind everywhere, AC53). */
export const GATE_NAMES = Object.freeze({
  'dor-fail': 'Readiness card', stop: 'Stop card', failure: 'Failure card',
  dor: 'Design gate', criteria: 'Build gate', launch: 'Launch gate',
});
/**
 * J4's `name` of the three kinds S-019 adds, a merge card's by its step (AC53): one name each, taken from here by J4's
 * list and by the core Waiting screen (src/lib/board.js), so the two never say it differently.
 */
export const STEP_NAMES = Object.freeze({ hold: 'Hold card', 'by-hand': 'Merge by hand', conflict: 'Merge conflict', 'missing-card': 'Card file not found' });
/** The gates whose cards are gate cards (J4 `gate`); every other card is a decision card (`card`). */
export const GATE_KINDS = Object.freeze(['dor', 'criteria', 'launch']);
/** A gate holds up its phase (J4 `holds_up`): the phase it opens (src/lib/j11.js GATE_PHASE's words). */
export const GATE_HOLDS = Object.freeze({ dor: 'Design', criteria: 'Build', launch: 'Launch' });

const PORTFOLIO_CARD_RE = /^queue\/((?!README\.md$)[^/_][^/]*)\.md$/;
const repoName = (p) => String(p).split('/').pop();
const list = (v) => (Array.isArray(v) ? v : []);
const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const ms = (t) => (typeof t === 'string' ? Date.parse(t) : NaN);
const iso = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? d.toISOString().replace(/\.000Z$/, 'Z') : null);

/** The desk's configuration entry for a repository (src/config/projects.json), or a v3 project's defaults (a project connected later, AC62). */
export function projectConfigOf(repo) {
  const r = repoName(repo).toLowerCase();
  const p = (config.projects || []).find((x) => repoName(x.repo).toLowerCase() === r);
  if (p && p.model !== 'none') return p;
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
      const cur = h.get(f.filename) || { oldest: null, newest: null, added: null, addedSha: null, touches: [], pr: null };
      cur.touches.push(t);
      if (!cur.newest || ms(t) > ms(cur.newest)) cur.newest = t;
      if (f.status === 'added' || (f.status === 'renamed' && f.previous_filename !== f.filename)) {
        if (!cur.added || ms(t) < ms(cur.added)) {
          cur.added = t;
          cur.addedSha = c.sha || null;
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

/**
 * A file's history on main as J1's read gives it (S-023's `file_history`: GET commits?sha=<main>&path=<path>, newest
 * first), or null where the read holds none for that path.
 */
function fileHistoryOf(p, path) {
  const fh = map(p && p.file_history)[path];
  return Array.isArray(fh) ? fh.filter((c) => c && c.commit && c.commit.committer && Number.isFinite(ms(c.commit.committer.date))) : null;
}

/**
 * When a commit of J1's read reached main (S-023 AC2): a main-line commit at its own time; a commit the read shows off
 * the main line (the first-parent line reaches back past it without it) at the earliest main-line merge whose second
 * parent's history, as read, holds it. Where the read cannot show either (no main line read, or no merge the read holds
 * brings a commit within the line it holds), it is null: the entry reports what it needs, never the commit's own time
 * (Reviewer N3). A commit older than the line the read holds keeps its own time (see below).
 */
export function reachedMainOf(p) {
  let ix = null;
  let on = null;
  return (c) => {
    if (!ix) { const by = everyCommit(p); ix = { get: (sha) => by.get(sha), mainLine: firstParents(by, p.main) }; on = new Set(ix.mainLine.map((x) => x.sha)); }
    const t = c.commit.committer.date;
    const first = ix.mainLine[0];
    if (on.has(c.sha)) return t;
    if (!first) return null; // no main line read: needed, never the commit's own time (Reviewer N3)
    // A commit older than the main line the read holds is taken at its own time, as the file's history on main gives it.
    // Ruling 8 would report it as needed; the locked case S020-J4-sd-missing-card (S-023's copy, expect_waiting) dates
    // it at its own time, so this reading stays as built and the conflict is reported.
    if (ms(first.commit.committer.date) > ms(t)) return t; // strictly older than the whole main line (round 3, 8)
    for (const m of ix.mainLine) {
      const p2 = m.parents && m.parents[1] && m.parents[1].sha;
      if (!p2 || ms(m.commit.committer.date) < ms(t)) continue;
      const seen = new Set();
      for (const stack = [p2]; stack.length;) {
        const sha = stack.pop();
        if (!sha || seen.has(sha) || on.has(sha)) continue;
        if (sha === c.sha) return m.commit.committer.date;
        seen.add(sha);
        const x = ix.get(sha);
        if (x) for (const q of x.parents || []) stack.push(q && q.sha);
      }
    }
    return null;
  };
}

/**
 * The commit at which main first held what the commit `sha` brought (S-023 AC1): that commit where it is on main's
 * first-parent line, else the merge that brought it. `commits` (by sha) hold main's newest commits from `head` back past
 * `sha` (scheduler.js mainReads), so the merge is among them. Returns { at, sha }, or null where they don't show it.
 */
export function broughtBy(commits, head, sha) {
  const line = [];
  const on = new Set();
  for (let c = commits.get(head); c && !on.has(c.sha); c = commits.get(c.parents && c.parents[0] && c.parents[0].sha)) { on.add(c.sha); line.push(c); }
  const seen = new Set();
  for (const m of line.reverse()) { // oldest first: the first that reaches it brought it
    for (const stack = [m.sha]; stack.length;) {
      const x = stack.pop();
      if (x === sha) return { at: m.commit.committer.date, sha: m.sha };
      if (seen.has(x)) continue;
      seen.add(x);
      for (const q of (commits.get(x) || {}).parents || []) if (q) stack.push(q.sha);
    }
  }
  return null;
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
  // each file's adding commit's place on main, where the read holds main's line
  const reached = reachedMainOf(p);
  const byShaOf = new Map(list(p.commits).map((c) => [c && c.sha, c]));
  if (byShaOf.has(p.main)) {
    // the file main holds today came with the newest main-line commit that adds it: one taken off main and brought back
    // waits anew
    const back = new Map();
    const seen = new Set();
    for (let c = byShaOf.get(p.main); c && !seen.has(c.sha); c = byShaOf.get(((c.parents || [])[0] || {}).sha)) {
      seen.add(c.sha);
      for (const f of list(c.files)) if (f && (f.status === 'added' || f.status === 'renamed') && !back.has(f.filename)) back.set(f.filename, c.commit.committer.date);
    }
    for (const [path, h] of history) {
      if (back.has(path)) { h.main = { at: back.get(path) }; continue; }
      const c = byShaOf.get(h.addedSha);
      const at = c && c.sha && reached(c);
      if (c && c.sha) h.main = at ? { at } : null;
    }
  }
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

/**
 * What a step holds up (J4 `holds_up`): a gate its phase; any other step the milestones its records name (model.js
 * heldMilestones: its own `Milestone:` line first, then its piece's spec, then its plan); else not recorded, as it is
 * while the read does not hold the record that says.
 */
function holdsUpOf({ gate = null, ...step }, ctx) {
  if (gate && GATE_HOLDS[gate]) return { phase: GATE_HOLDS[gate], milestones: [] };
  const { ids } = heldMilestones(step, ctx);
  return ids ? { phase: null, milestones: ids } : NR;
}

const DAY_MS = 24 * 3600 * 1000;
const hOf = (history, path) => (path && history.get(path)) || null;
/** The time of the commit that added a file, on main or on a branch: J1's read's, or its path history's first (the page's). */
function addedAt(history, path) {
  const h = hOf(history, path);
  if (!h) return null;
  if ('added' in h) return h.added || null;
  return typeof h.oldest === 'string' ? h.oldest : iso(h.oldest);
}
const newestOf = (h) => (h ? (typeof h.newest === 'string' ? h.newest : iso(h.newest)) : null);
const short = (sha) => String(sha || '').slice(0, 8);

/**
 * The event a step stands at on its project's list (S-027 J1), or null where the list has none for it. A decision or gate
 * card and a pull request have an event of their own; a question, a hold card, a merge card and a missing card have none,
 * and stand at the commit that filed them (`sha`), so two filed by one commit share its event. The page's list holds no
 * event for a run that waits (its read asks for no runs), so a deploy has none. The portfolio's steps have theirs as the
 * other projects' do, since its page has a list too (S-036 AC7).
 */
const eventId = (repo, kind, source) => (source == null ? null : `${repo}/${kind}/${source}`);
const filedAt = (repo, sha) => eventId(repo, 'commit', sha);
/** The commit that added a file, as the read's history of it names it, or null. */
const addedShaOf = (history, path) => { const h = hOf(history, path); return (h && ('added' in h ? h.addedSha : h.oldestSha)) || null; };

// A due time worked out (S-023 AC1, AC2): `due` a time from a record, or `needs`, the records the read must still hold
// before the entry can be dated (S-023 AC3). Never both. `sha` the commit it is the time of, where that is what says it.
const dated = (t, sha = null) => (t ? { due: t, needs: null, ...(sha ? { sha } : {}) } : null);
const needing = (...needs) => ({ due: null, needs });
const ADDING = 'the main-line commit adding ';
const addingCommit = (path) => `${ADDING}${path}`;
/** The file whose adding commit a need names, or null for a need of another kind. */
export const addedFileOf = (need) => (String(need).startsWith(ADDING) ? String(need).slice(ADDING.length) : null);
const BROUGHT = 'the main-line commit that brought ';
/** The need for the main-line commit that brought this one to main. */
export const broughtNeed = (sha) => `${BROUGHT}${short(sha)} to main`;
/** Whether a need is for main's own commits: which of them brought a commit to main. */
export const needsMain = (need) => String(need).startsWith(BROUGHT);
/**
 * A file's due time by the main-line commit holding it (S-023 AC1), or what the read needs to find it. A file's history
 * names the commit that added it, which is a branch's where a merge brought it: `main` ({ at, sha }) is then the merge,
 * `main: null` one the read can't name yet. A history that says nothing of it (the portfolio's, whose main's commits the
 * desk doesn't read) gives its adding commit's own time.
 */
const byAdding = (history, path) => {
  const h = hOf(history, path);
  const added = addedAt(history, path);
  if (!added) return needing(addingCommit(path));
  if (h.main === undefined || (!h.main && h.oldestMain === true && !h.touched)) return dated(added);
  return h.main ? dated(h.main.at) : needing(broughtNeed(h.addedSha || h.oldestSha));
};

/** The dispatch log's months on main (S-023 AC3: to find that no month holds a `card` entry, every one is read). */
export const LOG_MONTH_RE = /^dispatch-log\/\d{4}-\d{2}\.jsonl$/;

/**
 * Every dispatch-log month on main among `paths`, and the earliest `card` entry each decision card has in them
 * (`<item>/<gate>-<n>` → ms). `unread` names each month the read does not hold yet: until it holds every one, no card
 * is known to have no entry, nor its earliest one.
 */
export function logCards(paths, records = new Map()) {
  const unread = [];
  const cards = new Map();
  for (const path of [...paths].filter((x) => LOG_MONTH_RE.test(x)).sort()) {
    const rec = records.get(path);
    if (!rec || !Array.isArray(rec.entries)) { unread.push(path); continue; }
    for (const e of rec.entries) {
      if (!e || e.shape !== 'card') continue;
      const k = `${e.item}/${e.gate}-${e.card}`;
      const t = ms(e.time);
      if (Number.isFinite(t) && (!cards.has(k) || t < cards.get(k))) cards.set(k, t);
    }
  }
  return { unread, cards };
}

/**
 * When S-009's rule first shows a decision card (S-023 AC1, by AC40's working): the earlier of its `card` entry plus 24
 * hours (the earliest entry, in whichever month holds it) and the main-line commit holding its notes with a recommended
 * word, where such notes exist; with no `card` entry in any month on main, at once: the main-line commit holding its
 * card file (S-009 AC7). The notes' moment is known when the read holds their adding commit and no later commit touched
 * them (their word now is their word then).
 */
function decisionCardDue(c, { history, logs, has }) {
  if (logs.unread.length) return needing(...logs.unread);
  const raised = logs.cards.get(`${c.item}/${c.gate}-${c.n}`);
  if (raised == null) return byAdding(history, c.path);
  const plus = raised + DAY_MS;
  const notes = `decisions/${c.item}/${c.gate}-${c.n}-notes.md`;
  if (!(c.cos && c.cos.word) || !has(notes)) return dated(iso(new Date(plus)));
  const added = addedAt(history, notes);
  if (!added) return needing(addingCommit(notes));
  if (ms(newestOf(hOf(history, notes))) !== ms(added)) return needing(`${notes} as it stood when it reached main`);
  const d = byAdding(history, notes);
  return d.needs ? d : dated(iso(new Date(Math.min(plus, ms(d.due)))));
}

/** Whether a status file's text shows its item waiting on the owner on that card (`gate`, `card`). */
export function waitsOnCard(text, gate, card) {
  if (typeof text !== 'string') return false;
  const v = (k) => (new RegExp(`^${k}\\s*=\\s*(?:"([^"]*)"|(\\d+))\\s*$`, 'm').exec(text) || []).slice(1).find((x) => x !== undefined);
  return v('state') === 'waiting-owner' && v('gate') === String(gate) && String(v('card')) === String(card);
}

/**
 * A missing card's due time (S-023 AC2): the earliest main-line commit from which every later version of its status
 * file, to main's head, shows the item waiting on that card. Read from the status file's history on main (newest first)
 * and its version at each commit's first parent: the first commit, going back, whose parent's version does not show
 * the wait; the file's first commit when every version does. On the page, whose history read keeps only a path's oldest
 * and newest commits, a file one commit ever touched was added waiting, at that commit; any other needs its history.
 */
function missingCardDue(path, gate, card, { fileHistory, filesAt, history, reachedMain }) {
  const fh = fileHistory ? fileHistory(path) : null;
  if (fh && fh.length) {
    // A commit the read shows off the main line (a branch's, brought by a merge) reached main at the merge that
    // brought it, never at its own time; one the read cannot place is asked for (S-023 AC2).
    const at = (c) => (reachedMain ? reachedMain(c) : c.commit.committer.date);
    for (let i = 0; i < fh.length; i += 1) {
      const c = fh[i];
      if (i === fh.length - 1 && fh.more !== true) { // the file's first commit: before it, no file (`more`: older ones are not read yet)
        const t = at(c);
        return t ? dated(t, c.sha) : needing(broughtNeed(c.sha));
      }
      const parent = c.parents && c.parents[0] && c.parents[0].sha;
      const was = parent && map(map(filesAt)[parent]);
      if (!was || !(path in was)) return needing(`${path} as it stood at ${parent ? short(parent) : `the first parent of ${short(c.sha)}`}`);
      if (!waitsOnCard(was[path], gate, card)) {
        const t = at(c);
        return t ? dated(t, c.sha) : needing(broughtNeed(c.sha));
      }
    }
  }
  const h = hOf(history, path);
  // The page's history read keeps a path's oldest and newest commits; its oldest may be a branch's commit, older than
  // the merge that brought it to main, so it dates the card only where the read says that commit is on the main line.
  if (!fh && h && !('added' in h) && h.oldest && h.oldestMain === true && newestOf(h) && ms(h.oldest) === ms(newestOf(h))) return dated(addedAt(history, path), addedShaOf(history, path));
  return needing(`the history of ${path} on main`);
}

/**
 * The versions of a status file the walk above still needs, of its history as read (`commits`, newest first): the first
 * parents, going back, whose version is not read, at most `max` of them, up to the first that shows no such wait.
 * `versions` a map from a first parent's sha to the text there (null: no such file).
 */
export function versionsNeeded(commits, versions, gate, card, more, max) {
  const out = [];
  for (let i = 0; i < commits.length && out.length < max; i += 1) {
    if (i === commits.length - 1 && !more) break;
    const c = commits[i];
    const parent = c.parents && c.parents[0] && c.parents[0].sha;
    if (!parent) break;
    if (!versions.has(parent)) { if (!out.includes(parent)) out.push(parent); continue; }
    if (!waitsOnCard(versions.get(parent), gate, card)) break;
  }
  return out;
}

/** The commit of a status file's history whose reaching main began the wait, of the versions read; null while they don't tell. */
export function waitBegan(commits, versions, gate, card, more) {
  for (let i = 0; i < commits.length; i += 1) {
    if (i === commits.length - 1 && !more) return commits[i].sha;
    const parent = commits[i].parents && commits[i].parents[0] && commits[i].parents[0].sha;
    if (!parent || !versions.has(parent)) return null;
    if (!waitsOnCard(versions.get(parent), gate, card)) return commits[i].sha;
  }
  return null;
}

/**
 * `changed_at` (J4): the latest record in the read that changed the entry (a later commit to its file, and to a decision
 * card's notes, which carry S-009's flags); `due_at` when none in the read has.
 */
function changedAt(due, history, paths) {
  if (!due || due === NR) return NR;
  let at = ms(due);
  for (const path of paths) {
    const n = newestOf(hOf(history, path));
    if (n && ms(n) > at) at = ms(n);
  }
  return iso(new Date(at));
}

/** An entry whose due time is worked out, or one kept aside with the records it needs (S-023 AC3). */
function withDue(e, d, changedPaths, history) {
  if (d.needs) return { ...e, due_at: null, changed_at: null, needs: d.needs };
  return { ...e, due_at: d.due, changed_at: changedAt(d.due, history, changedPaths) };
}

/**
 * A read model's waiting items as J4 entries, for one project (questions left to J4's question rule). An entry the read
 * cannot date yet carries `needs` and no due time: `splitWaiting` keeps it off the list (S-023 AC3).
 */
export function entriesOfModel(repo, model, ctx = {}) {
  const { history = new Map(), deploys = false, runs = [], tree = null } = ctx;
  const c2 = { files: ctx.files || {}, records: ctx.records || new Map(), paths: tree ? [...tree.keys()] : [] };
  const out = [];
  const has = (path) => !tree || tree.has(path);
  const logs = logCards(tree ? [...tree.keys()] : Object.keys(c2.files), c2.records);
  for (const f of (model && model.flagged) || []) {
    // Questions are J4's question rule's (questionEntries); deploys from J1's runs are deployEntries'. On the page the
    // read model's own deploys are taken, dated by the deployments the page reads (`ctx.deployments`).
    if (f.kind === 'question' || f.kind === 'pr-recording' || (f.kind === 'deploy' && !deploys)) continue;
    const w = flaggedWait(repo, f);
    if (f.kind === 'card') {
      const c = f.card;
      const kind = GATE_KINDS.includes(c.gate) ? 'gate' : 'card';
      const own = cardEventKind(c.path, textAt(c.path, c2.files, c2.records));
      const id = c.path.replace(/^queue\//, '').replace(/\.md$/, '');
      const notes = `decisions/${c.item}/${c.gate}-${c.n}-notes.md`;
      // a gate is due at the main-line commit holding its card in queue/ (the owner's "When first listed"); a decision
      // card when S-009's rule first shows it (S-023 AC1)
      const d = kind === 'gate' ? byAdding(history, c.path) : decisionCardDue(c, { history, logs, has });
      out.push(withDue({ id, project: repo, kind, name: GATE_NAMES[c.gate] || NR, title: (c.parsed && c.parsed.title) || f.title,
        open_key: waitKey(repo, 'card', c.path), holds_up: holdsUpOf({ gate: c.gate, file: c.path, line: cardMilestoneLine, item: c.item }, c2),
        event: own ? eventId(repo, own, c.path) : filedAt(repo, addedShaOf(history, c.path)) },
      d, [c.path, ...(has(notes) && kind === 'card' ? [notes] : [])], history));
    } else if (f.kind === 'hold') {
      // of several hold cards, the newest is told only once every one's adding commit is read; until then none is
      // dated (S-023 AC3): the read model flags each whose time it lacks, and each needs its adding commit
      const id = f.hold.path.replace(/^queue\//, '').replace(/\.md$/, '');
      out.push(withDue({ id, project: repo, kind: 'hold', name: STEP_NAMES.hold, title: f.title,
        open_key: w ? w.key : waitKey(repo, 'hold', f.hold.path), holds_up: NR, event: filedAt(repo, addedShaOf(history, f.hold.path)) }, byAdding(history, f.hold.path), [f.hold.path], history));
    } else if (f.kind === 'merge') {
      const id = f.merge.path.replace(/^queue\//, '').replace(/\.md$/, '');
      out.push(withDue({ id, project: repo, kind: 'merge', name: STEP_NAMES[f.merge.step], title: f.title,
        open_key: w ? w.key : waitKey(repo, 'merge', f.merge.path), holds_up: holdsUpOf({ item: f.merge.item }, c2), event: filedAt(repo, addedShaOf(history, f.merge.path)) },
      byAdding(history, f.merge.path), [f.merge.path], history));
    } else if (f.kind === 'status-card') {
      const item = String(f.key).replace(/^status:/, '');
      const path = `status/${item}.toml`;
      const st = c2.records.get(path);
      const fields = st && st.ok && st.fields ? st.fields : {};
      const d = missingCardDue(path, fields.gate, fields.card, { fileHistory: ctx.fileHistory, filesAt: ctx.filesAt, history, reachedMain: ctx.reachedMain });
      out.push(withDue({ id: `status:${item}`, project: repo, kind: 'missing card', name: STEP_NAMES['missing-card'], title: f.title,
        open_key: waitKey(repo, 'missing-card', path), holds_up: holdsUpOf({ item }, c2), event: filedAt(repo, d && d.sha) }, d, [path], history));
    } else if (f.kind === 'deploy' && f.deploy && f.deploy.id != null) {
      const r = list(runs).find((x) => x && x.id === f.deploy.id);
      const attempt = r && Number.isInteger(r.run_attempt) ? r.run_attempt : null;
      const d = attempt == null ? needing(`run ${f.deploy.id}'s attempt`)
        : deployDue({ ...r, id: f.deploy.id, run_attempt: attempt }, ctx.deployments, ctx.deploymentStatuses, ctx.deploymentsMore);
      out.push(withDue({ id: `deploy:${f.deploy.id}/${attempt == null ? NR : attempt}`, project: repo, kind: 'deploy', name: 'Deploy', title: f.title,
        open_key: waitKey(repo, 'deploy', f.deploy.id), holds_up: NR, event: null }, d, [], history));
    } else if (f.kind === 'pr') {
      const opened = iso(f.raisedAt);
      // a pull request's moves to ready hold up nothing: until they are read it is listed with no time (S-034 AC4)
      const d = opened ? dated(readySince(opened, ctx.pullEvents && ctx.pullEvents[String(f.pr.number)])) : needing(`pull request #${f.pr.number}'s opening`);
      out.push(withDue({ id: `pr:${f.pr.number}`, project: repo, kind: 'pull request', name: 'Pull request', title: f.title,
        open_key: waitKey(repo, 'pr', f.pr.number), holds_up: holdsUpOf({ spec: specTrailer(f.pr, ctx.pullCommits) }, c2), event: eventId(repo, 'pull request', f.pr.number) }, d, [], history));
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
 * When a pull request's wait starts (S-034 AC4), its `due_at` and its `changed_at`: the last time it was marked ready, or
 * its opening when its events show it never was a draft. Not recorded when the read holds none of its events.
 */
function readySince(opened, events) {
  if (!Array.isArray(events)) return NR;
  const ready = events.filter((e) => e && e.event === 'ready_for_review' && Number.isFinite(ms(e.created_at))).map((e) => ms(e.created_at));
  if (ready.length) return iso(new Date(Math.max(...ready)));
  return events.some((e) => e && e.event === 'convert_to_draft') ? NR : opened;
}

/**
 * The deployment a run attempt made and its review request (S-023 AC1; AC40, d3-6): of the deployments for the run's
 * commit made since the attempt started, the earliest whose statuses name the run (their `target_url`); due at its first
 * deployment status `waiting` (two at the same second give the same time). A deployment whose statuses name another run,
 * or name none, is never the run's own, and a run with no `head_sha` has no deployment the read can tell: until the run's
 * own deployment and its statuses are read, the entry needs them, never another run's time (round 2, finding 1), nor a
 * later deployment's while an earlier one's statuses are unread. The
 * deployment's own record governs, whichever environment the run's pending deployments name (S-023 J1).
 */
export function deployDue(r, deployments, statuses, more = null) {
  const made = `the deployment run ${r.id} attempt ${r.run_attempt} made`;
  if (!r.head_sha) return needing(`${made} (the run's commit)`);
  // a list read as one full page may hold more: the rest is needed, never taken as the whole (Reviewer N5)
  const full = (k) => Boolean(more && typeof more.has === 'function' && more.has(String(k)));
  if (full(r.head_sha)) return needing(`the deployments of ${short(r.head_sha)} past the first 100`);
  const st = map(statuses);
  const ofRun = (d) => list(st[String(d.id)]).some((s) => s && typeof s.target_url === 'string' && s.target_url.includes(`/actions/runs/${r.id}/`));
  const cands = list(deployments).filter((d) => d && d.id != null && d.sha === r.head_sha && Number.isFinite(ms(d.created_at))
    && (!r.run_started_at || ms(d.created_at) >= ms(r.run_started_at)))
    .sort((a, b) => ms(a.created_at) - ms(b.created_at));
  // The earliest deployment naming the run is its own only once every earlier one is read: an earlier deployment
  // whose statuses are unread may be the run's own, so the read needs those statuses first, never a later time.
  // An earlier deployment whose statuses are one full page is not read whole: it needs the rest (round 3, 10).
  const unread = cands.find((d) => !(String(d.id) in st) || (full(d.id) && !ofRun(d)));
  const dep = cands.find(ofRun);
  if (unread && (!dep || ms(unread.created_at) <= ms(dep.created_at))) {
    return needing(String(unread.id) in st ? `deployment ${unread.id}'s statuses past the first 100` : `deployment ${unread.id}'s statuses`);
  }
  if (!dep) return needing(made);
  const waiting = list(st[String(dep.id)]).filter((s) => s && s.state === 'waiting' && Number.isFinite(ms(s.created_at)))
    .sort((a, b) => ms(a.created_at) - ms(b.created_at))[0];
  if (full(dep.id)) return needing(`deployment ${dep.id}'s statuses past the first 100`);
  return waiting ? dated(waiting.created_at) : needing(`deployment ${dep.id}'s review request (its \`waiting\` status)`);
}

/**
 * J4's deploys: in a project marked `deploysNeedOwner`, every run whose pending deployments name an environment
 * awaiting review, each run and attempt an entry of its own (`deploy:<run id>/<run attempt>`), due at its deployment's
 * first `waiting` status (deployDue).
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
    out.push(withDue({ id, project: repo, kind: 'deploy', name: 'Deploy', title: `${r.display_title || r.name || 'A deploy'}: waiting for your approval`,
      open_key: waitKey(repo, 'deploy', r.id), holds_up: NR, event: null }, deployDue(r, p.deployments, p.deployment_statuses), [], new Map()));
  }
  return out;
}

/** A record's text as the read holds it: the file's, else its parsed record's (the page's), else null. */
const textAt = (path, files, records) => (typeof files[path] === 'string' ? files[path] : (records.get(path) || {}).text ?? null);
/**
 * A question's or a portfolio card's title (AC53, the record's own title; PlainTitle): the heading its file opens with,
 * "Ruling needed:" aside; a card whose heading is only its kind and code ("Decision card — Q-026 stop-1") by the decision
 * it asks for, as a project's card is; `name` where the file says neither, or is not read.
 */
function stepTitle(text, name) {
  if (typeof text !== 'string') return name;
  const m = /^#\s+(.+?)\s*$/.exec(text.replace(/\r\n?/g, '\n').split('\n')[0]);
  const head = parseQuestion(text, null).title || (m && m[1]);
  if (head && !/^\w+ card — [PQ][A-Z]?-\d+\b/.test(head)) return head;
  return parseCard(text).title || head || name;
}

/**
 * J4's question entries for one project: its open questions by the question rule, each due at the main-line commit
 * holding its file, whether or not a pull request carried it (S-023 AC1, the owner's "When first listed").
 */
export function questionEntries(repo, paths, ctx = {}) {
  const { files = {}, records = new Map(), history = new Map() } = ctx;
  return openQuestionNames(paths).map(({ name, path }) => {
    const title = stepTitle(textAt(path, files, records), name);
    const item = (/^([PQ]-\d{3})-/.exec(name) || [])[1] || null;
    return withDue({ id: `question:${name}`, project: repo, kind: 'question', name: 'Question', title,
      open_key: waitKey(repo, 'question', path), holds_up: holdsUpOf({ file: path, name, item }, { files, records, paths }), event: filedAt(repo, addedShaOf(history, path)) }, byAdding(history, path), [path], history);
  });
}

/**
 * The portfolio's files that wait on the owner, by path tests alone: each card in its queue/ and each open question. Their
 * histories, and no other file's, are read to date them (S-023 AC1; scheduler.js, the portfolio's read).
 */
export function portfolioWaitingPaths(paths) {
  const all = [...paths];
  return [...all.filter((p) => PORTFOLIO_CARD_RE.test(p)).sort(), ...openQuestionNames(all).map((q) => q.path)];
}

/** The portfolio's cards: each file in its queue/, listed while it is there (src/lib/portfolio.js QUEUE_FILE_RE's rule), due at its adding commit. */
export function portfolioEntries(repo, paths, { files = {}, records = new Map(), history = new Map() } = {}) {
  const out = [];
  for (const path of [...paths].sort()) {
    const m = PORTFOLIO_CARD_RE.exec(path);
    if (!m) continue;
    const c = parseCardPath(path);
    const gate = c ? c.gate : null;
    const text = textAt(path, files, records);
    const own = cardEventKind(path, text);
    const title = stepTitle(text, m[1]);
    // its `name` by S-009's form, or not recorded ("Words used throughout")
    out.push(withDue({ id: m[1], project: repo, kind: gate && GATE_KINDS.includes(gate) ? 'gate' : 'card', name: (gate && GATE_NAMES[gate]) || NR,
      title, open_key: waitKey(repo, 'card', path),
      // its own `Milestone:` line, its first one (a portfolio card has no `answer:` line for it to follow, portfolio.js)
      holds_up: holdsUpOf({ gate, file: path }, { files, records }), event: own ? eventId(repo, own, path) : filedAt(repo, addedShaOf(history, path)) }, byAdding(history, path), [path], history));
  }
  return out;
}

/**
 * A project's entries split by S-023 AC3: `dated`, each with its due time from a record; `needs`, what the read must
 * still hold ({ id, needs }) before the others can be dated. While `needs` is not empty the project's read is not
 * finished: none of the kept-aside entries is shown, ranked, sent or counted.
 */
export function splitWaiting(entries) {
  const dated_ = [];
  const needs = [];
  for (const e of entries) {
    if (e && Array.isArray(e.needs) && e.needs.length) needs.push({ id: e.id, kind: e.kind, needs: e.needs });
    else if (e) dated_.push(e);
  }
  return { dated: dated_, needs };
}

/**
 * S-027 AC6: the entries whose own records are read, of a project whose first read is not finished: a step shows as soon
 * as those are in. `tree` and `records` as entriesOfModel takes them; `whole` whether every needed record is read, which
 * a merge by hand waits for (its state is told from the merges on main and a compare).
 */
export function knownSoFar(entries, { tree = null, records = new Map(), whole = false } = {}) {
  const read = (path) => !tree || !tree.has(path) || records.has(path);
  return entries.filter((e) => {
    if (whole) return true;
    if (e.kind === 'question') return read(`questions/${String(e.id).replace(/^question:/, '')}.md`);
    if (e.kind === 'missing card') return read(`status/${String(e.id).replace(/^status:/, '')}.toml`);
    if (e.kind === 'card' || e.kind === 'gate') { const c = parseCardPath(`queue/${e.id}.md`); return read(`queue/${e.id}.md`) && (!c || read(`decisions/${c.item}/${c.gate}-${c.n}-notes.md`)); }
    return e.kind === 'hold' || e.kind === 'deploy' || e.kind === 'pull request';
  });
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

/**
 * L-0217: the rows of a waiting list on the screen, in the order it was opened with: a time that lands is on its card,
 * and moves it only once the list is opened again. `shown`: card -> the time it was first shown with, from this opening
 * of the list (an empty Map at its start); a card that comes takes its place by J4's rank among them.
 */
export function heldOrder(rows, shown) {
  const due = heldTimes(rows, shown);
  const as = new Map(rows.map((e) => [e, { ...e, due_at: due(e) }]));
  return [...rows].sort((a, b) => rankCompare(as.get(a), as.get(b)));
}

/** The same for home's project cards (`home`, tl-home.js homeModel's): by the longest wait in each, as first shown since home was opened. */
export function heldProjects(home, shown) {
  const due = heldTimes(home.rows, shown);
  const since = new Map(home.waitingProjects.map((p) => [p, Math.min(...p.waiting.map((e) => ms(due(e))).filter(Number.isFinite))]));
  return home.projects.filter((p) => since.has(p)).sort((a, b) => since.get(a) - since.get(b));
}

/** The time a row was first shown with, by `shown`, which forgets a row that went and learns one that came. */
function heldTimes(rows, shown) {
  const key = (e) => `${e.project}|${e.id}`;
  const now = new Set(rows.map(key));
  for (const k of [...shown.keys()]) if (!now.has(k)) shown.delete(k);
  for (const e of rows) if (!shown.has(key(e))) shown.set(key(e), e.due_at);
  return (e) => shown.get(key(e));
}

/**
 * J4's entries for one project of J1's read form, each dated or kept aside with what it needs (splitWaiting). A read
 * model that cannot be made from the read throws (never an empty list).
 */
export function projectWaiting(p, now) {
  const cfg = projectConfigOf(p.project);
  const files = map(p.files);
  const paths = Object.keys(files);
  const input = modelInputOf(p, now);
  const ctx = { files, records: input.records, history: input.history, pulls: list(p.pulls), tree: input.tree,
    pullEvents: map(p.pull_events), pullCommits: map(p.pull_commits), fileHistory: (path) => fileHistoryOf(p, path), filesAt: map(p.files_at),
    reachedMain: reachedMainOf(p) };
  if (cfg.portfolio) return [...portfolioEntries(p.project, paths, ctx), ...questionEntries(p.project, paths, ctx)];
  const model = buildModel(input);
  return [...entriesOfModel(p.project, model, ctx), ...questionEntries(p.project, paths, ctx), ...deployEntries(p.project, p)];
}

/**
 * J4's list for a read (`{ now, projects }`), in `rank` order: only entries dated from a record (S-023 AC1). With it,
 * the projects whose list could not be made (`cantShow`: the desk's "Can't show this project"), so a taker never reads
 * a failed project as one with nothing waiting, and the projects whose read is not finished (`checking`: each with the
 * records it still needs, S-023 AC3), which stay "Checking <project>…".
 */
export function waitingRead(input) {
  const now = input && input.now;
  const all = [];
  const cantShow = [];
  const checking = [];
  for (const p of list(input && input.projects)) {
    if (!p || typeof p.project !== 'string') continue;
    try {
      const { dated: d, needs } = splitWaiting(projectWaiting(p, now));
      all.push(...d);
      if (needs.length) checking.push({ project: p.project, needs });
    } catch (e) {
      cantShow.push({ project: p.project, error: String((e && e.message) || e) });
    }
  }
  return { waiting: ranked(all), cantShow, checking };
}

/**
 * J4's list for a read: it throws when a project's list could not be made, so no list is short by a failed project. An
 * entry the read cannot date yet is not on it (S-023 AC3): `waitingRead` names it under `checking`.
 */
export function waitingList(input) {
  const r = waitingRead(input);
  if (r.cantShow.length) throw new Error(`J4: the list could not be made for ${r.cantShow.map((x) => `${x.project} (${x.error})`).join(', ')}`);
  return r.waiting;
}
