*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at ce8525c9, round 10 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-10.md and before).*

Verdict: PASS
Outcome: Round 9's blocking fault is fixed at ce8525c9. One problem remains, not blocking: a phone that ran an earlier preview build of this branch can still show the old date.

**What I ran** (in my own detached clones under the scratchpad, at ce8525c9 and bc401d22, with a TMPDIR per run; all removed afterwards. I only stopped processes I had started.)

- **Unit tests** (`npm --prefix src test`): head 2010/2010 pass, base 2008/2008 pass. The two extra tests at head are the new tests 25 and 26.
- **Build**: `build: PASS (3 connected projects; 58 page modules in step)` at both shas.
- **cmp**: `src/lib/scheduler.js` and `src/public/lib/scheduler.js` are identical at ce8525c9.
- **surface_guard** over bc401d22..ce8525c9 on build/builder/S-020-mainline: `OK: 1 commit(s) ... checked`, exit 0.
- **Locked runners**, compared per test name and message between the two shas:
  - S-020: 518 tests, 333 pass, 106 fail, 79 skip at both. No status changes. One message differs (AC45), and only in the checkout path; the error is the same at both ("docs/handover/P-005/ ... is not in this checkout").
  - S-023: 525 tests, 347 pass, 98 fail, 80 skip at both. No changes at all.
  - S-024: 533 tests, 356 pass, 97 fail, 80 skip at both. No changes at all.
- **Revert check** on `tests/desk/s020-mainline-kept.test.mjs`:
  - Restoring bc401d22's scheduler (both copies) fails tests 25 and 26.
  - Reverting only the removal clearing fails test 25 only.
  - Reverting only the restore default (`!kd &&`) fails test 26 only.
  - So each new test pins its own fix.
