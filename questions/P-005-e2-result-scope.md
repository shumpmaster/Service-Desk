# Ruling needed: how the records check's result joins the timeline's work, inside the spec's limits

Milestone: M6

WHY: E2's result has to sit on the timeline's work branch before the Build gate case can cite it there. Its four commits were made while the timeline's spec did not list the result file among the files it may touch, so the scope check fails on them. The spec now lists the file (its revision for E2, merged into the work branch), but the check reads the spec as it stood at each commit, so that alone does not clear it. Unruled, the result stays on its own branch and the gate case waits.
OPTIONS:
  A. A ledger entry widens the spec's limits for the result file, and the result merges as it is — one entry on the work branch, as for S-001's record files (L-0014); the Builder's four commits keep their ids, which E2's checks, your ruling on its second run and the handoff all cite.
  B. The Builder's four commits are remade on top of the revised spec — no ledger entry; the commits get new ids, so every record citing the old ones (82711713 and the three before it) points at commits that never land.
RECOMMENDATION: A, because it keeps every citation true and is the path the check itself names, as you ruled for S-001.
RISK CLASS: R0   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's work branch, its ledger and E2's result
DEFAULT: none — put in the session and answered there   TIMEOUT: none

## Context
- The scope check flags the four E2 commits: "docs/handover/experiments/P-005-E2-result.md: outside the Areas touched of S-015" (source: governance/checks/v3_checks.py scope, run on a trial merge into item/P-005, not pushed)
- The revised S-015 lists the file in Areas touched; merging E2 as it is still fails, since the check reads the spec at each commit, and remade commits pass (source: docs/reports/P-005-S-015-definer-3.md, "Verified" and "Needed outside my surface")
- The check names its own way out: "widen them with a ledger entry's extends_scope: in the same range, or leave the path alone" (source: governance/checks/v3_checks.py:1828)
- The owner widened S-001's areas the same way for its record files (source: L-0014 on item/P-005's ledger; decisions/questions/P-001-batch2-records-scope.md)
- Records cite E2's commit 82711713 (source: decisions/questions/P-005-e2-run2.md; reviews/P-005-E2/_reviewer-correction2.md; docs/handoff/2026-11-30-chief-of-staff-p005-25.md)
