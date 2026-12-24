# S-028: build report

Branch build/builder/S-028 at f070f46a, on main 5fc253f3 (#620). The figures below were taken on orch/P-005-S-028 at c4bd8417 unless a row says otherwise; its src and desk tests are f070f46a's.

**What changed since 8d890668.** In S-028's own code, two commits:
- **b2b68695:** the owner's Lighter glass (L-0172), in src/public/timeline.css.
- **1e821c7e:** a commit that filed a waiting question keeps its small line, "Commit · Done · …", and gains the tag "Waiting for your decision". Before, "Done" went once the list was confirmed, so the greyed row said what the confirmed one didn't (S-027 AC2). s027-set failed on it in all four runs before the mend. In src/lib/tl-page.js, its copy in src/public/lib/, and tests/desk/s028-rows.test.mjs.

The merges of #617 to #620 needed one conflict settled by hand, in src/joined.json, which was generated again. It now names 68 files, src/public/tl-float.js being the new one.

## Results on c4bd8417

| Run | Result |
| --- | --- |
| Whole desk suite, two workers | 200 files, 2,481 pass, 0 fail, 4 skipped (they need clones that run was not given) |
| S-028's nine locked files | 107 of 107 |
| S-027's s027-set | 19 of 19, at load 6 to 10 |
| S-027's jumps, grey, now | 15 of 15, 6 of 6, 4 of 4 |
| S-029's join, workflows, check, page | 20 of 20, 6 of 6, 9 of 9, 16 of 16 |
| Browser check of the joined page | pass: 68 files apart, 3 joined |
| S-025's page file | 10 of 10 |
| Older locked files (S-018 to S-024, by S-024's runner) | 538 tests: 391 pass, 67 red, 80 skipped. The same 67 are red on main 5fc253f3 |

Run on 1ca875eb only, before #619, #620 and 1e821c7e: S-027's other locked files (count, gaps, job, keep, limits, place, refuse, server, stop), all green. On the merge with #619: S-028's nine files on the joined page, all green.

## Contrast on the glass, at the worst place

Read from a scratch copy of s028-glass.test.mjs that prints its figures, on c4bd8417. The same as on 1ca875eb.

| | Icons (need 3 to 1) | Words (need 4.5 to 1) |
| --- | --- | --- |
| Dark | 3.25, the round button; then the tab bar 3.58, the bar 4.22 | 5.92, the count in the panel |
| Light | 3.90, the tab bar; then the round button 4.26, the bar 5.76 | 9.50, the count in the panel |

The plan's figures (specs/S-031.md, part A) are 3.25 and 5.92 in dark, 3.90 and 9.50 in light.

## AC1's times

S-028 was measured on 820f3115 joined with the checks of 44652e20: three openings each, code joined, load at most 2.3. That is before 1e821c7e, which changes a few lines of one file. #619's figures are from five openings each. Middle figure, seconds.

| Signal, project | First rows: S-028 | #619 | Limit | Grey gone: S-028 | #619 | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| Normal, Service-Desk | 2.4 | 2.4 | 3.5 | 15.3 | 15.2 | 20 |
| Normal, Model-Lab | 1.7 | 1.7 | 3.5 | 6.9 | 7.1 | 20 |
| Normal, Personal-Org-Operating-Model | 1.6 | 1.6 | 3.5 | 6.8 | 6.6 | 20 |
| Weak, Service-Desk | 7.5 | 7.5 | 8 | 53.9 | 54.2 | 60 |
| Weak, Model-Lab | 5.2 | 5.2 | 5.5 | 22.2 | 22.5 | 40 |
| Weak, Personal-Org-Operating-Model | 4.9 | 4.8 | 5.5 | 20.3 | 20.5 | 40 |

No single opening passed a limit. The slowest first rows on a weak signal were 7.6, 5.2 and 4.9.

## A locked check that turns red now and then

s027-set's "the other reads wait for the first part, but not past 3 seconds" wants a gap of at least 2,700 ms. In whole-file runs it was red with S-028 (2,633, 2,690 and 2,612 ms) and on main 75d446e0 (2,571 ms). Run alone it passed 18 of 18, at 3,026 to 3,045 ms, on main, the worker's branch and S-028. "While the first part is coming" was red once on each of the two, and "no answer for 15 seconds" once with S-028, all in whole-file runs as the load rose to 3 to 5; these two were not rerun alone, but passed in the last run on c4bd8417. Likely cause: the file's own checks run side by side.

## Not proven

- Nothing was run on an iPhone, in Safari or with VoiceOver. AC8's scrolling limit still needs the two recordings on the owner's iPhone.
- The times were not taken again after 1e821c7e.
- The ready-made list was not checked against the three real projects in the desk suite (3 of its 4 skipped tests).

## Added by the Orchestrator: S-027's nine other files on the final code, 24 December

Eight are green on 20862e2f, whose code is c4bd8417's: gaps 28, job 9, keep 5, limits 6, place 1, refuse 29, server 8, stop 12. **s027-count is 23 of 24:** part 16 (the portfolio held back) was red in four whole-file runs of four, and green in three of three on main 5fc253f3.

**The Builder's finding: the check's margin, not the page.** The check runs ten times faster than real time and must let the portfolio go within the read's 30 seconds. With S-028 it first opens the panel by a real tap, which takes up to 2 of the 3 real seconds it has. Past 30 seconds the read counts as failed, and the portfolio is next read 5 minutes after its last read. Held for 36, 60 and 100 seconds on purpose, the plain 10 came 263, 239 and 200 seconds after letting go with S-028, and 264, 239 and 199 on main. Held under 30 seconds it came after 1 second on both. Run alone, part 16 passes.

**What the owner sees when this read fails:** the count keeps its plus sign and the page says the project can't be read right now, with "Try again", until the next read, at most 5 minutes later. That is as before S-028.
