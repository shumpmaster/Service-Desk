# S-032 locked checks: the list's file with a small head at its front

*Written by the Check author from specs/S-032.md (the desk's timeline, P-005), frozen 24 December 2026 (L-0180), with its join sheets, before any work exists. S-032 extends S-020, S-025, S-027, S-030 and S-031 and supersedes none. No locked check of theirs changes.*

**The build waits for the trial page on the owner's iPhone.** If the answer is No, the plan goes back to the owner and these checks with it.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-032/` from the repository root: each part in a process of its own, one after the other. One part: `node --test tests/acceptance/S-032/s032-head.test.mjs`. It needs what S-027's need (tests/acceptance/S-027/README.md), and a clone whose history holds 85c101a4, the desk before any of this work. No job runs them: the Builder, the Orchestrator and the Reviewer do.

| File | What it proves | Red on today's desk because | Takes |
| --- | --- | --- | --- |
| s032-head.test.mjs | AC2, AC3, the file: what the head holds, when there is one, the job's own proof; `join-test: S-032/J1` | the maker gives no list a head | 15 s |
| s032-year.test.mjs | AC1's 94 KB and AC2's 200 KB, on the real Service-Desk's list, and on one five times as long | the same | 12 s |
| s032-weekly.test.mjs | AC3, the weekly comparison, by its own script | the same | 8 s |
| s032-front.test.mjs | AC3, AC4: what the page shows with only the head there, and what it may not | no row shows until the whole file is in | 40 s |
| s032-land.test.mjs | AC5; `join-test: S-032/J2`: the whole list landing | the same | 40 s |
| s032-wrong.test.mjs | AC6: a head that may not be drawn, a file that fails behind one, what is kept and logged | the same | 65 s |
| s032-ninety.test.mjs | AC6: the 90 seconds, with a file still arriving, none, no connection, the page hidden | the same | 95 s |

**Not finished.** Still to come: a measuring script for AC1's and AC2's times; the older desk reading a file with a head; a plan opened to be read; the list of what must be looked at again on S-031's page; and the proof's faults `gives-up`, `early-reading`, `again` and `newest-lost`, and a full run of s032-wrong and s032-ninety on today's desk.

**It passes today, and must go on passing:** a set made by a job not moved yet has no head, and that is no difference (weekly).

## What the Builder provides

The spec leaves these open, so the checks fix them:

1. **The one function that makes the head** (J1) is `headOf(list)`, exported by `src/lib/ready-head.js`. It takes the whole list's object, as the file holds it without a head, and gives the head as a plain object, or null. The maker, `src/tools/ready-list.mjs`, takes it from there by that name: the checks put a fault in what it gives back, to see the job's own proof find it. The proof itself must stand outside that function.
2. **Inside the head** each step stands whole, as the list has it. What is worked out from the whole list (how many steps a level holds, the map's height, each lane's row) stands as numbers. All other names in it are the Builder's.
3. **What the maker says** when a list that needs a head goes up without one holds the word "head", printed or written to `GITHUB_STEP_SUMMARY`. The job still ends with 0. Of a list too small for a head it says nothing.

## How the words are read

- **KB** are 1,000 bytes. The checks stay clear of the 150: a list of 125 to 146 KB has no head, one of 154 to 180 has.
- **"As sent"** for the head: what must have come of the gzipped file before its first line can be read whole.
- **"The newest 300 steps"** counts every step, folded ones too: the plan's own 58 KB is 300 of those, and 300 rows with all that is folded into them came to 182 KB on Service-Desk. The steps may be counted by their own times or row by row; only what both ways take is asked for.
- **"The steps folded into a row"** are those a merge brought, and those whose number stands under the row's own ("3.1.328.1").
- **Rows of one second** may stand either way round, at a stretch's edge as elsewhere.
- **"Compares every row, fold, number and lane":** one fault at a time is put in a row's words, a row's number, a row and a folded step gone, and every fact one too high at once.
- **AC1's 94 KB** is held on Service-Desk at S-027's freeze, 22 December 2026, the newest the clones hold: 8,002 steps with its pull requests, 797 KB. The plan's own freeze is two days later.
- **AC2's "five times as long"** is that list laid end to end five times, 40,010 steps, with its milestones, sprints, plans and sessions multiplied too, and ten old steps far apart made to wait. The function is asked for its head directly, since the maker takes over three minutes on such a history.

## The proof

`S032_DESK=right` puts the Check author's own head behind today's maker (s032-standin-*.mjs) and passes every check. `S032_DESK=<fault>` is the same with one fault. Never set in a normal run. Each was run on 24 December 2026:

| Fault | What is wrong | Fails |
| --- | --- | --- |
| `nine` | nine rows on each side of a waiting step | the rows round it, also at five times the length |
| `no-waits` | nothing older is taken along | the rows round it, and what depends on them |
| `no-folded` | a row comes without its folded steps | every check that asks for them |
| `two-hundred` | the newest 200 steps | the three that ask for 300 |
| `retold` | a step in other words | every check that holds steps against the list |
| `always`, `at-120` | every list gets a head; one of 120 KB does | the 150 KB |
| `too-big`, `no-fewer` | nothing holds it under 200 KB; it gives up at 300 | the 200 KB; the fewer steps |
| `unproven`, `false-count`, `false-lane` | the job doesn't compare; a count or a lane is wrong and goes up | the job's own proof, each fault |
| `quiet`, `dies` | it leaves the head out and says nothing; it ends the job | the same, and the head too large |
| `against` | the maker's comparison passes over the head | that comparison |
| `cut-rest`, `no-break`, `late-names`, `two-breaks` | the file's form | the first three |
| `wk-blind` | the weekly check never sees what is wrong | the three that must be found |
