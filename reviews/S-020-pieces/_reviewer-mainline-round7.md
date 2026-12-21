*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 3449d1fc, round 7 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-7.md and before).*

Verdict: PASS
Outcome: Taken together, 8ede4500..3449d1fc is round 8's code plus store version 3: a v2 store is never restored and its name is deleted, and my sweep found no wrong frozen date outside the change-and-restore limit, but the owner was told that limit covers frozen specs only, and one of the limit tests is a draft spec.

**Checklist used.** My launch instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12. That file is not in Service-Desk: there is no docs/archive/, as reviews/541/reviewer.md:6 and reviews/536/reviewer.md:10 also found. I reviewed against AGENTS.md, CLAUDE.md and the brief. The PR-body rule ("What this means for you" first) does not apply yet. The REST API shows no pull request from build/builder/S-020-mainline, so there is no body to judge. It must be checked when the PR is opened.

**What I ran** (all in /tmp/claude-0/s/249873984055/scratchpad)
- **Setup.** I used detached `git clone --shared` copies rather than `git worktree add`, so the repository's worktree records were not touched. They were at 3449d1fc and 8ede4500, plus 397501c9, f67bfe74 and 907ccd2c as writers of earlier stores. I ran `npm ci` in head and base, used S018_CLONES=…/clones and a TMPDIR per run. All copies and TMPDIRs are now removed. The dr-ml7 worktrees belong to the Design reviewer and I left them alone.
- **`npm --prefix src test`:** at 3449d1fc, 2005 tests, all pass. At 8ede4500, 2002, all pass. The three extra tests are round 9 (a), round 9 (b) and round 10.
- **Build:** `build: PASS (3 connected projects; 58 page modules in step)` at both shas.
- **`cmp`** of src/lib/scheduler.js and src/public/lib/scheduler.js: identical.
- **`surface_guard.py diff --range 8ede4500..3449d1fc --branch build/builder/S-020-mainline`:** `OK: 3 commit(s) … checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **Locked runners, compared per test name and failure message (base vs head):**

  | Runner | Tests | Pass | Fail | Status or message changes |
  |---|---|---|---|---|
  | S-020 | 518 | 333 | 106 | 0 |
  | S-023 | 525 | 347 | 98 | 0 |
  | S-024 | 533 | 356 | 97 | 0 |

  The failures exist at both shas and do not change. Output is in rv7-out/.
- **Revert check** on tests/desk/s020-mainline-kept.test.mjs at 3449d1fc:
  - With 8ede4500's scheduler, only "finding 1 (S-025 AC4)…" fails (20 pass, 1 fail). So the net code change is the store version alone.
  - With 907ccd2c's scheduler (round 9's drop), 6 fail: 11, 12, 16, round 9 (a), round 9 (b) and round 10.
  - With 3449d1fc's own scheduler, 21 pass.
- **Commits.** Author and committer of all three are `builder <builder@agents.invalid>`. Each has `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-9` (4ff22c83, 907ccd2c) or `…/builder-mainline-10` (3449d1fc), and `Spec: S-020`. `git interpret-trailers --parse` reads them all. No model names or co-author lines.
- **v2 store (round 6 finding 2): closed.**
  - scheduler.js:2213-2215: PAGE_STORE_VERSION is 3, and oldPageStoreNames now includes `#page-v2`.
  - :680-681: the old names are removed before the load, and only the `#page-v3` name is loaded.
  - :2285: `restore` refuses any `k.v !== 3`.
  - 397501c9, f67bfe74 and 8ede4500 all wrote v2. In the sweep, every v2 store from them (about 800 restores) was refused at head.
  - The test at s020-mainline-kept.test.mjs:170-194 asserts a v2 store is not restored, its name is deleted, and the event is read afresh.
- **Sweep** (rv7-scripts/sweep4.mjs, a new version of round 6's that uses a commit graph):
  - Pushes of one commit, pushes of 2-3 commits, merges from the current head or an older main commit, gaps where the kept device skips heads, and frozen_at as a day, a named sha or absent.
  - Keep and restore at every step, and writer builds switching to head.
  - The fresh device reads history with git's default history simplification.
  - Excluded: a trajectory from the first move whose two ends have the same spec text but whose new history changes the spec inside the move (the L-0112 limit).
  - Seeds 1-12, about 15,000 compared steps, no errors, and no history read on any push (S-025 AC4).
  - Every disagreement between kept and fresh was either:
    - the kept device matching S-020's own rule (:120/:510) where the fresh device gives an older commit or none, or
    - frozen_at naming a merge on the main line, which the kept device dates and the fresh device does not.
  - The result is the same at 8ede4500, and with round 9 (907ccd2c) as the writer.
  - **No wrong date outside L-0112.**

**Findings**
1. **Not blocking, but needs a decision: the limit the owner was told about is narrower than the one the tests show.**
   - decisions/questions/P-005-kept-freeze.md puts the question as "wrong only if one merge changes a **frozen** spec and restores its exact text". L-0112's decision line says the same (docs/LEDGER.md:1509 on origin/item/P-005).
   - Round 9 (b) (tests/desk/s020-mainline-kept.test.mjs:517-528, assertion :526) is a **draft** spec frozen and reverted inside one two-commit push. The kept device gives H, a draft commit, where a fresh device gives X3. This is round 6 finding 1 itself.
   - The limit also covers pushes of several commits and gaps (a phone closed across several pushes), not only "one merge". The code comment at scheduler.js:2406-2409 and the commit message state it correctly as "a move that changes a spec".
   - Your brief rules round 6 finding 1 a limit, so I do not fail on it. Read word for word, though, L-0112 does not cover (b).
   - Round 9 (a) (:493-515) is a frozen spec and matches the ledger exactly.
2. **Not blocking, and older than this range: kept and fresh devices can differ, with the kept device the one that matches the spec.** When a merge takes a side branch's copy of a spec, GitHub's path history skips main-line changes. A fresh device then dates by frozen_at day to an older commit, or gives none for a frozen_at that names the merge. The kept device, having seen those commits, gives S-020:510/:120's answer. Strictly this is an AC47 sameness gap, but on the fresh side. It is the frozen-date version of S-025's open question 6. 8ede4500 gives the same result.
3. **Not blocking.** S-025 AC4 moves to a new store name "when its form changes". v3 keeps v2's form and changes the name only to discard stores that may be wrong. That is stricter than AC4 asks and matches L-0112's decision. A kept device does one first-open read per project after the update.

**Open questions**
- Should the owner be told that the ruled limit also covers a draft spec frozen and reverted inside one move, and pushes of several commits or a phone's gap, not only "one merge" on a frozen spec? Or should L-0112's wording be widened to match what tests :493-528 assert?
- Should finding 2, where a fresh device disagrees with S-020:510 after side-branch merges, join S-025's open question 6 or the planned S-025 history re-read item?
- The reviewer instructions still cite docs/archive/OPERATING_MODEL_v2.5.1.md §12, which Service-Desk does not have. Should they cite AGENTS.md instead?

Evidence kept: /tmp/claude-0/s/249873984055/scratchpad/rv7-out (unit, build and runner TAP at both shas) and /tmp/claude-0/s/249873984055/scratchpad/rv7-scripts (run.sh, h.mjs, sweep4.mjs). Nothing here came from memory. Nothing new to save.
