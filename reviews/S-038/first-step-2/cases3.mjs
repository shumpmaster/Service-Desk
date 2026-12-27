// S-038 J2's own awkward cases, beside the hundred of cases.mjs and cases2.mjs. Each has a list of its own: `base` makes the
// commit the list is made at, `next` what is newer than it. What each is for stands in CASES-38.md.
import { sessionLine as line } from './cases.mjs';
const DAY = 864e5;
const L = 'session_01TRIALLATER';
const T = (sid = L, s = '') => `\n\nAgent-Session: ${sid}${s ? `\n${s}` : ''}`;
const iso = (t) => new Date(t).toISOString();
/** Records filed, then twenty quiet days, so that they are older than the days here; `then` makes the list's own commits after that. */
const weeksOn = (k, files, then) => { const a = k.commit({ files, msg: `Long before${T('session_01TRIALLONGAGO')}` }); const at = k.w0.t + 20 * DAY; const m = k.commit({ parents: [a], at, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }); return then(m, at + 60_000); };
const SPEC = (id, piece, ms) => `# Spec ${id}\n\nstatus: draft\ndesign_id: ${piece}   milestones: ${ms}\n\nWords.\n`;
const lines = (sid) => `sessions/chief-of-staff/${sid}.jsonl`;
const starts = (sid, t) => line({ event: 'start', session: sid, time: iso(t), doing: 'At work' });
const SNAP = [{ project: 'P-005', idea: 'A trial', established: 'Some', left_open: 'More', next: 'The rest', heading: 'On', outlook: 'On plan', marks: ['Late'] }];
const merged = (k, n, m, o = {}) => k.pr(n, { state: 'MERGED', mergedAt: iso(k.clock()), mergeCommit: m, closedAt: k.clock(), ...o });

