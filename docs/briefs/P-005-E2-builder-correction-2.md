# Brief: the Builder fixes the same note correctly (E2, the owner's correction, pass 2)

*Written by the Chief of Staff (session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026. Follows docs/briefs/P-005-E2-builder-correction.md, whose step 1 was my error: it put the 10 proxy merges inside the asks-merge sentence.*

Branch: `build/builder/P-005-E2`, from its tip `6d274917`, in /home/user/wt-builder-e2. Commit as `builder <builder@agents.invalid>` (committer `Claude <noreply@anthropic.com>`, hooks on) with `Agent-Session: session_01QBwHGMCJ91mJezvW6zAsTf/builder-E2-correction-2` and `Spec: S-015`. Do not push or merge. In scope: docs/handover/experiments/P-005-E2-result.md, these lines only.

## What to do (read reviews/P-005-E2/reviewer-correction1.md, check 2 and check 3)
1. Merge row's Who note and disagreement 2: the asks-merge sentence covers only its 109 merges (`Merged-By: orchestrator`, `github-actions[bot]` as `merged_by` and commit author). Describe the 10 `Merged-By: chief-of-staff` merges separately, as the Chief of Staff's proxy merges under delegations L-0047 and L-0049, which show the owner's login as `merged_by` and commit author, as #259 does; put `merged_by` back among the who-fields that name the owner's login for an agent's work.
2. Line 24's "lines 2-4" becomes "lines 3-4".
3. The provenance line says pass 2 too, naming this brief; line 6's "run 2 not yet" says run 2 was checked (FAIL) and accepted with the note corrected by the owner's ruling.
No mark or count changes. Return the six-part contract with each line's before and after.
