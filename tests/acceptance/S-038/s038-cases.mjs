// J2's awkward cases on S-038's small project (s038-story.mjs): what is newer than the list, and which steps it bears on.
// Check author, from specs/S-038.md (J2, and S-037 J2's that it takes over), before any work exists. Not a test file.
// Each case: { name, newer(s), story, at, stays, frees, all }.
//   stays(id, row)   rows that must keep their grey: AC3 says so in words
//   frees            false: too much is touched for a share to be asked; else at least half of the newest two weeks' steps
//                    are confirmed, so that nobody passes by keeping all of it grey
//   all              true: every step stays grey
//   untouched        a kind of key: without it in the notes, a step no newer record touches reads otherwise in the full reading
//   gone(id)         steps of the list that the full reading no longer has
//   frozen(id)       of those, the spec's frozen step: s038-desk.mjs `strays`
//   shown(id)        a step that the list must already hold, or the case tests nothing
//   freeze           true: with the versions since the list unread, the commit that froze the spec is confirmed wrongly
//   former           true: only the former words of a file that isn't here say that a recent step is touched
import { push, onBranch, mergeNow, opened, pullOf, show, add, drop, move, git, say, specDoc, memo, verdict, lines, line, sessionFile, handover, question, answer, card, planDoc, SID, T, iso, NOW, HOUR, DAY, LARGE, SD, OWNER, ownWords, turned, straight, sprinted } from './s038-story.mjs';
import { words } from '../S-032/s032-samples.mjs';

export const LOG = 'dispatch-log/2026-12.jsonl:1';
const MIN = 60000; const commitRow = (sha) => (id) => id.endsWith(`/commit/${sha}`); const row = (x) => (id) => id.includes(x);
const revert = (s, sha, files) => push(s, '', files, { body: `Revert a step\n\nThis reverts commit ${sha}.\n\nAgent-Session: ${SID('Today')}` });
const change = (s, p, f, more) => push(s, `Change ${p.split('/').at(-1)}`, { [p]: f(show(s, p)) }, more);
const swap = (a, b) => (t) => { if (!t.includes(a)) throw new Error(`the setting: no "${a}"`); return t.replace(a, b); };
const frozenStep = (id) => (e) => new RegExp(`/specs/${id}\\.md@[0-9a-f]{40}#:120$`).test(e); // the list shows it as frozen
const refroze = (id) => (s) => [change(s, `specs/${id}.md`, swap('status: frozen', 'status: draft'), { m: 12 }), change(s, `specs/${id}.md`, swap('status: draft', 'status: frozen'), { m: 7 })];
const quiet = (i) => ({ [`research/Q-${800 + i}-memo.md`]: memo(`A quiet memo ${i}`) });
export const SHA = (s, re) => git(s.r.dir, ['log', '--all', '--format=%H %s']).trim().split('\n').map((l) => [l.slice(0, 40), l.slice(41)]).find(([, t]) => re.test(t))[0];

