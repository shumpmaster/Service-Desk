// The cases for the three reads that once noted "everything" (reviews/S-038/). Form as in made-4.mjs. `needs` names the
// key each was made for.
const DAY = 864e5; const L = 'session_01TRIALLATER'; const LONG = 'session_01TRIALLONGAGO'; const T = (sid = L) => `\n\nAgent-Session: ${sid}`;
const LEDGER = 'docs/LEDGER.md'; const Q = 'questions/Q-950-a-trial.md';
const day = (t) => new Date(t).toISOString().slice(0, 10);
const spec = (word, words = 'Words.') => `# Spec S-983 — A trial\n\nstatus: ${word}\ndesign_id: P-005   milestones: M7\n\n${words}\n`; const F = 'specs/S-983.md';
const noDecisions = (k) => ![...k.w0.tree.keys()].some((p) => p.startsWith('decisions/')); // a project that keeps its rulings in the ledger and the review folders
const answered = (k, more = {}) => (noDecisions(k) ? { head: k.commit({ files: { 'reviews/S-983/_owner-answer-q950.md': '# The answer to Q-950\n\nThe words of a trial.\n', ...more }, msg: `The answer${T()}` }) } : null);
const entry = (k, id) => `\n## ${id} — A trial ruling\ntype: ruling\ndate: ${day(k.w0.t)}\ndecided_by: owner\n\nWords.\n`;
const ruled = (k) => (noDecisions(k) && k.w0.tree.has(LEDGER) ? { head: k.commit({ files: { [LEDGER]: k.read(LEDGER) + entry(k, 'L-9001') }, msg: `Rule on it${T()}` }) } : null);
/** One push of several commits, one after another. */
const row = (k, ...steps) => { let p = k.w0.commit; for (const files of steps) p = k.commit({ parents: [p], files, msg: `Work on it${T()}` }); return { head: p }; };
const old = (k, files) => { const a = k.commit({ files, msg: `Long before${T(LONG)}` }); return { head: k.commit({ parents: [a], at: k.w0.t + 20 * DAY, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }) }; };

export const READS = {
  "key q: the file of a question the owner's words answered is added": { needs: 'q', base: (k) => answered(k), next: (k) => row(k, { [Q]: '# Q-950\n\nA question.\n' }) },
  "key q: the file of a question the owner's words answered gets another name": { needs: 'q', base: (k) => answered(k, { [Q]: '# Q-950\n\nA question.\n' }), next: (k) => row(k, { [Q]: null, 'questions/Q-950-renamed.md': '# Q-950\n\nA question.\n' }) },
  "key q: the file of a question the owner's words answered is taken away": { needs: 'q', base: (k) => answered(k, { [Q]: '# Q-950\n\nA question.\n' }), next: (k) => row(k, { [Q]: null }) },
  'ledger: a ruling is added to it': { needs: 'up', base: ruled, next: (k) => row(k, { [LEDGER]: k.read(LEDGER) + entry(k, 'L-9002') }) },
  'ledger: changed and changed back in one push': { needs: 'up', base: ruled, next: (k) => { const t = k.read(LEDGER); return row(k, { [LEDGER]: t.replace('A trial ruling', 'A trial ruling, put otherwise') }, { [LEDGER]: t }); } },
  'ledger: a ruling taken out and put back in one push': { needs: 'up', base: ruled, next: (k) => { const t = k.read(LEDGER); return row(k, { [LEDGER]: t.slice(0, t.indexOf('\n## L-9001')) }, { [LEDGER]: t }); } },
  'key fz: a frozen spec is thawed and frozen again in one push, with other words': { needs: 'fz', base: (k) => row(k, { [F]: spec('frozen') }), next: (k) => row(k, { [F]: spec('draft') }, { [F]: spec('frozen', 'Other words.') }) },
  'key fz: a draft is frozen and thawed in one push, with other words': { needs: 'fz', base: (k) => row(k, { [F]: spec('draft') }), next: (k) => row(k, { [F]: spec('frozen') }, { [F]: spec('draft', 'Other words.') }) },
  "key fz: a spec frozen long ago, and not here, is changed": { needs: 'fz', base: (k) => old(k, { [F]: spec('frozen') }), next: (k) => row(k, { [F]: spec('frozen', 'Other words.') }) },
  // GitHub gives a file's history a hundred commits a page: of this one the newest page and the oldest are read (newest.js `ends1`)
  'key fz: an old frozen spec with over 200 commits is thawed and frozen again in one push': { needs: 'fz', base: (k) => { let p = k.w0.commit; for (let i = 1; i <= 205; i += 1) p = k.commit({ parents: [p], files: { [F]: spec('frozen', `Words, for the ${i}th time.`) }, msg: `Long before${T(LONG)}` }); return { head: k.commit({ parents: [p], at: k.w0.t + 20 * DAY, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }) }; },
    next: (k) => row(k, { [F]: spec('draft') }, { [F]: spec('frozen', 'Other words.') }) },
  'key fz: a spec frozen, taken away before the list, comes back frozen': { needs: 'fz', base: (k) => row(k, { [F]: spec('frozen') }, { [F]: null }), next: (k) => row(k, { [F]: spec('frozen', 'Other words.') }) },
};
