**In plain English.** B1 is fixed. A waiting row now says "What it holds up: not recorded" until the record that decides is read and readable. It never shows a later record's milestones, and its rank doesn't rise meanwhile. Locked checks 30, 32 and 75 are all green on this branch.

N1 is fixed on my side, but a portfolio question will still not appear on the live desk. The desk doesn't read the portfolio's file histories, so it can't date the question. That gap was already on record, and I didn't change it.

Branch `build/builder/S-020-holds-up`, head `b88bb223`, not pushed:
- `07ab2766` merges orch/P-005-merge-main (4df06612). No conflicts.
- `b88bb223` is the fix.

## 1. Changed (by file)
- **src/lib/model.js**: `heldMilestones` now takes the step's own file and reads the `Milestone:` line itself. These cases now stop at "not recorded":
  - the step's own text, the status file, the spec or the plan is on main but not held;
  - the status file is refused;
  - the status file's `spec` line can't be read;
  - the spec's `milestones:` line is out of form.

  The last two go beyond the Reviewer's cases; they are the same fault.
- **src/lib/tl-waiting.js**: passes the file, not the line.
- **src/public/timeline.js**: a two-line edit. Portfolio questions now get the portfolio's records, as its cards do.
- **src/public/lib/model.js, src/public/lib/tl-waiting.js**: generated copies.
- **tests/desk/s020-holds-up.test.mjs**: old test 4 is split in two, and the new test 5 covers every source. Three new tests run the real `createDesk` and `deskWorld`: an edited question; an edited, then refused, status file; and an edited spec and an unread plan.
- **tests/desk/s020-home.test.mjs**: one older test had a card whose text was never held. I gave it that text.

## 2. Why
The Reviewer was right: I confused "not read" with "has no line". The owner's ruling says the step's own line wins, so an unread line can't be skipped.

## 3. Verified
- **Locked checks this change can reach** (359 tests, against 4df06612, by name and message):
  - Before: 228 pass, 65 fail, 66 skip. After: 231 pass, 62 fail, 66 skip.
  - Green now: 30, 32 and 75. Nothing went from green to red.
  - AC18/AC58 is still red for its own reasons; its messages changed only in row order.
- **Desk suite** (`npm --prefix src test`): 2051 tests, 2051 pass, 0 fail.
- **Fix undone**: I let the own text, the unread status file and the refused status file be skipped again, one at a time. Each time test 5 and a real-desk test failed.
- **Reads**: unchanged on Service-Desk, 741 files at 131984fa and 782 on main now.
- **`surface_guard`** (4df06612..HEAD), **`v3_checks scope`** (from 4df06612 and from origin/item/P-005) and **the build check**: OK.

## 4. Undone
- I did not run the whole S-025 runner or S-025's own test files.

## 5. Needed outside my surface
- **From build/builder/S-020-actions: nothing new.** It already reads portfolio questions' texts.
- **At its join, two conflicts:**
  - src/public/timeline.js, one line. Take its `const ctx = { files: pfHeld, history: pfHistory };`, which does the same job as mine.
  - tests/desk/S-018/adapter.mjs. This is between that branch and the merge branch, not my work.
- **Trial merge with that branch** (discarded):
  - My tests passed.
  - On the real desk, a portfolio question showed its own M3, but only once I supplied a file history by hand.
  - Without the history, the question wasn't listed and the portfolio stayed "being read".
- **Until that branch joins**, the live desk doesn't hold a portfolio question's text, so the row would say "not recorded" where the adapter reads the line.

## 6. Open questions
1. **Chief of Staff:** should the portfolio's missing file histories go with the portfolio item after M7? docs/reports/P-005-S-020-builder-due.md:5 records it: the portfolio "stays at 'Checking' while its queue holds a card". This conflicts with the portfolio-page card, which told the owner that what waits there "still shows on home and in Needs you". Today a portfolio card or question would not show. Nothing waits there now, by my look at its main earlier in this session.

I used nothing from memory.
