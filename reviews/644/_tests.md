# What was run on S-038's finished code

The page's code is 13486e56. What decides which steps are checked early (newest.js, tl-tree.js, drawn.js) is byte for byte that of 253c7d48, so runs on 253c7d48 and 4ecf48eb (the same code, with the trial's stand-in put right) count for it. Figures for the third project are counts only.

## Is a step ever checked wrongly?

| Run | On | Result |
|---|---|---|
| The four sets, 237 moments | 253c7d48 | 292,467 steps confirmed, **0 wrong**; all eight bounds hold (reviews/S-038/_sets-31-december.md) |
| Model-Lab, 194 moments | 253c7d48 | 234,197 confirmed, **0 wrong** |
| The third project, 124 moments | 253c7d48 | 48,286 confirmed, **0 wrong** |
| The 147 changes at 20 real moments | 4ecf48eb | **0 wrong**; the list of what must bite was red at 32 places, see below |
| The 147 changes again, whole, 77 minutes | ed90b89b (src of 13486e56) | 1,568,191 steps confirmed, **0 wrong**; 3 tests passed, none failed. Judged then by the list's first new measure; the exact one (L-0311) came after and has judged this run's kept figures only: green |
| Random sessions, each with the whole list and two heads (the Builder's), seeds 77 and 101 to 104 | 13486e56 | 690 sessions, **0 wrong**; without the rule every seed goes wrong. A thin test: only 88 rows of those sessions are confirmed at all |
| 17 pushes ahead, Service-Desk, 116 moments | 13486e56 | with the next row 275,472, **0 wrong**; 12 of the 116 stay all grey, where nothing can go wrong |
| 50 pushes ahead, Service-Desk, 103 moments | 13486e56 | **0 wrong**; 19 of the 103 stay all grey |
| Every push since: Service-Desk from push 1150 to main 7ecd6fdf, 32 moments, 1 and 5 ahead | 13486e56 | 50,175 confirmed, **0 wrong**; 6 of the 32 stay all grey, as a record over 800 KB changed |
| Every moment of Model-Lab from push 31, to main f5a43069 | 13486e56 | 194 moments, 234,197 confirmed, **0 wrong**; none all grey |
| Every moment of the third project from push 5, 130 moments | 13486e56 | 50,453 confirmed, **0 wrong** |
| 24 December's two moments | 253c7d48 | 99.2 and 96.5% confirmed, at least 50 asked |

## The locked checks

| Files | On | Result |
|---|---|---|
| s038-meet, five times | 13486e56 | 4 of 4 each time |
| 24 files that open a step or draw the page (S-028, S-031, S-032, S-035, S-036, S-038, S-049, S-055, S-056) | 13486e56 | all green |
| The rest of S-038's files: newer 79, number 14, again 3, lists 2, part 3, open 3, early-cases 6, apart 10, lost 6, turns 25, maker 20, job 21 (the red end too), packing 9, weekly 9, rename 9, judge 8, year 7, server 8; s053-worker 7; s033d-size 4; s036-weekly 1; s027-job 9 | 13486e56 | all green, run by the Reviewer |
| s038-agree 28, mended, see below | 13486e56 | 28 of 28, run by its maker and by the Reviewer |
| s038-branches 9, with the private project's list of branches | 13486e56 | 9 of 9 |
| 41 more files: those that S-038's and S-053's plans name from S-027, S-029, S-032, S-033, S-036 and S-037, s038-putright 18 and s020-sheets 60 | 13486e56 | all green |
| s038-real | 13486e56 | 14 of 14 |
| s038-meet | 253c7d48 | 2 of 4: an opened step said "not recorded" too early, mended since, and one fault of the test's own setting |
| s027-set | 253c7d48 | 17 of 21, tests 14 to 17 red; 21 of 21 on 215d2ed9 before it. Alone on 13486e56: 21 of 21, one run, so load is likely, not proven |
| s027-grey 6, s027-pulls 6, s027-jumps 15, s025-reads 18, each alone, with GitHub's own branches | 13486e56 | all green |
| s027-pulls with our extra branches, three turns | 215d2ed9 and main | red 3 of 3 there, 1 of 3 on main: it may be slower with about 210 branches more than GitHub has |
| s027-keep, four turns a side | main and 13486e56 | 5 of 5 four times on main; here three times, and 4 of 5 once: see below |
| S-032/s032-year | main and 13486e56 | AC2 red on both, at the test's own setting ("none of them is on a map"), so it proves nothing; AC1 green on both |
| S-018/d3-j9-device-log | main and 13486e56 | all 8 red on both: the test's adapter gives no list of lines, so this file tests nothing of the device's log |
| Outside the plans' names, as a change of words had turned s038-agree red: S-035 band and look, S-041, S-047, S-049's other seven, S-051 | 13486e56 | all green; s035-bytes' one check is skipped by its own note |
| Older files that read a row's or a record's words: five of S-028 and S-030, s031-checking, five of S-034 | 13486e56 | all green |
| S-018, S-020, S-023, S-024 and S-025, run together by S-025's folder | main and 13486e56 | 434 passed here, 68 red, 80 skipped; on main the same 68 red, messages included. Main's run ended 11 checks early; cause not looked into, and all 11 are green here |
| S-019, 13 files, which S-020 replaces | main and 13486e56 | the same 26 checks red on both, messages included |
| s038-grey | 253c7d48 | 15 of 16: the test's own way to slow a worker measured 1.48, 0.8 to 1.25 allowed, with two other lanes of tests beside it; it loads none of the desk's code; cause not proven |
| s038-grey, whole, alone | 13486e56 | 16 of 16; held back 168 ms, the page 170 |
| S-018/d2-j13, S-018/d2-j17, S-019/s019-j13, S-020/s020-j13 | 13486e56 | red, in the same tests as on main (7ecd6fdf) |
| S-033/s033d-steady, three runs each in turns | main and 13486e56 | red on both, the same names: 243, 244, 242 s on main and 244, 243, 243 here, 240 allowed |
| The ready-made file's extra making time, medians of ten in turns | 13486e56 | 0.073 s **shorter** (7.3%): 1.001 s before, 0.928 here; 0.100 s longer allowed |
| The desk's own tests | 13486e56 | 2,949 passed, 0 failed, 5 skipped |
| The same on GitHub's machine | 4c88716e | 1 failed: tests/desk/s038-newest.test.mjs made a commit with no author's name, which our machine fills in and GitHub's doesn't. Mended in 73dcbe06, the test alone; then 2,949 passed, 0 failed, 5 skipped with every git name and setting taken away |

**s027-keep's red test** closes the desk halfway and opens it again. It counts the small file of checks (S-036) as a wrong request; the test is older than that file, and s027-count leaves it out. The desk asks for it at the end of a project's first check, so it is a race, by a rule that is the same on main, where the test was red on 31 December. In a throwaway copy that left that file out, 3 of 3 were green on each side. In a second one that printed the race, it came in 3 of 6 runs here and 2 of 6 on main, and all 12 were green to the last check. The locked test isn't changed; its mend, and those of s032-year and d3-j9, wait for the owner's word.

**Two desk tests came and went on GitHub's machines:** both of 1dd98038's jobs were red in the same two tests of tests/desk/s049-late.test.mjs, the jobs before and after green. The test looked for a part's rows after a fixed 20 ms, with 2 to 4 ms to spare: 4 ms more turns it red every time, here and on main alike; the two red jobs were the slowest. The second red came from the first test's page, left behind. On the made-up page the rows always came, within 0.2 s, and never while the page was still checked. Mended in 591e9a53, in tests/desk alone: it waits until the page is at rest, and a test stops what it leaves. 50 runs with all four cores busy: 0 red; the old one: 6 red of 10. s027-pull-pages, red once under load, rested on which of two answers came first, on main too; mended in the same commit. The whole desk suite since: 2,949 passed, 0 failed, 5 skipped. The locked S-034, S-036 and two of S-038's files, whose helper changed with it: 148 of 158 in one run; the other ten need the project copies, and are green with them. The mended test no longer goes red when rows come seconds late; no plan sets that time.

## The 63 cases of S-037 that must go wrong again

Each was run with the notes ignored (specs/S-038.md, first step 5).

- **48** go wrong again with the notes alone ignored.
- **10** are held by another guard. With the notes ignored and that guard off, each goes wrong again:

| Cases | The guard that holds them |
|---|---|
| S-001 changed; one commit touches S-001 and other records; an old spec moved to another piece and milestone; an old spec frozen today | a step the list lacks must have a newer record of its own |
| An old spec frozen, its day not given; S-001 says frozen, its day not given | the same one, and at other places the 800 KB guard |
| All of them in one push after another; all of them but those that grey everything | the 800 KB guard. For the first, that one alone isn't enough at nearly all places: it takes all the guards off together |
| A ruled card's own file changed to name another ruling | a step older than the two weeks isn't confirmed, tried at one of its two places |
| A review file that gains a round | both the first guard and the two weeks' one, tried at one of its seven places |

- **5** go wrong in neither way: three shapes of a spec changed and changed back (1a, 1b, 1c), a recent spec frozen with its day not given, and a branch rewritten. tests/acceptance/S-038/README.md explains them.

For the last two rows of the table the two weeks' rule was switched off in a throwaway copy of newest.js.

**Kinds of key never shown to be needed:** eight. `*` and `fz` no case shows; `l`, `bh`, `in`, `has`, `be` and `ph` have a written reason and no case. All stand in tests/acceptance/S-038/s038-kinds.mjs.

**Shares confirmed, all moments together:** Model-Lab 97.4% (234,197 of 240,349), the third project 86.3% (50,453 of 58,464), Service-Desk's newest pushes 78.2% (50,175 of 64,182, with six moments all grey).

## The share checked early, 1 and 5 pushes after the list of 3d4c7f4f

The plan asks for 9 in 10 at both (specs/S-038.md, AC1). Counted on 13486e56, without the minute's limit of calls.

| What is counted | 1 push | 5 pushes |
|---|---|---|
| Every step of the newest two weeks, folded ones too | 1,886 of 1,922, 98.1% | 1,910 of 2,151, **88.8%: missed** |
| Steps with a row of their own | 803 of 810, 99.1% | 844 of 882, 95.7% |
| Rows already drawn in the browser (the locked s038-share) | 833 of 839, 99.3% | 835 of 849, 98.4% |

The owner accepted the miss (L-0312). At 1 to 5 pushes every step gives 98.1, 97.9, 97.9, 91.6 and 88.8%. Of the 252 steps the five pushes brought, 205 stay grey, 174 of them folded; the rule that a step may have frozen a plan that day keeps most of them so, and without it the share is 96.1%. In the timed openings at 5 pushes nothing was checked early at all (_timings.md, part 8).

## Sizes, packed

| | Notes and marks | New records | Days held |
|---|---|---|---|
| Limits | 90 KB today, 200 KB with five times the history | 1.5 MB | 3 at least |
| Service-Desk at 3d4c7f4f | 44.8 KB | 1.36 MB | 14 |
| Service-Desk at 7ecd6fdf | 39.4 KB | 0.99 MB | 7 |
| Five times the history, built, at 3d4c7f4f: 46,687 steps | 90.1 KB | 1.47 MB | 6 |
| The same at 7ecd6fdf: 47,208 steps | 86.5 KB | 1.18 MB | 7 |

Steps older than the days held wait for the old records. The built history repeats today's four times more, with stubs for its code and test files, and all pull requests of the older copies are closed. An earlier way of reckoning it gave 126.8 KB and 0.93 MB with 3 days.

## Requests to GitHub for one opening

Records asked for, counted and not timed; the page sends several in one call. **15 at 1 push, 184 at 5** (90 texts, 90 histories, 4 others). The older, hand-written rule needed 12 to 14 at the middle and 140 at most. No limit covers this; the plan asks for it to be told.

## Runs that don't count

The Builder's own faults, run again rightly: one building of the year without its review files; one run of s038-real without two settings (5 red, then 14 of 14); and an early random session that looked wrong, whose script had left out a part of a pull request (played 12 times since, 0 wrong).

## Found on the way, and mended

| What was wrong | Found by | Mended in |
|---|---|---|
| All rows of a pull request waited together, so four bounds were missed (391a0715) | the sets | dropped (L-0304) |
| A row's number or a card's heading moved as neighbours came in (8245010a, 36f07a11, c918db47) | s038-newer, the sets, the Reviewer | S-056: numbers and headings stay grey to the end (L-0306) |
| A handover confirmed under a milestone its session's old work had left (7a45257e, f896d387) | the Reviewer, three made-up shapes | 253c7d48; locked in s038-agree |
| An opened step said "not recorded" for what was only not read yet, or couldn't be read | s038-meet, the Design reviewer, the Reviewer | c5f573ee, 13486e56 |
| The trial's stand-in phone read session files the third project's page never asks for | the trial: 16 wrong there, none in the page's code | 4ecf48eb |

## Locked tests of S-038 that changed on the owner's word

- **L-0306 (S-056):** numbers and headings are asked to be grey until all is read.
- **L-0307:** a verdict on an open pull request no longer has to stay grey; it is still held to nothing wrong.
- **L-0308:** s038-meet taps "Earlier" first and compares 60 steps, not 20.
- **Under the same leave (now L-0312), asking more:** s038-agree (e75a0820). It was 28 of 28 on 253c7d48 and 10 of 28 red on 13486e56, found by the Reviewer: it drew the job's list while the old records were held back, where a handover now rightly says "not read yet". It now reads the job's handovers with the records in, and holds "Got done" to them too. Each page case plants three wrong handovers, and each is found. 28 of 28 on 13486e56's src.
- **L-0310:** the list of the 147 changes. Of its 32 red places, 24 were recorded wrongly from an early trial (only the guards had been shown there, not the notes); three lines need session files, which the third project doesn't have; one depends on which branches a clone still holds; and one line's third-project places were guards too. Each line must now bite at half or more of the places measured for it; new places are printed and count for nothing. 13 notes are each shown to be needed alone. The 457 of 2,920 pairs of case and moment that can't be made are listed by name, and any other that is skipped is red (L-0311). The list names 1,199 places. Five lines and the note `gk` were measured at one place; four lines and the note `kr` at two, so one is enough for them too. A 148th case, which never goes wrong, is run beside the owner's 147; skipping it is red as well.

L-0309 is a reading, not the owner's: the mend of the "not recorded" lines touches src/lib/tl-sheets.js, which S-038's plan covers and S-056's doesn't name.

## Not run
- Past the point where an old check is red on main, it can't show a new change of words. Two of the 68 are about words (S-020's J17 and AC53); s038-agree and the files run above hold an opened record's words instead.
- On a real phone, or in Safari.
- Failed and late reads in the trial; only the desk's own tests and two browser runs have them.
- Whether each guard is needed alone: shown only for those in the table of the ten cases.