export const CASES = [
  // ---- main moved on, and nothing not here is touched
  { name: 'nothing newer', newer: () => {}, most: true },
  { name: 'a push of one memo', newer: (s) => push(s, 'File a quiet memo', quiet(1)), most: true },
  { name: 'five pushes of memos', newer: (s) => { for (let i = 0; i < 5; i += 1) push(s, `File quiet memo ${i}`, quiet(i), { m: 14 - i }); }, most: true },
  { name: '17 pushes', newer: (s) => { for (let i = 0; i < 17; i += 1) push(s, `File quiet memo ${i}`, quiet(i), { at: NOW - 17 * MIN + i * 50000 }); } },
  // ---- records that aren't here
  { name: 'a commit that names an old spec', newer: (s) => push(s, 'Work on an old spec', { 'src/later.txt': 'a\n' }, { spec: 'S-103' }), stays: (s, x) => commitRow(x) },
  { name: 'an old spec given another milestone', newer: (s) => change(s, 'specs/S-103.md', swap('milestones: M2', 'milestones: M1')) },
  { name: 'an old spec that recent steps name given another milestone', newer: (s) => change(s, 'specs/S-101.md', swap('milestones: M1', 'milestones: M2')), frees: false },
  // The commit names the spec it moves, and so stands under a milestone whose name only a finished plan has, which isn't here.
  { name: 'an old spec that recent steps name moved to a finished project\'s milestone', newer: (s) => change(s, 'specs/S-101.md', (t) => swap('milestones: M1', 'milestones: M3')(swap('workstream: P-001', 'workstream: P-002')(t)), { spec: 'S-101' }), frees: false },
  { name: 'an old spec changed and changed back', newer: (s) => { const t = show(s, 'specs/S-101.md'); push(s, 'Move the spec', { 'specs/S-101.md': t.replace('milestones: M1', 'milestones: M2') }, { m: 12 }); push(s, 'Move it back', { 'specs/S-101.md': t }, { m: 7 }); }, frees: false },
  { name: 'an old spec deleted', newer: (s) => push(s, 'Drop a spec', { 'specs/S-101.md': null }), frees: false },
  { name: 'two specs of one number, the first deleted', newer: (s) => push(s, 'Drop the first S-104', { 'specs/S-104-first.md': null }) },
  { name: 'an old verdict changed', newer: (s) => change(s, 'reviews/601/reviewer.md', swap('Verdict: PASS', 'Verdict: FAIL')) },
  { name: 'an old verdict deleted', newer: (s) => push(s, 'Drop a verdict', { 'reviews/601/reviewer.md': null }) },
  { name: 'a new verdict in an old pull request\'s folder', newer: (s) => push(s, 'A late look at 601', { 'reviews/601/late-look.md': verdict('PASS', '601', { outcome: 'It holds' }) }) },
  { name: 'a third round of an old spec, two weeks after the second', newer: (s) => push(s, 'Record a third round of S-102', { 'reviews/S-102/_critic-round3.md': verdict('PASS', 'S-102', { outcome: 'The third round passed' }) }), stays: () => row('reviews/S-102/_critic-round3.md') },
  { name: 'an old ruling changed', newer: (s) => change(s, 'decisions/questions/P-001-ruling.md', (t) => t.replace('Yes, as it stands in November', 'No, not in November').replace('Milestone: M1', 'Milestone: M2')) },
  { name: 'an old memo changed', newer: (s) => change(s, 'research/Q-090-memo.md', (t) => `${t}\nAs it is today.\n`) },
  { name: 'an old memo renamed', newer: (s) => push(s, 'Rename a memo', { 'research/Q-201-memo.md': null, 'research/Q-201-renamed-memo.md': show(s, 'research/Q-201-memo.md') }) },
  { name: 'a recent memo deleted and added again', newer: (s) => { const t = show(s, 'research/Q-302-memo.md'); push(s, 'Drop a memo', { 'research/Q-302-memo.md': null }, { m: 12 }); push(s, 'Bring it back', { 'research/Q-302-memo.md': t }, { m: 7 }); } },
  { name: 'a question asked in November answered now', newer: (s) => push(s, 'Answer the November question', { 'questions/P-001-november.md': null, 'decisions/questions/P-001-november.md': answer('A question asked in November?', 'Yes') }) },
  // The answer tells of two cold readings, as real ones do. Their files aren't here; without them the telling looks like a step of its own.
  { name: 'a question asked and read cold in November answered now', story: { read: true }, newer: (s) => push(s, 'Answer the November question', { 'questions/P-001-november.md': null, 'decisions/questions/P-001-november.md': `${answer('A question asked in November?', 'Yes')}\nHow it was answered: after the Critic's two cold reads (round 1 FAIL, round 2 PASS), the owner chose.\n` }) },
  { name: 'a card raised in November ruled now', newer: (s) => push(s, 'Rule on the November card', { 'decisions/P-001/stop-1.md': 'Decision: retry\n\nThe owner said so.\n' }) },
  { name: 'the finished plan changed', newer: (s) => change(s, 'docs/projects/P-002.md', swap('The third sample milestone', 'A renamed milestone')) },
  { name: 'the open plan\'s milestone renamed', newer: (s) => change(s, 'docs/projects/P-001.md', swap('The first sample milestone', 'The first milestone, renamed')), frees: false },
  { name: 'a ledger entry put in the middle', newer: (s) => change(s, 'docs/LEDGER.md', (t) => `${t}\n## L-0002 — An entry of last week\ndate: 2026-12-14\nA sample ruling about last week's step.\n`) },
  { name: 'an old month\'s log gains a line of a step', newer: (s) => change(s, 'dispatch-log/2026-11.jsonl', (t) => `${t}${line({ trigger: 'outcome', item: 'P-001', role: 'builder', verdict: 'FAIL', session: 'P-001:build:2', time: iso(T(869)) })}\n`) },
  { name: 'the first line of the log about a new piece of work', newer: (s) => change(s, 'dispatch-log/2026-12.jsonl', (t) => `${t}${line({ action: 'dispatch', item: 'P-009', role: 'builder', route: 'build', time: iso(NOW - 8 * MIN) })}\n`) },
  { name: 'a verdict that gives up the change it named', newer: (s) => change(s, 'reviews/613/reviewer.md', swap('Reviewed: 613', 'Reviewed: 602')), frees: false },
  { name: 'an experiment\'s check, the first record under its number', newer: (s) => push(s, 'File a source check', { 'research/Q-090-source-check.md': 'Verdict: PASS\n\nA sample check.\n' }) },
  // ---- pull requests
  { name: 'the open pull request merged', newer: (s) => mergeNow(s, 620) },
  { name: 'a pull request opened in November merged now', newer: (s) => mergeNow(s, 604) },
  { name: 'a long branch of old commits merged now', newer: (s) => { opened(s, { number: 630, title: 'The long branch', branch: 'work/long', tip: s.r.of.long3, opened: T(779) }); mergeNow(s, 630); } },
  { name: 'the open pull request closed without merging', newer: (s) => { const p = pullOf(s, 620); p.closed = p.updated = NOW - 5 * MIN; } },
  { name: 'a recent pull request renamed', newer: (s) => { const p = pullOf(s, 613); p.title = 'A recent change, renamed'; p.updated = NOW - 5 * MIN; } },
  { name: 'an old pull request renamed', newer: (s) => { const p = pullOf(s, 602); p.title = 'The second old change, renamed'; p.updated = NOW - 5 * MIN; } },
  { name: 'an old closed pull request opened again', newer: (s) => { const p = pullOf(s, 603); delete p.closed; p.updated = NOW - 5 * MIN; } },
  { name: 'a pull request\'s words changed to name an old session', newer: (s) => { const p = pullOf(s, 613); p.body += `\nhttps://claude.ai/code/${SID('Old')}\n`; p.updated = NOW - 5 * MIN; } },
  { name: 'a pull request opened from an old commit', newer: (s) => opened(s, { number: 640, title: 'Opened now, from an old commit', branch: 'work/again', tip: onBranch(s, 'work/again', 'Later work on an old branch', { 'src/again.txt': 'a\n' }, { from: s.r.of.oldopen, spec: 'S-103' }) }) },
  // The head is made before the pull request is opened: made after, the commit it was opened at isn't found, and the session its words name is never looked at.
  { name: 'an open pull request, its head unsigned and made before the opening, that names an old session', newer: (s) => { const [tip] = add(s.r, [{ id: `unsigned${NOW}`, at: NOW - 12 * MIN, who: 'builder', branch: 'work/unsigned', from: s.r.of.last, message: 'Work that names no session', files: { 'src/unsigned.txt': 'a\n' } }]); opened(s, { number: 642, title: 'Opened by an old session', branch: 'work/unsigned', tip, opened: NOW - 6 * MIN, updated: NOW - 6 * MIN, body: `## What this means for you\nA sample.\n\nMilestone: M1\n\nhttps://claude.ai/code/${SID('Old')}\n` }); } },
  { name: 'a verdict whose pull request had no spec, and gains a commit that names an old one', newer: (s) => { push(s, 'Record the verdict of 620', { 'reviews/620/reviewer.md': verdict('PASS', '620') }, { m: 12 }); const p = pullOf(s, 620); p.tip = onBranch(s, 'work/live', 'Live work, part 3', { 'src/live-2.txt': 'a\n' }, { spec: 'S-103' }); p.updated = NOW - 7 * MIN; }, stays: () => row('reviews/620/reviewer.md') },
  { name: 'a merge into another branch than main', newer: (s) => { opened(s, { number: 641, title: 'Into the live branch', branch: 'work/oldopen', tip: s.r.of.oldopen, opened: T(824) }); mergeNow(s, 641, { into: 'work/live' }); const p = pullOf(s, 620); p.tip = git(s.r.dir, ['rev-parse', 'work/live']).trim(); p.updated = NOW - 5 * MIN; } },
  { name: 'a verdict on an old pull request that a finished plan names as a sprint', newer: (s) => push(s, 'Another look at 602', { 'reviews/602/another-look.md': verdict('PASS', '602', { outcome: 'It holds still' }) }), stays: () => row('reviews/602/another-look.md') },
  // ---- branches
  { name: 'an open branch deleted', newer: (s) => drop(s.r, 'work/oldgone') },
  { name: 'the live branch deleted, its pull request closed', newer: (s) => { const p = pullOf(s, 620); p.closed = p.updated = NOW - 5 * MIN; drop(s.r, 'work/live'); } },
  { name: 'a branch rewritten, its old commits not here', newer: (s) => { drop(s.r, 'work/oldopen'); const p = pullOf(s, 604); p.tip = onBranch(s, 'work/oldopen', 'Old work, written anew', { 'src/oldopen.txt': 'b\n' }, { from: s.r.of.last }); p.updated = NOW - 7 * MIN; } },
  { name: 'a new branch at an old commit of main', newer: (s) => move(s.r, 'work/new-at-old', SHA(s, /^Old sample step 3$/)) },
  { name: 'a new branch of commits dated long ago', newer: (s) => { onBranch(s, 'work/late', 'Written in November, put up now, part 1', { 'src/late.txt': 'a\n' }, { from: SHA(s, /^Old sample step 5$/), at: T(700) }); onBranch(s, 'work/late', 'Written in November, put up now, part 2', { 'src/late.txt': 'b\n' }, { at: T(690) }); } },
  { name: 'a merge that takes a commit out of a branch\'s fold', newer: (s) => { add(s.r, [{ id: `part${NOW}`, at: NOW - 6 * MIN, who: 'orchestrator', merge: s.r.of.live0, message: say('Merge the first half of the live work'), files: {} }]); } },
  // ---- sessions
  { name: 'today\'s session ends', newer: (s) => change(s, sessionFile(SID('Today')), (t) => t + lines(SID('Today'), ['end', NOW - 9 * MIN]), { session: SID('Today') }) },
  { name: 'a session handed over long ago opened again', newer: (s) => change(s, sessionFile(SID('Old')), (t) => t + lines(SID('Old'), ['start', NOW - 9 * MIN]), { session: SID('Old') }) },
  { name: 'a handover on record, whose session\'s end lands now', newer: (s) => { push(s, 'Hand over today\'s session', handover(SID('Today'), NOW - 12 * MIN), { m: 12, session: SID('Today') }); change(s, sessionFile(SID('Today')), (t) => t + lines(SID('Today'), ['end', NOW - 9 * MIN]), { session: SID('Today') }); } },
  { name: 'a new commit that names a long session', newer: (s) => push(s, 'Work of the old session', { 'src/old-session.txt': 'a\n' }, { session: SID('Old') }) },
  { name: 'a session\'s file deleted', newer: (s) => push(s, 'Drop a session\'s file', { [sessionFile(SID('New'))]: null }), frees: false },
  { name: 'a session passes 24 hours between the list and the opening', at: NOW + 40 * MIN, newer: () => {} },
  // ---- the clock
  { name: 'a record dated later than now', newer: (s) => push(s, 'File a note ahead of its time', { 'research/Q-850-memo.md': memo('A memo ahead') }, { at: NOW + 3 * HOUR }) },
  // The ruling makes a step of the log read "Running" once its time has come. Till then nothing on the phone may confirm that step (AC2).
  { name: 'a ruling dated tomorrow, on main already when the list is made', story: { ahead: true }, newer: () => {}, stays: () => row(LOG) },
  // ---- all of it stays grey
  { name: 'a revert of a commit that isn\'t here', all: true, newer: (s) => revert(s, SHA(s, /^Old sample step 7$/), { 'research/Q-206-memo.md': null }) },
  { name: 'a revert of a commit that is here', newer: (s) => revert(s, SHA(s, /^New sample step 3$/), { 'research/Q-302-memo.md': null }) },
  { name: 'more than 100 pull requests changed', all: true, newer: (s) => { for (let i = 0; i < 101; i += 1) opened(s, { number: 700 + i, title: `One of very many ${i}`, branch: `work/many-${i}`, tip: s.r.of.live0, opened: T(20), closed: NOW - 5 * MIN, updated: NOW - 5 * MIN }); } },
  { name: 'a new record over 800 KB', all: true, newer: (s) => push(s, 'File a very long memo', { 'research/Q-860-memo.md': memo('A very long memo', words(9)(820000).replace(/(.{100})/g, '$1\n')) }) },
  { name: 'a record over 800 KB changed', all: true, story: { large: true }, newer: (s) => change(s, LARGE, (t) => `${t}\nOne more line.\n`) },
  // ---- a commit that may have frozen a spec
  { name: 'a newer commit dated on the last day a spec was frozen on', story: { frozen: '2026-12-20' }, newer: (s) => push(s, 'A quiet step on a freeze day', quiet(1)), stays: () => (id) => /Q-801-memo/.test(id) },
  // The trial confirmed a step wrongly here until the versions since the list were read. Of an old spec they can't all be known, so the newer commits stay grey.
  { name: 'a frozen spec that is here, changed since the list', frees: false, newer: (s) => { change(s, 'specs/S-105.md', (t) => `${t}\nOne criterion more.\n`, { m: 12 }); change(s, 'specs/S-105.md', swap('milestones: M2', 'milestones: M1'), { m: 7 }); } },
  { name: 'a spec that is here thawed, frozen again with its day not given, and changed once more', frees: false, newer: (s) => { change(s, 'specs/S-105.md', swap('status: frozen   frozen_at: 2026-12-12', 'status: draft'), { m: 14 }); change(s, 'specs/S-105.md', swap('status: draft', 'status: frozen'), { m: 10 }); change(s, 'specs/S-105.md', (t) => `${t}\nOne criterion more.\n`, { m: 6 }); } },
  // The first half of the trial's mend: the versions since the list tell which commit froze it. `freeze`: forget them, and that commit stands outside its spec's row.
  { name: 'a recent draft frozen, its day not given', freeze: true, story: { soft: true }, frees: false, newer: (s) => change(s, 'specs/S-105.md', swap('status: draft', 'status: frozen'), { m: 12 }) },
  { name: 'a recent draft frozen, its day not given, and changed once more', freeze: true, story: { soft: true }, frees: false, newer: (s) => { change(s, 'specs/S-105.md', swap('status: draft', 'status: frozen'), { m: 12 }); change(s, 'specs/S-105.md', (t) => `${t}\nOne criterion more.\n`, { m: 7 }); } },
  { name: 'an old spec changed, then frozen by newer commits, its day not given', shown: frozenStep('S-103'), newer: (s) => [change(s, 'specs/S-103.md', swap('status: frozen   frozen_at: 2026-11-05', 'status: draft'), { m: 12 }), change(s, 'specs/S-103.md', swap('status: draft', 'status: frozen'), { m: 7 })] },
  { name: 'an old spec never frozen, changed, then frozen by newer commits, its day not given', story: { draft: true }, newer: (s) => [change(s, 'specs/S-106.md', swap('mechanism: a sample.', 'mechanism: another.'), { m: 12 }), change(s, 'specs/S-106.md', swap('status: draft', 'status: frozen'), { m: 7 })], stays: (s, x) => (id) => x.some((sha) => commitRow(sha)(id)) },
  // Frozen already in the list, it keeps the day it was first frozen, so the newer commits may be confirmed: only what the full reading has otherwise is wrong.
  // The list shows each as frozen by a commit; newer ones take it back to a draft and freeze it again.
  { name: 'an old spec the list shows as frozen by a commit, back to a draft and frozen again, its day not given', story: { froze: true }, shown: frozenStep('S-107'), newer: refroze('S-107') },
  { name: 'a recent spec the list shows as frozen by a commit, back to a draft and frozen again, its day not given', story: { froze: true }, shown: frozenStep('S-108'), frees: false, newer: refroze('S-108') },
  // ---- an old file, not here, stops telling something a recent step rests on: only its former words say so
  { name: 'the finished plan no longer names a pull request as its sprint', newer: (s) => change(s, 'docs/projects/P-002.md', swap('sprints: PR #602', 'sprints: PR #601')) },
  // Three plans name #613, and the first by path gives its place: the same that the open one, the only one here, gives. Once the first gives it up, the second does, elsewhere. Nothing in the first's new words says so.
  { name: 'the first of three plans gives up the recent pull request it named as its sprint', former: true, story: { plans: true }, newer: (s) => push(s, 'Change a finished plan', { 'docs/projects/P-003.md': sprinted('P-003', 'M6', 'Another milestone', '601') }) },
  // ---- a project without decisions/, as the third is: a decision's links name every file of its question's number. Its row looks the same, so only s038-door sees it.
  { name: 'a question the owner\'s words answered gets a second file', untouched: 'q', story: { own: true }, newer: (s) => push(s, 'File the question again', { 'questions/Q-033-another.md': question('Another question of that number?') }) },
  { name: 'the file of a question the owner\'s words answered renamed', untouched: 'q', story: { own: true }, newer: (s) => push(s, 'Rename a question', { 'questions/Q-033-shall-we.md': null, 'questions/Q-033-shall-we-now.md': show(s, 'questions/Q-033-shall-we.md') }) },
  { name: 'the file of a question the owner\'s words answered taken away', untouched: 'q', story: { own: true }, newer: (s) => push(s, 'Take a question away', { 'questions/Q-033-shall-we.md': null }) },
  { name: 'a question answered again in another folder, with a second file for it', untouched: 'q', story: { own: true }, newer: (s) => push(s, 'Answer a question again', { ...ownWords('033', 'S-101', 'B, no'), 'questions/Q-033-again.md': question('Shall we, asked again?') }) },
  // ---- main's own line can move: the commit that froze a recent spec is no longer on it, nor is the list's, so all stays grey (docs/LEDGER.md, L-0292)
  { name: 'the commit that froze a spec moved behind a merge\'s second parent', all: true, newer: (s) => turned(s, SHA(s, /^Hand over the new session$/)), gone: (id) => id.includes('specs/S-105.md@'), frozen: (id) => /\/specs\/S-105\.md@[0-9a-f]{40}#:120$/.test(id) },
  { name: 'the same work merged as GitHub merges it', newer: (s) => straight(s, SHA(s, /^Hand over the new session$/)) },
  // ---- many at once
  { name: 'many of them in one push after another', frees: false, newer: (s) => { for (const n of ['an old spec given another milestone', 'an old verdict changed', 'a third round of an old spec, two weeks after the second', 'a question asked in November answered now', 'a pull request opened in November merged now', 'an open branch deleted', 'today\'s session ends', 'a ledger entry put in the middle', 'a recent pull request renamed']) CASES.find((c) => c.name === n).newer(s); } },
];
export { planDoc, card, question, specDoc, DAY, SD, OWNER };
