# Brief: the Builder re-runs experiment E2 once, after the Reviewer's check failed run 1

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGMCJ91mJezvW6zAsTf), 30 November 2026. Follows docs/briefs/P-005-E2-builder.md, whose terms hold where this does not change them.*

spec: specs/S-015.md on item/P-005   registration: experiments/P-005-E2.md on item/P-005   surface owner: builder   budget: one pass, reads only
Branch: `build/builder/P-005-E2`, continuing from its tip `f7c112b3`, in /home/user/wt-builder-e2. Commit as `builder <builder@agents.invalid>` with `Agent-Session: session_01QBwHGMCJ91mJezvW6zAsTf/builder-E2-rerun` and `Spec: S-015`. Do not push or merge.
In scope: docs/handover/experiments/P-005-E2-result.md only.   Return: the six-part contract, the new counts, and a line per cell you changed.

## Why
The Reviewer's check of run 1 failed it on one cell (reviews/P-005-E2/reviewer-run1.md on orch/P-005-E2-brief; read it whole), and the registration re-runs a failed result once.

## What to do
Re-run the registration's method on the same item (P-001; the pick was confirmed) and write the result again in its fixed form, replacing run 1's, with a line under the item saying this is run 2 and why. In particular:
1. Where a row covers several events whose marks differ, give each event its own mark in the cell (finding 1, the gate row's Launch gate; note 2, the decision row's dor-fail-1).
2. Mark the gate row's Milestones from the records the Reviewer cites, if they hold.
3. For the records the Reviewer read with plain GitHub REST reads (note 3: deploy approvals, deployments, a pull request's timeline, a status's creator), cite them as read by the Reviewer, with its record's path, rather than "not read here"; keep step 3's key question "not run with the key".
4. Cite the ruling records as on main, not item/P-005 (note 4).
