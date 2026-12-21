*Recorded verbatim by the Orchestrator from the Reviewer's return on build/builder/S-020-mainline at 819b9cf0, round 14 of the main-line review (the confirmation under L-0113, L-0114 and L-0115, brief given in the session).*

Verdict: PASS
Outcome: Under L-0113, L-0114 and L-0115, every wrong date I found on 819b9cf0 is inside a limit the owner has accepted, so the main-line fix can join item/P-005.

## What I checked
- **L-0115** (docs/LEDGER.md:1545–1558 on origin/item/P-005, re-fetched just now): L-0114's limit now covers a fresh phone as well as a kept one. It names the same case my finding 1 described, at src/lib/recordevents.js:309–327: GitHub's file history skips the commit that froze the spec after a merge that took the other branch's copy, the frozen spec then changes, and the day rule names a drafted commit. It records that the base gives the same answer and that no row is affected today, and it lets the fix join at 819b9cf0. origin/build/builder/S-020-mainline is still at 819b9cf0.
- **Earlier evidence, not rerun:**
  - The round 12 sweeps (/tmp/claude-0/s/249873984055/scratchpad/rv12/out).
  - The round 13 kept-versus-true-date sweep (/tmp/claude-0/s/249873984055/scratchpad/rv13/out/s7-*.txt).
  - The fresh-phone sweep (rv13/out/fr-*.txt).
  - p3 and p4 rerun at 819b9cf0.
  - At head, unit tests exited 0 and the build passed. The S-020, S-023 and S-024 acceptance checks fail the same set at head as at base, so the fix adds no new failures.

## Findings
1. **Kept-phone wrong dates: inside the limits.** Every wrong date found only on a kept phone is either a hidden change-and-restore (L-0113) or p3's case (L-0114). Not blocking.
2. **Fresh-phone wrong dates (my earlier blocking finding 1): closed by L-0115.** The wrong dates found on both kept and fresh phones fall into two groups:
   - The case L-0115 now covers, such as p4: seed 1, tree 1, head f038e6b4 names the draft 1fa8f086 instead of 52afa104.
   - Dates after a spec was removed and re-added, where both phones give the same answer from the same skipped history. Under the way I read S-020:510 these also come from GitHub's skipped history, so they are inside L-0114/L-0115.
   
   On origin/main and at 819b9cf0, every frozen spec dated by a day gets the same date from the fresh-phone rule as from the main-line history, so no row is affected. Not blocking.
3. **My earlier finding 3: closed.** decisions/questions/P-005-history-gaps.md is now on origin/main.
4. **Record gap (not blocking).** L-0115 (LEDGER.md:1556) cites decisions/questions/P-005-history-gaps-fresh.md as the record of the owner's answer. That file is not on origin/main, origin/item/P-005 or any origin branch. The card questions/P-005-history-gaps-fresh.md exists only on PR #592, which is still open and contains only the card. This is the same gap my finding 3 had before #591 merged. The answer record should land, through #592 or a follow-up, before or with the join so the ledger's citation resolves.

## Open questions
- My instructions pointed to the reviewer checklist in docs/archive/OPERATING_MODEL_v2.5.1.md §12 and attributed that to L-0112. That file does not exist, and L-0112 does not say that. governance/OPERATING_MODEL_VERSION reads 3.10.0, so I judged against the brief.
- The rule that a PR body must open with "What this means for you" had no PR to apply to: neither the build branch nor item/P-005 has one. If you want it applied to the join's PR, that PR needs checking when it exists.
- Dating a spec after it is removed and re-added depends on my reading of S-020:510, and someone else should confirm it. It does not change this verdict.

I edited nothing and started no processes. My clones were already removed. Scripts and outputs remain in /tmp/claude-0/s/249873984055/scratchpad/rv13. Nothing here came from memory.
