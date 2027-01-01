// S-038's repeat: the cases for what S-035 and S-036 bring to the reader. One for each new kind of key (`bc`, `fw`, `vw`), each
// meant to go wrong without its key alone, and three for the new ways an old record can stand behind a new step. Why `ph` has
// none stands in reviews/S-038/. Form as in made-4.mjs.
import { sessionLine } from './made-1.mjs';
const DAY = 864e5; const HOUR = 3_600_000; const SINCE = Date.parse('2026-12-07T12:00:00Z'); // the rounds of S-036 AC4 count from 6 December
const L = 'session_01TRIALLATER'; const LONG = 'session_01TRIALLONGAGO';
const T = (sid = L, s = '') => `\n\nAgent-Session: ${sid}${s ? `\n${s}` : ''}`;
const iso = (t) => new Date(t).toISOString();
const row = (id, word) => `# Experiment registration — ${id}\n\n${word}\n\nWords.\n`;
/** Old records, then at least twenty quiet days: the list is made at the end of them. */
const weeksOn = (k, files) => { const a = k.commit({ files, msg: `Long before${T(LONG)}` }); return { head: k.commit({ parents: [a], at: Math.max(k.w0.t + 20 * DAY, SINCE), files: { 'src/later.js': '1' }, msg: `Three weeks on${T()}` }) }; };
const filed = (k, files, who = 'orchestrator') => ({ head: k.commit({ files, msg: `File it${T()}`, who }) });
const PLAN = '# Plan review of the draft\n\nVerdict: PASS\n\nThe words of a trial verdict that no other holds.\n';

export const ADDED = {
  "key bc (new): a branch's commit is nearer to the head of another branch, put at a commit older than the list": { needs: 'bc',
    base: (k) => { let p = k.w0.commit; const cs = []; for (let i = 1; i <= 4; i += 1) cs.push(p = k.commit({ parents: [p], files: { [`src/bc${i}.js`]: '1' }, msg: `Step ${i} on the long one${T()}` })); return { head: k.commit({ at: k.w0.t + 30 * 60_000, files: { 'src/bc9.js': '1' }, msg: `On main${T()}` }), first: cs[0], branches: [...k.branchesOf(), ['claude/trial-long', p]] }; },
    next: (k, b) => { const c = k.commit({ at: k.w0.t - 10 * 60_000, parents: [b.first], files: { 'src/bc5.js': '1' }, msg: `One more, on the short one${T()}` }); return { head: k.commit({ files: { 'src/bc6.js': '1' }, msg: `Work${T()}` }), branches: [...k.branchesOf(), ['claude/trial-short', c]] }; } },
  "key fw (new): an experiment's file, gone when the list was made, comes back, and main had its first form before": { needs: 'fw',
    base: (k) => { const p = 'experiments/EXP-998.md'; const a = k.commit({ files: { [p]: row('EXP-998', 'status: closed') }, msg: `Register it${T()}` }); return { head: k.commit({ parents: [a], files: { [p]: null }, msg: `Take it out${T()}` }) }; },
    next: (k) => filed(k, { 'experiments/EXP-998.md': row('EXP-998', 'frozen: 2026-12-01') }) },
  "key vw (new): a file with the very words of a verdict that isn't here": { needs: 'vw',
    base: (k) => weeksOn(k, { 'reviews/S-981/plan.md': PLAN }),
    next: (k) => filed(k, { 'reviews/trial-words/notes-again.md': PLAN.replace(/^#.*$/m, '# The same, kept again') }) },
  "key rx: an old spec is changed and then frozen by newer commits, its day not given": { needs: 'rx',
    base: (k) => weeksOn(k, { 'specs/S-981.md': '# Spec S-981 — A trial\n\nstatus: draft\n\nWords.\n' }),
    next: (k) => { const a = k.commit({ files: { 'specs/S-981.md': '# Spec S-981 — A trial\n\nstatus: draft\n\nOther words.\n' }, msg: `Mend it${T()}` }); return { head: k.commit({ parents: [a], files: { 'specs/S-981.md': '# Spec S-981 — A trial\n\nstatus: frozen\n\nOther words.\n' }, msg: `Freeze it${T()}` }) }; } },
  'a recent spec frozen, its day not given, and changed once more': {
    base: (k) => ({ head: k.commit({ files: { 'specs/S-982.md': '# Spec S-982 — A trial\n\nstatus: draft\n\nWords.\n' }, msg: `Draft it${T()}` }) }),
    next: (k) => { const a = k.commit({ files: { 'specs/S-982.md': '# Spec S-982 — A trial\n\nstatus: frozen\n\nWords.\n' }, msg: `Freeze it${T()}` }); return { head: k.commit({ parents: [a], files: { 'specs/S-982.md': '# Spec S-982 — A trial\n\nstatus: frozen\n\nOther words.\n' }, msg: `Mend it${T()}` }) }; } },
  "a fact filed in the library names a research memo that isn't here": {
    base: (k) => weeksOn(k, { 'research/Q-998-memo.md': '# The memo\n\nWords.\n' }),
    next: (k) => filed(k, { 'library/trial/F-998.md': 'id: F-998\nmemo: research/Q-998-memo.md\ngrade: A\n\nA fact.\n' }) },
  "a round of S-036's own kind, filed in a folder whose final verdict isn't here": {
    base: (k) => weeksOn(k, { 'reviews/S-981/plan.md': PLAN }),
    next: (k) => filed(k, { 'reviews/S-981/_reader-r2.md': '# A reader\'s second look\n\nVerdict: PASS\n\nOther words of its own.\n' }) },
  "a session's last work is a commit on a branch put at a commit older than the list": {
    base: (k) => { const sid = 'session_01TRIALQUIET'; return { head: k.commit({ at: k.w0.t + 3 * HOUR, files: { 'src/q2.js': '1' }, msg: `Work${T()}`, parents: [k.commit({ files: { [`sessions/chief-of-staff/${sid}.jsonl`]: sessionLine({ event: 'start', session: sid, time: iso(k.w0.t), doing: 'At work', project: ['P-005'] }) }, msg: `It begins${T(sid)}`, who: 'chief-of-staff' })] }) }; },
    next: (k) => { const c = k.commit({ at: k.w0.t - HOUR, files: { 'src/q1.js': '1' }, msg: `Its last work${T('session_01TRIALQUIET')}` }); return { head: k.commit({ files: { 'src/q3.js': '1' }, msg: `Work${T()}` }), branches: [...k.branchesOf(), ['claude/trial-quiet', c]] }; } },
};
