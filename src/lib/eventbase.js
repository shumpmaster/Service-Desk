// The event reader's shared parts (spec S-020, J1; AC1, AC3, AC6). Pure: no fetch, no clock, no store.
// Used by the readers of GitHub's kinds (events.js), of each project's own record files
// (recordevents.js), of the session lines (sessionevents.js) and by the numbering (eventnumbers.js).
//
// What lives here:
//  - J1's event form (specs/S-020.md:552), every field present, made by one function;
//  - who wrote a record, from the commit that added it ("Who acted, and who wrote it", :684-695);
//  - where a file came in: the commit that added it, and its main-line commit (the first commit on the
//    main branch's first-parent line whose tree holds it; "Who decided" (b), :415);
//  - a file's address, `<path>[:<line>|#<part>]@<sha of the main read>` (J1's `source`).

import config from './config.js';

export const NR = 'not recorded';

export const ms = (t) => (typeof t === 'string' ? Date.parse(t.replace(/-00:00$/, 'Z')) : NaN);
export const repoName = (project) => String(project).split('/').pop();
export const first = (...vs) => vs.find((v) => v !== undefined && v !== null && v !== '');
export const list = (v) => (Array.isArray(v) ? v : []);
export const map = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

/** The time an event shows has a known offset unless written `-00:00` (J1, awkward cases; AC6). */
export function offsetKnown(...times) {
  return !times.some((t) => typeof t === 'string' && t !== NR && /-00:00$/.test(t));
}

/** One event in J1's form (specs/S-020.md:552). Fields not given take the form's empty value. */
export function makeEvent(repo, o) {
  const occurred = first(o.occurred_at, NR);
  const recorded = first(o.recorded_at, NR);
  return {
    id: `${repo}/${o.kind}/${o.sourceId}`,
    project: repo,
    kind: o.kind,
    kind_name: o.kind === 'other' ? first(o.kind_name, NR) : null,
    title: typeof o.title === 'string' ? o.title : '',
    plain_title: first(o.plain_title, NR),
    outcome: first(o.outcome, NR),
    state: o.state,
    state_word: o.word,
    who: first(o.who, NR),
    on_behalf_of: o.on_behalf_of === undefined ? null : o.on_behalf_of,
    writer: first(o.writer, NR),
    occurred_at: occurred,
    recorded_at: recorded,
    offset_known: offsetKnown(occurred, recorded),
    piece: first(o.piece, NR),
    milestones: first(o.milestones, NR),
    session: first(o.session, NR),
    number: null,
    source: o.source,
    links: withRun(repo, o.links, o.run),
    reconstructed: Boolean(o.reconstructed),
    supported_by: o.supported_by || [],
    kept: o.kept || 'kept',
    waits_on_owner: Boolean(o.waits_on_owner),
    follows: o.follows || [],
    rolls_into: o.rolls_into === undefined ? null : o.rolls_into,
  };
}

function lastParagraph(msg) {
  const parts = String(msg || '').replace(/\r\n?/g, '\n').replace(/\s+$/, '').split(/\n[ \t]*\n/);
  return parts[parts.length - 1];
}

/** The `Key: value` lines of a message's last paragraph, the first of each key. */
export function trailers(msg) {
  const out = {};
  for (const line of lastParagraph(msg).split('\n')) {
    const m = /^([A-Za-z][A-Za-z0-9-]*):[ \t]*(.*?)\s*$/.exec(line);
    if (m && !(m[1] in out)) out[m[1]] = m[2];
  }
  return out;
}

/** A role as a trailer or a line names it: the id the roster writes, as given. */
export const roleOf = (v) => String(v).trim().replace(/^agent\s+/i, '');

/**
 * J1's writer for a record an agent wrote: `the Orchestrator`, or `agent <role>`. A name that is no role of any roster
 * (a commit's author name, as `Claude`) is none of AC3's writers: `not recorded`.
 */
export function writerOfRole(role) {
  const id = roleOf(role);
  if (id.toLowerCase() === 'orchestrator') return 'the Orchestrator';
  return Object.values(ROSTERS).some((r) => r.includes(id)) ? `agent ${id}` : NR;
}

