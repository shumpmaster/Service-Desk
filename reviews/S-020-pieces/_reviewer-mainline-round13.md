*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 819b9cf0, round 13 of the main-line review (docs/briefs/P-005-S-020-mainline-review-13.md, the confirmation review).*

Verdict: FAIL
Outcome: Every wrong date I found on a kept device falls within L-0113 or L-0114, but a fresh device at 819b9cf0 can also name a drafted commit as a spec's freeze, which neither limit covers and which the owner's card said could not happen.

## What I checked
- L-0112, L-0113 and L-0114 in docs/LEDGER.md on origin/item/P-005 (lines 1501–1543).
- My round 12 outputs in /tmp/claude-0/s/249873984055/scratchpad/rv12/out:
  - In the six sweeps (sweep-1..6.txt, about 80,000 steps) the kept device differs from a fresh one only in two ways at head. In the `head/.../kept=truth` classes the kept answer is the right one. The rest come from writer-build or relabelled stores. The `/relabel` stores are a test-only route, because the page refuses those stores and reads fresh.
  - At head: unit tests exit 0, the build passes, the two scheduler.js copies are identical, and S-020, S-023 and S-024 fail the same set of acceptance checks at head as at base. I did not rerun the suites.
- p3 rerun at 819b9cf0 in a fresh clone: the device read at X, the single-parent commit above M1. M1 is the merge that took the side branch's copy. The spec then changes at M2. The kept device names A (a draft); the fresh device names F. This is exactly L-0114's case (a held history read at or above such a merge, then the frozen spec changes). p2, read at M1 itself, gives no event (allowed by AC1; the round 15 fix).
- A new probe, /tmp/claude-0/s/249873984055/scratchpad/rv13/scripts/sweep6.mjs. It is head only, 12 seeds × 400 trees, about 48,000 checks, with 0 errors. It compares the kept answer with the true first-parent date, not only with a fresh device.
  - Kept answers that are wrong and differ from fresh: all fall within L-0113 (a hidden change and restore).
  - Kept answers that are wrong and match fresh: 18, all after a removal. The fresh device gives the same answer (see Finding 1).
  - No kept-only wrong date falls outside the limits.
  - Missing events are allowed by AC1.
  Outputs are in /tmp/claude-0/s/249873984055/scratchpad/rv13/out/s7-*.txt.
- A fresh-device sweep, /tmp/claude-0/s/249873984055/scratchpad/rv13/scripts/fresh.mjs (outputs in rv13/out/fr-*.txt), and the replay probe rv13/scripts/p4.mjs.
- Real repositories: I recomputed the fresh-style date and the true first-parent date with local git for every frozen, day-dated spec. That is 2 specs on origin/main and 10 at 819b9cf0, and they agree on all of them, so no row is affected today.

## Findings
1. **Blocking: a fresh device can name a drafted commit as the freeze. This is outside L-0113 and L-0114.**
   - Example: seed 1, tree 1, replayed with p4.mjs (`SEED=1 PREM=0.15 T=1 H=f038e6b4`).
     - The first-parent line is 1fa8f086 (drafted) → f16b290f → 52afa104 (frozen on the 15th) → merge 897232b3. That merge took the side branch's copy from d9b61e58.
     - Next, f038e6b4 changes the spec and sets `frozen_at: 2026-11-15`.
     - GitHub's history at f038e6b4 is f038e6b4, ea7f1e09, 1fa8f086. It leaves out 52afa104.
     - A fresh device at 819b9cf0 names 1fa8f086, the drafted commit. The correct answer is 52afa104.
   - The sweep produces 3–7 of these per roughly 1,200 fresh reads with no removal involved (`noRemoval/sideCopyMerge`), plus more after removals.
   - The rule is in src/lib/recordevents.js:309–327 (`frozenBy`, the day branch at :323–325). It keeps the last placed change on or before the day, so a skipped first-parent freeze lets an earlier draft win.
   - Why this matters:
     - L-0113 and L-0114 (LEDGER.md:1524, :1538) both cover only a kept device.
     - The owner's card questions/P-005-history-gaps.md:9 (on main and on #591) says "a fresh phone is not affected by this case". The owner answered L-0114 on that basis.
     - AC1 ("never a guess") is not met for this case.
   - Mitigating facts:
     - Our base, merge-base 138fe14a, gives the same answer, so this branch did not introduce it.
     - Like L-0114, it needs a frozen spec to change after a merge that took the side branch's copy, and no real row is affected.
     - Fixing it likely needs the same kind of extra history or blob read as the planned S-025 revision.
   - Your options: put the corrected scope to the owner and record it as a ledger correction or ruling that extends the limit to fresh devices; or fix it before the join. Code is not necessarily required.
2. **Not blocking: every kept-device wrong date is within the limits.** p3 is L-0114 as written. Every kept-only wrong date in round 12 and round 13 is L-0113. I found nothing outside them.
3. **Not blocking (record):** L-0114 (LEDGER.md:1541) cites decisions/questions/P-005-history-gaps.md. That file is not on origin/item/P-005 or origin/main; it exists only on the open PR #591 branch (claude/chief-of-staff-p005-szu0n7).

## Open questions
- My session instructions told me to follow the reviewer checklist in docs/archive/OPERATING_MODEL_v2.5.1.md §12, "this repository keeps v2.5.1's process, L-0112". That file does not exist. L-0112 is the kept-freeze ruling and says nothing about process. governance/OPERATING_MODEL_VERSION reads 3.10.0. So I did not apply a v2.5.1 checklist and judged against the brief.
- The PR-body rule ("What this means for you" first) has nothing to apply to. There is no PR for build/builder/S-020-mainline or item/P-005; the only open P-005 PR is #591, the answer record. Tell me if it should be checked against #591.
- My true-date check treats a removal as a break and ignores removal commits as freeze candidates. Dating a re-added spec after a removal is a reading of S-020:510 that someone else should confirm. Finding 1's example involves no removal.

Cleanup: my clones (rv13/head, rv13/base) and temp folders are removed. The scripts and outputs remain in /tmp/claude-0/s/249873984055/scratchpad/rv13. I started no lasting processes and did not read the Builder's returns. Nothing in this report came from memory; memory held no notes.