- **Author and trailers**: author and committer are `builder <builder@agents.invalid>`, parent bc401d22. There is one trailer paragraph with Outcome, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-13` and `Spec: S-020`. No model names and no co-author lines. The Outcome claims no more than the tests show.
- **Round 9 probe, both forms.** The commits were X1 draft read; X2 freezes it (`frozen_at: 2026-12-20`), one commit; same-day merge M with side commit Y; then R removes the spec and A re-adds the same text, each a one-commit push, all on 12-20.
  - A fresh phone at A gives A, at both shas.
  - When the desk holds the adding commit (X1), ce8525c9 gives no event at A, kept and restored, in both forms ("folded" and "read whole at X2"). bc401d22 gives X2 in both forms.
  - When the desk does not hold it, the phone reads the history: both shas give A, the same as a fresh phone.
- **Sweep.** I used rv7's sweep4.mjs plus changes applied in memory; the script file is unchanged. The changes:
  - Removals (12%) and re-adds of the last text (50% after a removal) are added.
  - Trees without the file are allowed.
  - History reads on a push are answered instead of thrown.
  - The desk's adding commit is given on half the pushes (DESK=1) or never (DESK=0).
  - Hidden change-and-restore moves are excluded, as before.

  Run: 6 seeds × 300 trajectories × DESK 0/1. That is about 31,000 checked steps per run set, with about 4,300 steps touching a removal or re-add, 0 harness errors, and writer modes that switch from bc401d22 to the head build.

  Results with ce8525c9 as the build throughout:
  - Mode "head": no wrong date outside L-0113.
  - The only mismatches are 4 at seeds 1 and 2 (2 day, 2 named; each counted on both checks). In those, the kept phone equals the :120 truth and my harness's fresh read differs (merge-history simplification). The same cases appear at bc401d22, so they are not a kept-phone fault.

  With bc401d22 as the build throughout, DESK=1 gives 8 to 36 kept-phone wrong dates per seed (kept wrong, fresh right): round 9's fault. That class is gone at ce8525c9.

**Findings**

1. **Not blocking.** A v3 store written by an earlier build still shows the pre-removal date.
   - Where: `src/lib/scheduler.js:2304-2306` (ce8525c9), and `PAGE_STORE_VERSION = 3` at :2213, unchanged.
   - What happens: `restore` keeps `changes`, `histFirst` and `grown` for a path that is not in the kept `files`, and gives it `dirty`. A store bc401d22 (or any earlier v3 build) wrote after a removal therefore carries the spec's old history. At the re-add, ce8525c9's removal loop (:2399-2403) never sees the path, because it is not in `files`, and the change loop skips it too.
   - Probe: bc401d22 keeps through R, then ce8525c9 restores and takes A, with the desk holding X1. The kept phone gives X2, in both forms; a fresh phone gives A.
   - In the sweep's bc401d22-to-head writer modes (DESK=1), 32 to 96 kept-phone wrong dates per seed remain.
   - Only part of it comes from restore: if I strip those orphan entries before ce8525c9 restores, 10 to 62 per seed remain. Those came from re-adds bc401d22 had already handled before the switch. So only a store-version bump (to 4) clears this class completely.
   - Why not blocking: v3 stores exist only from this unmerged branch's builds. item/P-005 is at `PAGE_STORE_VERSION = 1` and main has none, so no phone of a desk user can hold one. A device that opened a preview of an earlier round can.
   - Fix: a one-line bump, which is the same remedy round 9 used. Optionally, also drop orphan held-history entries at restore.

2. **Not blocking, record only.** Tests 25 and 26 (`tests/desk/s020-mainline-kept.test.mjs:691-731`) cover a removal and re-add only through one-commit pushes, with the desk holding the adding commit. Removals inside a merge or a multi-commit move, and re-adds that need a history read, are covered only by my sweep (0 wrong at head), not by a pinned test.

**Checked against the rules:**
- S-020 AC1: no event rather than a guess at a re-add the phone holds no history for.
- :120 (card-map row "A spec is frozen", spec line 606): the date is the main-line commit after which line 3 reads frozen.
- :510: definition of a main-line commit.
- AC47: phone dates match a fresh phone except the L-0113 limit and finding 1.
- S-025 AC4 and AC7: no history read where the desk holds the adding commit; at most one history read for a re-added file otherwise (seen in the probe plan).
- L-0112 and L-0113: hidden change-and-restore stays as ruled.

**Open questions**

1. My standing instructions point to a reviewer checklist in `docs/archive/OPERATING_MODEL_v2.5.1.md` §12 "per L-0112". That file is not in Service-Desk (no docs/archive). Service-Desk's L-0112 (`docs/LEDGER.md:1501`) is the kept-phone frozen-date ruling, not a process rule, and `governance/OPERATING_MODEL_VERSION` reads 3.10.0. Earlier reviews flagged the same gap (`reviews/341/_reviewer-verbatim.md:11`, `reviews/S-020-pieces/_reviewer-map-round1.md:61`). I reviewed against the brief's list. Should these instructions be corrected?
2. The same instructions make a PR body without an opening "What this means for you" paragraph a FAIL. There is no PR for this work: the branch is only origin/build/builder/S-020-mainline, and the open PRs list none for it or for item/P-005. So I found nothing to apply that rule to. It should be applied when the join PR is opened.
3. Has any device opened a preview of this branch's v3 builds? If yes, finding 1 matters for that device, and bumping `PAGE_STORE_VERSION` before the join is the cheap fix. This is the Chief of Staff's call.
4. My instructions forbid changing files, including through redirection. So I did not save this round's sweep changes or outputs to the scratchpad as earlier rounds did. The clones and TMPDIRs the brief requires were made and then removed. The sweep changes are reproducible from the description above, applied in memory to `/tmp/claude-0/s/249873984055/scratchpad/rv7-scripts/sweep4.mjs`.

Relevant files:
- /home/user/Service-Desk/docs/briefs/P-005-S-020-mainline-review-10.md
- /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-mainline-13.md
- /home/user/Service-Desk/docs/LEDGER.md (L-0112 at :1501, L-0113 at :1516)
- /tmp/claude-0/s/249873984055/scratchpad/rv7-scripts/h.mjs
- /tmp/claude-0/s/249873984055/scratchpad/rv7-scripts/sweep4.mjs

Nothing from memory was used; the memory index was empty.
