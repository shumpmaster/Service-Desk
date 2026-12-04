# The Check author's return on S-018's locked checks, part 1 revision 1c (AC46's reading), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-1c.md. Commit 475ecec2 on build/check-author/S-018 (local). The return follows unchanged.*

Brief 1c is done: both of AC46's wrong readings are fixed in the check, committed as **475ecec2** on build/check-author/S-018 (/home/user/wt-check-S018), on top of 47e07b31. I have not run the fixed check on the real result file, so whether :73 and :94 now pass there still needs your re-run on orch/P-005-S018-locked. Nothing was pushed or merged, and I opened nothing under docs/handover/**.

## 1. What changed
Only `tests/acceptance/S-018/s018-ac46-e2-coverage.test.mjs` and the README. The tests moved down the file and now start at :39, :90, :111 and :128.
- **Fix 1 (the test that was at :73, now :90).** The header reader now skips the first column, which is the row label holding the row's kind name. Each J1 field's column, `kind` included, is searched for only after it, so a label column headed "Kind" is no longer taken for the `kind` field.
- **Fix 2 (the test that was at :94, now :111).** A new helper, `marksOf`, reads a cell's marks the way the fixed form writes them: `carried: …`, `reconstructed: …` or `not recorded`.
  - A mark counts at the start of the cell, or at the start of each part when the cell is split at `;` or `<br>`. A part may begin with its event's name and `:`, which covers AC46 row E's cells holding several events, each with its own mark.
  - Text in round or square brackets is treated as a note, and words inside it are never a mark.
  - The test now flags only a `reconstructed` or `not recorded` mark that no AC46 row rules on. Before, any occurrence of those words anywhere in the cell counted.
- **README open point 7** now states both readings.
- The other two AC46 tests, every other check and every case file are unchanged.

## 2. Why
The fixed form (experiments/P-005-E2.md:19) gives a row label beside one column per J1 field, each cell `carried: <record>`, `reconstructed: <records>` or `not recorded`. Your check log showed the old check reading the label column as `kind`, and taking the words "not recorded" from inside the notes of :35's and :41's `who` cells.

## 3. How it was verified
I ran the old check (taken from the previous commit) and the new one on scratch result files I wrote myself. Each file has a 17-row table at :34–:50 marked as AC46's rows rule, with the label column headed "Kind". The files are in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/ac46fakes/.

| Fake | Old check | New check |
|---|---|---|
| `base.md` (correct form) | :73 fails (reads the label column) | all four pass |
| `f1-kind-unruled.md` (:35's `kind` column `reconstructed: …`, not ruled) | :94 passes wrongly (it read "commit" from the label) | fails: `":35 (commit) kind is marked reconstructed, and no row of AC46's table rules on it"` |
| `f2-note.md` (:35 and :41 `who` = `carried: … (… not recorded as …)`) | :94 fails wrongly | passes |
| `f2-two-events.md` (:36 `who` = `carried: …; reconstructed: …`) | :94 fails | fails: `":36 (pull request) who is marked reconstructed, and no row of AC46's table rules on it"` |

- **Fix 2 has no "old passed wrongly" fake.** The old reading matched the words anywhere in the cell, so it could only flag too much, never pass a cell wrongly. Its fakes are therefore one it must now pass (`f2-note`) and one it must still fail (`f2-two-events`, which shows the second event's mark is not dropped).
- In the worktree, the full suite gives 94 tests: 17 pass, 76 fail, 1 skipped. Every failure is "does not exist yet", including AC46's three result-file tests, because the result file is not in this checkout. The oracle fake root is unchanged at 93 pass.

## 4. What is undone
- I did not run the fixed check on the real result file, because its failure output would show me the file's contents. Please re-run `node --test tests/acceptance/S-018/` on orch/P-005-S018-locked.
- The real file's exact header and cell text are unknown to me. If its J1 `kind` column's header is not `kind`, `kind (…)` or `kinds`, or if a mark sits mid-part without a `;` or `<br>` separator, the check will still fail and say at which line.

## 5. Needed outside my surface
Only your re-run.

## 6. Open questions
1. A part that starts with the words "not recorded" as prose, outside brackets (for example "…; not recorded for X"), is read as a mark. The fixed form gives no other way to tell a mark from a note there. Is that the right reading?

## Criterion/join → check (changes only)
| Criterion | Check |
|---|---|
| AC46 | s018-ac46-e2-coverage.test.mjs:39, :90 (fix 1), :111 (fix 2), :128 |
