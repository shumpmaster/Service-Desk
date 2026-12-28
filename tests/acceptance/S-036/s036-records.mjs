// One sample project whose records have the forms AC2, AC3 and AC4 name: specs, experiments, source checks, reviews and
// their rounds, merges and pull requests. The forms are Service-Desk's own (README.md, "The samples"). Not a test file.
import { repo, order, start, spec, verdict, git, HOUR, NOW, SD } from './s036-repo.mjs';
import { record } from '../S-027/s027-pulls.mjs';

export const T = (h) => NOW - h * HOUR + 7 * 60000;
export const SID = 'session_01QBwHGLFjVFY4zZy6vCTMw2';
const m = (subject, { outcome = 'a sample', session = 'session_01Records0000000000000', ms = 'M1' } = {}) => `${subject}\n\n${outcome ? `Outcome: ${outcome}\n` : ''}${ms ? `Milestone: ${ms}\n` : ''}Agent-Session: ${session}`;
const experiment = (id, frozen) => `# Experiment ${id} — A sample trial\n\nitem: P-001   spec: specs/S-011.md   phase: Design\n${frozen === null ? '' : `frozen: ${frozen}\n`}\n## Question\nDoes the sample hold?\n\nMilestone: M1\n`;
export const means = (...s) => `## What this means for you\n${s.join(' ')}\n\nMilestone: M1\n\n## Context\n- a sample (source: docs/projects/P-001.md)\n\n## Purpose\nGive the sample a purpose.\n`;
export const BODY = { ok: means('The sample now shows its rows.', 'Nothing else changes.'), failed: means('The first try failed: the sample lost its rows.', 'The sample now keeps its rows.', 'It costs nothing.') };
const merged = (n, title, body = '') => `Merge pull request #${n} from shumpmaster/build/builder/p${n}\n\n${title}${body ? `\n\n${body}` : ''}`;

