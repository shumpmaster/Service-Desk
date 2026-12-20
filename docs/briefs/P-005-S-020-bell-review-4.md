# Brief: Reviewer and Design reviewer, piece 13 (the bell), round 4 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 3 (752118af) failed both of your reviews, each on one point. Your verdicts are pending/reviews/S-020-pieces/_reviewer-bell-round3.md and _design-bell-round3.md. The brief answering them is pending/docs/briefs/P-005-S-020-builder-bell-4.md. All three are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range 752118af..64d23029 on build/builder/S-020-bell:
- e6bd0fc3: merges item/P-005 at c6462c87;
- 01371841: round 4;
- 64d23029: the welcome when storage can't be written.

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at 64d23029, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head 64d23029, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied after each run. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**Calls the Chief of Staff made (L-0070), to test:**
- **Mark as seen writes, for every counted project, `min(list's as-of time, tap)`**, never earlier than the previous look. This applies to a list kept from an earlier visit and to one read in this visit. It is my reading of L-0095's "nothing lost", to be recorded in the ledger at the join.
- **A counted project whose list is strictly older than its look** reads "Nothing to compare yet". A list read at the exact moment of the look counts as compared.
- **Mark as seen is offered only when a tap would change a stored look.**
- **The welcome** names Mark as seen only when the sheet offers it. With no project counted, it says where the count starts. When storage can't be written, it uses the sheet's can't-keep words.
- **The portfolio is marked by an explicit `lists: false`.** timeline.js now has 5 hunks against 3fe8bd6c, which I accept.
- **The Builder's new words**, to judge for plainness and truth:
  - "Compared with your last look: …"
  - "X has no last look on this device yet: Mark as seen starts the count there."
  - "X's list was read at …, before you last looked, at …: it is compared once it is read again."
  - the "Nothing counted" heading.
- **Carried as follow-ups, not findings:**
  - the quiet sheet's "You looked at" line can't appear on the live desk;
  - #/t/bell opens over an empty frame;
  - no web font is loaded.

**Reviewer:**
- Check R3-B1 with your probe P2 (look 09:00, list 10:00, event 12:00, tap 15:00), and N-A to N-D.
- Try again to lose an event through Mark as seen, and to find a button that writes nothing.
- Run the locked runners S-025, S-024, S-023 and S-020 at c6462c87 and 64d23029, comparing by test name, with the set of results per name.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..64d23029 --branch build/builder/S-020-bell`.
- Check the authors and trailers of the new commits.

**Design reviewer:**
- Check your round 3 finding (the welcome), and your non-blocking points on words said twice.
- Render at 360 and 414 px, light and dark:
  - the welcome in every state: a project counted, none counted, only the portfolio, storage can't be written;
  - the bell with "Nothing to compare yet";
  - the quiet sheet;
  - the no-project sheet.

Words must be plain and true, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
