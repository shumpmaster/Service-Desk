// AC5's two lists: the cases and the points at which a phone that ignores its notes goes wrong. One that stops biting turns
// s038-door.test.mjs or s038-real.test.mjs red. It leaves its list only with a reason, reviewed: { name, gone: 'why' }.
// `made`: on s038-story.mjs's small project, by the names of s038-cases.mjs. `real`: on Service-Desk's own history, by the
// names of s038-points.mjs. The trial's repeat (first step 2) gives the rest of both; `repeat` says when it has, and stays
// null, and one check red, till then. Check author, from specs/S-038.md (frozen 2026-12-27, AC5). Not a test file.
export const made = [
  { name: 'an old spec that recent steps name given another milestone' },
  { name: 'an old spec deleted' },
  { name: 'a question asked in November answered now' },
  { name: 'a card raised in November ruled now' },
  { name: 'the finished plan changed' },
  { name: 'the open plan\'s milestone renamed' },
  { name: 'the open pull request merged' },
  { name: 'the open pull request closed without merging' },
  { name: 'a recent pull request renamed' },
  { name: 'an old pull request renamed' },
  { name: 'a verdict whose pull request had no spec, and gains a commit that names an old one' },
  { name: 'a merge into another branch than main' },
  { name: 'the live branch deleted, its pull request closed' },
  { name: 'a session\'s file deleted' },
  { name: 'a revert of a commit that is here' },
  { name: 'many of them in one push after another' },
];
export const real = [{ name: 'point 337' }];
export const repeat = null; // the report of the trial's repeat that these lists were filled from
