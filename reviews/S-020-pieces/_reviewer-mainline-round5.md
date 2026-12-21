*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at f1dc6f43, round 5 of the main-line review (briefs docs/briefs/P-005-S-020-mainline-review-5.md and before).*

Verdict: FAIL
Outcome: The two commits fix the hidden change-and-restore, and on a fresh store every attack I tried gave the fresh device's date or no event, but a kept record that has no `at`, written by f67bfe74 or 397501c9, still gives a wrong frozen date after this round's code restores it.

**Checklist used.** My instructions point to the §12 checklist in docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112). That file is still missing (`ls docs/archive/` says "No such file or directory"). As the brief says, I reviewed against AGENTS.md and the brief. My instructions also make a PR body that does not open with "What this means for you" a FAIL finding. This round has no PR, only two commits on the local build branch, so that item does not apply and is not a finding. The coordinator's background note about who wrote a merge (P-005-agent-merge-writer) has nothing to do with this diff, and I did not act on it.

**What I ran**
- Setup: detached worktrees at f1dc6f43 and f67bfe74 under the scratchpad, each with `npm ci`. `S018_CLONES` set as the brief says, and a TMPDIR for each run, emptied afterwards.
- `npm --prefix src test` at f1dc6f43: 2000 tests, 2000 pass, 0 fail, 0 skipped.
- Build: `build: PASS (3 connected projects; 58 page modules in step)`.
- `cmp src/lib/scheduler.js src/public/lib/scheduler.js`: identical.
- `surface_guard.py diff --range f67bfe74..f1dc6f43 --branch build/builder/S-020-mainline`: `OK: 2 commit(s) ... checked`, exit 0.
- Locked runners (TAP, compared per test name and by failure message, with paths, shas and line:column stripped). Results are the same at both shas:

  | Runner | Tests | Pass | Fail | Skip | Name or status differences | Message differences |
  |---|---|---|---|---|---|---|
  | S-024 | 533 | 356 | 97 | 80 | 0 | 0 |
  | S-023 | 525 | 347 | 98 | 80 | 0 | 0 |
  | S-020 | 518 | 333 | 106 | 79 | 0 | 0 |

  The failures were there before this round (for example the AC40 wait-count cases and J17). The counts match my earlier saved runs in rv-ml/out. S-025 was not run; it runs at the join.
- Reverts, each on my own worktree and put back afterwards:
  - eba056dd's tests against f67bfe74's lib: tests 12 and 13 fail. So does test 5, whose last assertion eba056dd had changed.
  - f1dc6f43's tests against eba056dd's lib: test 15 and the restored test 5 fail.
  - Tests 14 and 16 pass against the older lib as well. They are guards, not regression tests.
  - At each commit's own lib, all tests pass.
