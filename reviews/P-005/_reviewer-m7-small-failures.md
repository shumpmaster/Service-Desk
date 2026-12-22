Verdict: PASS
Outcome: All 299 assertions still test the same thing, and none was weakened or dropped.

Reviewed: build/builder/S-020-small-failures, e1f35c21..643970b4 (one commit), by script over every changed line, plus a read of the exceptions.

- **297 are exact rewrites.** 293 went from `equal(A, B)` to `ok(A === B)`, and 4 from `notEqual(A, B)` to `ok(A !== B)`. Both sides are unchanged, as are any message already there and the rest of the line.
- **Same sense.** All 53 files use Node's strict assert, so `equal` was already strict. No null became undefined or the reverse, and nothing loosened to `==`. No comparison is changed by an operator beside it.
- **The other 2 are now stricter.** They were `deepEqual` on lists of elements, so equal content passed. They now require the same elements, in the same order and number, as their messages say:
  - `ac89-words-drawing.test.mjs:507`. Its number, two, is now fixed; the line above already pins the list.
  - `s020-map-3.test.mjs:186`. Its list is checked to hold at least three rows (:172), so it can't pass empty.
- **Nothing dropped.** The desk tests hold the same number of tests (2,104 by pattern) and assertion calls (14,755) before and after.
- **Only desk tests changed.** All 53 files are `tests/desk/*.test.mjs`. No acceptance (locked) test, helper or product file changed. Surface guard OK.
- **Run:** both files above plus `s020-sheets`, 44 of 44 passed. I did not run the suite.

Findings: none. Open questions: none.

I changed nothing in b12. Nothing here came from memory.

