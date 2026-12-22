*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 8ede4500, round 6 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-6.md and before).*

Verdict: FAIL
Outcome: 8ede4500 closes round 5's finding 1, but a kept device can still give the wrong date for a freeze in two other ways, and both are in this branch.

**What I ran**
All of this ran in my own detached worktrees, each with `npm ci`, using `S018_CLONES` set to the scratchpad clones folder and a separate TMPDIR per run. The worktrees were at 8ede4500, f1dc6f43, f67bfe74, 397501c9, eba056dd, origin/item/P-005, plus one revert copy. I removed all of them and the TMPDIRs afterwards. I did not read the Builder's returns.

- **Unit tests (`npm --prefix src test`):** 2002 pass, 0 fail at 8ede4500; 2000 pass, 0 fail at f1dc6f43. The two extra are the new tests 17 and 18.
- **Build:** `build: PASS (3 connected projects; 58 page modules in step)` at both commits.
- **`cmp src/lib/scheduler.js src/public/lib/scheduler.js`:** identical.
- **Surface guard (`surface_guard.py diff --range f1dc6f43..8ede4500 --branch build/builder/S-020-mainline`):** `OK: 1 commit(s) ... checked`, exit 0.
- **Locked runners, compared per test name and failure message** (same names and pass/fail at both commits; no failure message differs):

| Runner | Pass | Fail | Tests |
|---|---|---|---|
| S-020 | 333 | 106 | 517 |
| S-023 | 347 | 98 | 524 |
| S-024 | 356 | 97 | 532 |

- **Revert check:**
  - With the scheduler change reverted (the source then matches f1dc6f43 byte for byte), test 17 fails and test 18 passes.
  - Reverting only the new check in `form()` fails test 17 at "form() reads a recorded push only where its `at` is the tree last taken".
  - Reverting only the restore change fails test 17 at "the record without `at` is dropped".
- **Author and trailers:**
  - Author and committer are both `builder <builder@agents.invalid>`.
  - The commit carries `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-8` and `Spec: S-020`.
  - No model names appear in the commit message or the diff. The title is plain words.
- **Probes:**
  - Real stores written by f67bfe74, 397501c9, eba056dd and f1dc6f43, restored at 8ede4500.
  - A random sweep of about 1,000 push sequences. Each was run with keep and restore at every step, and with a switch from each older build at every step, then compared with a fresh device at every step.
  - The Design reviewer's scenario on both devices at f67bfe74, f1dc6f43 and 8ede4500.

**Round 5 finding 1, rerun: fixed**
I wrote the store with the f67bfe74 build and with the 397501c9 build. Each kept a record from P1 with no `at` through the two-commit push to R2. Restored at 8ede4500, the record is dropped and the device shows no event. A fresh device dates it at R2. At f1dc6f43 the same store still gave P1.

**Findings**

1. **Blocking. A change made and undone inside one push before any record exists is unseen, so a kept device dates the freeze wrongly.**
   - Where: src/lib/scheduler.js:2417-2418 at 8ede4500, the line `if (s.changes.has(p) && !s.grown.has(p) && isSha(s.filesAt)) { s.grown.set(p, s.filesAt); ...`.
   - The cause: a spec history read at an earlier commit is marked complete up to the tree last taken. That is wrong when the move to that tree was several commits that changed the spec and restored its text. The code already drops a push record on such a move (:2402-2408), but it never marks the held history as incomplete.
   - Case (a) uses the Design reviewer's own sequence, with the device having read at X2 and X4 on a later day. X2 freezes with frozen_at 11-15. One push of R1 and R2 on 11-15 unfreezes and refreezes with the same text. X4 edits the body on 11-16. A fresh device gives R2; the kept device gives X2, through `heldHolds` (:2706-2726).
   - Case (b): the device read at H while the spec was drafted. One push on 11-15 holds X2 (freezes with frozen_at 11-15) and X3 (reverts to the draft). Then X4 refreezes with the same text on 11-16. A fresh device gives X3; the kept device gives H, the drafting commit. This happens with keep and restore at each step, after a restore, and within one session, through `pushedChanges` (:2766-2768).
   - Both cases give the same wrong answer at f1dc6f43, f67bfe74 and 397501c9. So 8ede4500 did not cause this, but the branch did: origin/item/P-005 has no push-record logic.
   - In the sweep, every wrong date came from a sequence with such a hidden change and restore. Leaving those sequences out gave 0 wrong dates in about 16,800 comparisons (seeds 2-4).
   - A fix would mark the held history incomplete on any tree move that is not one single-parent step.

