*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 6b1fe908, round 11 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-11.md and before).*

Verdict: FAIL
Outcome: The new commit does what it says and breaks nothing, but my wider sweep found a wrong "A spec is frozen" date outside L-0113 that was already there at bc401d22 and ce8525c9 and is still there at 6b1fe908.

**What I ran** (detached clones of bc401d22, ce8525c9 and 6b1fe908 under /tmp/claude-0/s/249873984055/scratchpad/rv11, plus one clone for the revert check; all of them and every TMPDIR are now removed; `S018_CLONES` pointed at /tmp/claude-0/s/249873984055/scratchpad/clones; I stopped only processes I started; I did not read the Builder's returns):

1. **Unit suite** (`npm --prefix src test`): 6b1fe908 passed 2011 of 2011; ce8525c9 passed 2010 of 2010. Both exit 0.
2. **Build:** `build: PASS (3 connected projects; 58 page modules in step)` at both shas, exit 0.
3. **`cmp src/lib/scheduler.js src/public/lib/scheduler.js`:** exit 0 at both shas, so the two copies are identical.
4. **Surface guard:** `OK: 1 commit(s) in ce8525c9..6b1fe908 checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.
5. **Locked runners at both shas:**
   - S-020: 333 pass, 106 fail, 79 skip.
   - S-023: 347 pass, 98 fail, 80 skip.
   - S-024: 356 pass, 97 fail, 80 skip.
   - Comparing the two shas test by test, no test changed status. The only change in any message is a Node stack-frame difference in S-020's AC45 failure.
6. **Revert checks** on tests/desk/s020-mainline-kept.test.mjs:
   - With ce8525c9's scheduler on 6b1fe908's tests, test 4 and test 27 fail.
   - With only the `s.files.has(p)` filters removed (v4 kept), only test 27 fails.
   - With only `#page-v3` removed from `oldPageStoreNames`, only test 4 fails.
   - So each part of the change is checked by a test.
7. **Author and trailers:** author and committer are `builder <builder@agents.invalid>`. The trailers are `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-14` and `Spec: S-020`, and `git interpret-trailers --parse` also reads the `Outcome:` line as a trailer. There are no model names or AI co-author lines in the message or the diff, and `git diff --check` is clean.
8. **Finding-1 probe** (scripts/p1.mjs). This builds a store with bc401d22 (then ce8525c9) at R, after a frozen spec was removed, then restores it at 6b1fe908 and re-adds the spec at A. Both routes were tried: the freeze folded at a merge, and the history read whole at X2.
   - bc401d22's store still carries `changes`, `grown` and `dirty` for the removed path, at `v=3`. 6b1fe908 refuses it as it is (`restore` returns false).
   - Relabelled to v4, the filter drops every leftover field. The re-add then gives `[]` (desk holds the adding commit) or `e2e2` (history read). The fresh device also gives `e2e2`.
   - As a control, ce8525c9 restoring the same store still gives the old date `f2f2`, so the probe does detect the round-13 fault.
9. **Sweep** (scripts/sweep5.mjs, based on rv7's sweep4 plus removals and re-adds). Six seeds of 150 trajectories each, with removal rate 0.15 or 0.3: 55,086 checked steps, including 11,037 steps with a removal and 5,092 re-adds. I started with my own HEAD-only run, then ran writer modes from bc401d22 and ce8525c9 switching to 6b1fe908 at every point in each trajectory. Each switch was run two ways:
   - the real way: the v3 store is refused and the device reads afresh;
   - a stress mode, 25,620 steps: the store is relabelled to v4 so it gets through.
   There were no errors. Results are in /tmp/claude-0/s/249873984055/scratchpad/rv11/out/sweep-1.txt to sweep-6.txt.

**Findings**

1. **Blocking for landing the item; not caused by this range.** src/lib/scheduler.js:2750-2777 (`heldHolds`) at 6b1fe908, unchanged from bc401d22 and ce8525c9.
   - **What happens:** a device whose first full read is at a merge can later give "A spec is frozen" at a commit where the spec was only drafted. The fresh device names the real freeze.
   - **When it happens:**
     - The merge takes the side branch's text, so git's history of the spec at that merge leaves out first-parent changes, such as the freeze itself.
     - A later merge then changes the spec and is pushed, with a day-form `frozen_at`.
   - **Why:** the history the device holds from the merge does not include the commits the new head's history brings back in. `heldHolds` reaches `grown` straight away, and the day rule picks the adding commit.
   - **Repro:** scripts/p2.mjs. A is drafted. F freezes it on the first parent (11-15) and E edits it. SD, off A, sets `frozen_at` 11-18. M1 = merge(E, SD) takes SD's text. M2 = merge(M1, SE) sets `frozen_at` 11-15. A device that read M1 fresh and then took the push to M2 gives `a1a1` (A, a drafted commit), both live and after restore. A fresh device at M2 gives `f1f1`. The result is the same on all three builds.
   - **Where the sweep found it:** seed 3, trajectory 126, step 5, in both writer modes, after the refused store led to a fresh read at that merge.
   - **Why it is outside L-0113:** neither move changes the spec and then restores its exact text.
   - **Why earlier sweeps missed it:** they always began the device's read early in the trajectory, never at a later merge.
2. **Not blocking.** The version bump at src/lib/scheduler.js:2214-2216 is what actually protects against old stores; the filter at :2305-2309 and :2322 cannot do it alone.
   - In the relabel stress mode, a bc401d22 store kept after a removal and then a re-add still carries the history from before the removal, now under a path that is present again. It gives a wrong date (classes `b0/relabel/afterRemoval/*`, for example seed 3: 18 + 6).
   - The real path refuses v3, so no device reaches this. ce8525c9 in relabel mode shows no removal-related errors.
3. **Not blocking.** src/lib/scheduler.js:2303-2304 still restores `adding` and `histLast` for a path that is not in the kept `files`. Neither earlier build writes such entries, because a removal drops them, so only a malformed store would carry them.
4. **For information.** All other differences between the kept and fresh devices are cases where the kept device matches the first-parent answer and the fresh device differs (`kept=truth`, day or named). They appear at ce8525c9 and bc401d22 too, as in earlier rounds. Steps after hidden change-and-restore moves were left out of the comparison as L-0113 (8,744 steps).

**Open questions**

- My instructions said to follow §12 of docs/archive/OPERATING_MODEL_v2.5.1.md "per L-0112". That file does not exist in /home/user/Service-Desk, governance/OPERATING_MODEL_VERSION says 3.10.0, and docs/LEDGER.md:1501 shows L-0112 is the kept-phone frozen-date decision, not a process rule. So I reviewed against the brief's own checks. Please confirm which reviewer checklist applies.
- The "What this means for you" PR-body check does not apply here: the REST API finds no pull request for build/builder/S-020-mainline, which is at 6b1fe908 on origin.
- On finding 1: should it go to the Builder as a further round (for example, treat a held history from a fresh read at a merge as unable to date past that merge), or to the owner as a known limit next to L-0113?

Files: probe and sweep scripts are in /tmp/claude-0/s/249873984055/scratchpad/rv11/scripts (p1.mjs, p2.mjs, sweep5.mjs, sweep5d.mjs). Run logs and TAP output are in /tmp/claude-0/s/249873984055/scratchpad/rv11/out. The runner scripts are /tmp/claude-0/s/249873984055/scratchpad/rv11/run.sh and /tmp/claude-0/s/249873984055/scratchpad/rv11/sweep.sh. Nothing in this report came from memory, and I have nothing new to suggest saving.
