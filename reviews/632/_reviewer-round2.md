Verdict: FAIL
Outcome: The mend itself is right and all four of my earlier points are answered. One new phrase in the M7 question breaks a repository check, so #632 can't merge yet. Changing that phrase clears it.

**Reviewed:** #632 at 90fedbfb against main 3d4c7f4f. This is my second look. The first was at 0ace57b8 and is kept as reviews/632/_reviewer-round1.md.
**What #632 does:** the timeline says "Spec review" only for a review of a plan, and "Review" for every other review (L-0223). It also brings the updated question on accepting M7.

## Must fix

**F1. The M7 question breaks the question check (questions/P-005-m7-accept.md, Context, the "Smaller known faults" line).**
- The line says some outcomes say "not recorded". `governance_checks.py all` refuses those two words anywhere in a question's Context (governance/checks/governance_checks.py:384).
- GitHub's governance check is red for this at 90fedbfb. That comes on top of the two missing verdict files, which are expected until the reviews are filed. I get the same failure here.
- It is new since my first look: the check passes at 0ace57b8. The line came in with d35feb75, which answered my own point about gaps left out.
- **Mend:** "some outcomes show as missing though the record has one". With only that change, in a copy, the check passes.

A commit that changes only this phrase needs no new look at the code. I would check the line and that `governance_checks.py all` is green.

## My four points from the first look

| Point | Now |
|---|---|
| The question left out known gaps | Answered. Library facts, single commits on unmerged branches, home's two-week strip, frozen dates, outcomes and reopened sessions are named. Each agrees with its ledger entry (L-0123, L-0159, L-0160, L-0162, L-0169). |
| It said the wrong name was mended while one was left | Answered. Model-Lab's reviews/Q-018-rules/_critic-verbatim.md now says "Spec review". |
| The line for a step still loading often used the other name | Answered. It differs for 35 of 319 spec reviews, down from 274. All 35 say "Review" until loaded; none errs the other way. A test now covers it. |
| The line on a review's sheet was untrue of Triage's returns | Answered. "One look at a piece of work, as recorded." is true of Triage's returns, card readings and verdicts alike. |

## What I ran

| Check | Result |
|---|---|
| Ready-made lists, main against this, three projects | Byte for byte the same, with their first parts and records |
| Names of all 1,015 reviews | 319 "Spec review", 696 "Review"; no other kind of step changed its word |
| Same draw as last time (24 "Spec review", 36 "Review") | 0 wrong of 60 |
| A search for each mistake over all 1,015 | None found: 7 spec reviews whose file isn't named for a plan, and 20 reviews that mention a plan or spec |
| tests/desk, whole | 2,638 tests: 2,634 pass, 4 skipped, 0 fail |
| Locked tests that need no browser: S-027 job and server, S-028 at work, S-029 join, S-032 front, head and land, S-034 list, notice, ready, since and weekly | 130 of 130 |
| S-020 words and fifth-project tests | 5 pass and 5 fail, the same ones on main |
| Joined desk file, made again | Same as the one in the change |
| Page code and its public copy | No difference |
| Scope of the Builder's new commit | OK |
| GitHub at 90fedbfb | Build, pull request text and the tests pass; governance is red (F1 and the two missing verdict files) |

**Break tests.** I broke the code nine ways in a copy, and tests went red each time: the address rule, the title rule, a record's own heading, a build's title, a plan's round in another record, a confirmation, a round's address, every review called a spec review, and the sheet's line. In my first look the loading line was not caught; now it is.

## The pull request's text

It opens with "What this means for you", and its numbers are right: 2 of 20, one of 14, 696 of 1,015. "A few reviews of a plan" is 35 of 319, about one in nine. That is fair for a line shown only for a moment.

## Notes, nothing to do now

- **N1.** The 35 are 28 log lines, six files named only for the Critic's round, and the Model-Lab one. Their address alone can't show what they reviewed.
- **N2.** The accuracy check's draw depends on this code, so the same seed now draws another 20 steps. The recorded sample of 2 wrong in 20 stands. A new run must not be read as the old sample mended.

## Not checked

- No browser and no iPhone; the look is the Design reviewer's.
- The locked tests that need a browser, and those of S-018 and S-023 to S-025, in this round. S-018 gave the same results as main in my first look.
- The Design reviewer's pass was at 0ace57b8. The sheet's line and the loading line changed after it, so that review should say whether it still holds at the new head.

## Open questions

None for the owner.
