# Brief: Reviewer and Design reviewer, piece 13 (the bell), round 6: the merge round and two word fixes (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 5 (d7b502de) passed both of you. Your round 5 verdicts are pending/reviews/S-020-pieces/_reviewer-bell-round5.md and _design-bell-round5.md. The brief for this round is pending/docs/briefs/P-005-S-020-builder-bell-6.md. All are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range d7b502de..745fbe0e on build/builder/S-020-bell:
- 5bd14793: merges item/P-005 at b1f0304f (piece 14: the summary line, About and Ahead);
- 98ccb8fd: merges piece 10's round 11 (7573724e), which has since joined item/P-005 as c99b0482;
- 745fbe0e: the two word fixes.

Piece 12's merge passed every test and still lost the record files. Look at the merge itself, with the real desk behind the page as well as the fixtures. Check that the bell, piece 14's summary line, About and Ahead, and piece 10's reads all still behave as each did alone.

**Setup.**
- The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at 745fbe0e, with `npm --prefix src ci` done.
- Base: 7573724e, in a detached worktree of your own; remove it when done.
- Use `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` and a TMPDIR per run, emptied only after that run has finished.
- Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**The word fixes, by my call (L-0070):**
1. **Looks held, but the write refused.** The can't-keep words become "Mark as seen can’t be saved on this device right now. The bell still counts from your last saved look." This applies where any look is held (`!b.first`, `cantKeepWords` in tl-bell.js). Where no look can be read, today's words stay.
   - I accept the new words where looks are held but no list has been read yet: the count starts from that look once a list is read.
2. **The quiet sheet under cantKeep.** When every project has been compared, the sheet gives "You looked at …" and then the can't-keep words, in place of "Anything that happens from now shows here, with a dot on the bell."

**Reviewer:**
- Run your 216-state cantKeep sweep again against the new words.
- Probe the merge: the bell sheet and label with piece 14's line on a project's page, and piece 10's L-0093 states.
- Run the locked runners S-025, S-024, S-023 and S-020 at both sides. Compare the set of results per test name, and give S-025 a job of its own.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range 7573724e..745fbe0e --branch build/builder/S-020-bell`.
- Check the authors and trailers of the three new commits.

**Design reviewer:**
- Read both word forms in every bell state you rendered in round 5, at 360 and 414 px, light and dark.
- Check that the bell and piece 14's line sit together on a project's page without clashing.

Words plain, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
