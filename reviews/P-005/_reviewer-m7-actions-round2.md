Verdict: PASS
Outcome: At 067da9cf a real question's sheet offers its choices on the live desk, a headless run's step opens that run, and no locked check I ran went from green to red.

**In plain words.** The fault I failed in round 1 is fixed on the real desk, not only in the checks. One older gap remains, and M7 owes it: a gate's plain-words summary never reaches its live sheet, even when the gate document holds one. No gate document on this branch carries that summary yet, so nothing shown today is wrong. This pass does not cover how the choices are drawn, which the Design reviewer failed and the Builder is changing now.

## What you asked me to check

| Point | Result |
|---|---|
| A real question's choices, through `createDesk` and `deskWorld` | **Holds.** My round 1 reproduction gave 1 blank Answer; it now gives 2, A and B. They show before the project's page is read, and after. |
| Other question forms | **Hold.** Numbered, unsplittable and no-OPTIONS questions give the same single link as `answerButtons`. A v2.5 question gives its text to copy. |
| Each stand-in backed by a live test | **Holds.** Question, stop, readiness, failure and Ahead's plan each have one. The gate stand-in is gone. With `held` emptied in a scratch copy, 8 of the 12 live tests fail. |
| Run tag | **Holds.** Commits, merges and the records a run wrote open `/actions/runs/<id>`, and the session stays "not recorded". A malformed `gha-abc` gets no tag. A run-made merge now reads Run instead of PR; AC13 allows either, and its pull request stays among its links. |
| Portfolio `questions/` read | **Stays within its call.** With 42 files to read, it made one blob call per read (25, then 16), then none. Templates and READMEs are skipped. |
| `BUILT_FORM` | **Holds.** I kept a form 1 list holding a false event, then reopened with a silent network. The false event was dropped, and the list was rebuilt from the kept reads with the run links. |
| Row state in view.mjs (ca33d16e) | **Read from the drawing.** It comes from the row's `tl-wait live` class (view.mjs:224), which timeline.css:210 colours with the waiting token. A row with no known wait gets no state. |
| 067da9cf | It only hands the portfolio's list back to the other branch. The test line it drops checked that list's titles, not the answers. |

## The gate card's plain words
**They do not reach the live sheet. The Builder is right, and I tested it.**
- I put the locked AC57B gate case, with its "In plain words" block, behind the real desk. Handed the file directly, `decodedCard` gives "One view of the agents' work and the owner's needs." The live sheet says "The idea: not recorded".
- **Cause:** `pageFileClass` (src/lib/scheduler.js:57) leaves out `docs/gates/`, `heldTexts` (src/public/timeline.js:315) takes only `queue/` and `questions/`, and the desk's snapshot held no record of the file.
- The reader also says "The desk has not read this file" for a gate case.

**A frozen line requires it in M7.** AC55, under "The timeline (D2; M7)" (specs/S-020.md:434):
- "once the record exists, it shows the record's value (J17)" (:453)
- Its places include "The parts of every card (DecodedCard, …; AC57): the idea, what is established and not yet, next, heading, the outlook and its marks" (:457)

AC57 itself (:474) sits under the M8 heading, but AC55 names these parts for M7.

## Findings
1. **Not blocking this piece, but owed by M7: the gate case text, above.** It is older than this piece and outside its brief. Fix it, or record it as a known gap, before M7 is accepted. Otherwise the first gate document with the block will wrongly show "not recorded". The locked AC57B gate check passes because it is handed the file directly.
2. **Not blocking: a join hazard on `BUILT_FORM`.** This branch and S-020-pull-words (4680532f) both set it to 2, for different reasons. If both join before any device gets either, 2 is right. If one reaches a device first, the other must use 3.
3. **Not blocking: a large portfolio read takes longer.** More than 25 unread portfolio files need a second read about 5 minutes later, and the portfolio does not count as read until then.
4. **Not blocking: portfolio cards with a non-standard name** (I tried `queue/my-pick.md`) offer only Open on GitHub. No false "not read" line appears.
5. **Round 1's findings 1 to 4 and check 61 are answered.** The portfolio's answers work once its steps are dated, which you say another builder has.

## What I ran
- **Locked files:** 28 files under the S-025 hooks, at 31d71c9a and 067da9cf, 390 results each.
  - Base: 291 pass, 45 fail, 54 skipped. Head: 309 pass, 27 fail, 54 skipped.
  - 18 went red to green, check 61 among them. None went green to red.
  - Only AC20's failure message changed. It still fails on the core Waiting screen's lists.
- **The piece's two test files:** 23 pass, 0 fail.
- **surface_guard and v3_checks scope:** both OK, rerun at 02:38 UTC after `origin/main` was back at 4bbe2c8c.
- **Generated copies** in src/public/lib match for every src/lib file this branch changed.

**About the `origin/main` fault:** the locked comparison began at about 02:33:40, inside your window. It reads the project histories from the separate clones, which the fault did not touch. The one file that can fall back to the shared `origin/main` (s018-j1-rows) uses it only when the checkout lacks a file, and its results were the same on both sides. I did not rerun it.

## Reviewer checklist
1. **Mechanism:** real, shown through the desk's own reads.
2. **Tests:** stronger. No locked file was touched.
3. **Likeliest failures in use:** a question with no choices, an unread record and an old kept list are covered. A gate's plain words are not.
4. **New data flow:** only the portfolio's question files, through the existing read.
5. **Active rulings:** none broken.
6. **Redesign:** does not apply.
7. **Surface:** inside the Builder's.

## Limits
- I did not repeat the desk suite, as you asked, and did not run the S-025 page and reads files. The Builder reports 8 of their 25 tests as not run.
- No real browser, and no pull request body to judge yet.
- The container restarted mid-round and lost the first locked run. The figures above are from a full rerun.
- I read the Builder's return as claims only. Nothing came from memory.
- My worktrees are removed. Small `rv5-*` scripts and logs remain in /tmp/claude-0/s/833008158648/scratchpad; `rv5-gate3.mjs` is the gate reproduction and needs a worktree of 067da9cf at `rv5`.

## Open questions
1. **Chief of Staff:** who takes the gate case text? It means one more file type read, in scheduler.js or `deskWorld`.
2. **Chief of Staff:** will this branch and S-020-pull-words reach devices together? That decides whether `BUILT_FORM` stays 2.

