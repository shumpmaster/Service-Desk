# S-025's floor rule contradicts itself when the page reads first: which reads go first under the floor?

Milestone: M7

## In plain words
- The idea: on a device's first open, the timeline page reads its records without starving the desk's own reads (Needs you, the runs at work) of GitHub's hourly allowance, and a push during the read still finishes, whatever order the calls go in. You made that order proof the condition of S-025's freeze.
- Established: the test writer's proof holds when the desk's own reads go first in each cycle. When the page's reads go first, the page stops at the 500 floor as the spec asks, but the desk's own reads then use the rest of the hour's allowance and GitHub refuses them for about 40 minutes. The locked case fails any desk that gets refused, while the spec (AC7) says only the page's reads are held to the floor and allows either order (AC4). So a desk built exactly to the spec could fail its own check. The Critic failed the checks on this.
- Left open: how the frozen spec settles it.
- Next: on your answer, the Definer writes the one-clause change, a Critic checks it, it is refrozen, and the test writer finishes the checks with three smaller fixes it already has.
- Heading: S-025's checks lock, then piece 10's last round.
- Outlook: Plan adjusted, Late.

WHY: Your freeze said the test writer proves any order or stops; it stopped, and the fix changes a frozen spec's meaning.
OPTIONS:
  A. The desk's own reads go first (revise) — Brings: under the floor, each cycle serves the desk's own reads before the page's, so Needs you and the runs at work are never refused for the timeline's sake; the proof then holds in every allowed order. Asks of you: accept that the spec now fixes the order rather than leaving it to the build. Costs: one short spec change, one Critic check, refreeze.
  B. Let the desk's own reads be refused for a while (revise) — Brings: either order stays allowed. Asks of you: accept that on a new device's first open, Needs you and the runs at work may stop updating for up to about 40 minutes until GitHub's hourly reset. Costs: the same spec change, and the check drops its refusal rule for the desk's own reads.
  C. Stop S-025 here (stop) — Brings: nothing changes. Asks of you: piece 10 and every piece after it wait. Costs: the timeline's build stalls.
RECOMMENDATION: A. The spec already says the desk's own reads "keep their own rule, unchanged", which only A guarantees. Sure: high. Would change it: wanting the page to fill as fast as possible above the desk's own freshness.
RISK CLASS: R1 (spec meaning)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline page's reads; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The Critic failed S-025's checks: the page-first floor runs get the desk's own reads refused, which the locked case forbids (source: reviews/S-025/_critic-checks-round1.md)
- AC7 holds only the page's reads to the 500 floor and keeps the desk's own rule unchanged; AC4 allows any share of calls to go first (source: specs/S-025.md)
- The owner's freeze required the push tests to pass whatever order the desk makes its calls in, or a stop (source: decisions/questions/P-005-s025-freeze.md)
