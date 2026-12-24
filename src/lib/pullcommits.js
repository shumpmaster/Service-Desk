// What the commits already held say of the pull requests merged into the main branch (S-020 AC1, AC2; S-025 AC1). Pure,
// and no read of its own: J12's one query a page names a merged pull request's merge commit but neither its head commit
// nor its commits, and the page holds every commit of the main branch.

const parentsOf = (c) => (Array.isArray(c && c.parents) ? c.parents : []).map((x) => x && x.sha).filter(Boolean);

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
  const line = [];
  const on = new Set();
  for (let c = bySha.get(main); c && !on.has(c.sha); c = bySha.get(parentsOf(c)[0])) { on.add(c.sha); line.push(c); }
  if (!line.length) return [];
  line.reverse();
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
 * RolledUp (S-020 AC4): the merge each commit rolls into, as a Map from the commit's sha to the merge commit's. A pull
 * request's commits roll into its merge (`pulls`: each merged pull request read, `{ merge, shas }`; and each merge on main's
 * line whose own message names its pull request, by what it brought), and the commits a merge of
 * a `build/<id>/` branch brought into its hand-back (:613), the innermost one, wherever it was merged. A commit two pull
 * requests name rolls into neither: no record says which carried it. `line` is lineMerges', so where the commits held do
 * not reach a first commit only a hand-back's own head is known (never a guess).
 */
export function rollsOf(line, pulls) {
  const out = new Map();
  const twice = new Set();
  const named = line.filter((m) => pullOfMessage(m.merge.commit && m.merge.commit.message))
    .map((m) => ({ merge: m.merge.sha, shas: m.brought.map((c) => c.sha) }));
  for (const { merge, shas } of [...pulls, ...named]) {
    for (const sha of shas) {
      if (out.has(sha) && out.get(sha) !== merge) twice.add(sha);
      else out.set(sha, merge);
    }
  }
  for (const sha of twice) out.delete(sha);
  const inner = new Set(); // the commits a hand-back already holds
  for (const { merge, brought } of line) {
    const in_ = new Map(brought.map((c) => [c.sha, c]));
    // what a commit reaches among those this merge brought: a commit outside them is on the line already, and so is
    // everything before it
    const reach = (from, stop) => {
      const seen = new Set();
      const stack = [...from];
      while (stack.length) {
        const sha = stack.pop();
        if (!in_.has(sha) || seen.has(sha) || (stop && stop.has(sha))) continue;
        seen.add(sha);
        stack.push(...parentsOf(in_.get(sha)));
      }
      return seen;
    };
    // `brought` holds each commit after its parents, so an inner hand-back takes its commits before one around it
    for (const c of [...brought, merge]) {
      const [first, ...others] = parentsOf(c);
      if (!others.length || !handBackOf(c.commit && c.commit.message)) continue;
      const got = c === merge ? in_.keys() : reach(others, reach([first]));
      for (const sha of got) if (!inner.has(sha)) { inner.add(sha); out.set(sha, c.sha); }
    }
  }
  return out;
}

/**
 * The pull request a merge commit's own message names, in the forms GitHub writes: `<title> (#<n>)` and then its
 * description, or `Merge pull request #<n> from <owner>/<branch>`, a blank line and its title (or `#<n>: <title>`).
 * `{ number, title, ref, body }`, a part the message does not hold null (`body` ''); null for a message that names none.
 */
export function pullOfMessage(message) {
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
