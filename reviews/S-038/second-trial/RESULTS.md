# S-038, first step 2: what the second trial gave (RULE-40, second run)

27 December 2026. Not product code. Everything was frozen before the run and hasn't changed since.

**Outcome: passed. No step was confirmed wrongly, every bound held, and the log ends with "whole".** It ran from the start in one go, 1 hour 55 minutes, one Node process at nice 19.

**The stopped run stays on record as stopped, not passed.** Its account stands on its own, and nothing of it counts here.

## 1. Real history (results/trial.jsonl)
| Bound | Result |
|---|---|
| No step confirmed wrongly | 0, at 1144 and 1151 and in the reported runs |
| Half confirmed on 24 December | 97.2% at 1144 (1,150 of 1,183), 95.0% at 1151 (1,367 of 1,439) |
| Notes and marks: 90,000 bytes; 200,000 at five times | 34,776 and 26,074; 103,392 and 34,042 |
| The same with five times the old answers | 103,389 and 34,621 |
| "Everything" on at most 1 step in 20 | 30 of 1,571, 0 of 2,168, 23 of 1,164, 29 of 1,381 |
| The list word for word; no old key told by nothing | Everywhere it was checked |
| The read-back loses nothing, same results | Yes, at 1144 and 1151 |

- Sizes are at 1158 and 417, in that order. The new records were 1.28 and 0.90 MB for 14 days, session files counted.
- **1144 and 1151 prove little of the notes:** nothing goes wrong there even with every guard off.
- These numbers are the stopped run's to the byte, as they should be: only cases changed.

| Reported only | Confirmed | Wrong without guards | Wrong with the notes ignored |
|---|---|---|---|
| 337, 1 push | 92.1% | 4 | 4 |
| 337, 5 pushes | 90.5% | 18 | 18 |
| 357, 1 push | 91.1% | 0 | 0 |
| 357, 5 pushes | 0%: a record over 800 KB changed, all grey | 0 | 0 |
| 1127, 1 push | 93.4% | 0 | 0 |
| 1127, 5 pushes | 73.4% | 5 | 0 |

## 2. The made-up cases
| | |
|---|---|
| **Cases that bite and are never wrong** | **84 of 130** |
| **Results that bite** | **1,085 of 2,211** |
| Ran and never bit, not counted as passed | 46, named in part 4 |
| Never made | none |
| Confirmed wrongly | 0 of 1,284,505 steps confirmed, 1,556,354 in all |
| All grey by a guard | 172 results: 153 for a record over 800 KB, 19 for a revert |
| Nothing of their kind at that point | 370 |

- **By project,** results that bite: Service-Desk 586 of 1,181, Model-Lab 256 of 539, the third project 242 of 490, the made-up one 1 of 1.
- **Every case made for a key bites wherever it ran, with one exception.** `br` never bites in the third project (0 of 5): that reader makes merged pull requests up from their merges.
- **The case that stopped the first run** now ran at all its points with nothing wrong.

**What no case shows to be needed:**
- **Guards 1 to 4,** each left out alone, let nothing go wrong. Only guard 5 (the freeze) does, in 40 results.
- **Seven keys** left out alone, likewise: `l`, `rx`, `ph`, `bh`, `in`, `be`, `has`.
- They passed by never being needed, which isn't proof that they work.

**12 cases bite only with every guard off,** and not with the notes ignored. So they test the guards, not the notes:
- an old spec moved to another piece and milestone
- an old spec frozen today
- an old spec frozen, its day not given
- a review file that gains a round
- size: S-001 changed
- size: S-001 changed, header too, with steps that name it
- size: one commit touches S-001 and other records
- card: a ruled card's own file changed to name another ruling
- all of them in one push after another
- all of them but those that grey everything
- third 1c: an old spec frozen on a day still to come, changed and changed back
- new 3b: an old commit, put on another branch by a squash and long on main through it, is given as a pull request merged now

## 3. S-037's 63 cases
**61 went wrong again without the guards. 2 didn't:**
- **"a branch rewritten, one deleted, new ones at an old and a new commit".** It went wrong at one point then, Model-Lab 129, over which branch one commit is folded into. It ran at all 20 points. Both readings now fold that commit into the same branch step, even without guards (look42.mjs).
- **"spec: a recent verdict's pull request, merged since with commits naming an old spec".** It went wrong at one point then, in the third project, the only place it can be made. That project's reader now makes a merged pull request up from its merge, as the product does. So the commits the case names it by are never read as the pull request's (look41.mjs).

**These went wrong at fewer points than then:**
- opener: a pull request closed unmerged that names an old session 12 of 15
- opener: a pull request merged by squash that names an old session 12 of 15
- opener: a branch new since at an old commit no record here holds, made by the session a pull request names 15 of 20
- branch: the same, its pull request closed since 15 of 20
- branch: the branch of a recent merged pull request put back at an older commit 15 of 20
- all of them in one push after another 19 of 20
- all of them but those that grey everything 19 of 20
- the edge: cut exactly at a commit 14 of 17
- the edge: cut just after it 14 of 17
- third 4: a branch not here, of the session a pull request's opener is told by 15 of 20
- third 5: a merge whose pull request loses all its words, its spec too large to be here 15 of 20
- a verdict on an old pull request with no folder yet 2 of 3

