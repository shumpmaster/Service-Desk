**P-005 M7 rows (brief builder-6): all three faults are fixed and ready for review.** Every row now says what it changed. The project and each sprint say what they are, and a sprint shows its branch. An answered step's address opens its sheet as answered, with its record.

One commit, f16f7ada, is on local branch build/builder/S-020-rows, on top of d7bb36b2. It is not pushed. Four things stay partly "not recorded" or unsettled for lack of records or rulings; they are under Undone and Open questions.

## Changed (by file)
- **src/lib/tl-page.js**
  - Each row has a line under its title with what it changed, or "What it changed: not recorded".
  - The list opens with the project's line. A sprint's heading has "What it is:" and "Its branch:".
  - An event's address now draws its row however far back it is, opening the "more steps" fold if it is rolled up.
  - `overlayOf` opens a "done" sheet for a step no longer waiting. The new code for it (`stepOf`, `hasStep`, `doneSheet`) is at the end of the file.
  - `pagePlaces` names only what is drawn. The checks' adapter is untouched.
- **src/lib/tl-ahead.js**: `purposeOf` reads a plan's `purpose:` line. About this project shows the same value.
- **src/lib/tl-sheets.js**: one word, `recordRows` is now exported. `waitSheet` is untouched.
- **src/public/timeline.js**: passes the file paths on main to the page and tells the address code whether a step's record exists. A made-up step id now gets "Can't find that question in what the desk has read" instead of silently opening the project.
- **src/public/timeline.css**: styles for the new lines.
- **src/public/lib/**: synced copies.
- **tests/desk/s020-rows.test.mjs**: 13 new tests.

## Why
- **Rows and headings:** AC55 and v56 ask for these lines, and the desk drew none of them.
- **Steps:** J13 and AC24 ask for the done sheet. "Answered" is said only where the answer record is on main. Otherwise the sheet says "No longer on the list", and only once the list of what waits is fully read. Pull requests and deploys use GitHub's own word.

## Verified
- **Locked files my change can reach:** 19 files under the S-025 hooks, 234 tests, compared by name and message. Before: 8 failed. After: 7 failed. Nothing newly fails.

| Test | Result |
|---|---|
| Check 0 (project line, sprint line, sprint branch) | red, now passes |
| Check 81 (T11) | still red, only for pull request #494's outcome (the `prOutcome` work in events.js) |
| Check 82 | still red, only for M8's handover flag, spend, ceiling and usage |
| Check 85 | still red with the same message (the test's own crash) |
| Run session tag (T3); AC12 holds-up line; two AC53 names tests | red before and after, same messages; not in this brief |

- **Check 85's behaviour:** my own test runs the locked case through the adapter for both answered questions. Address kept, sheet kept, "answered" said, record shown, and not listed as waiting.
- **Tests fail when the fix is reverted:** removing the row line fails 2, the headings 2, the done sheet 4. I ran this just before moving the done-sheet code from its own file into tl-page.js; the code itself did not change.
- **Desk suite** (`npm --prefix src test`, on the final commit): 2038 tests, 2037 passed, 0 failed, exit 0. The one left over is neither a pass nor a fail; I did not look at which it is.
- **`npm --prefix src run build`:** PASS.
- **surface_guard:** `OK: 1 commit(s) checked`.
- **`v3_checks.py scope --base d7bb36b2`:** OK. It first failed on a new file, src/lib/tl-done.js, so I moved that code into tl-page.js rather than widen the scope.
- **Shots:** in /tmp/claude-0/s/833008158648/scratchpad/b6-shots, folders `before`, `after` and `final`.
  - `before` and `after` are at 360, 414 and 1280, light and dark. No sideways scroll and no low contrast was reported in `after`.
  - `sd-page-list-*` and `sd-page-now-*` show Service-Desk's list before and after.
  - `made-up-sprint-*` are static pages with made-up data. `final/x-sprint-*` shows the real sprint, PR #465.
  - `after` was taken before the code move. `final` is the committed code, at 360 and 1280, light only.
  - "3 things wait" became "4" between the sets because a new question reached the shared clone, not because of this change.
  - The harness only finds its saved data on port 47123. On another port the list stays "Checking".

## Undone
- **A sprint's "What it is" always reads "not recorded".** Its record is the pull request's `## Purpose` section, and the desk keeps no pull request bodies.
- **The project's line reads "not recorded" everywhere today**, because no plan on main has a `purpose:` line.
- **The line under each phase heading, which v56 also draws, is still missing.** It was not in the brief.
- **PR #465's branch reads "not recorded" in the shots.** The harness returns no pull requests, so I have not seen a real sprint branch drawn from GitHub.

## Needed outside my surface
- **events.js builder:** `prOutcome` for #494, to clear check 81.
- **Check author:** test 85 crashes on a case entry with no id.
- **Whoever owns the pull request reads (J12):** keep `## Purpose`, if sprint lines are to be filled.

## Open questions
1. Where a repository holds several plans (Service-Desk has P-003 and P-005), which plan's `purpose:` is the project's? Nothing settles it, so the desk says "not recorded".
2. An address at a very old event draws every row back to it, as opening an old fold already does. In one shot, with an early milestone also open, that was about 2,500 rows. J13 asks for the row and AC11 says never all at once. Is that acceptable, or should the list open in a window around the event?
3. Should the phase line be added in M7?

No memory was used, and there is nothing new to save.