/**
 * The session an `Agent-Session:` trailer's value names, '' where none: `<session id>`, `<session id>/<role>-<brief>`
 * (S-022 AC7), or the path of the session's own file, `sessions/<role>/<session id>.jsonl` (S-036 AC3).
 */
export function sessionIdOf(trailerValue) {
  const v = String(trailerValue || '').trim();
  const file = /^sessions\/[^/]+\/([^/\s]+)\.jsonl(?:\/.*)?$/.exec(v);
  return file ? file[1] : v.split('/')[0];
}

/** The session a commit's `Agent-Session:` trailer names; a headless run's (`gha-<run>`) names none (J1). */
export function sessionOf(trailerValue) {
  const id = sessionIdOf(trailerValue);
  if (!id || /^gha-/.test(id)) return NR;
  return { id, from: 'trailer' };
}

/** The headless run a commit's `Agent-Session:` trailer names (`gha-<run>[-<attempt>]`): its run id, or null. */
export function runOf(trailerValue) {
  const m = /^gha-(\d+)/.exec(String(trailerValue || '').trim());
  return m ? m[1] : null;
}
/** An event's links with, where a headless run made its record, that run's page on GitHub (AC13: "Run (the workflow run)"). */
export const withRun = (project, links, run) => [...(links || []), ...(run ? [`https://github.com/${project}/actions/runs/${run}`] : [])];

/** What a commit says of who made it: its author name, its trailers, and the agent a trailer names. */
export function commitInfo(c) {
  const k = (c && c.commit) || {};
  const tr = trailers(k.message);
  const name = first(k.author && k.author.name); // the git author name only, never GitHub's matched account
  return {
    sha: c && c.sha,
    name,
    authorDate: first(k.author && k.author.date),
    committerDate: first(k.committer && k.committer.date),
    message: k.message || '',
    subject: String(k.message || '').split('\n')[0],
    tr,
    agent: tr['Agent-Session'] && name ? name : null,
  };
}

/** The owner's login as the records write it: the desk's configuration's `ownerLogin` (src/config/projects.json). */
export const OWNER_LOGIN = String(config.ownerLogin || '');
export const OWNER = 'owner';
export const isOwnerName = (v) => typeof v === 'string'
  && ((OWNER_LOGIN && v.trim().toLowerCase() === OWNER_LOGIN.toLowerCase()) || /^(the )?owner$/i.test(v.trim()));

/**
 * The Orchestrator by its commit identity, `orchestrator <orchestrator@agents.invalid>` (AGENTS.md §1): the
 * one author whose commits are its records with no trailer (:409). Any other agent id with no trailer, off
 * its build branch, is "anything else": null here, so `not recorded`.
 */
export function agentAuthor(c) {
  const a = (c && c.commit && c.commit.author) || {};
  return /^orchestrator@agents\.invalid$/i.test(String(a.email || '').trim()) && /^orchestrator$/i.test(String(a.name || '').trim())
    ? 'orchestrator' : null;
}

/**
 * Who wrote a file, and when, from the commit that added it ("the record writer", specs/S-020.md:409;
 * AC3, AC6), decided by the commit's author: an agent's commit (an `Agent-Session:` trailer, or the
 * Orchestrator's own identity) is that agent's record (`the Orchestrator` for `orchestrator`, else
 * `agent <role>`), made when it was committed (`recorded_at`); a commit the owner
 * makes is the owner's own act, `occurred_at` its author time, writer `not recorded`; any other commit's
 * writer is `not recorded`. No writer is filled in by default (AC1).
 */
export function writtenBy(c) {
  if (!c) return { writer: NR, occurred_at: NR, recorded_at: NR, author: null, agent: null, session: NR, run: null, sha: null };
  const i = commitInfo(c);
  const id = i.agent || agentAuthor(c);
  if (id) {
    return { writer: writerOfRole(id), occurred_at: NR, recorded_at: i.committerDate, author: i.name, agent: id, session: sessionOf(i.tr['Agent-Session']), run: runOf(i.tr['Agent-Session']), sha: i.sha };
  }
  const owner = isOwnerName(i.name);
  return {
    writer: NR,
    occurred_at: owner ? i.authorDate : NR,
    recorded_at: i.committerDate,
    author: i.name,
    agent: null,
    session: NR,
    run: null,
    sha: i.sha,
  };
}

