**S-027 is redone as the ready-made list and the jumps only, and S-028 now holds the cards, bar and panel.** Both are still drafts.
- **Commit:** `ff5c7698` on `build/definer/S-027`, local only.
- **Files:** /tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md (about 4,600 words, down from 6,900) and /tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-028.md (about 2,350).
- **Checks:** `spec_check` status and facts, and `surface_guard` check and diff, all pass.
- **Order:** S-027 merges first; undoing it means undoing S-028 first. S-028 can't freeze until AC2 names the approved glass file and commit; that place is marked.
- **Gap G is closed.** With no usable set, the desk reads as today and says so.

## Each finding's fate
1. **Wrong list stays for good:** fixed. A phone keeps the file's commit, version and run. A small "stop record" on the project's main makes phones drop the list and stops the job.
2. **Grey goes too early:** fixed. It waits for the second part to match, everything newer to be read in, and the stop record to be checked.
3. **Parts from different commits:** fixed. Requests name version and commit; headers carry GitHub's fingerprint and uploader.
4. **Closed between the parts:** fixed. It fetches the second part of the same commit.
5. **Freshness:** fixed. Within 30 minutes until asks-merge starts the job, within 5 after, nine times in ten. Both rest partly on estimates.
6. **60 requests:** fixed. It now uses S-025 AC7's own formula.
7. **Test setting:** fixed. The file is one push behind, and every delay is stated. The weak figures are the tester's choice, from the test's script. The release-file delays are mine.
8. **A stalled file blocks the page:** fixed. Other reads start after 3 seconds in which nothing arrives. Home never waits for the file.
9. **AC10 with no list:** fixed as you directed: the step's own card or sheet at once, then its row.
10. **Parts not independent:** fixed by the split. Until S-028 merges, the round button no longer leads to what waits; home's list, the pill and the tab still do.
11. **Rights by step:** fixed. Two jobs, code pinned to a reviewed commit, no token on disk, never marked latest. GitHub's documentation shows rights set for a workflow or a job. S-027 says the uploader check proves only that some job in the repository, on any branch, put the file up.
12. **Missed frozen texts:** partly right.
    - S-020 J4 is now listed.
    - S-025's J2 and tests (s025-lib.mjs:22, :85, :88) need no change. The file has its own reader, which those runs are never handed, so they now hold the last resort.
    - The Critic missed one: tests/acceptance/S-018/d3-j9-device-log.test.mjs:39 fixes the log's line kinds. It gains "list", and is S-027's only locked-test change.
13. **Wording:** all three fixed, in S-028.
14. **The owner's choices:** the single code file is owner's point 4. What waits is told, not asked.
15. **The glass:** fixed by the split.

The changes to S-025's first open that no longer apply are gone, and so is the last-10-seconds rule. The fix that a kept list draws before the first poll stays.

## What waits on a new phone: the 25 minutes was wrong
I logged each call of the desk's own first read on the stand-in for GitHub, for Service-Desk on current main.
- **What it needs** is in after the first check and 3 of that minute's 6 calls, about 40 requests.
- **Today** it shows only when all 6 calls end, at 112 requests.
- **The other 25 minutes** of reading is not needed for the count.

| Time after the tap (estimated, not measured) | Normal signal | Weak signal |
|---|---|---|
| Today | about 12 s | about 20 s |
| With S-027 AC6 | about 8 s | about 14 s |

AC6 is the cheap way to put it first: show the count as soon as its own records are in. The first step measures it on an iPhone.

## Owner's points
**S-027, all recommended yes:**
1. The job in each project, which comes again as its own change before it runs.
2. asks-merge starting that job.
3. A project's page opens at Now.
4. The desk's code joined into one file at deploy:
   - **Gain:** Service-Desk's rows on weak signal come in about 7 s instead of 9.4.
   - **Rule reversed:** a deploy builds nothing (S-001's "Toolchain and deploy route"; src/tools/build.mjs:7-10).
   - **Cost:** one more pinned tool, changes to S-001 and the deploy workflow, and faults harder to trace.
   - AC1's weak-signal targets: 8 s if yes, 10 s if no, for Service-Desk. The first merge doesn't wait for the answer.

**S-028:** only the redone glass. Told, not asked: home's one line, the bar going when nothing waits, and that the cards are clearer but not shorter (about 234 px against 228).

## Not settled
- **Service-Desk's grey targets** (20 s normal, 60 s weak) are modelled; no test has shown them.
- **A release file read through the desk's server** has never been tried. It is the Builder's first step, and a failure there stops the work.
- **Pinned code has a running cost:** each new version of the list-maker is a workflow change in three repositories, which the owner approves.
- **Wrong dates, writers or built rows** are caught only by the weekly comparison, so one could show for up to a week.
- **For the Critic to test hardest:** the two delays I chose, 3 s of silence before other reads start and 30 s before giving up on the file.

I left other agents' test processes alone; none of mine are running.
