# Ruling needed: point the timeline's pipeline record at the rewritten spec

Milestone: M7, M8

WHY: The pipeline's record for the timeline work still names the old spec, S-013, which the rewritten one, S-015, replaces. Until it names S-015, the Critic's gate check and your scenario card would be made from the old spec. The record is written only by the pipeline itself, so changing it by hand is a risk class R3 change that needs your approval; nothing else in it changes.
OPTIONS:
  A. Approve the one-line change (approve) — Brings: the record names S-015 and lists S-013 as replaced, so the gate check and your card read the rewritten spec. Asks of you: merging the pull request that makes it. Costs: none beyond that merge.
  B. Leave it as it is (hold) — Brings: nothing moves. Asks of you: nothing now. Costs: the gate check and your card cannot follow until it changes.
RECOMMENDATION: A. It only records what you already ruled when you sent the rewritten spec to review, and the Critic passed it. Sure: high. Would change it: a reason to keep S-013 in work.
RISK CLASS: R3   REVERSIBILITY: reversible   BLAST RADIUS: status/P-005.toml only: `spec = "S-013"` becomes `spec = "S-015"`, and `superseded` gains "S-013"
DEFAULT: none — an R3 change to the pipeline's record is the owner's to approve   TIMEOUT: none

## Context
- The pipeline's record names S-013 and lists S-010 to S-012 as replaced (source: status/P-005.toml)
- S-015 was written to supersede S-013 and passed the Critic's plan review at round 2 (source: reviews/S-015/plan.md on orch/S-015-plan-review)
- status/** is risk class R3, owner approval (source: governance/risk-paths.toml)
- The same kind of one-line correction was approved by the owner as an R3 change before (source: decisions/questions/P-005-spec-id-fix.md)
