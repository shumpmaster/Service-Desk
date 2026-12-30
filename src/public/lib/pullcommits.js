// What the commits already held say of the pull requests merged into the main branch (S-020 AC1, AC2; S-025 AC1). Pure,
// and no read of its own: J12's one query a page names a merged pull request's merge commit but neither its head commit
// nor its commits, and the page holds every commit of the main branch.

const parentsOf = (c) => (Array.isArray(c && c.parents) ? c.parents : []).map((x) => x && x.sha).filter(Boolean);

/** Every commit a project's read holds, by its sha: main's, its pull requests', its branches' and their heads, in that order. */
export function everyCommit(p) {
  const by = new Map(); const each = (x) => Object.values(x && typeof x === 'object' ? x : {}).flatMap((cs) => (Array.isArray(cs) ? cs : []));
  for (const c of [...(Array.isArray(p.commits) ? p.commits : []), ...each(p.pull_commits), ...each(p.branch_commits), ...(Array.isArray(p.branches) ? p.branches : []).map((b) => b && b.commit)]) if (c && typeof c.sha === 'string' && !by.has(c.sha)) by.set(c.sha, c);
  return by;
}
/** The main branch's first-parent line, oldest first, as far as the commits held reach (`bySha`). */
export function firstParents(bySha, main) {
  const line = []; const on = new Set();
  for (let c = bySha.get(main); c && !on.has(c.sha); c = bySha.get(parentsOf(c)[0])) { on.add(c.sha); line.push(c); }
  return line.reverse();
}

/**
 * The merges on the main branch's first-parent line, oldest first: `[{ merge, head, brought }]`, `merge` the commit, `head`
 * its second parent (the head commit the pull request was merged at) and `brought` the commits the merge brought in, the
 * ones its first parent does not reach, each after its parents, so the head is last. A commit with one parent (a squash, or
 * a direct commit) is no such merge. Where the commits held do not reach back to a first commit, an earlier commit could
 * be missing from what a merge's first parent reaches, so `brought` is the head alone: never a guess. The list's own
 * `whole` says whether they do.
 */
export function lineMerges(commits, main) {
  const bySha = new Map((Array.isArray(commits) ? commits : []).filter((c) => c && typeof c.sha === 'string').map((c) => [c.sha, c]));
  const line = firstParents(bySha, main);
  if (!line.length) return [];
  const whole = parentsOf(line[0]).length === 0;
  const seen = new Set(); // every commit the line has reached so far
  const reach = (from) => {
    const out = [];
    const stack = [[from, false]];
    while (stack.length) {
      const [sha, back] = stack.pop();
      if (back) { out.push(bySha.get(sha)); continue; }
      if (seen.has(sha) || !bySha.has(sha)) continue;
      seen.add(sha);
      stack.push([sha, true]);
      for (const x of parentsOf(bySha.get(sha)).reverse()) stack.push([x, false]);
    }
    return out;
  };
  const out = [];
  for (const c of line) {
    const [, ...others] = parentsOf(c);
    if (others.length) {
      const got = others.flatMap(reach);
      const head = bySha.get(others[0]) || null;
      if (head) out.push({ merge: c, head, brought: whole ? got : [head] });
    }
    seen.add(c.sha);
  }
  return Object.defineProperty(out, 'whole', { value: whole });
}

/**
 * S-030 AC2: which pull request carried each merge into another branch to main, by main's own commits: { of: Map from the
 * merge's sha to the pull request's number, whole }. The first merge on main's line that brought it has it; one brought by
 * a merge that no pull request is known for is left out. `numberOf(sha)` gives the pull request whose merge commit that is,
 * where the list knows it; else the merge's own message may name it. Where the commits held do not reach back to the first
 * one (`whole` false) nothing is said of any: never a guess.
 */
export function carriersOf(commits, main, numberOf = () => null) {
  const of = new Map();
  const line = lineMerges(commits, main);
  if (!line.length || !line.whole) return { of, whole: line.whole === true };
  for (const { merge, brought } of line) {
    const named = numberOf(merge.sha) || (pullOfMessage(merge.commit && merge.commit.message) || {}).number;
    if (named) for (const c of brought) if (parentsOf(c).length > 1) of.set(c.sha, named);
  }
  return { of, whole: true };
}

/** The `build/<id>/<task>` branch a merge commit's message says it merged ("Merge build/builder/x: …", "Merge branch 'build/…'"), or null. */
export function handBackOf(message) {
  const m = /^Merge (?:remote-tracking )?(?:branch )?'?(?:origin\/)?(build\/[^/\s':,]+\/[^\s':,]+)/.exec(String(message || ''));
  return m ? m[1] : null;
}

