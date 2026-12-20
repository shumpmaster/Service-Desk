# Brief: Builder, piece 15 (the sweep), round 2 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 1 (88cc13f4 on build/builder/S-020-sweep, from 0786129a) passed the Design reviewer and failed the Reviewer on two missing tests. Their verdicts are pending/reviews/S-020-pieces/_reviewer-sweep-round1.md and _design-sweep-round1.md. Your round 1 brief is pending/docs/briefs/P-005-S-020-builder-sweep.md. All paths are under /tmp/claude-0/s/370755368728/scratchpad/. Keep working in wt-sweep, on the same branch, from 88cc13f4.

**Blocking, do first.**
1. **N-2 needs a test.** scheduler.js:1895 sets `st.pageAsOf = start`. Reverting it to `st.lastSuccessAt` leaves the suite green. Add a test that fails on that revert, using the fakeClock scheduler setup in s020-sweep.test.mjs:194: the list's time is the cycle's start, and Mark as seen never writes past an event made while the cycle ran.
2. **The Now row's time needs a test.** tl-page.js:596 takes "Read …" from the list's time (`listAt || at`). Reverting it to `at` leaves the suite green. Add a model test that fails on that revert.

Prove both: apply each revert on a copy, see the new test fail, and restore.

**Also this round (decided under L-0070).**
3. **Leaving a page for a core screen.** timeline.js:822 calls `world.left` only for home, Needs you, More or another project. Leaving for a core screen (sandbox.js:5535, `leftPlace`) does not, so the page's later reads go on. Make leaving to any place that is not the page stop wanting it, with a test.
4. **A reached milestone's Ahead row keeps "No estimate yet".** AC55 names AheadSection's rough finish as "No estimate yet" until T31 exists. Dropping it beside Reached goes past the spec's words, and the spec's meaning is the owner's. Put it back on the row (tl-ahead.js:395), as the card already has it, and fix the tests to match.
5. **Piece 10 round 11's moment before 4 minutes.** Pin, at s020-sweep.test.mjs:264 or beside it, that a kept, never-whole read whose desk read fails shows "Checking" before 4 minutes, and that AC14a's banner joins after.
6. **Behaviour tests where only source text is read.** Map focus going back to the filter button after a cut and after "Show everything" (s020-sweep-ahead.test.mjs:107) gets a fake-DOM behaviour test, in the form of s020-page-2.test.mjs:133. The spacing and token checks may stay as source reads.
7. **Design follow-ups.**
   - The sessions sheet's line at tl-page.js:913–916, "No session's own lines place it in Service-Desk, so none is listed here", is hard to read when sessions' lines are read from the project but their `projects` reads "not recorded". Say plainly what is true, in the glossary's words; do not call a scheduler run "a session" (:658).
   - Gaps: `.tl-blnot` 8 px above, as v56's `.bl-not`; between `.tl-ah-p` lines 8 px, as v56.
   - The two raw colours (timeline.css:216 and :450) are v56's values: leave them.

**Leave as is.** Home keeps its status-file phase until the page's first whole read (report it; it goes to the owner in the handoff). The map card's height, gate lines, the web font, the minute's redraw, #/t/more.

**Checks before you report.**
- `npm --prefix src test`, the build, `cmp` of src/lib against src/public/lib.
- `surface_guard.py diff --range 0786129a..HEAD --branch build/builder/S-020-sweep`.
- The locked runners S-025, S-024, S-023 and S-020 at 88cc13f4 and at your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, a TMPDIR per run emptied only after that run has finished, S-025 in a job of its own. Compare the set of results per test name and the failure messages of tests failing on both sides. Expect no change.
- If you touch CSS: Chromium at 360 and 414 px, light and dark, on the page's real CSS, for the places you changed.

**Commits.** As `git -c user.name=builder -c user.email=builder@agents.invalid commit`. The message ends with ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-15b`, `Spec: S-020`, on consecutive lines. No co-author lines, no model names. Push the branch. Stop only processes you started. Do not end your turn waiting for runs: wait for them.

**Return.** What changed, why, what you verified (with the numbers), what is undone, and open questions.
