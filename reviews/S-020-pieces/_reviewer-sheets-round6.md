Verdict: FAIL
Outcome: The merge passes every test and keeps piece 10's page, but on the real desk it cuts piece 12's sheets and reader off from the record files, so they say "not read" or "not recorded" for files the desk has read.

**What I ran (checkout /tmp/claude-0/s/314175813734/scratchpad/wt-review12, detached at e9408f66, clean before and after)**
- `git show --cc e9408f66` and `git diff-tree --cc`. I also rebuilt the merge without resolving it (`git merge-tree d0826af6 12ea1b75`) and compared it with e9408f66. The merge's own content differs from the automatic merge only in the four conflicted files (both tl-page.js copies, timeline.js, adapter.mjs). timeline.css merged cleanly and is identical to the automatic result.
- The locked runners S-025, S-024, S-023 and S-020, at 12ea1b75 (in /tmp/claude-0/s/314175813734/scratchpad/b12/base, checked still at 12ea1b75) and at e9408f66. Runs took 16:09 to 17:24 UTC with `S018_CLONES=/home/user` and TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/rv12/tmp, emptied after each run. Output is in /tmp/claude-0/s/314175813734/scratchpad/rv12/r6/.
- `npm --prefix src test`, `npm --prefix src run build`, `cmp` of src/lib against src/public/lib, the scope check, and the surface guard.

**Findings**

1. BLOCKING: piece 12's page sheets and reader lose every record file except the plans.
   - Where: src/public/timeline.js:322 sets `files: {}` and :331 sets `files: v.plans`. `plans` at :246 keeps only `docs/projects/*.md`.
   - In the deskWorld conflict, the Builder took piece 10's `files` handling. At d0826af6 the page's `files` was `pr.files`, every record file the page had read. Piece 10's scheduler no longer has `pr.files`. Those texts now sit in `pageReads(name).form().files` (src/lib/scheduler.js:2566-2582), and the merge passes on only the plans.
   - What breaks: the reader (src/lib/tl-page.js:391 reads `m.files[m.reader]`) shows SHEET_WORDS.notRead for any decision, review, gate or handoff file. The event sheet's records, the handover card's parts, and a waiting card's own record, gate case and choices also come up empty (src/lib/tl-sheets.js:536, :701-703, :745, :816-818, through `ctx.files` at tl-page.js:379).
   - I confirmed it by calling the merged `deskWorld` with a stand-in `pageReads` whose form held a plan, a question file and a handoff. `pages['o/r'].files` came back as `['docs/projects/P-001.md']` only.
   - No test catches it: the s020-sheets tests put `world.pages[...].files` in directly and skip deskWorld.
   - The branch has since moved past e9408f66. 41038dfd ("Give piece 12's sheets and reader every record file the desk's page reads hold", 17:10 UTC) and ca6e2e4b say they fix this. I have not reviewed them; they need their own round.

2. The rest of the conflict resolution keeps both pieces (not blocking):
   - **tl-page.js `pageModel`:** has piece 10's `line` and `listAt` and piece 12's reader, events, allSessions, files, runName, pullHead, pullChecks, version, pointer and opener.
   - **tl-page.js `pageNode`:** has piece 10's "Checking for anything newer…" line in place of Now while main is unread, and its `m.line` grey class. Piece 12's `overlayOf` is kept.
   - **timeline.js `deskWorld`:** has piece 10's AC9/AC11/AC3 handling. `pageExtras` (runName, pullHead, pullChecks, version) is spread in and overrides none of piece 10's keys.
   - **timeline.js `pageOf`:** has piece 10's failing read, `listAt` and `keptAt`, plus piece 12's reader, opener and extras.
   - **`createTimeline`:** has piece 10's `ready` rule and piece 12's opener and Words sheet.
   - **adapter.mjs:** both imports, and both the `decoded-card` and `reads` kinds.

3. Locked runners, compared by test name (not blocking). No test that passed at 12ea1b75 fails or goes missing at e9408f66, and the test names match exactly in every runner.

   | Runner | ok at 12ea1b75 | ok at e9408f66 | not ok at 12ea1b75 | not ok at e9408f66 | skip (both) |
   |---|---|---|---|---|---|
   | S-025 | 344 | 378 | 141 | 107 | 80 |
   | S-024 | 314 | 348 | 139 | 105 | 80 |
   | S-023 | 306 | 339 | 139 | 106 | 79 at S-020, 80 here |
   | S-020 | 292 | 325 | 147 | 114 | 79 |

   - S-025's own 32 tests: 30 pass at both commits. The two red at both are "waits for E3" and "item 3, AC6 … later open". The second is the Now-row test the owner approved correcting; the correction (14e084be) is not in e9408f66.
   - Service-Desk pushes during the runs: origin/item/P-005 moved at 17:12:57 and build/builder/S-020-sheets at 17:10:09 and 17:13:31. Main and origin/main did not move after 13:43. No result changed between the two commits, so no flip is attributed to a push.

4. `npm --prefix src test`: 1840 tests, 1840 pass, 0 fail. `npm --prefix src run build`: PASS (3 connected projects; 55 page modules in step). Not blocking.

5. `cmp`: every shared src/lib file is byte-identical to its src/public/lib copy. access.js, api.js, configcheck.js and github.js have no public copy (server-only). Not blocking.

6. `v3_checks.py scope --base 225de94f`: FAIL with 6 flags, all in piece 12's commits. Not blocking, but the count differs from the brief's 7:
   - 5401afdf, 35a742c0, d7e93535, c1fd9324 and d0826af6 on src/lib/tl-sheets.js, and 35a742c0 on src/lib/sessionevents.js. No other flags.
   - At d0826af6 alone (run in a throwaway clone, since deleted) the check gives 8. The extra two are src/lib/tl-page.js on 5401afdf and 35a742c0, now covered by L-0091's `extends_scope` (tl-page.js) in the range.
   - Piece 12's own ledger entry still needs to cover tl-sheets.js and sessionevents.js.

7. Surface guard on `e9408f66^1..e9408f66`: 25 flags, every one a check-author, definer or orchestrator commit brought in from item/P-005. e9408f66 itself is not flagged; the guard skips merges, which is why I checked its content with `git diff-tree --cc` in the first bullet above. Not blocking.

8. The brief says 4c8d5b6b changes only scheduler.js, its copy and a desk test. Against 12ea1b75 it also brings reviews/S-025/_critic-checks-round5.md and the locked tests/acceptance/S-025/s025-lib.mjs correction (14e084be, by way of 0f79ffde). Not blocking; for the record only.

**Open questions**
- My instructions said to follow docs/archive/OPERATING_MODEL_v2.5.1.md §12 and to fail a PR body that lacks a "What this means for you" opening. That file does not exist in this checkout (there is no docs/archive/), and this review has no PR body, since it is a builder-branch merge. I applied neither and raised no finding from them. Should either apply to this review?
- For the fix (41038dfd): should the full record-file texts go into the built value kept on the device (AC4), or stay on the main thread only? The commit message says they stay on the main thread; whoever reviews it should check that.
- Housekeeping: `git merge-tree --write-tree` left unreferenced objects in /home/user/Service-Desk/.git. No ref, branch or working file was changed.
