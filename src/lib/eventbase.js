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
    links: o.links || [],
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

/** J1's writer for a record an agent wrote: `the Orchestrator`, or `agent <role>`. */
export function writerOfRole(role) {
  return roleOf(role).toLowerCase() === 'orchestrator' ? 'the Orchestrator' : `agent ${roleOf(role)}`;
}

/** The session a commit's `Agent-Session:` trailer names; a headless run's (`gha-<run>`) names none (J1). */
export function sessionOf(trailerValue) {
  if (!trailerValue) return NR;
  const id = String(trailerValue).trim().split('/')[0];
  if (!id || /^gha-/.test(id)) return NR;
  return { id, from: 'trailer' };
}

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

/** The owner's login as the records write it (README, "The adapter contract"). */
export const OWNER_LOGIN = 'shumpmaster';
export const OWNER = 'owner';
export const isOwnerName = (v) => typeof v === 'string' && /^(shumpmaster|(the )?owner)$/i.test(v.trim());

/**
 * Who wrote a file, and when, from the commit that added it ("the record writer", :684-692; AC3, AC6):
 * an agent's commit (an `Agent-Session:` trailer) is that agent's record, made when it was committed
 * (`recorded_at`; "for an agent's verdict this is when it was recorded, not when it was given");
 * a commit the owner makes is the owner's own act, `occurred_at` its author time, writer `not recorded`;
 * any other commit is not read for who wrote it.
 */
export function writtenBy(c) {
  if (!c) return { writer: NR, occurred_at: NR, recorded_at: NR, author: null, agent: null, session: NR, sha: null };
  const i = commitInfo(c);
  if (i.agent) {
    return { writer: writerOfRole(i.agent), occurred_at: NR, recorded_at: i.committerDate, author: i.name, agent: i.agent, session: sessionOf(i.tr['Agent-Session']), sha: i.sha };
  }
  const owner = isOwnerName(i.name);
  return {
    writer: NR,
    occurred_at: owner ? i.authorDate : NR,
    recorded_at: i.committerDate,
    author: i.name,
    agent: null,
    session: NR,
    sha: i.sha,
  };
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

  const touches = (c, path, statuses) => list(c.files).some((f) => f && f.filename === path && (!statuses || statuses.includes(f.status)));
  const byTime = (a, b) => (ms(a.commit.committer.date) - ms(b.commit.committer.date)) || (a.sha < b.sha ? -1 : 1);
  const all = () => [...bySha.values()].filter((c) => c.commit && c.commit.committer);

  return {
    get,
    all,
    mainLine,
    /** The commit that added a file (the earliest that adds or renames it to the path). */
    addedBy(path) {
      const cs = all().filter((c) => touches(c, path, ['added', 'renamed', 'copied'])).sort(byTime);
      return cs[0] || null;
    },
    /** The last commit that changed a file. */
    lastChange(path) {
      const cs = all().filter((c) => touches(c, path)).sort(byTime);
      return cs.length ? cs[cs.length - 1] : null;
    },
    /** Every commit that touched a file, oldest first. */
    changes(path) {
      return all().filter((c) => touches(c, path)).sort(byTime);
    },
    /**
     * A file's place on the first-parent line ("Who decided" (b)): the index in `mainLine` of the first
     * commit there whose tree holds it (the commit whose files bring it in), or -1 where it came in
     * before the part of the line the read holds; null where the line is not held at all.
     */
    mainLineIndex(path) {
      if (!mainLine.length) return null;
      const i = mainLine.findIndex((c) => touches(c, path, ['added', 'renamed', 'copied']));
      return i;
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
  const head = String(text || '').split('\n').slice(0, 12).join('\n');
  const m = new RegExp(`(?:^|\\s)${key}:[ \\t]*([^\\n]*?)(?=\\s{3,}|\\s+[a-z_-]+:\\s|$)`, 'm').exec(head);
  return m ? m[1].trim() : null;
}

/** A spec's piece of work, the `design_id` of its header, where the read holds the spec. */
export function specPiece(p, specId) {
  if (!specId) return null;
  const files = map(p.files);
  const path = Object.keys(files).find((k) => k === `specs/${specId}.md` || k.startsWith(`specs/${specId}-`));
  if (!path) return null;
  const v = headerField(files[path], 'design_id');
  return v && /^[A-Za-z0-9][\w.-]*$/.test(v) && !/^(none|n\/a|tbd)$/i.test(v) ? v : null; // an id, never the template's `<id>`
}

/** A spec's milestones, from the `milestones:` line of its header (AC12), or null. */
export function specMilestones(p, specId) {
  if (!specId) return null;
  const files = map(p.files);
  const path = Object.keys(files).find((k) => k === `specs/${specId}.md` || k.startsWith(`specs/${specId}-`));
  if (!path) return null;
  const v = headerField(files[path], 'milestones');
  if (!v) return null;
  const ms2 = v.replace(/[[\]]/g, '').split(/[,\s]+/).map((x) => x.trim()).filter((x) => /^(M[0-9A-Z]+|[A-Z][a-z]+-\d+)$/.test(x));
  return ms2.length ? ms2 : null;
}
