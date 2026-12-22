# Brief: Builder, piece 14 round 3 (summary line, About and Ahead) (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under L-0070.*

Round 2 (98c2cacb) passed the Design reviewer. The Reviewer failed it on one point. Fix that point and the small ones below. Change nothing else.

**1. A closed sheet's DOM disagrees with its view state (Reviewer B1, blocking).** Close Change the order without recording, then reopen it: the sheet shows the discarded moves. The next minute's redraw then puts the rows back while the sheet is open. Ask's said line behaves the same way.
- Cause: `ahClose` (timeline.js ~:559) and the open handler (~:575) set the view state but only toggle `hidden`. The rows and the said line keep their old DOM.
- Fix: on open or close, bring the sheet's DOM to its view state, or redraw at once. A reopened sheet must show the rows in the recorded (or kept) order, with no said line, and a redraw must change nothing.
- Add a desk test: move, close, reopen, then redraw, through sandbox.js's morph. Do the same for Ask's said line.

**2. A closed Ask starts empty (Reviewer N-a).** v56 builds a fresh, empty box each time Ask opens. Clear `text` on close, and test it.

**3. "as last read" on every state while the project can't be read.**
- The next gate's row ("· Not reached", tl-ahead.js ~:377): Reviewer N-c.
- About's phase list ("Build · Now"): Design 4.

**4. A leftover milestone draws as if it were part of Launch (Design 1).** With no heading, loose milestones sit after Launch's steps (tl-ahead.js ~:483). A milestone whose plan line names its phase (for example "phase: Design") draws under that phase. A milestone with no phase on record draws in a group with a plain heading that says so, such as "Not in a phase on record". Test both.

**5. A reached milestone shows as Planned (Design 2).** `planOf` (tl-ahead.js ~:127-138) ignores "· reached: <date>". Read it, and draw the milestone as reached with its date, as the design's reached state does. Test it.

**6. Focus after Record the order (Design 7).** After recording and closing, focus goes back to the Change the order button (timeline.js ~:394).

**Leave as is (recorded as follow-ups):**
- the whole-page swap of `redrawHere` loses focus inside an open sheet when Earlier finishes (Reviewer N-b, older than this piece);
- a full reload loses an open sheet;
- About while checking shows a known wait under "Checking".

**My reading, to be recorded in the ledger at the join:** AC52's "the project's phase from its status file" is the phase the page's pill shows, read from the project's own records on its page. Home's reading is not used.

**Where, identity and runs.**
- Work in /tmp/claude-0/s/370755368728/scratchpad/wt-ahead on build/builder/S-020-ahead-2. First merge item/P-005 (c6462c87) with `--no-ff`.
- Commit with `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-14c` and `Spec: S-020`. End each message with ONE trailer paragraph: `Outcome:`, `Agent-Session:` and `Spec:` on consecutive lines. Never amend or force.
- Keep timeline.js at three hunks against 3fe8bd6c if you can; if not, say why.
- Run the locked runners at c6462c87 and your head, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR emptied after each run. Compare the set of results per test name.
- Run the desk tests, the build, `cmp` and `surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-ahead-2`.

Do not read reviews/ or anything named *review*. Return the six-part contract.
