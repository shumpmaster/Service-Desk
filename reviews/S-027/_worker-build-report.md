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

**On the joined page, with a bad worker.** Silent every time: the whole list stands 80 s after the worker began, and a later commit shows after 99 s. The worker's file held back 45 s: that worker is kept, the list stands at 107 s, and a later commit shows in 13 s. No page errors in either.

**Not proven.** Nothing was run on a phone. The machine was shared (load 4 to 8), so the times are rough.