- Authors and trailers, both commits: author and committer are `builder <builder@agents.invalid>`. Each has one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-mainline-6` (eba056dd) or `/builder-mainline-7` (f1dc6f43), and `Spec: S-020`. No model names, no co-author lines.
- Probes: scripts run against each tree's src/lib, comparing the kept device with a fresh one. Each case ran twice, once with keep/restore before every step and once in a single session.
  - **Round 4 reproductions** (edit P1, then a hidden freeze-and-restore, then a Z freeze; and freezing P1, then a hidden body edit-and-restore, then a Z body edit):
    - f67bfe74: P1 on the kept device, R2 on the fresh one, which is wrong.
    - f1dc6f43: no event on the kept device at R2 and at Z.
    - Fixed.
  - **Hidden revert across a one-commit pass-over** (P1, Q leaves the spec alone, a hidden R1/R2, Z), and the freezing variant checked at Q, R2, Q2 and Z: same date as fresh at Q, no event after the hidden push. f67bfe74 gives P1 there, which is wrong.
  - **Several pass-overs, then a freeze**, with `frozen_at` set to Z's day, P1's day, Z's sha, P1's sha, or absent: same as fresh in every case.
  - **Gap between taken trees** (two heads compared before the tree is taken): no event. Where the gap holds the freeze, the kept device now gives none where f67bfe74 matched fresh. That is a loss but not a guess.
  - **A push whose single commit's parent is not the tree last taken**: no event.
  - **Force-push** (diverged): `pushed`, `changes` and `grown` are all cleared.
  - **Merge that freezes**, with M both listed and not listed in the path history: same as fresh.
  - **Old record without `at`, written by f1dc6f43's own code with `at` removed**: restores with `at` = its sha, and the later freeze gives no event. Not a guess.
- Spec checks:
  - AC1 holds except for finding 1.
  - AC47 (kept matches fresh): holds wherever the kept device gives an event.
  - S-020 :120 / :606 (`frozenBy`) and :510 (the main-line commit): unchanged and matched by the probes.
  - :581: no field changes.
  - S-025 AC4: every push in the new tests plans only blob reads, with no history read.
  - S-025 AC5/AC7: there are no new reads and no extra `bump()`, so the request figures are unchanged.

**Findings**

1. **Blocking: an old kept record without `at` restores as sound and gives a wrong date (AC1; S-025 AC4).**
   - **Where:** src/lib/scheduler.js:2299 at f1dc6f43:
     ```
     s.pushed.set(p, { sha: x.sha, was: x.was, at: isSha(x.at) ? x.at : x.sha })
     ```
     `PAGE_STORE_VERSION` stays 2 (:2211).
   - **Why it fails:** `form()` calls `pushedChanges` with no check that `at === filesAt`. A store written by f67bfe74 or 397501c9 can hold a record that is already stale, kept across a hidden change-and-restore.
   - **Reproduction:**
     - Using f67bfe74's code: drafted at H, a freezing P1 with `frozen_at: 2026-11-15`, then one push of R1 and R2 (11-15) that edits the body and restores it. Keep.
     - Restore with f1dc6f43's code: the kept device gives the event at P1. A fresh device gives R2.
     - It stays wrong until the next tree is taken; after the next push it gives no event.
   - **Who is affected:** only devices whose store was written by those two branch builds. The branch is on origin, and main has no page reader, so no release wrote such a store.
   - **Possible fix (for the Builder to decide):** in `restore`, keep a record without `at` only where `x.sha === k.filesAt`, otherwise drop it. Or treat `at` as a form change and move the store to v3, as test 4 (tests/desk/s020-mainline-kept.test.mjs:170) did for v1. Add a test for it.
   - **Stores written by eba056dd are safe:** their records restore with `at` = sha ≠ `filesAt` and fold nothing, and `pushedChanges` remains sound for them.

2. **Not blocking: both Outcomes claim no more than holds, on fresh stores.**
   - f1dc6f43's limits match what I saw: a multi-commit push or a merge that leaves the spec alone, and a gap, give no event where a fresh device gives one.
   - Its line "A kept record without `at` reads as `at` = its own commit" does not mention finding 1.

3. **Not blocking, a nit:** the comment lines at src/lib/scheduler.js:2256–2257 and :2386–2388 wrap unevenly. One runs past 160 characters ("…leave it alone). Where `was` does not read `status:"), and one breaks off at "Otherwise the record is dropped and the".

**Open questions**
- Has any device opened a preview of build/builder/S-020-mainline at 397501c9 or f67bfe74, for example a Pages preview? The answer decides how much finding 1 matters in practice. The fix is small either way.
- The §12 checklist (docs/archive/OPERATING_MODEL_v2.5.1.md, L-0112) is still missing from Service-Desk. Should the Reviewer's instructions name AGENTS.md instead?

**Housekeeping.** I removed both of my worktrees (`git worktree remove --force`) and all my run files and probes under /tmp/claude-0/s/249873984055/scratchpad/rv-ml5. Before removing them I confirmed both worktrees were clean after the revert checks. I stopped no processes; my background runs had already ended. I did not touch dr-ml5 (the Design reviewer's) or wt-mainline, did not read the Builder's returns, and did no Design-reviewer work. Nothing in this report came from memory; the memory index was empty.

Relevant paths:
- /home/user/Service-Desk/docs/briefs/P-005-S-020-mainline-review-5.md
- /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-mainline-6.md
- /home/user/Service-Desk/docs/briefs/P-005-S-020-builder-mainline-7.md
- src/lib/scheduler.js and tests/desk/s020-mainline-kept.test.mjs at f1dc6f43 (build/builder/S-020-mainline)
