# Brief: Builder, home's phase (P-005, M7, Build gate)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 20 December 2026.*

Work in the worktree /tmp/claude-0/s/249873984055/scratchpad/wt-home, on branch build/builder/S-020-home-phase, made from item/P-005 at 09c02d91. Read AGENTS.md, .claude/agents/builder.md, specs/S-020.md (AC52) and specs/S-025.md (AC12) first.

**The owner's ruling** (questions/P-005-home-phase.md; the answer, verbatim, "Fix home's reading (Recommended)", is in /tmp/claude-0/s/249873984055/scratchpad/home-phase-ruling.md): home loads the rulings of the gates its open project item has passed, so its phase rule counts them and home names the same phase as the project's page from the first read.

**The fault.** Home's phase (src/lib/tl-home.js `phaseOf`, :173-190) counts the phase gates passed from their rulings, decisions/<item>/<gate>-<n>.md with `proceed`. But the read plan (src/lib/model.js `neededReads`, :296-312) loads a gate ruling only for a card that is raised in the two log months or waiting on the owner. A gate passed long ago is never loaded, so `decisionOf` returns null and home falls back to the first phase. On Service-Desk's main (1c93efa), P-005 has dor-3, criteria-9 and criteria-12 with `Decision: proceed`; loaded, the same rule gives Build, while home shows Discovery until the page's first whole read (timeline.js:370-376; the Reviewer's sweep finding 6, reviews/S-020-pieces/_reviewer-sweep-round1.md).

**What to build.**
1. For a v3 project, the read plan also loads, for the open project item that `phaseOf` picks (the newest open `kind = "project"` status file), every ruling decisions/<item>/dor-<n>.md, criteria-<n>.md and launch-<n>.md in the tree (not the -notes files). Each blob is read once per sha and cached as other records are. Keep the change small; it must not hold back a read (follow how the existing optional reads behave if a required read would make a first open slower; say which you chose and why).
2. Home's phase then comes out right from the desk's first read; the page's label still takes over after its first whole read (L-0097). Keep timeline.js's existing hand-over.
3. Tests: a model test with sample records where the passed-gate rulings are not raised cards (as on Service-Desk) and home's phase must be Build; it must fail with your read-plan change reverted (prove it on a copy, then restore). Also run the clone-gated s020-first-open test with the clones below and report home's phase before and after the page's read.
4. Small, while you are here: fake-dom's `>` (child combinator) support has no test of its own (handoff part 50, Still open 4). Add one.

**Leave as is.** Everything else; the map card's height and "No estimate yet" beside Reached are ruled as built (questions/P-005-map-height.md, questions/P-005-reached-estimate.md).

**Checks before you report.**
- `npm --prefix src ci` if needed, then `npm --prefix src test`, the build, and `cmp` of src/lib against src/public/lib for every file you touch.
- `python3 governance/checks/surface_guard.py diff --range 09c02d91..HEAD --branch build/builder/S-020-home-phase`.
- The locked runners tests/acceptance/S-025, S-024, S-023 and S-020 at 09c02d91 and at your head, with `S018_CLONES=/tmp/claude-0/s/249873984055/scratchpad/clones`, a TMPDIR of your own per run emptied only after that run has finished, S-025 in a job of its own (it takes 60 to 105 minutes). Compare the result per test name, and the failure messages of tests failing on both sides; a new message inside an already-failing test is a regression. Expect no change except tests your fix turns green.

**Commits.** As `git -c user.name=builder -c user.email=builder@agents.invalid commit`. The message's subject is a plain title; it ends with ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-home-1`, `Spec: S-020`, on consecutive lines. No co-author lines, no model names. Never amend. Push the branch (`git push -u origin build/builder/S-020-home-phase`). Stop only processes you started, by their id. Do not end your turn waiting for runs: wait for them.

**Return.** The six-part contract: changed (by file), why, verified (commands and numbers), undone, needed outside your surface, open questions.
