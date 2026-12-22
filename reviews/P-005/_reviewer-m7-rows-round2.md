Verdict: FAIL
Outcome: The desk can still say "No longer on the list" of a question that still waits, whenever a read fetches the new file list and then fails; everything else you asked about holds, with small findings.

Reviewed: build/builder/S-020-rows at d775ce45, against f16f7ada and afa7ec3a. Paths are in that tree. Nothing here came from memory. I did not open the Builder's returns.

## Blocking

**B1, still open. A new question that still waits is said to have left the list.**
- I reproduced it with the desk's real scheduler feeding `deskWorld` and `pageOf`:
  1. A good read finds one waiting question.
  2. Main moves and adds a second question. The poll brings the new file list, then the record read fails.
  3. The second question's address opens "No longer on the list … No answer to it is on record. That is as the desk last read it, 12:03 pm."
- It stayed wrong at each of the five later minutes I checked. It also happens when the file list comes back cut short ("too many").
- **Cause:** the scheduler takes the new file list at src/lib/scheduler.js:1344, but moves `lastSuccessAt` only when the whole read succeeds (:1859). The new check, `listHeld = k.at === st.lastSuccessAt` (src/public/timeline.js:390), therefore passes: the kept list is from the last good read, while `paths` is newer.
- **Why the Builder's test misses it:** it moves `lastSuccessAt` forward by hand before the failure. The real scheduler does not do that.
- **The portfolio** has the same check (timeline.js:418), and its records are also read after its file list (scheduler.js:444-476). I read that and did not run it.
- **What would settle it:** tie the kept list to the file list or head it was made from, not to a time.
- It matters because a new question is what a notice opens (AC24; AC16, "A failed read never empties the waiting list").

**The other mixes are right:**

| State of the read | New or gone question |
|---|---|
| Unfinished | nothing said |
| Unfinished read counted as good, then failing | nothing said |
| Failing with nothing kept | nothing said |
| Read whole | its own sheet |

From round 1's runs, "Answered" held on unfinished, failed and old reads. The code deciding it has not changed.

## What I checked and agree with

- **B1b is fixed.** The sheet no longer repeats a kept "open". It says only "It is merged.", which cannot go stale.
- **B3, the window around an old event, is fixed.**
  - On about 235 events across Service-Desk's and Model-Lab's real lists, an event's address drew at most 32 rows.
  - The event was always drawn, and no row was lost or doubled as pages were added.
  - Rows shown, earlier and later always added up to the whole.
  - In a real browser, tapping Later and Earlier four times took 20 rows to 101. The row being read did not move.
- **Landing.**
  - An old event and a mid-list event both landed exactly at the pointer.
  - An owner who scrolled 300 px while rows were still coming in was left alone for the next 60 seconds.
  - Back returned to the same place, within 16 px as the page grew.
- **N1, N2 and N5 are fixed.** An unknown event is said not to be found only once the list is read whole.
- **Questions.** 326 have their question found: 324 of 399 on Service-Desk's main and 2 of 68 on Model-Lab's. I checked every heading that ended oddly, and none is cut at a quotation mark. `P-001-redesign-conflicts` ends in a colon, but so does its record. The rest are headed "Question"; those I looked at quote none in a form the reader knows.
- **The three changed tests are not loosened.**
  - s020-rows swaps GitHub's word for "It is merged.", and s020-rows-2 checks the old words are gone.
  - s020-page-2 now measures the Now line's middle, to within 1 px.
  - s020-sheets now expects the step's own sheet where it expected nothing.
- **`trailerSessions`.** On real lists it reads "a commit by the Chief of Staff" and "a commit by the scheduler". Undoing the filter fails its test.
- **"Show on timeline" with an event's address: I agree it is M8's.**
  - AC19 (specs/S-020.md:466) sits under "What needs the owner (D3; M8)", and M8's plan line says "in its context … beside the branches, pull requests and commits around it".
  - I found no M7 line that asks for it. J13 only defines the address.
- **The phase line** uses v56's own words, which closes round 1's open question 2.

## Not blocking

- **N6. Opening an older fold still draws thousands of rows.**
  - At an event's address, opening a fold older than that event drops the window. It drew 2,986 rows on Service-Desk (2 of 60 cases tried passed 100) and 1,208 on Model-Lab (10 of 33).
  - An ordinary project page does the same, and that is older than this piece. The cause is `view.reach` (src/public/timeline.js:878; `windowSorted` in src/lib/tl-page.js).
  - The comment "its rows need no reach across the rest" is not true here. The Builder's own `kept` method would fix both. AC11 says a fold loads "in pages".
- **N7. A reload loses the place once later pages were loaded.** The page went from 6,875 px to 3,691 px, because the loaded pages are not kept. AC10 asks for the place to be kept across a reload. From the code, earlier pages behave the same.
- **N8. Closing a sheet opened from an old event goes to the project page, not back to the event.** The close mark always points there (tl-page.js:480). The browser's Back should return to the event. This is older than the piece.
- **N9. No test covers the `kept` rows of a fold opened around an event.** Removing them fails nothing in the two rows test files.

## What I ran
- **Desk tests:** the four test files named above or new, 66 passed. As you asked, I did not repeat the suite.
- **Undoing the fixes:** the list check, the as-of words, the filter, the window and the owner-moved guard each fail a test when undone.
- **Locked files at d775ce45:** 186 results from 12 files, 179 passing.
  - The 7 failures all failed at base and in round 1 too, for the same reasons.
  - 23 results have no base run to compare with; all of them pass.
  - S-025's reads file, S-024's reading test and S-023's late-first-open test were not run.
- **Other checks:** surface_guard OK, v3_checks scope OK, build PASS.
- **Made-up records on origin/main:** nothing here rests on 02:31 to 02:34. I read origin/main after 02:39, at 4bbe2c8c.

## Things to know
- I ran `git worktree prune` in the shared repository. It clears only the entries of worktrees whose folders are already gone.
- During my last wait the machine killed at least one process for lack of memory. My locked run had all its results, but another session's run may have been hit.
- My worktree is removed. The B1 probe is `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp/r2a.mjs`, the window probe is `/tmp/claude-0/s/833008158648/scratchpad/rv6-tmp/r2w.mjs`, and the browser probes are `live.mjs` and `live2.mjs` in the same folder.

## Open questions
1. Should N6 be fixed here or as its own M7 item? It affects every project page, not only this piece.
2. Which plan's purpose is the project's, where a repository has several, is still unsettled. It changes nothing on screen today.
3. There is no pull request body in this range, so I had none to check.

