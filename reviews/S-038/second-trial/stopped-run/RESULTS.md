# S-038, first step 2: what the second trial gave (RULE-40)

27 December 2026. Not product code. The rule, the cases and every script were frozen before the run and haven't changed since. Nothing is mended.

**Outcome: the run stopped at the first wrong step, so the trial isn't passed.** The log ends with "STOPPED", not "whole". It passed every bound on real history. The 35th case at Service-Desk 334 then had one step confirmed wrongly.

**By reading, the fault is the case's, not the rule's, the door's or the reader's.** It gives a pull request two different texts, which GitHub can't.

## 1. Real history: every bound held (results/trial.jsonl)
| Bound | Result |
|---|---|
| No step confirmed wrongly | 0, at 1144 and 1151 and in the reported runs |
| Half confirmed on 24 December | 97.2% at 1144 (1,150 of 1,183), 95.0% at 1151 (1,367 of 1,439) |
| Notes and marks: 90,000 bytes; 200,000 at five times | 34,776 and 26,074; 103,392 and 34,042 |
| The same with five times the old answers | 103,389 and 34,621 |
| "Everything" on at most 1 step in 20 | 30 of 1,571, 0 of 2,168, 23 of 1,164, 29 of 1,381 |
| The list word for word; no old key told by nothing | All seven points |

- Sizes are at 1158 and 417, in that order. The new records were 1.28 and 0.90 MB for 14 days, session files counted.
- Reading pull requests and session files as the product does cost no share: the first trial had 97.2 and 95.0% too.
- **These points prove little of the notes.** At 1144 and 1151 nothing goes wrong even with every guard off.

| Reported only | Confirmed | Wrong without guards | Wrong with the notes ignored |
|---|---|---|---|
| 337, 1 push | 92.1% | 4 | 4 |
| 337, 5 pushes | 90.5% | 18 | 18 |
| 357, 1 push | 91.1% | 0 | 0 |
| 357, 5 pushes | 0%: a record over 800 KB changed, all grey | 0 | 0 |
| 1127, 1 push | 93.4% | 0 | 0 |
| 1127, 5 pushes | 73.4% | 5 | 0 |

