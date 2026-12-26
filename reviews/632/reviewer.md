Verdict: PASS
Outcome: #632 can go ahead at 18a3c675. The timeline says "Spec review" only for a review of a plan and "Review" for every other review. Your lists stay the same, and the question on accepting M7 now passes its check.

**Reviewed:** #632 at 18a3c675 against main 3d4c7f4f, for the owner's "A" (L-0223). This is my third look. The first two are kept as reviews/632/_reviewer-round1.md (at 0ace57b8) and reviews/632/_reviewer-round2.md (at 90fedbfb).

**Must fix:** none.

## This look

Since 90fedbfb, one line of the M7 question changed and two reviews were filed. No code or test changed, so the results from 90fedbfb below still stand.

- **The one thing I held it for is mended.** The question said some outcomes say "not recorded", two words the question check refuses. It now reads "some outcomes show as missing though the record has one" (questions/P-005-m7-accept.md:29). That is true, and agrees with L-0159 and L-0169.
- `governance_checks.py all` passes at 18a3c675. The scope check passes over all 14 commits.
- The Design reviewer's PASS on 90fedbfb is filed. It covers the final wording, since no page code changed after it.

## My earlier points

| Point | Now |
|---|---|
| The M7 question left out known gaps | Answered. They are named, and each agrees with its ledger entry (L-0123, L-0159, L-0160, L-0162, L-0169). |
| It said the wrong name was mended while one was left | Answered. Model-Lab's reviews/Q-018-rules/_critic-verbatim.md now says "Spec review". |
| The line for a step still loading often used the other name | Answered. It differs for 35 of 319 spec reviews, down from 274. All 35 say "Review" until loaded; none errs the other way. A test covers it. |
| The line on a review's sheet was untrue of Triage's returns | Answered. "One look at a piece of work, as recorded." is true of them too. |

## What I ran at 90fedbfb

| Check | Result |
|---|---|
| Ready-made lists, main against this, three projects | Byte for byte the same, with their first parts and records |
| Names of all 1,015 reviews | 319 "Spec review", 696 "Review"; no other kind of step changed its word |
| My draw of 60 (24 "Spec review", 36 "Review") | 0 wrong |
| A search for each kind of mistake over all 1,015 | None found |
| tests/desk, whole | 2,638 tests: 2,634 pass, 4 skipped, 0 fail |
| Locked tests that need no browser: S-027 job and server, S-028 at work, S-029 join, S-032 front, head and land, S-034 list, notice, ready, since and weekly | 130 of 130 |
| S-020 words and fifth-project tests | 5 pass and 5 fail, the same ones on main |
| Joined desk file, made again | Same as the one in the change |
| Breaking the code nine ways, in a copy | Tests went red each time |

## The pull request's text

It opens with "What this means for you", and its numbers are right: 2 of 20, one of 14, 696 of 1,015. It says plainly that the accuracy check still missed its target.

## Notes, nothing to do now

- **N1.** The 35 steps that may say "Review" while loading are 28 log lines, six files named only for the Critic's round, and the Model-Lab one. Their address alone can't show what they reviewed.
- **N2.** The accuracy check's draw depends on this code, so the same seed now draws another 20 steps. The recorded sample of 2 wrong in 20 stands. A new run must not be read as the old sample mended.

## Not checked

- GitHub had no check results for 18a3c675 when I looked. At 90fedbfb its build, tests and pull request text passed. Governance was red only for the phrase now mended and the two verdict files then missing. It should turn green once this review is filed; wait for that before merging.
- No browser and no iPhone; the look is the Design reviewer's.
- The locked tests that need a browser, and those of S-023 to S-025. S-018 gave the same results as main at 0ace57b8 and was not run again.

## Open questions

None.
