// What the commits already held say of the pull requests merged into the main branch (S-020 AC1, AC2; S-025 AC1). Pure,
// and no read of its own: J12's one query a page names a merged pull request's merge commit but neither its head commit
// nor its commits, and the page holds every commit of the main branch.

const parentsOf = (c) => (Array.isArray(c && c.parents) ? c.parents : []).map((x) => x && x.sha).filter(Boolean);

/**
 * The merges on the main branch's first-parent line, oldest first: `[{ merge, head, brought }]`, `merge` the commit, `head`
 * its second parent (the head commit the pull request was merged at) and `brought` the commits the merge brought in, the
 * ones its first parent does not reach, each after its parents, so the head is last. A commit with one parent (a squash, or
 * a direct commit) is no such merge. Where the commits held do not reach back to a first commit, an earlier commit could
 * be missing from what a merge's first parent reaches, so `brought` is the head alone: never a guess.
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
  return out;
}
