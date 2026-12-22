Verdict: PASS
Outcome: The core Waiting screen now gives a hold card, a merge card and a missing card J4's own names, check 77 goes green and nothing else regresses; only the known scope failure on src/lib/board.js stands in the way of joining.

**Reviewed:** build/builder/S-020-core-names, d7bb36b2..42611a8d, in my own detached worktrees, now removed. I did not read the builder's return.

## What I ran
- **Desk suite, whole, once at 42611a8d:** 2028 tests, 2028 pass, 0 fail, 0 skipped, exit 0.
- **Ten locked files the change can reach, base and head, under the S-020, S-023 and S-024 hooks:**
  - Files: S-020 j4-waiting, d2-ac12-13-53-56-words, ac57, ac62, ac63 and j13; S-018 ac38, ac40b and j10; S-024 reading.
  - Base: 66 pass, 24 fail, 1 skipped. Head: 67 pass, 23 fail, 1 skipped.
  - The only status change is check 77 (AC53, the three kinds on the core Waiting screen), red to green.
  - Only checks 87 (AC18/AC58) and 88 (AC20) changed message, because `views.core` now exists. The other 21 failures read the same.
- **surface_guard:** OK, 2 commits.
- **Build:** PASS, 58 page modules in step.
- **Reverting the fix, in a scratch copy:**
  - With all of src/ put back, the first two new tests fail.
  - With only sandbox.js put back, the first fails.
  - The third passes either way; it tests the adapter's honesty, not the fix.
- **Live page under the fake DOM, base and head:** I opened all three kinds, with a merge card at each step, while waiting, marked Done and kicked back. Each row and sheet head has the right J4 name. A kicked-back card's sheet head still names the card. A pull request's row and sheet are unchanged.

## Scope
- **board.js is the one file outside.** `v3_checks scope` gives one violation: 12a16159, src/lib/board.js.
- **The change truly needs it.** The kind words are made there (:397, :604, :611, :616). src/public/lib/board.js must be a copy of it, and AC20 itself cites src/lib/board.js for these kinds.
- **The owner's question may not be needed.**
  - S-020's "Areas touched" opens with `src/lib/** (src/lib/api.js, … named among them)`, which covers board.js in plain words.
  - The check drops that pattern because of the bracket. L-0103 records this misreading, and L-0101 (2) sent the fix to the operating model.
  - The 3.10.2 version of the check (orch/P-005-take-3.10.2, 12245f8a), run on this same range, says "OK: every spec-scoped commit stays inside its spec's Areas touched".
  - 12245f8a is not on origin/main as my copy has it. If 3.10.2 lands first, no widening is needed. Otherwise use a ledger entry like L-0103.

## Must decision cards and gates take J4's names on the core Waiting screen?
**Yes, by J4 and AC20, and at M8. M7 does not owe it.** No single sentence says "decision cards and gates on the core Waiting screen"; it follows from these lines of specs/S-020.md together.

- **J4 (:708) settles the names.**
  - The list goes to "home's priority list, Needs you, each project's pill and wait sheet, every core screen not yet replaced…".
  - "`name` is the card's kind in the desk's words (`dor-fail` Readiness card, `stop` Stop card, `failure` Failure card; `dor`, `criteria` and `launch` the Design, Build and Launch gates), one name per kind everywhere (AC53)."
- **AC20 (:467) points the same way.** Core screens' rows are "drawn as each core screen already draws its waiting rows, in its existing row form, with the kind's name (J4)". Strictly, that sentence is about the deploys and handovers being added.
- **AC53 (:450) is narrower.**
  - Its general sentence lists "on home, in Needs you, on the project's pill and wait sheet (WaitSheet), in the bell's sheet, on its own sheet and in the Words sheet". It does not list the core Waiting screen.
  - It names that screen only for "the three new kinds' names, J4's ("Hold card", "Merge by hand", "Merge conflict", "Card file not found"), are the same on J4, on the core Waiting screen and on every timeline screen that draws them".
- **Check 88 holds every kind to it** (s020-j4-waiting.test.mjs:178): "draws … not J4's … (AC20, AC53: "the same on J4, on the core Waiting screen")". At head it reports `["card","Decision"], not J4's ["card","Stop card"]` and `["gate","Gate · Design"], not J4's ["gate","Design gate"]`. Check 77 (words test :234) filters to hold, merge and missing card only.
- **The milestone comes from the headings alone.** AC53 is under "### The timeline (D2; M7)" (:434). AC20 is under "### What needs the owner (D3; M8)" (:463).

So this piece rightly leaves "Decision" and "Gate · Build" as they are.

## Findings, none blocking the code
1. **Blocking the join only, known: the scope failure above.** It clears with 3.10.2 or a ledger entry.
2. **Non-blocking, for M8: check 88 now shows more than names and handovers.**
   - The core screen lists no deploy in the deploy-waiting case, where J4 lists two.
   - Its order differs from J4's `order`. In sd-2026-11-13 it puts two questions before P-005-dor-3; J4 puts the gate first.
   - In po-main it lists Personal-Org-Operating-Model's Q-033, Q-034 and Q-035 as waiting, where J4 lists none. J4 (:708) counts them as answered by reviews/S-04x/_owner-answer files.
   - The last is an answered question shown as waiting. This piece did not cause it, but the adapter's own list of what is not built (tests/desk/S-018/adapter.mjs) names only deploys and handovers for this screen. Add the order, the names and the answered questions to M8's brief.
3. **Non-blocking: core.mjs always reports `state` as 'waiting on you'.** Its header says the state comes from the lane or section the card stands in. That is true for every row it returns today, but it would not notice a row drawn in another state.
4. **Non-blocking: the core project page still says "a governance hold" and "a merge of P-002"** (board.js `shortName`). These are short names made from the card's id, on a screen AC53's sentence on the three kinds does not name, so I do not count them against it.

I viewed the builder's 360 light shot of the Waiting screen: the longer names fit on one line. I judged no other design point.

## Limits
- I did not run the whole S-025 runner, as briefed.
- No pull request body was given, so the "What this means for you" rule was not tested.
- I found no reviewer checklist to apply in OPERATING_MODEL_v2.5.1 §12; my search of that section showed only the file layout and the AGENTS.md template. I followed the charter and the brief.
- Nothing here came from memory.

## Open questions
1. Will 3.10.2 land before this piece joins? If so, the owner need not be asked about board.js.
2. Should M8's brief say outright that decision cards and gates take J4's names on the core Waiting screen? The desk's own tests that expect "Decision" and "Gate · Build" there would change with it.