## 2. The wrong step (results/wrong.jsonl, STOP.jsonl, look40.txt)
- **Where:** Service-Desk 334, case "a pull request opened at an old commit, its session old". Pull request 176, which the case makes. Only its milestone is otherwise: "M7" on the phone, "none (a trial)" in the whole reading.
- **Why:** the case (cases.mjs:78, S-037's) gives the open pull request `words` naming M7. It leaves the `body` as the helper sets it, "Milestone: none (a trial)" (cases.mjs:36).
  - The page now reads open pull requests from GitHub's open list, whose words come from the body (lib.mjs, `rawOf`).
  - The phone's "changed last" answer carries `words`. So each side reads another text of one pull request.
- **It can't happen with GitHub's own answers:** there the words are made from the body. In the three projects' lists they are too (lib.mjs:41).
- **Where it came in:** with the mend of RULE-39's point 2. Before it, both sides read `words`. On the made-up project the case ran three times and showed nothing. I didn't check every case's two texts before the freeze, and should have.
- **How far it goes, by reading the four case files:** this is the only case that gives an open pull request words without the matching body. "An old merged pull request renamed" also sets words alone, but on a merged one, where both sides read the words.
- look40.mjs was written after the stop. It draws this one case again with the frozen code, to show the two readings, and saves no result.

**What would mend it,** if you rule so: one line, the case's body the same text as its words. That needs a new freeze and a new run.

## 3. The made-up cases, as far as they ran
**Only 2 of 20 points were reached: Service-Desk 237 whole, 334 in part.** Model-Lab, the third project, the made-up project and the read-back never ran.

| | |
|---|---|
| Case results | 124, and 40 more rows had nothing of their kind there |
| Confirmed | 84,909 of 98,661 steps, 1 wrong |
| **Cases that bit and were never wrong** | **49** of the 129 begun |
| **Results that bit** | **51,** the wrong one among them |
| Ran and never bit | 57 |
| Nothing of their kind yet | 22 |

These are counts of an unfinished run, not of a pass. The one wrong step also stands in each control's count of that one result.

**The case for `now` and the one for the edge of the 300 both bit at 237,** and were right with the rule.

## 4. S-037's 63 cases
**29 went wrong again without the guards, 34 didn't.** The reasons:
- **32 weren't yet at a point where they went wrong then.** The run stopped before it. The number is of those points, all still ahead:
- a review in the folder of an old experiment: 8
- spec: a verdict on a new pull request whose commits name an old spec: 16
- spec: recent review files changed to name an old spec: 4
- card: a card whose own first line names an older ruling's: 9
- spec: a round behind a byte-order mark that names an old spec: 13
- by hand: a verdict on main while its pull request is open, merged since with commits naming an old spec: 13
- a verdict on an old pull request, in its folder: 10
- a verdict on an old pull request with no folder yet: 3
- an old file renamed: 9
- a session ended, one opened again, one begun long ago: 6
- a review file that gains a round: 8
- session: an old session commits again, starts again and writes a handover: 11
- an old spec frozen, its day not given: 10
- a recent spec frozen, its day not given: 2
- a commit that names an old spec: 5
- an old question answered today: 5
- a critic's view of an old gate: 2
- new lines in the dispatch log: 2
- size: S-001 says frozen, its day not given: 11
- spec: a message with two Spec: lines, the last naming an old spec: 5
- card: a ruled card's own file changed to name another ruling: 2
- an old spec frozen today: 1
- a branch rewritten, one deleted, new ones at an old and a new commit: 1
- an old spec moved to another piece and milestone: 4
- spec: recent rounds filed under an old spec by the number in their name: 4
- size: S-001 changed: 4
- size: S-001 changed, header too, with steps that name it: 4
- size: one commit touches S-001 and other records: 4
- a file with the same words as an old one: 3
- spec: a recent verdict's pull request, merged since with commits naming an old spec: 1
- spec: a round an older file already told in one line: 3
- words of the owner: the same as an older file's, and new: 3
- **2 ran at 237, a point where they went wrong then, and aren't counted now:** "the edge: cut exactly at a commit" and "the edge: cut just after it". The one step that went wrong there goes wrong after a push that does nothing too, so it was never the case's doing. The first trial had no such push to take off. Their 16 other points each didn't run.

## 5. The cases that ran and never bit
- a revert of an old commit: 2 times
- a revert of a recent commit: 2 times
- an old verdict changed: 2 times
- an old verdict deleted: 2 times
- an old spec moved to another piece and milestone
- an old spec frozen today
- an old spec frozen, its day not given
- a recent spec frozen, its day not given
- an old spec deleted
- an old ruling changed
- a commit that names an old spec
- a commit that names the spec left out for its size
- a verdict on an old pull request, in its folder
- a verdict on an old pull request with no folder yet: 2 times
- an old question answered today
- an old card ruled today, its ruling absent before
- a ruling by proxy: 2 times
- a deleted file added again: 2 times
- an old file deleted long ago added again: 2 times
- an old file renamed
- a ledger entry put in the middle: 2 times
- a ledger entry about last week, at the end: 2 times
- a long branch of old commits merged today: 2 times
- a long branch merged inside a build branch, by hand: 2 times
- a pull request opened, merged, closed and renamed since: 2 times
- an old merged pull request renamed: 2 times
- a branch rewritten, one deleted, new ones at an old and a new commit
- a session ended, one opened again, one begun long ago
- new lines in the dispatch log
- a new month's dispatch log
- a review file that gains a round
- a recent spec moved to another milestone
- a second spec file with an old one's number
- opener: words of recent pull requests changed to name an old session
- session: an old session commits again, starts again and writes a handover
- session: the lines of a recent session name an old one's work
- who decided: the operating model's version and the ledger change
- size: a new record over 800 KB
- log: a line dated long ago
- words of the owner: the same as an older file's, and new
- size: S-001 changed
- size: S-001 changed, header too, with steps that name it
- size: one commit touches S-001 and other records
- size: a new record over 800 KB, with steps that name it
- branch: a new pull request from a branch at an old commit of main
- size: S-001 says frozen, its day not given
- days: a new branch with commits far older than the days here, merged today
- the edge: cut exactly at a commit
- the edge: cut just after it
- sessions: a session of these days whose handover is written since, and one whose lines grow
- new 2a: a handover on record, and its session's end line lands later, with its times and snapshot
- new 3a: a pull request merged into another branch than main, and that branch merged to main later
- new 4: a merge takes a commit out of a branch's fold
- new 5a: a branch deleted and one rewritten, their commits held by nothing else
- new 7a: a round names a spec no file was here for, and the spec arrives
- new 8: a session at work passes 24 hours between the list and the opening
- the clock: a line of the log dated ahead, in the month of a step then an hour old

## 6. The cases with nothing of their kind at the points reached
- a file with the same words as an old one
- an old closed pull request opened again
- a review in the folder of an old experiment
- a critic's view of an old gate
- a new piece of research on an old question
- the plan's milestones changed
- spec: a verdict on a new pull request whose commits name an old spec
- spec: a recent verdict's pull request, merged since with commits naming an old spec
- spec: recent review files changed to name an old spec
- spec: recent rounds filed under an old spec by the number in their name
- spec: a round an older file already told in one line
- card: a card whose own first line names an older ruling's
- card and research told by an older log
- gate: a view of the case an older graduation ruling names
- size: a record over 800 KB changed
- sprint: a plan names an old pull request as a sprint
- an experiment’s check in a folder of its id, the experiment changed
- spec: a message with two Spec: lines, the last naming an old spec
- spec: a round behind a byte-order mark that names an old spec
- card: a ruled card's own file changed to name another ruling
- by hand: a verdict on main while its pull request is open, merged since with commits naming an old spec
- key t: a copy of a round that isn't here, in a project that keeps no log

`up` never came to run: its place is the made-up project.

## 7. Notes for the file
- **toy/tried/r-ml.txt is older than the frozen code** (it stays in the trial's folder). It shows the edge case at Model-Lab 40 as "no use" and one key lost. Both were mended before the freeze, and the auditor saw the case bite there with the frozen code.
- **The run was started twice.** The first start was stopped after some seconds, with no result saved, to give it a longer time limit. That is why the log has "trial sd" twice. The machine didn't restart.
- **s37p's files:** Git may renew the time of a text that is already there when the trial makes the same one. Its contents don't change. Compare names of objects, not times.

## 8. The files
- `rule*.mjs`, `engine.mjs`, `run40.mjs`, `lib.mjs`, `rl.mjs`, `cases4.mjs`, `door.js`, `filing.js`: as frozen. `reader.diff` is against Service-Desk 5cb63e43.
- `cases.mjs.diff` and `cases2.mjs.diff` are against reviews/S-037/first-step-2. cases3.mjs is the first trial's, unchanged.
- `sum40.py` is frozen. `wrap40.py` and `look40.mjs` came after.
- `results/cases.tsv` has every result. The third project's cases never ran, and nothing of it is here but its repository's name in lib.mjs and FROZEN.sha, and the checksum of its list of pull requests.
