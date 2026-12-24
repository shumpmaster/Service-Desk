# S-027, the list's worker: build report

Branch build/builder/P-005-worker at 93f08bb3, on main 75d446e0.

**What changed.** The page builds a project's list in a worker. If that worker goes silent, the page now ends it and gets the list another way, so the list no longer waits for ever. The worker says when its code has loaded, and has less time for each job from then on. After the page has built a list itself, it goes back to a worker for the next one. If no worker will build a list, the page says so once the drawing has ended, and the list keeps its place in line.

**Files.** src/public/timeline.js, src/public/tl-build.js, src/joined.json (new prints for app.js and tl-build.js), tests/desk/s027-worker.test.mjs (new), tests/desk/browser/s029-joined.mjs. Nothing outside the builder's lane.

**The browser check of the joined page.** It took any message as the worker's answer, so "ready" alone would have passed. It now counts only a built list that carries its job's number. Two planted joined workers show it: one that takes its job and says nothing, and one that refuses every job. The old check passed both; the new one fails both.

**Results on 93f08bb3.**

| Run | Result |
| --- | --- |
| tests/desk/s027-worker | 17 of 17 |
| tests/desk/s029-join, s029-early | 8 of 8, 3 of 3 |
| Browser check on the joined page | pass |
| Locked S-029: join, check, page, workflows | 20 of 20, 9 of 9, 16 of 16, 6 of 6 |
| Locked S-029 page test as changed in 44652e20 | 16 of 16 |
| Whole desk suite, two workers | 2,466 tests: 2,462 pass, 0 fail, 4 skipped (no frozen clones in that run) |
| Build, surface guard, governance checks | pass |

**On the joined page, with a bad worker.** Silent every time: the whole list stands 80 s after the worker began, and a later commit shows after 99 s. The worker's file held back 45 s: that worker is kept, and the list stands 45 s after the worker began (107 s after the page opened, the first 62 s being the reading of the records); a later commit shows in 13 s. (Corrected by the Builder on 24 December: it first mixed the two clocks.) No page errors in either.

**Not proven.** Nothing was run on a phone. The machine was shared (load 4 to 8), so the times are rough.

## Added by the Orchestrator from the Builder's earlier reports

**How it was found.** On real copies of the projects, the list's worker was made silent, and closed without a word, on purpose (4164d901). Both times the page still stood in grey after 60 seconds with the map an empty block, on a new phone and a half-read one. By the code, only a reload would have ended it.

**The longest freeze.** Where the page builds Service-Desk's list itself (7,941 events), the longest freeze was 1.5 s, and 9.3 s with the processor slowed six times.

**The locked files on e9f4f78a**, whose page code is the same as 93f08bb3's:

| Run | Result |
| --- | --- |
| S-027's fourteen locked files | all green; s027-set was red under load (1 to 4 tests, limits on time), then 5 of 5 runs green on a quiet machine, as before the mend |
| S-025's five files | 42 pass, 1 red, which L-0126 allows |
| Older locked files (S-018 to S-024) | 538 tests: 391 pass, 67 red, all on L-0126's list, 80 skipped |