/**
 * A commit's files as the record readers take them: J1's `files` (what GitHub's commit read lists), and the record files
 * the page's reads found it adds (S-025 AC1: `adds`, each path's adding commit by its history on main) or changes
 * (`changes`: a spec's whole history on main, read with its adding commit, for "A spec is frozen", :120). AC51 places a
 * session that has ended by either; one still open by `files` alone (S-025 AC8; sessionevents.js).
 */
export function filesOf(c) {
  const own = list(c && c.files);
  const adds = list(c && c.adds).filter((x) => typeof x === 'string');
  const changes = list(c && c.changes).filter((x) => typeof x === 'string' && !adds.includes(x));
  if (!adds.length && !changes.length) return own;
  return [...own, ...adds.map((filename) => ({ filename, status: 'added' })), ...changes.map((filename) => ({ filename, status: 'modified' }))];
}

/**
 * The commits a project's read holds, by sha, with what each says of the files it touched; and the main
 * branch's first-parent line as far as the read holds it.
 */
export function commitIndex(p) {
  const bySha = new Map();
  const note = (c) => { if (c && typeof c.sha === 'string' && !bySha.has(c.sha)) bySha.set(c.sha, c); };
  list(p.commits).forEach(note);
  Object.values(map(p.pull_commits)).forEach((cs) => list(cs).forEach(note));
  Object.values(map(p.branch_commits)).forEach((cs) => list(cs).forEach(note));
  list(p.branches).forEach((b) => note(b && b.commit));
  const get = (sha) => (typeof sha === 'string' && sha ? (bySha.get(sha) || [...bySha.values()].find((c) => c.sha.startsWith(sha))) : undefined);

  // The first-parent line from the main branch read, as long as the read holds each commit.
  const mainLine = [];
  const seen = new Set();
  for (let c = get(p.main); c && !seen.has(c.sha); c = get(c.parents && c.parents[0] && c.parents[0].sha)) {
    seen.add(c.sha);
    mainLine.push(c);
  }
  mainLine.reverse(); // oldest first

  const touches = (c, path, statuses) => filesOf(c).some((f) => f && f.filename === path && (!statuses || statuses.includes(f.status)));
  const byTime = (a, b) => (ms(a.commit.committer.date) - ms(b.commit.committer.date)) || (a.sha < b.sha ? -1 : 1);
  let allList = null;
  const all = () => allList || (allList = [...bySha.values()].filter((c) => c.commit && c.commit.committer));
  // S-025: the commits that touch each path, built once (a whole commit list holds thousands of commits)
  let byPath = null;
  const touching = (path) => {
    if (!byPath) {
      byPath = new Map();
      for (const c of all()) for (const f of filesOf(c)) if (f && typeof f.filename === 'string') { if (!byPath.has(f.filename)) byPath.set(f.filename, []); if (!byPath.get(f.filename).includes(c)) byPath.get(f.filename).push(c); }
    }
    return byPath.get(path) || [];
  };

  // S-020:510, "A main-line commit holding a record is the first commit on the main branch's first-parent line whose tree
  // holds that record": each held commit's placing commit, the first first-parent commit whose ancestry holds it (itself
  // where it is on the line; else the merge that brought it in). Worked out once per read, walking the line oldest first
  // and marking what each of its commits newly reaches through the commits the read holds. A read that holds no line
  // (no main head commit: a case of J1's form that holds only some commits) has no first-parent line to walk: there a
  // commit is placed by the earliest merge the read holds whose second (or later) parents reach it through the held
  // commits, else by itself, as the reader took it before (the brief's item 2); and a file there by the earliest merge
  // that lists it added, where one does (placedFile; S-024's item 12 case).
  let placing = null;
  const place = () => {
    if (placing) return placing;
    placing = new Map();
    // a line held only in part (its oldest commit has a parent the read does not hold): a commit older than that commit
    // came in before the part of the line held, and is placed by none of it
    const start = mainLine[0];
    const before = start && list(start.parents).length && !list(start.parents).every((q) => q && bySha.has(q.sha))
      ? ms(start.commit && start.commit.committer && start.commit.committer.date) : NaN;
    const reach = (from, by) => {
      for (const stack = [...from]; stack.length;) {
        const sha = stack.pop();
        if (typeof sha !== 'string' || placing.has(sha)) continue;
        const x = bySha.get(sha);
        if (!x) continue;
        if (Number.isFinite(before) && x.commit && x.commit.committer && ms(x.commit.committer.date) < before) continue;
        placing.set(sha, by);
        for (const q of list(x.parents)) if (q && typeof q.sha === 'string' && !placing.has(q.sha)) stack.push(q.sha);
      }
    };
    if (mainLine.length) {
      for (const m of mainLine) { placing.set(m.sha, m); reach(list(m.parents).slice(1).map((q) => q && q.sha), m); }
      return placing;
    }
    const merges = all().filter((c) => list(c.parents).length > 1).sort(byTime);
    for (const m of merges) reach(list(m.parents).slice(1).map((q) => q && q.sha), m);
    return placing;
  };
  const lineAt = new Map(mainLine.map((c, i) => [c.sha, i]));
  // the order of placing commits: the line's where it is held, else their committer times
  const placedOrder = (a, b) => (mainLine.length ? lineAt.get(a.sha) - lineAt.get(b.sha) : byTime(a, b));
  const placedBy = (c) => {
    if (!c) return null;
    const by = place().get(c.sha);
    if (by) return by;
    return mainLine.length ? null : c; // off the held line: on no main-line commit the read holds
  };
  const placedOf = (cs) => [...new Set(cs.map(placedBy).filter(Boolean))].sort(placedOrder);
  const placedFile = (path) => {
    const cs = placedOf(touching(path).filter((c) => touches(c, path, ['added', 'renamed', 'copied'])));
    // with no line held, a merge that lists the file added (J1's files of a merge are its change from its first parent,
    // which did not hold the file) placed it, as a merge reaching a side branch's commit does: the earliest such merge
    if (!mainLine.length) return cs.find((c) => list(c.parents).length > 1) || cs[0] || null;
    return cs[0] || null;
  };
  // whether the read holds every commit's changed paths (J1's form, `files`); a page's read holds only each record file's
  // adding commit (`adds`) and, for a spec, its history (`changes`)
  let fileLists = null;
  const holdsFileLists = () => (fileLists == null ? (fileLists = all().some((c) => Array.isArray(c.files))) : fileLists);

  return {
    get,
    all,
    mainLine,
    /** A commit's main-line commit (S-020:510): itself on the first-parent line, else the merge that placed it; null where none is held. */
    placedBy,
    /** Which of two main-line commits came first: under 0, 0 or over 0, in the line's order where it is held, else by their times. */
    lineOrder: (a, b) => (a.sha === b.sha ? 0 : placedOrder(a, b)),
    /**
     * The main-line commit holding a file (S-020:510): the first placing commit of a commit that adds or renames it to
     * the path, or null where none is held.
     */
    placedFile,
    /**
     * The main-line commits that changed a file, in the line's order (each the placing commit of a commit touching it),
     * or null where the read cannot tell them: a page's read of a file whose history it does not hold.
     */
    placedChanges(path) {
      if (!holdsFileLists() && !touching(path).some((c) => list(c.changes).includes(path))) return null;
      return placedOf(touching(path));
    },
    /** The commit that added a file (the earliest that adds or renames it to the path). */
    addedBy(path) {
      const cs = touching(path).filter((c) => touches(c, path, ['added', 'renamed', 'copied'])).sort(byTime);
      return cs[0] || null;
    },
    /** The last commit that changed a file. */
    lastChange(path) {
      const cs = touching(path).slice().sort(byTime);
      return cs.length ? cs[cs.length - 1] : null;
    },
    /** Every commit that touched a file, oldest first. */
    changes(path) {
      return touching(path).slice().sort(byTime);
    },
    /**
     * A file's place on the first-parent line ("Who decided" (b)): the index in `mainLine` of the first
     * commit there whose tree holds it (the commit whose files bring it in), or -1 where it came in
     * before the part of the line the read holds; null where the line is not held at all.
     */
    mainLineIndex(path) {
      if (!mainLine.length) return null;
      const c = placedFile(path);
      return c ? lineAt.get(c.sha) : -1;
    },
  };
}

