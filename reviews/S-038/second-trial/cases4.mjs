// S-038's second trial: a case for each kind of key that nothing depended on when it alone was left out in the first trial's
// made-up cases, where one can be made (KEYS-20.md says what each is for, and why five have none), and one for the new key
// `kc`. Form as in cases3.mjs: `base` makes the commit the list is made at, `next` what is newer. Without its key alone, each
// is meant to go wrong. Old records are filed, then twenty quiet days, so that they aren't in the new records.
import { sessionLine } from './cases.mjs';
const DAY = 864e5; const HOUR = 3_600_000;
const L = 'session_01TRIALLATER'; const LONG = 'session_01TRIALLONGAGO';
const T = (sid = L, s = '') => `\n\nAgent-Session: ${sid}${s ? `\n${s}` : ''}`;
const iso = (t) => new Date(t).toISOString();
const row = (o) => `${JSON.stringify(o)}\n`;
const SPEC = (id, piece, ms) => `# Spec ${id}\n\nstatus: draft\ndesign_id: ${piece}   milestones: ${ms}\n\nWords.\n`;
/** Old records, then twenty quiet days; `then(m, at)` makes the list's own commits after that. */
const weeksOn = (k, files, then) => { const a = k.commit({ files, msg: `Long before${T(LONG)}` }); const at = k.w0.t + 20 * DAY; const m = k.commit({ parents: [a], at, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }); return then(m, at + 60_000); };
const quiet = (m) => ({ head: m });
/** The same, with one of the old commits dated ahead, by a wrong clock, on a side branch merged by hand long before. */
const aheadOn = (k, files, more, then) => {
  const at = k.w0.t + 20 * DAY; const s = k.commit({ at: at - HOUR, files, msg: `By a clock that ran ahead${T(LONG)}` });
  const a = k.commit({ at: k.w0.t + 60_000, parents: [k.w0.commit, s], tree: s, msg: `Merge the side branch by hand${T(LONG)}`, who: 'orchestrator' });
  return then(k.commit({ parents: [a], at, files: { 'src/later.js': '1', ...more }, msg: `Three weeks on${T()}` }), at + 60_000);
};
const FIRST = 'dispatch-log/2000-01.jsonl'; const SECOND = 'dispatch-log/2000-02.jsonl'; // two months no project's log has
const step = (k, item) => row({ action: 'dispatch', item, role: 'builder', route: 'trial', time: iso(k.w0.t - 3 * HOUR) });
const filed = (k, files, who = 'orchestrator') => ({ head: k.commit({ files, msg: `File it${T()}`, who }) });

