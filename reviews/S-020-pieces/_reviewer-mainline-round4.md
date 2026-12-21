*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at f67bfe74, round 4 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-4.md and before).*

Verdict: FAIL
Outcome: The fix makes the round-3 case and tests 7–11 pass, but a later push that changes a spec and then restores it is invisible to the kept device, so the new fold can now give a drafted spec's frozen event the wrong date where 397501c9 gave none.

**Checklist used.** My instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112). That file is not in /home/user/Service-Desk: `ls docs/archive/` says "No such file or directory", and the repo runs model 3.10.1. As the brief says, I reviewed against AGENTS.md and the brief. My instructions also say a PR body must open with "What this means for you". This round has no PR, only one commit, f67bfe74 on the local build/builder/S-020-mainline, so that item does not apply and is not a finding.

**What I ran** (detached worktrees at f67bfe74 and 397501c9, plus a revert copy; `S018_CLONES` and a TMPDIR per run under the scratchpad, each emptied after its run)
- `npm --prefix src test` at f67bfe74: 1995 tests, 1994 pass, 0 fail, 1 skipped.
- The build: `build: PASS (3 connected projects; 58 page modules in step)`. `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range 397501c9..f67bfe74 --branch build/builder/S-020-mainline`: `OK: 1 commit(s) ... checked`, exit 0.
- Locked runners at both shas:
  - S-024: 8/8 pass at both.
  - S-023: 7/7 pass at both.
  - S-020: 88 pass and 33 fail at both.
  - The pass/fail sets match by test name. After removing paths, shas and durations, the full TAP outputs are identical, failure messages included. The 33 failures are not caused by this commit (for example AC40, AC53, AC54, AC61–AC63, J13, J17).
- Revert copy: f67bfe74 with both scheduler.js files checked out from 397501c9. In tests/desk/s020-mainline-kept.test.mjs, tests 1–6 pass and tests 7–11 fail.
- Author and trailers: author and committer are `builder <builder@agents.invalid>`. One trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-5`, `Spec: S-020`. No model names, no co-author line. This matches earlier rounds and the Builder's brief.
- I reran the round-3 reproduction and my probes as inline node scripts against both trees' src/lib, comparing the kept device with a fresh device:
  - **Round 3 reproduction** (drafted at H, one-commit edit push, one-commit freezing push): kept now gives the freezing commit, as fresh does. 397501c9 gave none. Fixed.
  - **Wrong base** (a kept `grown` that is not the parent of the `pushed` commit), **stale `pushed` sha** (commit not held), **`pushed` commit is a merge**: no fold, no event.
  - **Merge edit push, then a one-commit freeze**: no event on kept (fresh gives one). A known limit, not a guess.
  - **Removal, then re-add frozen**: `pushed` is cleared on removal, the re-add reads its history again, and kept matches fresh.
  - **Rewrite**: `rewrite()` clears `pushed` (src/lib/scheduler.js:2347). Checked by reading the code.
  - **Keep/restore between pushes**: covered by tests 7–10 and by probe A below, which gives the same result in one session and across keep/restore.

**Findings**

1. **Blocking: the fold can date a wrong event (AC1 "no event rather than a guess", and the kept-equals-fresh rule).**
   - **Where:** src/lib/scheduler.js:2388–2393 together with `singleParentChanges` at :2720–2731. The comment at :2378–2381 says that after a fold the history "is then whole to the tree last taken".
   - **Why it fails:** that is false when a multi-commit push between the recorded push and the next change edits the spec and then restores the exact text. The tree at its head is unchanged, so the kept device never sees those commits. Yet the fold moves `grown` up to that head, so `heldHolds` and `pushedChanges` no longer walk back over them.
   - **Reproduction:**
     - Drafted at H (11-14), read and kept.
     - P1 (11-15), a one-commit push, edits the draft.
     - One push of two commits: R1 (11-16) freezes, R2 (11-16) restores P1's text.
     - Z (11-17), a one-commit push, freezes with `frozen_at: 2026-11-16`.
   - **Result:**
     - Fresh device: the event at R2.
     - f67bfe74 kept device: the event at P1, both across keep/restore and in one session. Held changes are `[P1, H]` and `grown` is R2.
     - 397501c9: no event.
   - **This commit causes it.** The fold now applies to edit pushes, so the wrong answer is new in the most common way a spec is made (drafted, edited, frozen).
   - **The same flaw already existed at 397501c9 for freezing pushes** (also not blocking on its own): P1 freezes with `frozen_at` 11-15, R1 and R2 on 11-15 edit the body and restore it, Z edits the body. Both shas give P1 on the kept device and R2 on the fresh one.
   - **Possible fix (for the Builder to decide):**
     - Fold only where the history really is whole up to the next push's parent, for example only where `s.filesAt === x.sha` at the next change.
     - Or, after a fold, set `grown` to `x.sha` rather than `s.filesAt`, and make `pushedChanges` check that the push's parent is `grown`.
     - Add a test for the hidden-revert case.

2. **Not blocking: the Outcome line claims more than holds.** It says a kept device shows the event "after a drafted spec is edited by one-commit pushes and then frozen by one". That fails when the freezing push's own old text was not read (test 11, tests/desk/s020-mainline-kept.test.mjs:318–329), and in the finding-1 case. The commit body admits the first. The Builder's brief asked for an Outcome "that claims no more than holds". Since amending is not allowed, the next commit's Outcome should state the limit.

3. **Remaining limits, judged.** None of these gives a wrong date on its own, so none is blocking:
   - **Freezing push whose own old text is not held:** no event, not a guess. Acceptable.
   - **Multi-commit push:** folds nothing and gives no event (test 11; the round-4 test at :236). Acceptable.
   - **Freezing merge whose `frozen_at` names a branch commit:** the held changes lack that commit, so `frozenBy` gives null and there is no event. Acceptable. I also probed a freezing merge with a day-valued `frozen_at` (11-15 and 11-16): kept matches fresh at both shas.

4. **Not blocking, and not from this commit.** On removal, `takeTree` (src/lib/scheduler.js:2373) clears `pushed` but leaves `changes` and `grown` in place. A re-add then reads the history again and replaces them, so no wrong event came out of my probe. I mention it only because the stale entries persist until that read.

**Open questions**
- The checklist my charter names (docs/archive/OPERATING_MODEL_v2.5.1.md §12, L-0112) is still missing from Service-Desk, as reviews/541/reviewer.md:6 and :68 already noted. Should the Reviewer's instructions point to AGENTS.md instead?
- The flaw in finding 1 already existed at 397501c9 for freezing pushes, and that commit sits under f67bfe74 on the branch. Should the fix cover both cases in one round?

**Housekeeping.**
- I removed my worktrees (wt-new, wt-old, wt-rev) and my run files under /tmp/claude-0/s/249873984055/scratchpad, and ran `git worktree prune`, which only drops entries whose folders are already gone.
- Worktrees I did not create, such as /tmp/claude-0/s/249873984055/scratchpad/wt-rev-home and /tmp/claude-0/s/249873984055/scratchpad/wt-mainline, are untouched.
- I did not read the Builder's return. I did no Design-reviewer work.

Relevant paths:
- /home/user/Service-Desk/docs/briefs/P-005-S-020-mainline-review-4.md
- /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-mainline-5.md
- src/lib/scheduler.js and tests/desk/s020-mainline-kept.test.mjs at f67bfe74

No facts in this report came from memory; the memory index was empty.