/** A file's address: `<path>[:<line>]@<sha>` (J1's `source`; README, "The adapter contract"). */
export function fileSource(p, path, line) {
  return `${path}${line ? `:${line}` : ''}@${p.main}`;
}

/** The item id a path names (`P-005`, `Q-028`), or null. */
export function itemOfPath(path) {
  const m = /(?:^|[/_-])([PQ]-\d{3})(?=[-_./]|$)/.exec(String(path));
  return m ? m[1] : null;
}

/** A Markdown file's header field (`design_id: P-003`, `milestones: M6, M7`), from its first lines. */
export function headerField(text, key) {
  // the first 12 lines, found without splitting the whole text: a long record asked for its header costs its header (S-027)
  const all = String(text || '');
  let end = -1;
  for (let i = 0; i < 12; i += 1) {
    end = all.indexOf('\n', end + 1);
    if (end < 0) break;
  }
  const head = end < 0 ? all : all.slice(0, end);
  const m = new RegExp(`(?:^|\\s)${key}:[ \\t]*([^\\n]*?)(?=\\s{3,}|\\s+[a-z_-]+:\\s|$)`, 'm').exec(head);
  return m ? m[1].trim() : null;
}

// Many commits name the same spec, so its file is looked up, and its header read, once for each set of files read
// (S-032: on Service-Desk that was half of building its list). What is kept holds only while that path still holds that text.
const specsRead = new WeakMap(); // the files -> spec id -> { path, text, fields }
function specField(p, specId, key) {
  if (!specId) return null;
  const files = map(p.files);
  if (!specsRead.has(files)) specsRead.set(files, new Map());
  const held = specsRead.get(files);
  let spec = held.get(specId);
  if (!spec || !(spec.path in files) || files[spec.path] !== spec.text) {
    const path = Object.keys(files).find((k) => k === `specs/${specId}.md` || k.startsWith(`specs/${specId}-`));
    if (!path) return null;
    held.set(specId, (spec = { path, text: files[path], fields: {} }));
  }
  if (!(key in spec.fields)) spec.fields[key] = headerField(spec.text, key);
  return spec.fields[key];
}

