// S-038's small project for J2: two months of a Service-Desk in which most kinds of record stand on both sides of the
// newest two weeks, so that something newer can touch a step through a record that isn't in the new records. And what
// takes it further: more commits, other pull requests, moved branches. Check author, from specs/S-038.md (frozen
// 2026-12-27), before any work exists. Every record is a sample. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { repo, order, add, drop, move, write, git, scratch, start, planDoc, status, sessionFile, lines, handover, verdict, iso, SD, OWNER, NOW, HOUR } from '../S-036/s036-repo.mjs';
import { card, cardLine, question, answer, line } from '../S-027/s027-projects.mjs';
import { words } from '../S-032/s032-samples.mjs';

export { git, add, drop, move, iso, verdict, lines, sessionFile, handover, line, card, cardLine, question, answer, planDoc, status, SD, OWNER, NOW, HOUR };
export const DAY = 24 * HOUR; export const T = (h) => NOW - h * HOUR; // hours before the opening
export const MADE = NOW - 18 * 60000;       // when the list is made
export const CUT = MADE - 14 * DAY;         // the day the new records reach back to: 338 hours before the opening
export const SID = (x) => `session_01${x}${'0'.repeat(22 - x.length)}`;
export const say = (subject, { spec = '', session = SID('Work'), ms = '' } = {}) => `${subject}\n\nOutcome: a sample\n${ms ? `Milestone: ${ms}\n` : ''}Agent-Session: ${session}${spec ? `\nSpec: ${spec}` : ''}`;
export const specDoc = (id, title, { day = '2026-11-05', ms = 'M1', st = 'frozen', more = '' } = {}) => `# Spec ${id} — ${title}\n\nstatus: ${st}   frozen_at: ${day}   workstream: P-001 (the sample)\nwork-type: feature   design_id: P-001   lineage: []\nmechanism: a sample.\nproblem: a sample.\nmilestones: ${ms}\n\n## Acceptance criteria\n- **AC1** — When a sample is read, then it shows.\n${more}`;
export const sprinted = (id, ms, name, pr) => planDoc(id, `sample ${id}`, [[name, ms, 'Build']]).replace(new RegExp(`(\\(${ms}\\) .*)$`, 'm'), `$1 · sprints: PR #${pr}`);
const coldRead = (v, k) => `# The Critic's cold reading of the question questions/P-001-november.md, round ${k}\n\nReviewer: critic\nVerdict: ${v}\n\nA sample.\n`;
export const ownWords = (n, folder, a) => ({ [`reviews/${folder}/_owner-answer-q${n}.md`]: `# ${folder}: the owner's answer to Q-${n}, verbatim (in the session)\n\nQ-${n} (questions/Q-${n}-shall-we.md, on main)\n\nAnswer: "${a}"\n` });
export const memo = (t, more = '', ms = 'M1') => `# ${t}\n\nMilestone: ${ms}\n\nA sample memo.\n${more}`;
export const merged = (n, title, branch) => `Merge pull request #${n} from ${OWNER}/${branch}\n\n${title}`;
export const LARGE = 'specs/S-190.md';