export function records() {
  const c = [start(T(520))]; const main = (h, message, files, x = {}) => c.push({ at: T(h), who: 'chief-of-staff', message, files, ...x });
  // specs: drafted on main and frozen there later; frozen on a branch days before main holds it; both changed since
  main(500, m('File spec S-011'), { 'specs/S-011.md': spec('S-011', 'Drafted, then frozen', 'draft') });
  main(480, m('Freeze spec S-011'), { 'specs/S-011.md': spec('S-011', 'Drafted, then frozen', 'frozen', '2026-12-01') });
  c.push({ at: T(470), who: 'definer', branch: 'build/definer/S-012', message: m('Freeze spec S-012 on its branch'), files: { 'specs/S-012.md': spec('S-012', 'Frozen before main held it', 'frozen', '2026-12-02') } });
  main(400, merged(41, 'Spec S-012, frozen'), {}, { merge: 'build/definer/S-012', who: 'orchestrator', id: 'm41' });
  main(390, m('File spec S-013'), { 'specs/S-013.md': spec('S-013', 'Only a draft', 'draft') });
  main(300, m('Reword both frozen specs'), { 'specs/S-011.md': `${spec('S-011', 'Drafted, then frozen', 'frozen', '2026-12-01')}\nReworded.\n`, 'specs/S-012.md': `${spec('S-012', 'Frozen before main held it', 'frozen', '2026-12-02')}\nReworded.\n` });
  // experiments: `frozen:` filled in, empty, the form's own sample text, and filled in only afterwards
  main(380, m('Register four experiments'), { 'experiments/EXP-101-filled.md': experiment('EXP-101', 'the last commit that changes this file on build/definer/S-001-rev, before any run'), 'experiments/EXP-102-empty.md': experiment('EXP-102', ''), 'experiments/EXP-103-form.md': experiment('EXP-103', '<commit that sets this line, before any run>'), 'experiments/EXP-104-later.md': experiment('EXP-104', null) });
  main(370, m('Freeze EXP-104'), { 'experiments/EXP-104-later.md': experiment('EXP-104', '4e2cb12cf6e12244a1d22e88dca56f79f9decbe8') });
  // source checks: a clean first line over a quoted other one; and one whose first line is not exactly the form
  main(360, m('File three source checks'), { 'research/Q-101-source-check.md': 'Verdict: PASS\n\nThe round before said:\n\n> Verdict: FAIL\n\nVerdict: FAIL was its first line.\n', 'research/Q-102-source-check.md': 'Verdict: FAIL\n\nThe round before said "Verdict: PASS".\nVerdict: PASS\n', 'research/Q-103-source-check.md': 'Verdict: PASS or so\n\nVerdict: FAIL\n' });
  // a pull request's reviews: the outcome after blank lines, and in the form of old
  main(250, m('Record the reviews of 45'), { 'reviews/45/reviewer.md': verdict('PASS', '45', { gap: '\n\n', outcome: 'The blank lines hide nothing' }), 'reviews/45/critic.md': verdict('PASS', '45', { outcome: 'The next line says it' }) });
  // merges: with an outcome of its own in the middle of its message, one that takes its pull request's, one with neither
  for (const [n, h, body, own] of [[42, 240, BODY.ok, 'What it does:\n\n- a thing\n\nOutcome: The merge says so itself\n\nMore words after it.\n\nCo-authored: none'], [43, 230, BODY.failed, ''], [44, 220, 'No heading here.', '']]) {
    c.push({ at: T(h + 3), who: 'builder', branch: `build/builder/p${n}`, message: m(`Build p${n}`), files: { [`src/p${n}.txt`]: 'a\n' } });
    main(h, merged(n, `The sample's change ${n}`, own), {}, { merge: `build/builder/p${n}`, who: 'orchestrator', id: `m${n}` });
  }
  // the opener: its newest commit at the opening is the builder's; the reviewer added one since. And one with none that old
  c.push({ at: T(100), who: 'builder', branch: 'build/builder/p46', message: m('Build p46'), files: { 'src/p46.txt': 'a\n' } }, { at: T(90), who: 'design-reviewer', branch: 'build/builder/p46', message: m('Mend p46'), files: { 'src/p46.txt': 'b\n' } });
  c.push({ at: T(80), who: 'builder', branch: 'build/builder/p47', message: m('Rewrite p47 from the start'), files: { 'src/p47.txt': 'a\n' } });
  // two sessions' names as two real commits have them: the path of the session's file
  main(200, m('File two notes', { session: `sessions/chief-of-staff/${SID}.jsonl` }), { 'docs/notes.md': 'a note\n' }, { id: 'path' });
  main(365, m('Record a round of 5 December'), { 'reviews/40/_reviewer-round1.md': verdict('FAIL', '40', { outcome: 'A round from before the sixth' }) });
  // AC4's rounds: three names, one stage with no final verdict, one that is a word-for-word copy, one that is not a round
  main(150, m('Record the rounds of 48'), { 'reviews/48/_reviewer-r1-verbatim.md': verdict('FAIL', '48', { outcome: 'The first round found three faults' }), 'reviews/48/_design-page-round2.md': `*Recorded verbatim by the Orchestrator from the Design reviewer's return.*\n\n${verdict('PASS', '48', { outcome: 'The second round found the page right' })}`, 'reviews/48/a-form-not-yet-invented.txt.md': `# A new form\n\nVerdict: PASS\nOutcome: A new form is read too\n`, 'reviews/48/_plan-notes.md': '# Notes\n\nWe expect Verdict: PASS soon.\n' });
  main(140, m('Record the verdict of 48'), { 'reviews/48/reviewer.md': verdict('PASS', '48', { outcome: 'All rounds are closed' }), 'reviews/48/_reviewer-r3-verbatim.md': verdict('PASS', '48', { outcome: 'All rounds are closed' }) });
  main(130, m('Record a round with no final verdict'), { 'reviews/S-040-pieces/_critic-round1.md': verdict('FAIL', 'S-040', { outcome: 'The piece stands alone' }) });
  const r = repo(SD, order(c)); r.pulls = pulls(r); return r;
}
// As s027-pulls.mjs takes them, and beside them as GitHub's REST list has them, each with its true base.
function pulls(r) {
  const p = (n, title, body, opened, merged) => ({ number: n, title, body, branch: `build/builder/p${n}`, tip: gitTip(r, `build/builder/p${n}`), opened: T(opened), files: [`src/p${n}.txt`], ...(merged ? { merged: T(merged), updated: T(merged), merge: r.of[`m${n}`], message: git(r.dir, ['log', '-1', '--format=%B', r.of[`m${n}`]]).trim() } : {}) });
  r.plain = [p(42, "The sample's change 42", BODY.ok, 242, 240), p(43, "The sample's change 43", BODY.failed, 232, 230), p(44, "The sample's change 44", 'No heading here.', 222, 220), p(46, 'Opened by the builder', BODY.ok, 95), p(47, 'Rewritten since it was opened', BODY.ok, 85)];
  return r.plain.map((x) => { const y = record(SD, x); y.base.sha = git(r.dir, ['merge-base', x.merge ? `${x.merge}^1` : 'main', x.tip]).trim(); return y; });
}
const gitTip = (r, b) => git(r.dir, ['rev-parse', `refs/heads/${b}`]).trim();