/**
 * The pull request a merge commit's own message names, in the forms GitHub writes: `<title> (#<n>)` and then its
 * description, or `Merge pull request #<n> from <owner>/<branch>`, a blank line and its title (or `#<n>: <title>`).
 * `{ number, title, ref, body }`, a part the message does not hold null (`body` ''); null for a message that names none.
 */
export function pullOfMessage(message) {
  if (!/^[^\r\n]*#\d/.test(String(message || ''))) return null; // most name none, by their first line
  const [first, ...rest] = String(message || '').replace(/\r\n?/g, '\n').replace(/\s+$/, '').split('\n');
  let m = /^Merge pull request #(\d+)(?: from [^/\s]+\/(\S+)|: (.*\S))?\s*$/.exec(first);
  if (m) {
    while (rest.length && !rest[0].trim()) rest.shift();
    const title = m[3] || (rest.length ? rest.shift().trim() : null);
    return { number: Number(m[1]), title: title || null, ref: m[2] || null, body: rest.join('\n').trim() };
  }
  m = /^(.*\S) \(#(\d+)\)\s*$/.exec(first);
  return m ? { number: Number(m[2]), title: m[1], ref: null, body: rest.join('\n').trim() } : null;
}

/**
 * S-020 AC2: the merged pull requests no read gives, from their merge commits (`merges`, lineMerges'), newest first, in
 * the form the event reader takes (`from_merge` marks them reconstructed, naming the merge commits they rest on). `wanted(n)`
 * says which numbers. What the merge does not say (when it was opened) is null, "not recorded" where it shows. Where two
 * merges name one number, no record says which is the pull request's: one row, resting on both, with none of the fields
 * they would each give.
 */
export function pullsOfMerges(merges, wanted, urlOf) {
  const by = new Map();
  for (const { merge } of merges) {
    const x = pullOfMessage(merge.commit && merge.commit.message);
    if (!x || !wanted(x.number)) continue;
    if (!by.has(x.number)) by.set(x.number, []);
    by.get(x.number).push({ ...x, sha: merge.sha, at: (merge.commit && merge.commit.committer && merge.commit.committer.date) || null });
  }
  return [...by].reverse().map(([number, xs]) => {
    const x = xs[xs.length - 1];
    const one = xs.length === 1;
    return { number, title: one ? x.title : null, body: one ? x.body : '', state: 'merged', created_at: null, merged_at: x.at,
      merge_commit_sha: one ? x.sha : null, head: { ref: one ? x.ref : null }, html_url: urlOf(number), from_merge: xs.map((y) => y.sha) };
  });
}

/**
 * The commits on the main branch that merged a pull request the desk last read as open (`x`: number, head commit's sha,
 * created): `named`, those on the first-parent line whose message names it, a squash among them, none older than the pull
 * request; and `byHead`, a merge that names no number, made at exactly its head commit, where no other pull request known
 * (`pulls`) has that head. A head commit that reached main any other way proves nothing: another pull request built on the
 * same commits may have brought it.
 */
export function mergesOf(commits, main, merges, pulls) {
  const bySha = new Map((Array.isArray(commits) ? commits : []).map((c) => [c && c.sha, c]));
  const byHead = new Map(merges.filter((m) => !pullOfMessage(m.merge.commit && m.merge.commit.message)).map((m) => [m.head.sha, m.merge]));
  const named = new Map();
  const on = new Set();
  for (let c = bySha.get(main); c && !on.has(c.sha); c = bySha.get(parentsOf(c)[0])) {
    on.add(c.sha);
    const p = pullOfMessage(c.commit && c.commit.message);
    if (p) named.set(p.number, [c, ...(named.get(p.number) || [])]);
  }
  const at = (c) => Date.parse(c.commit && c.commit.committer && c.commit.committer.date);
  return (x) => ({ named: (named.get(x.number) || []).filter((c) => !(at(c) < Date.parse(x.createdAt))),
    byHead: byHead.has(x.headSha) && !pulls.some((y) => y.number !== x.number && y.headSha === x.headSha) ? [byHead.get(x.headSha)] : [] });
}

// ---------- through the door (S-038, door.js): the same answers, each filed with its own notes ----------
/**
 * Worked out ahead: main's first-parent line, what each merge on it brought (`br <merge>`: { merge, head, brought }) and what
 * brought each commit (`in <commit>`: { merge, at }, itself where it is on the line). lineMerges' own way, commit by commit.
 * A parent that's not held is answered: main had it before, or it's known but not held, and then every answer of that merge
 * says so.
 */
export function workLine(door) {
  return door.work('main line', () => {
    const line = []; const on = new Set();
    for (let c = door.reach(door.main); c && c !== true && !on.has(c.sha); c = parentsOf(c)[0] ? door.reach(parentsOf(c)[0]) : null) { on.add(c.sha); line.push(c); }
    const is = (whole) => Object.defineProperty(line, 'whole', { value: whole });
    if (!line.length && door.reach(door.main) === true) return is(true); // main hasn't moved since before the records here begin
    line.reverse();
    const first = line.length ? parentsOf(line[0])[0] : null;
    if (!line.length || (first && door.reach(first) === null)) { is(false); placePart(door, line); return line; }
    const seen = new Set();
    line.forEach((merge, at) => door.place(() => {
      const others = parentsOf(merge).slice(1); const brought = [];
      const stack = [...others].reverse().map((x) => [x, false]);
      while (stack.length) {
        const [sha, back] = stack.pop();
        const c = seen.has(sha) && !back ? null : door.reach(sha); // the first of the four silent misses: answered
        if (back) { brought.push(c); continue; }
        if (!c || c === true) continue;
        seen.add(sha); stack.push([sha, true]);
        for (const x of parentsOf(c).reverse()) stack.push([x, false]);
      }
      const h = others.length ? door.reach(others[0]) : null;
      // cause A: a second parent main had before, whose record isn't held: known, and not held. What it brought is known all the same
      const head = h === true ? { sha: others[0], held: false } : h;
      door.give(`in ${merge.sha}`, `c ${merge.sha}`, 'place', { merge, at });
      for (const c of brought) door.give(`in ${c.sha}`, `c ${merge.sha}`, 'place', { merge, at });
      if (others.length) { door.give(`br ${merge.sha}`, `c ${merge.sha}`, 'merge', { merge, head, brought: head ? brought : [] }); for (const c of brought) door.give(`br ${merge.sha}`, `c ${c.sha}`, 'brought', c); }
      const m = pullOfMessage(merge.commit && merge.commit.message); if (m) door.give(`p ${m.number}`, `c ${merge.sha}`, 'named', merge);
      seen.add(merge.sha);
    }));
    return is(true);
  });
}
/**
 * A line held only in part, as while the page still reads main's commits: each commit is placed by the first of the line's
 * that reaches it, one older than the line's oldest by none of them, and a merge is known to have brought its head alone
 * (never a guess: an earlier commit could be missing). With no line at all the merges held place the commits they reach,
 * the earliest first, and any other commit places itself.
 */
function placePart(door, line) {
  const all = door.commits().filter((c) => c.commit && c.commit.committer); const at = (c) => Date.parse(c.commit.committer.date);
  const start = line[0]; const before = start && start.commit && start.commit.committer ? at(start) : NaN;
  const placed = new Set(); const byTime = [...all].sort((a, b) => at(a) - at(b) || (a.sha < b.sha ? -1 : 1));
  const give = (c, merge, n) => { placed.add(c.sha); door.give(`in ${c.sha}`, `c ${merge.sha}`, 'place', { merge, at: n }); };
  const from = line.length ? line : byTime.filter((c) => parentsOf(c).length > 1); const rank = new Map(byTime.map((c, i) => [c.sha, i]));
  from.forEach((merge, i) => {
    const n = line.length ? i : rank.get(merge.sha); const others = parentsOf(merge).slice(1);
    if (line.length) give(merge, merge, n);
    for (const stack = [...others]; stack.length;) {
      const sha = stack.pop(); const c = placed.has(sha) ? null : door.reach(sha);
      if (!c || c === true || (c.commit && c.commit.committer && at(c) < before)) continue;
      give(c, merge, n); stack.push(...parentsOf(c));
    }
    if (!line.length) return;
    const head = others.length ? door.reach(others[0]) : null;
    if (head && head !== true) { door.give(`br ${merge.sha}`, `c ${merge.sha}`, 'merge', { merge, head, brought: [head] }); door.give(`br ${merge.sha}`, `c ${head.sha}`, 'brought', head); door.give(`in ${head.sha}`, `c ${merge.sha}`, 'head of', merge); }
    const m = pullOfMessage(merge.commit && merge.commit.message); if (m) door.give(`p ${m.number}`, `c ${merge.sha}`, 'named', merge);
  });
  if (!line.length) for (const c of byTime) if (!placed.has(c.sha)) give(c, c, rank.get(c.sha));
}
/**
 * Worked out ahead: the merged pull requests no read gives (pullsOfMerges; timeline.js pullsPast), each made up from the
 * merges on main's line that name it, and filed as a pull request with the notes of the making: its own number, which every
 * merge that names it is filed under too. Whether the read gives one is the door's to say (`past`), under that same key.
 */
export function madePulls(door) {
  return door.work('made pulls', () => {
    const line = workLine(door).filter((c) => parentsOf(c).length > 1); const by = new Set();
    for (const c of line) { const x = pullOfMessage(c.commit && c.commit.message); if (x) by.add(x.number); }
    for (const n of [...by].reverse()) door.place(() => {
      if (door.ask(`p ${n}`, 'p').length || !door.past(n)) return;
      const merges = door.ask(`p ${n}`, 'named').filter((c) => parentsOf(c).length > 1).map((merge) => ({ merge }));
      for (const p of pullsOfMerges(merges, (x) => x === n, (x) => `https://github.com/${door.project}/pull/${x}`)) door.givePull(p);
    });
    return true;
  });
}
/** Whether main holds a commit, by what is held of it. */
export function onMain(door, sha) {
  if (workLine(door).whole) return door.ask(`in ${sha}`, 'place').length > 0;
  door.partial();
  return door.work('all main reaches', () => {
    const on = new Set();
    for (const stack = [door.main]; stack.length;) { const c = on.has(stack[stack.length - 1]) ? null : door.reach(stack[stack.length - 1]); on.add(stack.pop()); if (c && c !== true) stack.push(...parentsOf(c)); }
    return on;
  }).has(sha);
}
/** The merge on main's line that brought a commit, as mergeOf gives it, or null: it's on the line itself, or no merge held did. */
export function broughtBy(door, sha) {
  if (!workLine(door).whole) { door.partial(); const by = door.ask(`in ${sha}`, 'head of').pop(); return by ? mergeOf(door, by.sha) : null; }
  const at = door.ask(`in ${sha}`, 'place')[0];
  return at && at.merge.sha !== sha ? mergeOf(door, at.merge.sha) : null;
}
/** The pull requests that hold a commit, in the read's order: as the read gives them, else those merged by the merge that brought it. */
export function pullsOfCommit(door, sha) {
  const given = door.ask(`in ${sha}`, 'given'); if (given.length || !door.worksOut) return given;
  const m = broughtBy(door, sha); return m ? door.ask(`pm ${m.merge.sha}`, 'p').filter((p) => p.merged_at) : [];
}
/** What a merge on main's line brought, its head commit asked for by its own name, or null. */
export function mergeOf(door, sha) {
  const m = sha ? door.ask(`br ${sha}`, 'merge')[0] : null;
  if (!m || !m.head) return null;
  return m;
}
/** The merged pull request a merge commit is of (the last the read gives, as a Map keeps it), or undefined. */
export const pullOfMerge = (door, sha) => door.ask(`pm ${sha}`, 'p').filter((p) => p.merged_at).pop();
/** A pull request's head commit and commits: from its merge commit on main's line (timeline.js withMerges), or as the read gives them. */
export function commitsOfPull(door, pr) {
  const given = door.ask(`p ${pr.number}`, 'its commits')[0];
  if (given || !door.worksOut) return { head: pr.head && pr.head.sha, commits: given || [] };
  const m = pr.merged_at ? mergeOf(door, pr.merge_commit_sha) : null;
  return m ? { head: m.head.sha, commits: m.brought } : { head: pr.head && pr.head.sha, commits: [] };
}
/** The commits each hand-back inside a merge brought (rollsOf's innermost rule), worked out once a merge: commit -> hand-back. */
const handBacksIn = (door, m) => door.work(`hand-backs ${m.merge.sha}`, () => {
  const in_ = new Map(m.brought.map((c) => [c.sha, c])); const inner = new Map();
  const reach = (from, stop) => {
    const seen = new Set(); const stack = [...from];
    while (stack.length) {
      const sha = stack.pop();
      if (seen.has(sha) || (stop && stop.has(sha))) continue;
      if (!in_.has(sha)) { door.reach(sha); continue; } // the second silent miss: on main already, or known but not held
      seen.add(sha); stack.push(...parentsOf(in_.get(sha)));
    }
    return seen;
  };
  for (const c of [...m.brought, m.merge]) {
    const [first, ...others] = parentsOf(c);
    if (!others.length || !handBackOf(c.commit && c.commit.message)) continue;
    for (const sha of c === m.merge ? in_.keys() : reach(others, reach([first]))) if (!inner.has(sha)) inner.set(sha, c.sha);
  }
  return inner;
});
/**
 * RolledUp (S-020 AC4), asked for one commit: the merge it rolls into, or null. The innermost hand-back that brought it
 * (:613), else its merged pull request's merge, or the merge on main's line that brought it, where that is a pull request's
 * by the read or by its own message. A commit two merges would take rolls into neither: no record says which carried it.
 */
export function rollOf(door, sha) {
  const m = broughtBy(door, sha);
  const back = m && handBacksIn(door, m).get(sha); if (back) return back;
  const by = new Set(door.ask(`in ${sha}`, 'given').filter((p) => p.merged_at && p.merge_commit_sha).map((p) => p.merge_commit_sha));
  if (m && ((door.worksOut && pullOfMerge(door, m.merge.sha)) || pullOfMessage(m.merge.commit && m.merge.commit.message))) by.add(m.merge.sha);
  return by.size === 1 ? [...by][0] : null;
}