Why, as far as I looked:
- The "opener" and "branch" cases, "third 4" and "third 5" are missing only in the third project, whose merged pull requests are now made up.
- The two edge cases are missing at Service-Desk 237 and Model-Lab 100 and 129. At 237 the step goes wrong after a push that does nothing too, so it isn't the case's doing. For the Model-Lab ones I haven't found the reason.
- The two "all of them" cases, at the third project's 8, and "no folder yet", at its 24: I haven't found the reason.

## 4. The 46 cases that ran and never bit
Nothing went wrong, but nothing would have without the rule either. The number is of points.
- a revert of an old commit: 19
- a revert of a recent commit: 20
- an old verdict changed: 19
- an old verdict deleted: 19
- an old spec deleted: 16
- an old ruling changed: 14
- a commit that names the spec left out for its size: 9
- an old card ruled today, its ruling absent before: 9
- a ruling by proxy: 20
- a deleted file added again: 20
- an old file deleted long ago added again: 18
- a ledger entry put in the middle: 20
- a ledger entry about last week, at the end: 20
- a long branch of old commits merged today: 20
- a long branch merged inside a build branch, by hand: 20
- a pull request opened, merged, closed and renamed since: 20
- an old merged pull request renamed: 20
- an old closed pull request opened again: 9
- a branch rewritten, one deleted, new ones at an old and a new commit: 20
- a new month's dispatch log: 10
- a new piece of research on an old question: 14
- the plan's milestones changed: 10
- a recent spec moved to another milestone: 12
- a second spec file with an old one's number: 20
- opener: words of recent pull requests changed to name an old session: 17
- session: the lines of a recent session name an old one's work: 19
- spec: a recent verdict's pull request, merged since with commits naming an old spec: 1
- card and research told by an older log: 3
- gate: a view of the case an older graduation ruling names: 2
- who decided: the operating model's version and the ledger change: 20
- size: a new record over 800 KB: 20
- size: a record over 800 KB changed: 9
- log: a line dated long ago: 10
- sprint: a plan names an old pull request as a sprint: 9
- an experiment’s check in a folder of its id, the experiment changed: 13
- size: a new record over 800 KB, with steps that name it: 20
- branch: a new pull request from a branch at an old commit of main: 19
- days: a new branch with commits far older than the days here, merged today: 20
- sessions: a session of these days whose handover is written since, and one whose lines grow: 20
- new 2a: a handover on record, and its session's end line lands later, with its times and snapshot: 20
- new 3a: a pull request merged into another branch than main, and that branch merged to main later: 20
- new 4: a merge takes a commit out of a branch's fold: 20
- new 5a: a branch deleted and one rewritten, their commits held by nothing else: 20
- new 7a: a round names a spec no file was here for, and the spec arrives: 20
- new 8: a session at work passes 24 hours between the list and the opening: 20
- the clock: a line of the log dated ahead, in the month of a step then an hour old: 20

## 5. What changed for this run
- **The rule, the door and the reader didn't.** Their checksums are the stopped run's (FROZEN.sha). CHANGES.diff has every change.
- **The fault behind the stop:** a case gave one open pull request two texts. Words now come from the body in every case, by one function.
- **Building every case found three more things GitHub can't give:** closed before it was opened, open with no head commit, another opening day once merged. All were mended before the freeze.
- **A new check stops the run** for any input GitHub couldn't give. It never did.
- **Before the freeze every case was built at all 20 points:** 2,211 made, none impossible (results/inputs.txt). No step was judged.
- **Counted, not mended:** in 473 of them an open pull request's branch is missing from the list or stands at another commit. Both readings get the same, so it can't set them apart.

## 6. What this doesn't show
- **The points and cases aren't fresh.** The first trial judged 1144, 1151, all 20 case points and 112 of the cases before the rule was changed. The stopped run judged the real-history points, 237 and 35 cases at 334.
- What RULE-40.md's part 6 names, the time on a phone among it.
- One pass over a made-up case shows that case only.

## 7. The files
- `rule*.mjs`, `engine.mjs`, `run40.mjs`, `inputs.mjs`, `lib.mjs`, `rl.mjs`, `cases4.mjs`, `door.js`, `filing.js`, `sum40.py`: as frozen. `reader.diff` is against Service-Desk 5cb63e43.
- `cases.mjs.diff` and `cases2.mjs.diff` are against reviews/S-037/first-step-2, `cases3.mjs.diff` against the first S-038 trial's.
- `wrap40.py`, `look41.mjs` and `look42.mjs` came after a freeze. The two looks judge nothing that counts and save nothing.
- `results/cases.tsv` has every result but the third project's. Of that project there are only counts, its repository's name in lib.mjs and FROZEN.sha, and the checksum of its list of pull requests.
