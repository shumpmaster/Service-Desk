# The Check author's return on S-018's locked checks, part 1 revision 1d (AC46's reading), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author-1c.md, its addendum. Commit 01430f51 on build/check-author/S-018 (local). The return follows unchanged.*

AC46's row test now reads every mark in a cell, so the :34 branch row's kind cell with two events should pass. I could not confirm that on the real file (I still have not opened docs/handover/**), so it needs your re-run. The fix is committed as **01430f51** on build/check-author/S-018 (/home/user/wt-check-S018), on top of 475ecec2; nothing was pushed or merged.

## 1. What changed
Only `tests/acceptance/S-018/s018-ac46-e2-coverage.test.mjs` and one sentence added to README open point 7. The row test moved from :90 to :93; the others are now at :39, :116 and :133.
- **The row test (:93).** It used to require the whole cell to start with a mark (the `MARK` pattern, now removed). It now reads each marked part of the cell, using the same split the 1c rule uses: parts separated by `;` or `<br>`, a part optionally led by its event's name and `:`, bracketed notes ignored.
- A cell passes when at least one part carries a mark. It fails when no part carries a mark, or when a part marked `carried` or `reconstructed` names no record.
- **Shared reading.** `marksOf` is now built on a new `markedParts`, so the :116 test gets exactly the same marks as in 1c.
- Nothing else changed.

## 2. Why
In your second check log, :34's kind cell reads `m2-answering: carried: PR #44's head.ref …; la2: recons…`. That is two events, each with its own mark, which AC46's row E names as "the branch la2's kind field". The old test read only the start of the cell, where the event name `m2-answering:` comes before the first mark.

## 3. How it was verified
I ran the 475ecec2 version of the test and the new one on scratch result files in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/ac46fakes/:

| Fake | 475ecec2 | 01430f51 |
|---|---|---|
| `f3-two-events-kind.md`: :34 kind holds `m2-answering: carried: PR #44's head.ref …; la2: reconstructed: the branch's commits (…)` | row test fails | all four tests pass |
| `f3-unmarked.md`: the same two events with no marks | row test fails | row test still fails: `:34 (branch) kind: "m2-answering: PR #44's head.ref; la2: the branch's commits" is not marked carried, reconstructed or not recorded` |
| `f3-no-record.md`: `m2-answering: carried:; la2: reconstructed: …` | row test fails | row test still fails: `:34 (branch) kind: a part marked carried names no record` |

- The 1c fakes give the same results as with 475ecec2: `base` and `f2-note` pass; `f1-kind-unruled` and `f2-two-events` still fail :116.
- In the worktree the suite gives 17 pass, 76 fail and 1 skipped. Every failure is "does not exist yet", since the result file is not in this checkout. The fake root's suite still passes, 93 of 93.

## 4. What is undone
The fixed test has not been run against the real result file. Please re-run it on orch/P-005-S018-locked.

## 5. Needed outside my surface
Only that re-run.

## 6. Open questions
1. Text between parts that carries no mark, such as an unbracketed note, does not fail the row test as long as one part of the cell is marked. The fixed form gives no way to tell such a part from a note. Should an unmarked part fail instead?

## Criterion → check (changes only)
| Criterion | Check |
|---|---|
| AC46 | s018-ac46-e2-coverage.test.mjs:39, :93 (1d), :116, :133 |
