# Build report: the grey that lasted a minute (S-027, build/builder/P-005-grey)

Outcome: Model-Lab's and Personal-Org-Operating-Model's pages are whole in about 8 seconds again on normal signal, where main 15c9e231 (#616) took 64. #616 was on the preview only.

## Not shown, or shown only in part
- **The registered times are still to be taken.** AC1's measure asks for five openings on each project and signal. After the mend there are three each, and Service-Desk and Personal-Org-Operating-Model were not opened on weak signal.
- **S-029 is not covered.** Its paired measure (each file by itself against one joined file) was made before the mend. S-029 must take in the mend, make its joined file again and be measured again.
- **The slowed processor reached only the page, not its worker.** The measure says so on every row, so a real phone's grey may last longer than these figures.
- **No iPhone and no real GitHub.** The openings ran in the test browser, on copies of the real projects, with GitHub's answers delayed as AC1 sets them.
- **Three locked tests were red on 3768463e**, in a run at load 6 to 8.5 beside another desk suite: refuse 20, set 15 and set 16, all limits on time. On the joined code, at load 2 to 3, all three pass. The load is the likely cause. 3768463e itself was not run again on a quiet machine.
- **Known limit: a stop record GitHub never answers.** The phone gives up on that call after 30 seconds, and what else the call asked for is asked for again. Of 30 waiting questions, 18 are known at once and all by the check at 1 minute (without the failure: 29 at once). Of 200, all are known by the check at 6 minutes instead of 4. The list stays grey until the record is had.
- **On Service-Desk's own page the record is read last,** after its first reads, so that a slow answer holds up nothing else there.

## Cause
Every project's ready-made list stays grey until the stop record is read. That record lies on Service-Desk's main, and the desk read it only after Service-Desk's own waiting steps, within Service-Desk's six calls a minute. "Waiting since" (b7905f7d) made those steps use all six, so the record waited for the next minute's check. Model-Lab's own reads were done after about 8 seconds.

Service-Desk's own page escaped, because a page that is filling may make twelve calls.

**The weakness is older than #616.** In the desk test, 1d9bd2bd's code also stays grey for a minute with 45 questions waiting in Service-Desk, though not with 30. After "Waiting since", 30 are enough.

## Proof by commit
One opening each in the browser, normal signal, in seconds. "-" means not looked up.

| Code | Project | Stop record asked for | Grey's end |
|---|---|---|---|
| 1d9bd2bd | Model-Lab | 8.1 | 9.0 |
| b8c1b6e7 (session files, pull requests kept with a set) | Model-Lab | - | 8.2 |
| 37329334 (session files' order) | Model-Lab | 9.5 | 10.9 |
| **b7905f7d ("Waiting since" alone)** | Model-Lab | 63.3 | **64.8** |
| da5e11df | Model-Lab | - | 64.5 |
| a99b2bfd | Model-Lab | - | 63.9 |
| 15c9e231 (main) | Model-Lab | 63.2 | 64.3 |
| 15c9e231 (main) | Personal-Org-Operating-Model | 62.9 | 64.3 |

## Mends
| Commit | What it does |
|---|---|
| 8ce945cf | The stop record goes along in one of Service-Desk's first calls. Where none has room, one call is kept for it. |
| 3768463e | It goes last in the call's page part, where a failed item stops no other read, and in any call with room. Before, a failing record cost Service-Desk a whole call each minute: of 200 questions, 97 were known in the fifth minute instead of all. |
| f95a755b | Tests only: a rate limit answered to the stop record alone, and a record never answered. |

Service-Desk still makes at most six calls a minute, and a record not had never reads as "not stopped". The desk tests in tests/desk/s027-grey.test.mjs open Model-Lab and Personal-Org-Operating-Model, on their own page and by way of home, with 2, 30, 45 and 80 questions waiting in Service-Desk. They were red on main and are green now. The test of a failing record was red on 8ce945cf. The two tests in f95a755b passed at once and needed no mend.

## Times after the mend
3768463e, the locked measure, three openings each, in seconds: the middle, then all three. Load 0.7 to 2.2.

| Signal | Project | Rows | Limit | Grey's end | Limit | Met |
|---|---|---|---|---|---|---|
| normal | Model-Lab | 2.0 (2.0 2.0 2.1) | 3.5 | 7.9 (7.6 7.9 8.1) | 20 | yes |
| normal | Personal-Org-Operating-Model | 2.1 (2.0 2.1 2.3) | 3.5 | 8.0 (7.4 8.0 9.5) | 20 | yes |
| normal | Service-Desk | 2.7 (2.4 2.7 2.9) | 3.5 | 16.8 (15.4 16.8 18.6) | 20 | yes |
| weak | Model-Lab | 6.8 (6.8 6.8 7.2) | 7.5 | 24.4 (24.3 24.4 25.0) | 40 | yes |

## Tests
| What | On | Result |
|---|---|---|
| S-027's twelve locked files | 3768463e | 164 passed, 3 failed (above) |
| The Check author's grey check, d46a2fcc | 3768463e | 6 passed, 0 failed |
| S-027's twelve locked files | fb5163c8, joined with S-027-place | 167 passed, 0 failed |
| The grey check | fb5163c8 | 6 passed, 0 failed |
| Whole desk suite, each file in its own process, two at a time | fb5163c8 | 194 files, 2,418 passed, 0 failed, 4 skipped |
| The grey's desk tests | f95a755b | 7 passed, 0 failed |
| Service-Desk's first-open request count, on a copy of the real project, without a ready-made list | f95a755b and main 15c9e231 | passed on both, the same counts: 142 calls and 1,640 requests |

The suite's four skipped tests need copies of the real projects. One is the request count above. The other three compare the set's maker with the desk's own read, and were not run after the mend.

fb5163c8 holds 3768463e. The two tests in f95a755b came after it and ran on this branch only.

## Why nothing caught it
No check opened another project's page while Service-Desk had enough waiting to use its six calls.
- **s027-limits** counts calls and holds them under a cap. It holds no time for the grey.
- **The other locked files** open small samples whose waiting steps need few calls.
- **The desk suite's fixture** held Service-Desk alone, so no other page depended on it.
- **s027-measure** does open the real projects, but it is run once before a release. It was not run on #616 before the merge.

Either of these would have been red: s027-measure on Model-Lab before #616's merge, or a test that opens another project's page with 30 questions waiting in Service-Desk and holds the grey to the first minute. The second now exists twice, as the desk test here and as the Check author's grey check.