export const NEW = {
  '1: a pull request with no Spec: line gains a commit that names a spec not here; its verdict is on record': {
    base: (k) => weeksOn(k, { 'specs/S-981.md': SPEC('S-981', 'P-997', 'M8') }, (m, at) => {
      const n = k.maxPr + 1; const a = k.commit({ parents: [m], at, files: { 'src/n1.js': '1' }, msg: `Work${T()}` });
      const h = k.commit({ parents: [m], at: at + 60_000, files: { [`reviews/${n}/reviewer.md`]: '# The verdict\n\nVerdict: PASS\n' }, msg: `The verdict${T()}` });
      return { head: h, a, n, at, pulls: [k.pr(n, { headSha: a, createdAt: iso(at) })], branches: [...k.branchesOf(), [`build/trial/${n}`, a]] };
    }),
    next: (k, b) => {
      const c = k.commit({ parents: [b.a], files: { 'src/n1b.js': '2' }, msg: `More work${T(L, 'Spec: S-981')}` });
      const m = k.commit({ parents: [k.w0.commit, c], files: { 'src/n1.js': '1', 'src/n1b.js': '2' }, msg: `Merge pull request #${b.n} from shumpmaster/build/trial/${b.n}\n\nTrial` });
      return { head: m, pulls: [merged(k, b.n, m, { createdAt: iso(b.at) })], branches: k.branchesOf().filter(([x]) => x !== `build/trial/${b.n}`) };
    },
  },
  "2a: a handover on record, and its session's end line lands later, with its times and snapshot": {
    base: (k) => ({ head: k.commit({ files: { [lines('session_01TRIALHAND')]: starts('session_01TRIALHAND', k.w0.t), 'docs/handoff/2026-12-30-chief-of-staff-trial-hand.md': '# Handover\n\nWritten by the Chief of Staff (session_01TRIALHAND)\n' }, msg: `It begins and hands over${T('session_01TRIALHAND')}`, who: 'chief-of-staff' }) }),
    next: (k) => { const p = lines('session_01TRIALHAND'); return { head: k.commit({ files: { [p]: k.read(p) + line({ event: 'end', session: 'session_01TRIALHAND', time: iso(k.w0.t + 60_000), project: ['P-005'], context_used: 0.4, handover: 'docs/handoff/2026-12-30-chief-of-staff-trial-hand.md', snapshot: SNAP }) }, msg: `It ends${T('session_01TRIALHAND')}`, who: 'chief-of-staff' }) }; },
  },
  '2b: a new handover whose session ends by naming an older handover, not here, as the one it wrote': {
    base: (k) => weeksOn(k, { 'docs/handoff/2026-01-02-chief-of-staff-trial-old.md': '# An older handover\n\nWritten by the Chief of Staff (session_01TRIALLONGAGO)\n\nIts words.\n' }, (m, at) => ({ head: k.commit({ parents: [m], at, files: { [lines('session_01TRIALHAND')]: starts('session_01TRIALHAND', at) }, msg: `It begins${T('session_01TRIALHAND')}`, who: 'chief-of-staff' }) })),
    next: (k) => { const p = lines('session_01TRIALHAND'); return { head: k.commit({ files: { [p]: k.read(p) + line({ event: 'end', session: 'session_01TRIALHAND', time: iso(k.w0.t + 60_000), project: ['P-005'], handover: 'docs/handoff/2026-01-02-chief-of-staff-trial-old.md' }), 'docs/handoff/2026-12-31-chief-of-staff-trial-new.md': '# The new handover\n\nWritten by the Chief of Staff (session_01TRIALHAND)\n' }, msg: `It hands over and ends${T('session_01TRIALHAND')}`, who: 'chief-of-staff' }) }; },
  },
  '3a: a pull request merged into another branch than main, and that branch merged to main later': {
    base: (k) => { const n = k.maxPr + 1; const s = k.commit({ files: { 'src/s1.js': '1' }, msg: `On the side branch${T()}` }); const a = k.commit({ parents: [s], files: { 'src/s2.js': '2' }, msg: `For the side branch${T()}` }); const t = k.commit({ parents: [s, a], tree: a, msg: `Merge pull request #${n} from shumpmaster/build/trial/${n}\n\nInto the side branch` }); const h = k.commit({ files: { 'src/s3.js': '3' }, msg: `On main${T()}` }); return { head: h, t, n, pulls: [merged(k, n, t)], branches: [...k.branchesOf(), ['claude/trial-side', t]] }; },
    next: (k, b) => { const n = b.n + 1; const m = k.commit({ parents: [k.w0.commit, b.t], files: { 'src/s1.js': '1', 'src/s2.js': '2' }, msg: `Merge pull request #${n} from shumpmaster/claude/trial-side\n\nThe side branch` }); return { head: m, pulls: [merged(k, n, m, { head: 'claude/trial-side' })], branches: k.branchesOf().filter(([x]) => x !== 'claude/trial-side') }; },
  },
  '3b: an old commit, put on another branch by a squash and long on main through it, is given as a pull request merged now': {
    base: (k) => { let t = null; const s = k.commit({ files: { 'src/s1.js': '1' }, msg: `On the side branch${T('session_01TRIALLONGAGO')}` }); t = k.commit({ parents: [s], files: { 'src/s2.js': '2' }, msg: `Squashed onto the side branch${T('session_01TRIALLONGAGO')}` }); const m0 = k.commit({ parents: [k.w0.commit, t], tree: t, msg: `Merge the side branch${T('session_01TRIALLONGAGO')}`, who: 'orchestrator' }); const at = k.w0.t + 20 * DAY; const m = k.commit({ parents: [m0], at, files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }); return { head: k.commit({ parents: [m], at: at + 60_000, files: { 'src/s3.js': '3' }, msg: `Work${T()}` }), t, n: k.maxPr + 1, at, pulls: [k.pr(k.maxPr + 1, { createdAt: iso(at) })] }; },
    next: (k, b) => ({ head: k.commit({ files: { 'src/s4.js': '4' }, msg: `Work${T()}` }), pulls: [merged(k, b.n, b.t, { createdAt: iso(b.at) })] }),
  },
  "4: a merge takes a commit out of a branch's fold": {
    base: (k) => { const c = k.commit({ files: { 'src/f1.js': '1' }, msg: `On a branch${T()}` }); return { head: k.commit({ files: { 'src/f2.js': '2' }, msg: `On main${T()}` }), c, branches: [...k.branchesOf(), ['claude/trial-fold', c]] }; },
    next: (k, b) => { const n = k.maxPr + 1; const m = k.commit({ parents: [k.w0.commit, b.c], files: { 'src/f1.js': '1' }, msg: `Merge pull request #${n} from shumpmaster/claude/trial-fold\n\nThe branch` }); return { head: m, pulls: [merged(k, n, m, { head: 'claude/trial-fold' })] }; }, // the branch stays, at a commit main now holds
  },
  '5a: a branch deleted and one rewritten, their commits held by nothing else': {
    base: (k) => { const c1 = k.commit({ files: { 'src/d1.js': '1' }, msg: `On the one${T()}` }); const c2 = k.commit({ files: { 'src/d2.js': '2' }, msg: `On the other${T()}` }); return { head: k.commit({ files: { 'src/d3.js': '3' }, msg: `On main${T()}` }), branches: [...k.branchesOf(), ['claude/trial-gone', c1], ['claude/trial-rewritten', c2]] }; },
    next: (k) => { const c = k.commit({ files: { 'src/d4.js': '4' }, msg: `Rewritten${T()}` }); return { head: k.commit({ files: { 'src/d5.js': '5' }, msg: `On main${T()}` }), branches: [...k.branchesOf().filter(([n]) => !n.startsWith('claude/trial-')), ['claude/trial-rewritten', c]] }; },
  },
  '5b: a branch two pull requests used, one of them old, put back at a commit older than the list': {
    base: (k) => weeksOn(k, { 'src/e0.js': '0' }, (m, at) => { const n = k.maxPr + 1; const a = k.commit({ parents: [m], at, files: { 'src/e1.js': '1' }, msg: `On the branch${T()}` }); const h = k.commit({ parents: [m, a], at: at + 60_000, tree: a, msg: `Merge pull request #${n + 1} from shumpmaster/claude/trial-twice\n\nThe second` }); return { head: h, pulls: [k.pr(n, { head: 'claude/trial-twice', state: 'CLOSED', closedAt: k.w0.t + 60_000 }), k.pr(n + 1, { head: 'claude/trial-twice', state: 'MERGED', createdAt: iso(at), mergedAt: iso(at + 60_000), mergeCommit: h, closedAt: at + 60_000 })] }; }),
    next: (k) => { const c = k.commit({ at: k.w0.t - 30 * DAY, files: { 'src/e2.js': '2' }, msg: `Put back${T()}` }); return { head: k.commit({ files: { 'src/e3.js': '3' }, msg: `Work${T()}` }), branches: [...k.branchesOf(), ['claude/trial-twice', c]] }; },
  },
  "6: a card stops naming its ruling, which an older card names too, and the ruling is reworded": {
    base: (k) => weeksOn(k, { 'queue/P-096-stop-1.md': '# An older card\n\nitem: P-097   kind: stop   gate: stop   card: 1\n' }, (m, at) => ({ head: k.commit({ parents: [m], at, files: { 'queue/P-097-stop-1.md': '# The card\n\nitem: P-097   kind: stop   gate: stop   card: 1\n', 'decisions/P-097/stop-1.md': 'Decision: proceed\n\nGo.\n' }, msg: `A card and its ruling${T()}` }) })),
    next: (k) => ({ head: k.commit({ files: { 'queue/P-097-stop-1.md': '# The card\n\nitem: P-095   kind: stop   gate: stop   card: 9\n', 'decisions/P-097/stop-1.md': 'Decision: proceed\n\nGo, in other words.\n' }, msg: `Reword them${T()}` }) }),
  },
  '7a: a round names a spec no file was here for, and the spec arrives': {
    base: (k) => ({ head: k.commit({ files: { 'reviews/S-979/_plan-review-round1.md': '# Plan review of S-979, round 1\n\nVerdict: FAIL\n' }, msg: `A round${T()}` }) }),
    next: (k) => ({ head: k.commit({ files: { 'specs/S-979.md': SPEC('S-979', 'P-997', 'M8') }, msg: `The spec${T()}` }) }),
  },
  '7b: a pull request names a session with no commit, and its first is on a branch older than the list': {
    base: (k) => { const body = 'Milestone: M7\nhttps://claude.ai/code/session_01TRIALZED'; return { head: k.commit({ files: { 'src/z1.js': '1' }, msg: `Work${T()}` }), pulls: [k.pr(k.maxPr + 1, { state: 'CLOSED', closedAt: k.w0.t, head: 'claude/trial-nobody', words: k.bodyWords(body), body })] }; },
    next: (k) => { const c = k.commit({ at: k.w0.t - 5 * 60_000, files: { 'src/z2.js': '2' }, msg: `Its first${T('session_01TRIALZED')}`, who: 'definer' }); return { head: k.commit({ files: { 'src/z3.js': '3' }, msg: `Work${T()}` }), branches: [['aa/trial-zed', c], ...k.branchesOf()] }; },
  },
  '8: a session at work passes 24 hours between the list and the opening': {
    base: (k) => ({ head: k.commit({ files: { [lines('session_01TRIALLONG')]: starts('session_01TRIALLONG', k.w0.t) }, msg: `It begins${T('session_01TRIALLONG')}`, who: 'chief-of-staff' }) }),
    next: (k) => ({ head: k.commit({ at: k.w0.t + 30 * 3_600_000, files: { 'src/o1.js': '1' }, msg: `Work, the day after${T('session_01TRIALLONG')}` }) }),
  },
};
