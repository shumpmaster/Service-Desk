# Brief: Reviewer and Design reviewer, piece 13 (the bell), round 5 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026.*

Round 4 (64d23029) failed both of your reviews, each on a storage-can't-be-written state. Your verdicts are pending/reviews/S-020-pieces/_reviewer-bell-round4.md and _design-bell-round4.md. The brief answering them is pending/docs/briefs/P-005-S-020-builder-bell-5.md. All three are under /tmp/claude-0/s/370755368728/scratchpad/.

**What to review.** The range 64d23029..d7b502de on build/builder/S-020-bell:
- 3b200164: round 5;
- d7b502de: under `cantKeep`, "Not counted yet: …" drops "Open a project to count it".

The checkout is /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at d7b502de, with `npm --prefix src ci` done. Locked runs: base c6462c87 (a detached worktree of your own, removed when done), head d7b502de, with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs as before, emptied only after a run has finished. Compare the set of results per test name, and run S-025 in a job of its own. Stop only processes you started. Do not read the Builder's returns. Edit nothing.

**The calls, to test:**
- Under `cantKeep`, in every state (first open or looks held; none, some or all counted; quiet or with new events), no sentence names Mark as seen or promises a count, except the can't-keep words themselves. The welcome gives the can't-keep form.
- **Words:**
  - "Compared with your last look: X (last event …)";
  - stale lists sharing the same times named in one sentence: "The lists of X and Y were read at …, before you last looked, at …: each is compared when the desk next reads it, or when you open its page";
  - a single stale project gets the same sentence for itself.
- **Carried, not findings:**
  - N-2 (the list's time is taken at the end of the read cycle), to be taken up after piece 10 joins;
  - N-3 (an event dated after its list's read);
  - J14's commit-time limit, which goes to the ledger as a known limit;
  - the quiet sheet's "You looked at" line can't appear on the live desk;
  - #/t/bell opens over an empty frame;
  - no web font is loaded.

**Reviewer:**
- Check R4-B1 with your probe ck.mjs, then try every `cantKeep` state for a sentence that names Mark as seen or promises a count.
- Recheck P2, N-A and N-B.
- Run the locked runners S-025, S-024, S-023 and S-020.
- Run `npm --prefix src test`, the build and `cmp`.
- Run `surface_guard.py diff --range c6462c87..d7b502de --branch build/builder/S-020-bell`.
- Check the authors and trailers of the new commits.

**Design reviewer:**
- Check your round 4 finding, and the three word points.
- Render at 360 and 414 px, light and dark:
  - the welcome and sheet under `cantKeep` with none, one and all counted;
  - the quiet sheet;
  - the stale-list sheet with two projects sharing times.

Words plain and true, contrast 4.5:1 or better, tokens only.

**Return.** First line `Verdict: PASS` or `Verdict: FAIL`. Second line `Outcome: <one plain sentence>`. Then what you ran, and the findings, each marked blocking or not, with file and line. Do not repeat the verdict line anywhere else in your return. Never put model names in any file.
