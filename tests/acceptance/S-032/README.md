# S-032 locked checks: the list's file with a small head at its front

*Written by the Check author from specs/S-032.md (the desk's timeline, P-005), frozen 24 December 2026 (L-0180), with its join sheets, before any work exists. S-032 extends S-020, S-025, S-027, S-030 and S-031 and supersedes none. No locked check of theirs changes.*

**The build waits for the trial page on the owner's iPhone.** If the answer is No, the plan goes back to the owner and these checks with it.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-032/` from the repository root: each part in a process of its own, one after the other. One part: `node --test tests/acceptance/S-032/s032-head.test.mjs`. It needs what S-027's need (tests/acceptance/S-027/README.md), and the repository itself must hold the commit 85c101a4, the desk before any of this work (a shallow copy may not). No job runs them: the Builder, the Orchestrator and the Reviewer do.

| File | What it proves | Red on today's desk because | Takes |
| --- | --- | --- | --- |
| s032-head.test.mjs | AC2, AC3, the file: what the head holds, when there is one, the job's own proof; `join-test: S-032/J1` | the maker gives no list a head | 20 s |
| s032-year.test.mjs | AC1's 94 KB and AC2's 200 KB, on the real Service-Desk's list, and on one five times as long | the same | 60 s |
| s032-weekly.test.mjs | AC3, the weekly comparison, by its own script | the same | 10 s |
| s032-front.test.mjs | AC3, AC4: what the page shows with only the head there, and what it may not | no row shows until the whole file is in | 50 s |
| s032-land.test.mjs | AC5; `join-test: S-032/J2`: the whole list landing | the same | 45 s |
| s032-wrong.test.mjs | AC6: a head that may not be drawn, a file that fails behind one, what is kept and logged | the same | 85 s |
| s032-ninety.test.mjs | AC6: the 90 seconds, with a file still arriving, none, no connection, the page hidden | the same | 100 s |
| s032-older.test.mjs | J1, the older desk: a page from before this work reads a file with a head as it reads any other; `join-test: S-032/J1` | nothing: it is a guard | 30 s |

About seven minutes in all, one browser at a time. A red about time on a busy machine is run again alone before it is believed.

**These pass today, and must go on passing:** a set made by a job not moved yet has no head, and that is no difference (weekly); while the head itself is still coming, the reads that say what waits wait for it (front); the whole file at once leaves nothing loading (land); a head cut off half way draws no row (wrong); both of the older desk's.

## Measured, not tested

`node tests/acceptance/S-032/s032-measure.mjs` measures the times of AC1 and AC2. It runs S-027's own measurement, unchanged, with S-033's packed records on the release (it takes three files of tests/acceptance/S-033/ for that, so S-033 must be merged), and reads besides when the whole list is in its place.

- AC1: `S018_CLONES=<folder> node tests/acceptance/S-032/s032-measure.mjs --signal normal,weak --runs 5`
- AC2: the same with `--year --signal weak`: Service-Desk's list five times as long, its head made by the Builder's own function. Only the first rows are judged.
- `S032_PIN=<commit>` measures Service-Desk at that commit, which the clone must hold: AC1 asks for its size at the freeze.

**Run it alone on the machine, and on a copy whose code is joined as the deploy joins it:** `node src/tools/join.mjs --write --tool .github/deploy-tools/node_modules/esbuild` (.github/workflows/desk-deploy.yml), in a copy that is thrown away. Unjoined, the times are the wrong ones: too long.

It prints each opening, whether its rows came from a head, and at the end the medians against AC1's table. It ends with 1 when one is missed. S-027's own table comes before it, with S-027's 8 s for Service-Desk's rows on weak; this plan's 7 s is in the last table. Service-Desk's grey on weak, 60 s, was missed before this work and is question 2's: the last table says so, and it alone does not make the script end with 1.

Before the build, on a joined copy on 24 December 2026, the Orchestrator's run gave Service-Desk's first rows on weak at 9.0 s against S-027's 8. The Check author has only tried the script, once each way and with other work on the machine: those are no figures to judge by.

## What the Builder provides

The spec leaves these open, so the checks fix them:

1. **The one function that makes the head** (J1) is `headOf(list)`, exported by `src/lib/ready-head.js`. It takes the whole list's object, as the file holds it without a head, and gives the head as a plain object, or null. The maker, `src/tools/ready-list.mjs`, takes it from there by that name: the checks put a fault in what it gives back, to see the job's own proof find it. The proof itself must stand outside that function.
2. **Inside the head** each step stands whole, as the list has it. What is worked out from the whole list (how many steps a level holds, the map's height, each lane's row) stands as numbers. All other names in it are the Builder's.
3. **What the maker says** when a list that needs a head goes up without one holds the word "head", printed or written to `GITHUB_STEP_SUMMARY`. The job still ends with 0. Of a list too small for a head it says nothing.
4. **The page's mark.** While only a head is drawn, `[data-k="tl-page"]` carries the attribute `data-head`; with the whole list it doesn't. The script reads the whole list's time from it.
5. **The map's break.** Where the map's line breaks, one element inside `[data-k="tl-branch-map"]` carries `data-map-break`.
6. **The words** "Some steps here are still loading…" and "Some steps here haven't loaded.", as the plan has them; "still loading" for the rest of a plan, of the AI sessions, of a project in the bell and at home, and in the line that names a step.

The rest is read from what the page has today: `[data-k="tl-list"]`, `[data-event]`, `.is-centre`, the phase pill and its rows (`.tl-pill.phase`, `.tl-menu-row`), a button whose label starts with "Filter", and what is kept under `desk-tl-last-look-v2`.

## How the words are read

- **KB** are 1,000 bytes. The checks stay clear of the 150: a list of 125 to 146 KB has no head, one of 154 to 180 has.
- **"As sent"** for the head: what must have come of the gzipped file before its first line can be read whole.
- **"The newest 300 steps"** counts every step, folded ones too: the plan's own 58 KB is 300 of those, and 300 rows with all that is folded into them came to 182 KB on Service-Desk. The steps may be counted by their own times or row by row; only what both ways take is asked for.
- **"The steps folded into a row"** are those a merge brought, and those whose number stands under the row's own ("3.1.328.1").
- **Rows of one second** may stand either way round, at a stretch's edge as elsewhere.
- **"Compares every row, fold, number and lane":** one fault at a time is put in a row's words, a row's number, a row and a folded step gone, and every fact one too high at once.
- **AC1's 94 KB** is held on Service-Desk at S-027's freeze, 22 December 2026, the newest the clones hold: 8,002 steps with its pull requests, 797 KB. The plan's own freeze is two days later.
- **AC2's "five times as long"** is that list laid end to end five times, 40,005 steps, with its milestones, sprints, plans and sessions multiplied too, and ten old steps far apart made to wait. The function is asked for its head directly, since the maker takes over three minutes on such a history.
- **"Today's slow reading"** is known by its line on the page and by its asking GitHub for the records' own histories, one by one, as S-027's checks know it.
- **A plan opened to be read** is `#/t/p/<repo>/r/<its file>`. With only the head it shows section 3, which the head holds, and "still loading".
- **"What lies ahead: all there"** is that its words are the same before and after the whole list lands.

## What no check holds

- The mark on the map of an older step that waits: no sample has one that stands in a milestone. The ten marks on each side are held in the head's data alone.
- The lanes' looks, the slide of the map and the feel of the landing on a real iPhone. All of this runs in Chromium at the iPhone's width.
- The times: the script above, run by hand.
- A head larger than 200 KB on the real list: only a made list reaches it.

## To be looked at again once S-031 is built

S-031's page was not there when these were written. Once it is, run all of S-032's again, and look at these by hand or with a check of the next plan:

- the greyed map from a head with S-031's lanes, its marks and its filter button, which must not show while only a head is there;
- the "still loading" line inside a milestone's card;
- the phase pill while the page is greyed;
- S-030's and S-031's own checks of the greyed map, and S-027's of a refused list, on a list with a head.

## The proof

`S032_DESK=right` puts the Check author's own head behind today's maker (s032-standin-*.mjs) and passes every check. `S032_DESK=<fault>` is the same with one fault. Never set in a normal run. s032-older has no such proof: its page is a real one, and it is skipped there. Each fault was run on 24 December 2026:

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
| `silent-gap`, `silent-fold`, `false-gap` | no line where steps are missing; none inside a fold; one where none are | front: the rows and lines |
| `part-count`, `short-map`, `map-nobreak`, `lane-off`, `filter` | counts, the map's height, its break, a lane, or the filter from the head alone | front: the rows and lines |
| `no-head` | the page waits for the whole list, as today's does | every check of a head, but the guards |
| `offline-words` | with no connection it still says "loading" | front: no connection |
| `ungreys` | the head's rows are not greyed | nearly all of front |
| `lost`, `unnamed`, `lands-now` | a jump to an older step: "not found"; no name; it stays at Now | front: the jump |
| `no-card`, `grabs`, `pill-dead` | the waiting step's card is missing; the page is pulled back; the pill goes nowhere | front: the card; the scroll and the tap; the pill |
| `sessions-whole`, `plan-whole`, `no-ahead` | nothing said of the rest; what lies ahead is missing | front: the sessions; the plan |
| `bell-counts`, `home-counts`, `marks-all` | counts from a head; Mark as seen takes it in | front: the bell |
| `reads-wait`, `reads-first` | the reads that say what waits start too late, too soon | front: those reads |
| `two-draws`, `jumps-land`, `shuts`, `map-slips` | the landing draws twice, moves the row, shuts the fold, moves the map | land: the first two |
| `shuts-sheet` | the open sheet closes | land: the sheet |
| `head-names` | the head's names are not held against the server's | wrong: the names |
| `stop-blind` | a stop record is passed over | wrong: both stops |
| `keeps-bad` | the rows of a file that fails stay | wrong: the fingerprint, the broken file |
| `stall-blank`, `no-reason` | a stall takes the rows; says nothing | wrong: the stalled rest |
| `newest-lost` | the set is gone, and the newest is not taken | wrong: the set gone |
| `keeps-head`, `log-whole` | a head is kept; the log has the whole list's time | wrong: the last two |
| `sixty`, `no-limit`, `limit-offline`, `limit-hidden` | 60 seconds; none; it stops with no connection; it runs while hidden | ninety: the limit, and each its own |
| `early-reading`, `gives-up`, `again` | the slow reading starts with the head there; the file is let go; the head is drawn twice | ninety: the first; the first, second and last; the second |