// story({ frozen, large }): the project as it stands when the list is made. `frozen`: the last day a spec was frozen on.
// Gives { r, plain, texts }: the repository, its pull requests as s027-pulls.mjs takes them.
// `draft`: an old spec, S-106, was never frozen. `read`: the November question was read cold, in two kept
// rounds. `plans`: three more plans name the recent #613 as a sprint, two of them finished. The first by path places it: P-003,
// just as the open P-009 does; P-004 between them does otherwise.
// `soft`: the recent spec, S-105, is still a draft, its day to be the commit's.
// `ahead`: main's last commit when the list is made is a ruling dated tomorrow, by a wrong clock.
// `froze`: two specs, the old S-107 and the recent S-108, were filed as drafts and frozen by a later commit, no day given.
// `own`: the project keeps no decisions/ folder, as the third doesn't: a question's answer is the owner's words in a review folder.
export function story({ frozen = '2026-12-12', large = false, own = false, draft = false, plans = false, read = false, ahead = false, soft = false, froze = false } = {}) {
  const w = words(38); const c = [start(T(1100))]; const pull = [];
  const main = (h, message, files, x = {}) => c.push({ at: T(h), who: 'chief-of-staff', message, files, ...x });
  // A pull request: its branch's one commit, and its merge with whatever the merge files beside it.
  const pr = (n, h, title, { spec = '', files = { [`src/p${n}.txt`]: 'a\n' }, open = h + 3 } = {}) => { const b = `build/builder/p${n}`; c.push({ at: T(open + 1), who: 'builder', branch: b, id: `t${n}`, message: say(`Build p${n}`, { spec }), files }); main(h, merged(n, title, b), {}, { merge: b, who: 'orchestrator', id: `m${n}` }); pull.push({ number: n, title, branch: b, of: `t${n}`, opened: T(open), merged: T(h), files: Object.keys(files) }); };
  // ---- the old records
  main(1050, say('File the finished plan'), { 'docs/projects/P-002.md': planDoc('P-002', 'the finished sample', [['The third sample milestone', 'M3', 'Build']]).replace(/(\(M3\) .*)$/m, '$1 · sprints: PR #602 · reached: 2026-11-20'), 'status/P-002.toml': status({ state: 'closed', stage: 6 }), 'status/P-001.toml': status({}) });
  if (plans) main(1045, say('File three plans that name one sprint'), { ...Object.fromEntries([['P-003', 'M1', 'The first sample milestone'], ['P-004', 'M3', 'The third sample milestone'], ['P-009', 'M1', 'The first sample milestone']].map(([id, ms, name]) => [`docs/projects/${id}.md`, sprinted(id, ms, name, '613')])), 'status/P-003.toml': status({ state: 'closed', stage: 6 }), 'status/P-004.toml': status({ state: 'closed', stage: 6 }), 'status/P-009.toml': status({}) });
  main(1040, say('File the old specs'), { 'specs/S-101.md': specDoc('S-101', 'Old, and named again since'), 'specs/S-102.md': specDoc('S-102', 'Old, with rounds', { ms: 'M2' }), 'specs/S-103.md': specDoc('S-103', 'Old, and not named since', { ms: 'M2' }), 'specs/S-104-first.md': specDoc('S-104', 'One number, the first'), 'specs/S-104-second.md': specDoc('S-104', 'One number, the second', { ms: 'M2' }), ...(draft ? { 'specs/S-106.md': specDoc('S-106', 'Old, and never frozen', { ms: 'M2', st: 'draft', day: '' }) } : {}), ...(large ? { [LARGE]: specDoc('S-190', 'The large one', { ms: 'M2', more: w(900000).replace(/(.{100})/g, '$1\n') }) } : {}) });
  if (froze) for (const [id, h, title] of [['S-107', 1035, 'Old, and frozen by a commit'], ['S-108', 305, 'Recent, and frozen by a commit']]) for (const [i, st] of ['draft', 'frozen'].entries()) main(h - i * 20, say(`${i ? 'Freeze' : 'Draft'} ${id}`), { [`specs/${id}.md`]: specDoc(id, title, { ms: 'M2', day: '<commit>', st }) });
  main(1030, say('Open the old session', { session: SID('Old') }), { [sessionFile(SID('Old'))]: lines(SID('Old'), ['start', T(1031)], ['end', T(1000)]) });
  main(1001, say('Hand over the old session', { session: SID('Old') }), handover(SID('Old'), T(1001)));
  pr(601, 950, 'The first old change', { spec: 'S-101' }); main(948, say('Record the verdict of 601'), { 'reviews/601/reviewer.md': verdict('PASS', '601') });
  pr(602, 900, 'The second old change', { spec: 'S-103' });
  main(880, say('Record a round of S-102'), { 'reviews/S-102/_critic-round1.md': verdict('FAIL', 'S-102', { outcome: 'The first round found a fault' }) });
  main(870, say('Log November', { spec: 'S-103' }), { 'dispatch-log/2026-11.jsonl': `${line({ action: 'dispatch', item: 'P-001', role: 'builder', route: 'build', time: iso(T(871)) })}\n${line({ trigger: 'outcome', item: 'P-001', role: 'builder', verdict: 'PASS', session: 'P-001:build:1', time: iso(T(870)) })}\n${cardLine('P-001', 'stop', 1, T(870))}\n` });
  main(869, say('Raise a card in November'), { 'queue/P-001-stop-1.md': card('P-001', 'stop', 1, 'Sample stop of November: what happens next?') });
  main(860, say('Ask the November question'), { 'questions/P-001-november.md': question('A question asked in November?') });
  if (read) main(855, say('Read the November question cold'), { 'reviews/P-001-november/_critic-r1-verbatim.md': coldRead('FAIL', 1), 'reviews/P-001-november/_critic-r2-verbatim.md': coldRead('PASS', 2), 'reviews/P-001-november/critic.md': coldRead('PASS', 2) });
  main(850, say('Record the November ruling'), { 'decisions/questions/P-001-ruling.md': answer('A ruling of November', 'Yes, as it stands in November') });
  main(840, say('File the memo that changes later'), { 'research/Q-090-memo.md': memo('The memo that changes', 'As it was in November.\n') });
  c.push({ at: T(830), who: 'builder', branch: 'work/oldopen', id: 'oldopen', message: say('Old work on a branch still open', { spec: 'S-103' }), files: { 'src/oldopen.txt': 'a\n' } }, { at: T(820), who: 'builder', branch: 'work/oldgone', id: 'oldgone', message: say('Old work on a second open branch'), files: { 'src/oldgone.txt': 'a\n' } });
  for (const [i, h] of [810, 800, 790, 780].entries()) c.push({ at: T(h), who: 'builder', branch: 'work/long', id: `long${i}`, message: say(`Long ago, on a long branch, part ${i + 1}`, { spec: i ? '' : 'S-103' }), files: { [`research/long-${i}-memo.md`]: memo(`A long branch's memo ${i + 1}`) } });
  for (let i = 0; i < 24; i += 1) main(770 - i * 17, say(`Old sample step ${i + 1}`, { session: SID(i % 2 ? 'Old' : 'Work') }), { [`research/Q-${200 + i}-memo.md`]: memo(`Old sample memo ${i + 1}`, `${w(4000)}\n`, i % 2 ? 'M1' : 'M2') });
  // ---- the newest two weeks
  main(330, say('Start the new session', { session: SID('New') }), { [sessionFile(SID('New'))]: lines(SID('New'), ['start', T(331)], ['end', T(320)]) });
  main(321, say('Hand over the new session', { session: SID('New') }), handover(SID('New'), T(321)));
  main(310, say('File the recent spec'), { 'specs/S-105.md': specDoc('S-105', 'The recent sample', { day: soft ? '<commit>' : frozen, ms: 'M2', ...(soft ? { st: 'draft' } : {}) }) });
  pr(611, 300, 'A recent change', { spec: 'S-105' }); main(298, say('Record the verdict of 611'), { 'reviews/611/reviewer.md': verdict('PASS', '611') });
  pr(612, 280, 'A recent change on an old spec', { spec: 'S-101' }); pr(613, 270, 'A recent change that names no spec'); main(268, say('Record the verdict of 613'), { 'reviews/613/reviewer.md': verdict('PASS', '613') });
  main(260, say('Record a second round of S-102'), { 'reviews/S-102/_critic-round2.md': verdict('PASS', 'S-102', { outcome: 'The second round passed' }) });
  main(250, say('Look again at an old change'), { 'reviews/602/late-look.md': verdict('PASS', '602', { outcome: 'A late look holds' }) });
  main(240, say('Log December'), { 'dispatch-log/2026-12.jsonl': `${line({ action: 'dispatch', item: 'P-001', role: 'builder', route: 'build', time: iso(T(241)) })}\n` });
  main(230, say('Record a recent ruling'), { 'decisions/questions/P-001-recent.md': answer('A recent ruling', 'Yes, this month') });
  for (let i = 0; i < 16; i += 1) main(220 - i * 11, say(`New sample step ${i + 1}`, { spec: ['', 'S-101', '', 'S-105'][i % 4], session: SID(i % 3 ? 'Work' : 'New') }), i % 2 ? { [`src/new-${i}.txt`]: `${i}\n` } : { [`research/Q-${300 + i}-memo.md`]: memo(`New sample memo ${i + 1}`, '', i % 4 ? 'M1' : 'M2') });
  c.push({ at: T(40), who: 'builder', branch: 'work/live', id: 'live0', message: say('Live work, part 1', { spec: 'S-105' }), files: { 'src/live-0.txt': 'a\n' } }, { at: T(30), who: 'builder', branch: 'work/live', id: 'live1', message: say('Live work, part 2', { spec: 'S-105' }), files: { 'src/live-1.txt': 'a\n' } });
  main(23, say('Open today\'s session', { session: SID('Today') }), { [sessionFile(SID('Today'))]: lines(SID('Today'), ['start', T(23.4)]) });
  main(5, say('The last step before the list'), { 'research/Q-399-memo.md': memo('The last memo') }, { id: 'last' });
  if (ahead) main(-26, say('File a ruling of tomorrow'), { 'decisions/P-001/tomorrow.md': 'Decision: retry\n\nThe owner said so.\n' });
  if (own) {
    for (const x of c) for (const f of Object.keys(x.files)) if (f.startsWith('decisions/')) { x.files[f.replace('decisions/questions/', 'research/Q-7-').replace('.md', '-memo.md')] = x.files[f]; delete x.files[f]; }
    const at = c.findIndex((x) => x.id === 'last'); const asked = (h, n, t) => ({ at: T(h), who: 'chief-of-staff', message: say(`Ask question ${n}`), files: { [`questions/Q-${n}-shall-we.md`]: question(t) } }); const told = (h, n, folder) => ({ at: T(h), who: 'chief-of-staff', message: say(`Record the answer to Q-${n}`), files: ownWords(n, folder, 'A, yes') });
    c.splice(at, 0, asked(4.9, '033', 'Shall we go on with the sample?'), told(4.8, '033', 'S-105'));
    for (const x of c) if (x.id === 'last') x.at = T(4.5);
  }
  const r = repo(SD, order(c)); pull.push({ number: 620, title: 'The live change', branch: 'work/live', of: 'live1', opened: T(29), files: ['src/live-0.txt', 'src/live-1.txt'] }, { number: 603, title: 'An old change, closed without merging', branch: 'work/oldgone', of: 'oldgone', opened: T(815), closed: T(805), files: ['src/oldgone.txt'] }, { number: 604, title: 'An old change, still open', branch: 'work/oldopen', of: 'oldopen', opened: T(825), files: ['src/oldopen.txt'] });
  const plain = pull.map(({ of, ...p }) => ({ ...p, body: `## What this means for you\nA sample.\n\nMilestone: M1\n`, tip: r.of[of], updated: p.merged || p.closed || p.opened, ...(p.merged ? { merge: r.of[`m${p.number}`], message: merged(p.number, p.title, p.branch) } : {}) }));
  return { r, plain };
}
// The same project in a place of its own, to be taken further: its Git is copied.
export function copy(s) { const dir = path.join(fs.mkdtempSync(path.join(scratch(), 's038-')), SD); fs.cpSync(s.r.dir, dir, { recursive: true }); return { r: { ...s.r, dir, shas: [...s.r.shas], of: { ...s.r.of } }, plain: s.plain.map((p) => ({ ...p })) }; }
// One push to main, `m` minutes before the opening: `files`, null for one taken away.
let n = 0; export const push = (s, subject, files, { m = 8, who = 'chief-of-staff', body = null, at = NOW - m * 60000, ...o } = {}) => add(s.r, [{ id: `x${n += 1}`, at, who, message: body || say(subject, o), files }])[0];
export const onBranch = (s, branch, subject, files, { m = 8, at = NOW - m * 60000, from = null, who = 'builder', ...o } = {}) => add(s.r, [{ id: `x${n += 1}`, at, who, branch, ...(from ? { from } : {}), message: say(subject, o), files }])[0];
// Main moved behind a merge's second parent: the merge's first is a branch from `from`, so what main got since then is no
// longer on its own line. Its files stay as they are.
export function turned(s, from, { m = 6 } = {}) { const d = s.r.dir; const tip = git(d, ['rev-parse', 'main']).trim(); const b = onBranch(s, 'work/turned', 'Work beside main', { 'src/turned.txt': 'a\n' }, { m: m + 3, from }); const x = `${n += 1}`; const sha = add(s.r, [{ id: `turn${x}`, at: NOW - m * 60000, who: 'orchestrator', branch: 'work/turned', merge: tip, message: say('Merge main into the work beside it'), files: git(d, ['diff', '--name-only', '--no-renames', b, tip]).trim().split('\n').filter((f) => f && f !== 'src/turned.txt').reduce((o, f) => { let t = null; try { t = git(d, ['show', `${tip}:${f}`]); } catch { /* gone from main */ } o[f] = t; return o; }, {}) }])[0]; git(d, ['update-ref', 'refs/heads/main', sha]); git(d, ['update-ref', 'refs/remotes/origin/main', sha]); return { sha, first: b, second: tip }; }
// The same work merged as GitHub merges it: main's own line goes on, and the branch is the second parent.
export function straight(s, from, { m = 6 } = {}) { const b = onBranch(s, 'work/turned', 'Work beside main', { 'src/turned.txt': 'a\n' }, { m: m + 3, from }); return { sha: add(s.r, [{ id: `straight${n += 1}`, at: NOW - m * 60000, who: 'orchestrator', merge: b, message: say('Merge the work beside it into main'), files: {} }])[0], first: null, second: b }; }
export const pullOf = (s, number) => s.plain.find((p) => p.number === number);
// An open pull request merged now, as GitHub merges it, with a merge commit.
export function mergeNow(s, number, { m = 6, into = 'main', title } = {}) { const p = pullOf(s, number); const at = NOW - m * 60000; const message = merged(number, title || p.title, p.branch); p.merge = add(s.r, [{ id: `x${n += 1}`, at, who: 'orchestrator', branch: into, merge: git(s.r.dir, ['rev-parse', p.branch]).trim(), message, files: {} }])[0]; Object.assign(p, { merged: at, updated: at, message }); return p.merge; }
export const opened = (s, p) => { s.plain.push({ body: '## What this means for you\nA sample.\n\nMilestone: M1\n', opened: NOW - 5 * 60000, updated: NOW - 5 * 60000, files: ['src/sample.txt'], ...p }); };
export const show = (s, p) => git(s.r.dir, ['show', `main:${p}`]);
export { write };