/** A spec's piece of work, the `design_id` of its header, where the read holds the spec. */
export function specPiece(p, specId) {
  const v = specField(p, specId, 'design_id');
  return v && /^[A-Za-z0-9][\w.-]*$/.test(v) && !/^(none|n\/a|tbd)$/i.test(v) ? v : null; // an id, never the template's `<id>`
}

/** A spec's milestones, from the `milestones:` line of its header (AC12), or null. */
export function specMilestones(p, specId) {
  const v = specField(p, specId, 'milestones');
  if (!v) return null;
  const ms2 = v.replace(/[[\]]/g, '').split(/[,\s]+/).map((x) => x.trim()).filter((x) => /^(M[0-9A-Z]+|[A-Z][a-z]+-\d+)$/.test(x));
  return ms2.length ? ms2 : null;
}

// Each project's roster, as J1 (xviii) lists them (specs/S-020.md:563): a read hands in no .claude/agents/
// or governance/SURFACES.md, so the rosters the spec names are kept here, by repository name. Service-Desk's
// and Model-Lab's Critic is "Critic and Triage (Critic)"; Personal-Org-Operating-Model's AGENTS.md:38
// names Triage. A project not named here names no role: `not recorded` (never another project's roster).
const SD_ROSTER = ['definer', 'check-author', 'builder', 'source-checker', 'chief-of-staff', 'input-reader', 'researcher', 'critic', 'triage', 'reviewer', 'user-rep', 'design-reviewer'];
export const ROSTERS = Object.freeze({
  'Service-Desk': SD_ROSTER,
  'Model-Lab': SD_ROSTER.filter((r) => r !== 'design-reviewer'),
  'Personal-Org-Operating-Model': ['tools-builder', 'reviewer', 'triage'],
  portfolio: [],
});

/**
 * The role rule (xviii) gives in a project: `what` a role id, or 'plan' for a plan-review round (the Critic,
 * or the Reviewer where the roster has no Critic). `not recorded` where the project's roster names none.
 */
export function rosterRole(repo, what) {
  const roster = ROSTERS[repoName(repo)];
  if (!roster) return NR;
  if (what === 'plan') return roster.includes('critic') ? 'critic' : roster.includes('reviewer') ? 'reviewer' : NR;
  return roster.includes(what) ? what : NR;
}
