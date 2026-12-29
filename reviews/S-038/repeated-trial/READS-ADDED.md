# The reads S-035 and S-036 add to the reader

First step 1's second half (specs/S-038.md). It goes on from reviews/S-038/first-step-2/READS.md. Lines are those of f7944b7c. Found by reading the changes to src/lib since 5cb63e43, and proved by the door: a read without a key stops the reader.

## Added by S-036
| Where | What it reads | Key |
|---|---|---|
| eventreader.js:119-124, rollTipsIntoBranches | every open branch's own commits, to find the nearest that holds a commit | **`bc <sha>`** |
| events.js:280, openedAt | a pull request's commits, and its branch's own, for the one it was opened at | `p`, `b <branch>`, `m` |
| events.js:104, 261, mergeOutcome | a merge's own words, else its pull request's | `m`, `pm` |
| recordevents.js:378, 435 | the commit that froze a spec, as the job names it | `*`, on the spec's own steps; **`rx <sha>`** for the commit |
| recordevents.js:409 | the word a spec's or experiment's file held as main got it | **`fw <path>`** |
| recordevents.js:334-340, frozenBy; :437 | which of two commits came first on main's line | `a`, `in` |
| recordevents.js:445-446 | the research memo a library fact names, and its step | `f <memo>` |
| recordevents.js:672, 690 | the role a verdict file's name gives | none: the path alone |
| reviewrounds.js:181, outcomeAt | the commit that added a review file, for the day of its form | `a <path>` |
| reviewrounds.js:383-406, roundsSince | every review file with an exact verdict line, and when main got it | `f`, `a`, `in` |
| the same, `told` | whether another file already holds the same words | **`vw <words>`** |
| :410 | the final verdicts of the folder, for the row it is folded into | `f`, one for each of the five names |
| the same | whether an earlier rule already made a step of the file | the notes of that rule, taken over |
| sessionevents.js:131, 202, lastWork | a session's commits, on main and on branches, for its last work | `s <session>` |
| sessionevents.js:144-150 | a session's starts and ends | `s <session>` |

## Added by S-035
None. Its cards draw on a row's own step and the ones folded in it.

## Gone with S-036
Whether the page keeps a pull request, asked under `p <number>`: the list carries every one.

## Not a read of the reader's
Checks and deploys: a file of their own, placed on finished rows (tl-checks.js `placeChecks`).
