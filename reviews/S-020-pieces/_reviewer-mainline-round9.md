*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at bc401d22, round 9 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-9.md and before).*

Verdict: FAIL
Outcome: bc401d22 fixes route V and adds no wrong date in the sweep, but its new `dirty` record does not note a removal and a re-add as changes to the spec, so a kept phone now shows a wrong freeze date in a case it handled correctly at 35106a22.

**What I ran** (my own detached worktrees at bc401d22, 35106a22 and a revert tree, all removed afterwards; `S018_CLONES` set as the brief says; a TMPDIR per run, emptied afterwards)
- `npm --prefix src test`: passes at both shas. bc401d22 has 2008 tests, 0 failing; 35106a22 has 2006, 0 failing.
- `npm --prefix src run build`: passes at both shas, printing "build: PASS (3 connected projects; 58 page modules in step)".
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js` at bc401d22: the two files are identical.
- `python3 governance/checks/surface_guard.py diff --range 35106a22..bc401d22 --branch build/builder/S-020-mainline`: "OK: 1 commit(s) ... checked", exit 0.
- Locked runners at both shas. S-020: 333 pass, 106 fail, 79 skipped. S-023: 347 pass, 98 fail, 80 skipped. S-024: 356 pass, 97 fail, 80 skipped. The list of passing and failing test names is the same at both shas for all three. These are the same counts as round 8's runs, so this is the existing baseline and nothing new fails.
- Revert check: bc401d22's tests run against 35106a22's scheduler.js fail tests 12, 13, 17, 19, 23 and 24 of tests/desk/s020-mainline-kept.test.mjs. Test 17 fails only on its new assertion about `dirty`. At bc401d22 all 24 tests pass, so the new tests 23 and 24 do detect the fix.
- Author and trailers: one commit, author and committer both `builder <builder@agents.invalid>`, parent 35106a22, trailers `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-12` and `Spec: S-020`. No model names and no co-author line.
- Sweep: rv7-scripts/sweep4.mjs, with bc401d22 as the reading build and 35106a22 as the build that wrote the stored state (so stores without `dirty` are covered), seeds 1 to 9, N=300 each. That is about 49,000 steps including single pushes, pushes of several commits, merges and gaps, with the day often unchanged across steps. Hidden change-and-restore steps were excluded.
  - Result: 0 errors. Every result that differs from a fresh phone falls in the classes "kept=truth/named" or "kept=truth/day": the kept phone matches S-020:120's frozen commit and the fresh phone does not.
  - Runs of 35106a22 against itself (seeds 6 and 7) and of each build alone (seeds 1 and 3) give exactly the same counts of these differences. None is new.
  - Results showing no event fell by about 65 to 325 per seed at bc401d22, which is the intended fix.

**Findings**

1. **Blocking.** A wrong date after a spec is removed and re-added, a case L-0113 does not cover. Code: src/lib/scheduler.js:2416 (and the same line in src/public/lib/scheduler.js), the loop at :2440-2454, and `heldHolds` at :2752-2761.
   - Why: when a spec leaves the tree, :2416 deletes its `files`, `adding`, `histLast` and `pushed` entries but keeps `changes`, `grown` and `dirty`. When it is re-added, :2441 (`if (!s.files.has(p) || ...) continue`) skips it, so neither the removal step nor the re-add step goes into `dirty`. When the desk's own read already holds the adding commit (`deskHistory` returns a sha, which is S-025 AC4's path; `historyCache` is keyed by project and path, so it survives a removal), no history read clears that state. `heldHolds` then skips those steps as "known not to have changed the spec".
   - Probe:
     - Setup: draft X1 is read, then the freeze X2 arrives as a one-commit push with `frozen_at: 2026-12-20`, then a same-day merge M that leaves the spec alone (the fold sets `dirty` to []). Then single-commit pushes R (removes the spec) and A (re-adds the same text), all on 12-20.
     - bc401d22's kept phone gives X2 at A, before and after keep/restore.
     - 35106a22's kept phone gives no event.
     - A fresh phone gives A when it reads the history, and no event when the desk supplies the adding commit.
   - This breaks S-020 AC1 (a guess instead of no event) and AC47 (kept and fresh phones disagree). Both steps were seen, so L-0112 and L-0113 do not cover it.
   - Older related bug: a history read whole at X2, with no `grown`, then the same remove and re-add, already gives X2 at 35106a22. bc401d22 spreads that bug to specs with a `grown` history.
   - Possible fix: at :2416, also clear `changes`, `grown`, `dirty` and `histFirst`, or record the re-add step in `dirty`. Either needs a test.

2. **Not blocking.** Restoring a store, src/lib/scheduler.js:2309-2314: if the store has a `dirty` object that lacks the spec, or holds a malformed value for it, the code sets `[]`, meaning "no step changed the spec". That is the unsafe default; the safe one would be `[[grown, filesAt]]`, as is already used when the store has no `dirty` at all. Stores this build writes always hold the entry, so this matters only for a damaged store.

3. **Not blocking; for the Chief of Staff.** Tests 12, 13 and 19 (second half) used to give no event and now give a wrong date. All three sit inside L-0113's text, which is what the brief accepts. But in test 12 the kept phone now dates "A spec is frozen" at P1, a commit whose text is a draft (tests/desk/s020-mainline-kept.test.mjs:359-377). The owner's card (#588) said only "wrong only if one merge changes a frozen spec and restores its exact text". Before this round, these cases gave no event. The owner may want to know the limit now shows dates in these cases too.

4. **Not blocking.** The commit message's "Outcome:" line sits in the trailer paragraph with no blank line before `Agent-Session:`, so `git interpret-trailers` reads it as a trailer. Earlier rounds on this branch do the same.

Rewrite (:2370 clears `dirty`), a history read (:2668), the fold (:2430 sets [] with `grown` at the last tree taken, after which the step is recorded) and stores without `dirty` (:2312 counts the whole range from `grown` to the last tree taken) are handled soundly, as far as I can see. Where a step's start is not on the first-parent line, `heldHolds` checks every commit's date, which is the safe side.

**Open questions**
- My launch instructions named a checklist at docs/archive/OPERATING_MODEL_v2.5.1.md §12 and said L-0112 keeps the v2.5.1 process. That file is not in the repository (governance/OPERATING_MODEL_VERSION says 3.10.0), and L-0112 in docs/LEDGER.md is the kept-phone frozen-date ruling, not a process rule. So I followed the brief. There was no PR body in scope, so the "What this means for you" check did not apply.
- Whether finding 3 should go back to the owner is the Chief of Staff's decision.
- The two coordinator notes copied in at launch matched L-0111/L-0112 and played no part in my judgement.

**Files**
- Brief: /home/user/Service-Desk/docs/briefs/P-005-S-020-mainline-review-9.md (it is titled round 12)
- Outputs: /tmp/claude-0/s/249873984055/scratchpad/rv9-out/ (unit, build, S-020, S-023 and S-024 TAP output at head and base)
- Sweep harness: /tmp/claude-0/s/249873984055/scratchpad/rv7-scripts/sweep4.mjs and /tmp/claude-0/s/249873984055/scratchpad/rv7-scripts/h.mjs
- Code: /home/user/Service-Desk/src/lib/scheduler.js (at bc401d22)
- Tests: /home/user/Service-Desk/tests/desk/s020-mainline-kept.test.mjs

Nothing here came from memory; the memory index was empty.