export const KEYED = {
  "key a: a step of the log goes on by a file that is here, its adding commit not here and dated later": { needs: 'a',
    base: (k) => aheadOn(k, { 'decisions/P-998/note.md': '# A note\n\nWords.\n' }, { 'decisions/P-998/note.md': '# A note\n\nOther words.\n' }, quiet),
    next: (k) => filed(k, { [FIRST]: step(k, 'P-998') }) },
  "key i: a step of the log goes on by a file of its piece that isn't here": { needs: 'i',
    base: (k) => aheadOn(k, { 'decisions/P-998/note.md': '# A note\n\nWords.\n' }, {}, quiet),
    next: (k) => filed(k, { [FIRST]: step(k, 'P-998') }) },
  "key li: a step of the log goes on by a later line of its piece, in a month that isn't here": { needs: 'li',
    base: (k) => weeksOn(k, { [SECOND]: row({ action: 'note', item: 'P-998', time: iso(k.w0.t + 20 * DAY - HOUR) }) }, quiet),
    next: (k) => filed(k, { [FIRST]: step(k, 'P-998') }) },
  "key ls: a step of the log has ended by a line in a month that isn't here": { needs: 'ls',
    base: (k) => weeksOn(k, { [SECOND]: row({ trigger: 'outcome', role: 'builder', result: 'ok', session: 'P-998:trial:1', time: iso(k.w0.t) }) }, quiet),
    next: (k) => filed(k, { [FIRST]: step(k, 'P-998') }) },
  "key lc: a card whose line in the log came long before it, in a month that isn't here": { needs: 'lc',
    base: (k) => weeksOn(k, { [SECOND]: row({ action: 'card', item: 'P-998', gate: 'stop', card: 1, time: iso(k.w0.t + 20 * DAY - HOUR) }) }, quiet),
    next: (k) => filed(k, { 'queue/P-998-stop-1.md': '# A card\n\nitem: P-998   kind: stop   gate: stop   card: 1\n' }) },
  "key lr: a piece of research whose record a line names, in a month that isn't here": { needs: 'lr',
    base: (k) => weeksOn(k, { [SECOND]: row({ trigger: 'outcome', role: 'researcher', result: 'ok', record: 'research/Q-998.md', session: 'Q-998:trial:1', time: iso(k.w0.t) }) }, quiet),
    next: (k) => filed(k, { 'research/Q-998.md': '# A question\n\nWords.\n' }) },
  "key d: a check filed in a folder whose earlier round isn't here": { needs: 'd',
    base: (k) => weeksOn(k, { 'reviews/trial-d/_critic-r1.md': '# Notes of the first round\n\nWords.\n' }, quiet),
    next: (k) => filed(k, { 'reviews/trial-d/critic.md': '# Cold read of the question\n\nVerdict: PASS\n' }) },
  "key t: a copy of a round that isn't here, in a project that keeps no log": { needs: 't',
    base: (k) => (k.all.some((p) => /^dispatch-log\//.test(p)) ? null : weeksOn(k, { 'reviews/S-981/_plan-review-round1-verbatim.md': '# Plan review of the draft\n\nVerdict: FAIL\n' }, quiet)),
    next: (k) => filed(k, { 'reviews/S-982/_plan-review-round1-verbatim.md': '# Plan review of the draft\n\nVerdict: FAIL\n' }) },
  "key case: a critic's view of a gate's case that a graduation ruling not here names": { needs: 'case',
    base: (k) => weeksOn(k, { 'docs/gates/P-998/design-gate-1-case.md': '# The case\n', 'decisions/questions/P-998-trial-graduation.md': 'Ruling: A, it graduates\n\nCase ruled on: docs/gates/P-998/design-gate-1-case.md\n' }, quiet),
    next: (k) => filed(k, { 'reviews/P-998/_design-gate-1-critic.md': '# The view\n\nVerdict: PASS\n' }) },
  "key spr: a verdict on a pull request that a finished plan, not here, names as a sprint": { needs: 'spr',
    base: (k) => { const n = k.maxPr + 1; return { ...weeksOn(k, { 'docs/projects/P-998.md': `# A plan\n\n## 3. Milestones\n- The one (M98) · phase: Build · sprints: PR #${n} · reached: 2026-01-01\n\n## 4. More\n` }, quiet), n, pulls: [k.pr(n, { head: 'claude/trial-sprint' })] }; },
    next: (k, b) => filed(k, { [`reviews/${b.n}/reviewer.md`]: '# The verdict\n\nVerdict: PASS\n' }) },
  "key br: a verdict on a pull request marked merged now, whose merge was made by hand long ago": { needs: 'br',
    base: (k) => {
      const n = k.maxPr + 1; const f = { 'specs/S-981.md': SPEC('S-981', 'P-997', 'M8') }; const a = k.commit({ files: f, msg: `The spec${T(LONG)}` });
      const s = k.commit({ parents: [a], files: { 'src/b1.js': '1' }, msg: `Its work${T(LONG, 'Spec: S-981')}` }); const m = k.commit({ parents: [a, s], tree: s, msg: `Merge the side branch by hand${T(LONG)}`, who: 'orchestrator' });
      const at = k.w0.t + 20 * DAY; const h = k.commit({ parents: [m], at, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` });
      return { head: h, n, pulls: [k.pr(n, { head: 'claude/trial-byhand', state: 'MERGED', mergedAt: iso(at), closedAt: at, mergeCommit: m })] };
    },
    next: (k, b) => filed(k, { [`reviews/${b.n}/reviewer.md`]: '# The verdict\n\nVerdict: PASS\n' }) },
  "key up: a ruling by proxy, after the ledger and the model's version put the mark in force": { needs: 'up',
    base: (k) => { // the page's read tells the taking up only by the commit that added both files, so the entry is dated as far back
      const L0 = 'docs/LEDGER.md'; const V = 'governance/OPERATING_MODEL_VERSION'; if (!k.w0.tree.has(L0) || !k.w0.tree.has(V)) return null; const was = k.read(L0);
      return { head: k.commit({ files: { [L0]: `# Ledger\n\n## L-9001 — the desk takes the model S-042\ndate: 2000-01-01\ntype: change\n${was.slice(was.indexOf('\n'))}`, [V]: '3.99.0\n' }, msg: `Take the model S-042${T()}`, who: 'orchestrator' }) };
    },
    next: (k) => filed(k, { 'decisions/questions/P-998-trial-proxy.md': 'Ruling: A, by proxy\nProxy: the Chief of Staff, for the owner\n\nWords.\n' }, 'chief-of-staff') },
  "key head: main's head becomes the merge of a pull request that a finished plan, not here, names as a sprint": { needs: 'head',
    base: (k) => { const n = k.maxPr + 1; return { ...weeksOn(k, { 'docs/projects/P-998.md': `# A plan\n\n## 3. Milestones\n- The one (M98) · phase: Build · sprints: PR #${n} · reached: 2026-01-01\n\n## 4. More\n` }, (m, at) => ({ head: k.commit({ parents: [m], at, files: { 'decisions/questions/P-998-trial-plain.md': 'Ruling: A\n\nWords.\n' }, msg: `A ruling${T()}`, who: 'chief-of-staff' }) })), n, pulls: [k.pr(n, { head: 'claude/trial-sprint' })] }; },
    next: (k, b) => { const c = k.commit({ files: { 'src/h1.js': '1' }, msg: `Work${T()}` }); const m = k.commit({ parents: [k.w0.commit, c], tree: c, msg: `Merge pull request #${b.n} from shumpmaster/claude/trial-sprint\n\nIt` }); return { head: m, pulls: [k.pr(b.n, { head: 'claude/trial-sprint', state: 'MERGED', createdAt: k.w0.pulls.find((p) => p.number === b.n).createdAt, mergedAt: iso(k.w0.t + 180_000), closedAt: k.w0.t + 180_000, mergeCommit: m })] }; } },
  "key hs: a new handover that an old session's lines, not here, name as the one it wrote": { needs: 'hs',
    base: (k) => weeksOn(k, { [`sessions/chief-of-staff/${LONG}.jsonl`]: sessionLine({ event: 'start', session: LONG, time: iso(k.w0.t), doing: 'Work of long ago' }) + sessionLine({ event: 'end', session: LONG, time: iso(k.w0.t + HOUR), handover: 'docs/handoff/2026-12-30-chief-of-staff-late-p998.md' }) }, quiet),
    next: (k) => filed(k, { 'docs/handoff/2026-12-30-chief-of-staff-late-p998.md': '# A handover filed late\n\nIts words.\n' }, 'chief-of-staff') },
  "the newest pull requests: a verdict on one the page keeps, which only an old merge says was merged, and one more is opened, which puts it past the edge": { needs: 'p',
    base: (k) => {
      if (k.R.project.model !== 'v3') return null;
      // as many opened and closed long ago as the page keeps, so the first of them stands at the edge. GitHub has that one as
      // closed, though a merge names it: past the edge the page makes it up from that merge, with the merge's work
      const pulls = Array.from({ length: k.R.limit }, (_, i) => { const t = k.w0.t + (i + 1) * 1000; return k.pr(k.maxPr + 1 + i, { state: 'CLOSED', createdAt: iso(t), closedAt: t + 500 }); }); const n = pulls[0].number;
      const f = { 'specs/S-981.md': SPEC('S-981', 'P-997', 'M8') }; const a = k.commit({ files: f, msg: `The spec${T(LONG)}` });
      const s = k.commit({ parents: [a], files: { 'src/e0.js': '1' }, msg: `Its work${T(LONG, 'Spec: S-981')}` }); const m = k.commit({ parents: [a, s], tree: s, msg: `Merge pull request #${n} from shumpmaster/claude/trial-edge\n\nThe work`, who: 'orchestrator' });
      const at = k.w0.t + 20 * DAY; const h = k.commit({ parents: [m], at, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` });
      return { head: k.commit({ parents: [h], at: at + 60_000, files: { [`reviews/${n}/reviewer.md`]: '# The verdict\n\nVerdict: PASS\n' }, msg: `A verdict${T()}` }), pulls };
    },
    next: (k) => ({ ...filed(k, { 'src/e1.js': '1' }), pulls: [k.pr(k.maxPr + 1, { head: 'claude/trial-one-more' })] }) },
  "the clock: an old file dated ahead by a wrong clock, a step then an hour old, and a push 2½ hours later": { needs: 'now',
    base: (k) => {
      const at = k.w0.t + 20 * DAY; const s = k.commit({ at: at + 2 * HOUR, files: { 'decisions/P-998/note.md': '# A note\n' }, msg: `By a clock that ran ahead${T()}` });
      const m = k.commit({ at: k.w0.t + 60_000, parents: [k.w0.commit, s], tree: s, msg: `Merge the side branch by hand${T()}` });
      return { head: k.commit({ parents: [m], at, files: { [`dispatch-log/${iso(at).slice(0, 7)}.jsonl`]: row({ action: 'dispatch', item: 'P-998', role: 'builder', route: 'trial', time: iso(at - HOUR) }) }, msg: `A step${T()}` }) };
    },
    next: (k) => ({ head: k.commit({ at: k.w0.t + 2.5 * HOUR, files: { 'src/z.js': '1' }, msg: `Nothing to do with it${T()}` }) }) },
  "the clock: a line of the log dated ahead, in the month of a step then an hour old": { // KEYS-20.md: can't go wrong, the months of a step that is here hold every later line
    base: (k) => {
      const at = k.w0.t + 20 * DAY; const f = `dispatch-log/${iso(at).slice(0, 7)}.jsonl`;
      return { head: k.commit({ at, files: { [f]: (k.w0.tree.has(f) ? k.read(f) : '') + row({ action: 'dispatch', item: 'P-998', role: 'builder', route: 'trial', time: iso(at - HOUR) }) + row({ action: 'note', item: 'P-998', time: iso(at + 2 * HOUR) }) }, msg: `A step, and a line by a clock that ran ahead${T()}` }) };
    },
    next: (k) => ({ head: k.commit({ at: k.w0.t + 2.5 * HOUR, files: { 'src/z.js': '1' }, msg: `Nothing to do with it${T()}` }) }) },
  "key kc (new): an old folder's check stops being a cold reading, so its rounds, not here, become a spec's": { needs: 'kc',
    base: (k) => weeksOn(k, { 'reviews/S-981/critic.md': '# Cold read of the question\n\nVerdict: PASS\n', 'reviews/S-981/_plan-review-round1.md': '# Notes\n\nWords.\n' }, (m, at) => ({ head: k.commit({ parents: [m], at, files: { [`reviews/${k.maxPr + 1}/reviewer.md`]: '# The verdict\n\nVerdict: PASS\n\n- S-981 plan review: round 1 PASS.\n' }, msg: `A verdict${T()}` }) })),
    next: (k) => filed(k, { 'reviews/S-981/critic.md': '# Notes on the draft\n\nVerdict: PASS\n' }) },
};
