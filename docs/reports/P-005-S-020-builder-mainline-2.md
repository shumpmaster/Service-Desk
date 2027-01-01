*Recorded verbatim by the Orchestrator from the helper's return (builder-mainline-2), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## Builder return, P-005 S-020 main-line dating, round 2 (L-0107, "Keep merge its own row")

I followed the brief at /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-mainline-2.md. The work is commit **335b8832** on build/builder/S-020-mainline, on top of 293af095, and it is pushed. The full suite passes, and the locked S-020, S-023 and S-024 runners give the same result per test at base and head.

### 1. What changed
- **The fix.** `rollCommitsIntoRowX` now rolls only plain commits (`kind === 'commit'`). A merge that dates a rule (x) event is no longer rolled. The doc comment cites the ruling. The same change is in both `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/lib/eventreader.js` and `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/src/public/lib/eventreader.js`.
  - The (x) event itself is unchanged: it already took the merge's time and listed the merge's commit URL in its links (`src/lib/recordevents.js`, `push`).
- **New test file:** `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/tests/desk/s020-mainline-merge-row.test.mjs`, with 3 tests on a real readTimeline → pageModel path:
  1. A merge that places a record keeps its own list row. `rolls_into` is null, nothing rolls into the (x) event, the event takes the merge's time, and its links name the merge.
  2. A plain commit still rolls into its drafted event and is folded under that row.
  3. The merge is a `main` station on the branch map. `cutCounts` gives "Big moments" = 1 and "Only what was merged" = 1, and `cutOf` keeps the merge's row in both cuts but not the (x) row.
- **Changed my own earlier test:** in `/tmp/claude-0/s/249873984055/scratchpad/wt-mainline/tests/desk/s020-reader-piece-b.test.mjs`, the round-2 test that asserted `m.rolls_into === x[0].id` now asserts `null`, and its title is renamed to match.

### 2. Why
The Design reviewer's B1 (`returns/design-mainline-1.md`) found that rule (x)'s roll folded 9 merges under the new drafted/frozen/registered rows. They disappeared from "Big moments", "Only what was merged" and the branch map's merge marks. The owner ruled (L-0107) that such a merge stays its own row and only a plain commit rolls. This also removes the reviewer's N1 (long fold lines) and N2 (several records folding under the first by path).

### 3. What I verified
- **Full suite:** `npm --prefix src test` with S018_CLONES set → 1981 tests, 1981 pass, 0 fail (1978 before, plus the 3 new ones). Log: `/tmp/claude-0/s/249873984055/scratchpad/bm2-out/suite-head.log`.
- **Build:** `npm --prefix src run build` → `build: PASS (3 connected projects; 58 page modules in step)`.
- **Copies match:** `cmp src/lib/eventreader.js src/public/lib/eventreader.js` → identical. It is the only lib file I touched.
- **Revert check:** on a copy with the old eventreader.js in both places, the new tests 1 and 3 and the changed piece-b test fail; the "plain commit still rolls" test passes, as it should. With the fix, all 18 tests in the two files pass.
  - Test 1 failed with `expected: ~ (null)`, `actual: 'o/Service-Desk/other/specs/S-040.md@…#:116'`.
  - Test 3 failed with `'the merge is a station on the map'`.
- **Locked runners,** `node --test --test-reporter=tap tests/acceptance/<S>/` at 293af095 (a detached worktree, now removed) and at 335b8832. Same test names, same pass/fail per name, same failure messages; 0 differences:

| Runner | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| S-020 | 518 | 333 | 106 | 79 |
| S-023 | 525 | 347 | 98 | 80 |
| S-024 | 533 | 356 | 97 | 80 |

  - The failures are already there at base, and I did not look into them. Tap files and `cmp.cjs` are in `/tmp/claude-0/s/249873984055/scratchpad/bm2-out/`. I did not run S-025, as the brief says.
- **Service-Desk's page at first open.** I used the Design reviewer's real-desk script (copied to `/tmp/claude-0/s/249873984055/scratchpad/bm2-tools/world.mjs`) against S018_CLONES/Service-Desk origin/main. Output is in `bm2-out/world-base/` and `bm2-out/world-head/`.

| Filter | 293af095 | 335b8832 |
|---|---|---|
| Big moments | 1520 | 1529 |
| Only what was merged | 94 | 97 |
| Your decisions | 380 | 380 |
| Reviews and checks | 520 | 520 |
| Research | 73 | 73 |

  - Head's 1529 and 97 match what the reviewer measured before round 1 (3e1d743d).
  - Merges rolled into (x) rows: 9 at base, 0 at head. The 13 (x) events are still there, out of 5994 events.
  - Branch map: merges 763f2a6f (3.1.60), 1fbd30b1 (3.1.78) and b6dfb2c1 (3.1.88) are `<g class="st main">` stations again; at base they had no station of their own.
  - Merge 83102914 is numbered 4549 at head (3.1.99 at base). It names no milestone, so it no longer borrows its event's number. The reviewer recorded it as 4540 before round 1.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range 293af095..HEAD --branch build/builder/S-020-mainline` → `OK: 1 commit(s)`.
- **Housekeeping:** my TMPDIR under `bm2-tmp` is empty. I stopped only my own first locked-runner task, before any of its tests finished; I had pointed it at the same TMPDIR as the suite and restarted it in its own subfolder.

### 4. What is undone
Nothing in the brief. I did not take new screenshots. The page HTML and counts above are the evidence; I left the visual check to Design.

### 5. Needed outside my lane
- The Design reviewer to re-run their B1 checks on 335b8832.
- The S-025 locked test that holds record events to the file's first commit is being run elsewhere (L-0102). This change does not affect the record events' dating.

### 6. Open questions
None. Nothing here came from memory.