2. **Blocking (the same kind as round 5 finding 1, only partly closed). A store from f67bfe74 or 397501c9 that went one push further restores with an already wrong history.**
   - Where: src/lib/scheduler.js:2299-2306.
   - The sequence: the old build passes through the hidden R1+R2 push, then records Z, a one-commit body edit. It folds P1 into the held history, which becomes [P1, H], and keeps a record at Z with no `at`.
   - Restored at 8ede4500, that record is kept, because its commit is the tree kept, and the device gives P1. A fresh device gives R2. f1dc6f43 gives the same, so this is not a regression.
   - The new restore rule cannot detect a history that was already folded wrongly. Only discarding such stores would, for example by raising `PAGE_STORE_VERSION`. The commit message says the version was left unchanged on purpose.
   - The sweep found 2 to 4 more cases of this kind per 300 sequences.
   - Whether this blocks depends on whether those builds ever ran on a real device (see open question 1).

3. **Not blocking. The Design reviewer's question.**
   - Same scenario: X1 drafts, X2 freezes, one push of R1 (unfreezes) and R2 (refreezes with the same text), X4 edits only the body, all on the frozen_at day.
   - A fresh device dates the freeze at X4 at f67bfe74, at f1dc6f43 and at 8ede4500. A kept device gives none at f1dc6f43 and 8ede4500, which AC1 allows. At f67bfe74 the kept device gives X2 at R2, which is round 5's fault.
   - This is a fault against S-020 :120 and :606, where :606 is the trace-table copy of :120's text. X4 did not freeze anything; R2 is the commit after which line 3 starts `status: frozen`.
   - The cause is the day rule in `frozenBy`: it takes the last change on or before frozen_at (src/lib/recordevents.js:324-326). The same rule is on origin/item/P-005 (recordevents.js:329-331), so the fault came before this branch. When X4 falls on a later day, a fresh device correctly gives R2.
   - The same rule also picks X3, the revert, in finding 1 case (b), which is also against :120.

4. **Not blocking.** Test 18 still passes with the fix reverted. It guards the path that keeps a record, but it does not detect a revert. Test 17 does.

5. **Not blocking.** The `Agent-Session` value has a `/builder-mainline-8` suffix. That is Model-Lab's form; Service-Desk's CLAUDE.md asks for the bare session id. It matches the branch's earlier commits, and the guard accepted it.

**Checklist**
- docs/archive/OPERATING_MODEL_v2.5.1.md and docs/archive/ are not in Service-Desk, so I reviewed against AGENTS.md §1 and §4, CLAUDE.md and the brief.
- No pull request is open for this branch; REST lists only #473. So there was no body to check for the "What this means for you" opening. Check it when the pull request into item/P-005 opens.

**Open questions**
1. Did f67bfe74 or 397501c9 ever run on a real device? If not, finding 2 can be closed as moot; if so, should the store version be raised?
2. Should the :120 day rule (finding 3) get its own item? It predates this branch.

The probe scripts are in /tmp/claude-0/s/249873984055/scratchpad/rv6-scripts: f1.mjs (round 5 rerun and finding 2), f2.mjs (finding 1 case b), dr.mjs (finding 1 case a and finding 3), sweep.mjs, sweep2.mjs, sweep3.mjs and cmp.py. Each takes worktree paths as arguments, and those worktrees have been removed. Raw outputs are in /tmp/claude-0/s/249873984055/scratchpad/rv6-out. Nothing here came from memory.
