# S-038, first step 2: what the throwaway trial gave

27 December 2026. Not product code. The rule is RULE-38.md, frozen before the first run and not changed since.

**All cases were run later, only to list the faults: LISTING-RUN.md. No pass comes of that.**

**Outcome: the rule fails.** It passed every bound on real history. Of the made-up cases, the 46th that ran confirmed a step wrongly, and the run stopped there, as CASES-38.md says.

## 1. Real history: passed (results/trial.jsonl)
| Bound | Result |
|---|---|
| No step confirmed wrongly | 0, at 1144 and 1151 and in the reported runs |
| Half confirmed on 24 December | 97.2% at 1144, 95.0% at 1151 |
| Notes and marks: 90 KB, 200 at five times | 21.3 and 23.6 KB; 34.1 and 25.4 |
| "Everything" on at most 1 step in 20 | 30 of 1571, 0 of 2168, 23 of 1164, 29 of 1381 |

## 2. Made-up cases: stopped at the first wrong step (results/cases.jsonl, STOP.jsonl)
- **Where:** Service-Desk, point 237, case "merge: an old commit of main merged again by a pull request".
- **Wrong:** one step, pull request 75, the newer one the case makes. Its who, session and links are otherwise in the whole reading.
- **Why, by reading:** the whole reading takes who made the pull request from the merge's second parent, an old commit. The phone doesn't hold that commit, so it draws the row without it. No note says that commit was looked for: READS.md, row 44, has only `p` and `br`, and `br` lists the commits here. So every answer the phone knows of is here, and the row loses its grey.
- **RULE-3 had a guard for it** ("a parent commit is not here"). RULE-38 left it out, as one the notes would replace. In S-037 the same case went wrong without a guard at all 19 points it ran at.

**Before the stop,** 79 rows at this one point: 45 cases ran right, 34 had nothing of their kind there.
- 37,290 of 40,346 steps confirmed, none wrong. Three of the 45 were all grey.
- Six of the 45 went wrong with every guard off, the same six as in S-037 at this point, and with only the notes ignored. The other 39 went wrong neither way here, so they prove nothing yet.
- Left out one at a time: `session` broke five of the six, `commit` the sixth. Files, spec, pull request and branch broke none, but most cases that need them never ran.

## 3. Not run
The other 19 points, the 25 cases with a list of their own (12 of them S-038's), all in one push, the window's edge, the three cases put last, and the read-back. So nothing is shown of them.

**A second fault, by reading only** (CASES-38.md, part 5): a branch known by a recent pull request and put back at an old commit. The code doesn't mark the branch's own name as not here.

## 4. What broke
The first start broke before any result: git refused my bare folder. I made it an ordinary one; no script and no checksum changed.

## 5. The files
`rl` and `lib` are given as differences from reviews/S-037/first-step-2, where cases.mjs and cases2.mjs stand unchanged. blocks38.mjs and packed38.mjs are made by makeblocks.py. The reader's copy is Service-Desk 5cb63e43 changed by instrument.py, with notes.js added. The third project's cases never ran, and nothing of it is here.
