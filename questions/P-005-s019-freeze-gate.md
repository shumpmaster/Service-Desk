# Ruling needed: S-019's freeze needs a reviewer's pass the repository's freeze check can read

Milestone: M7, M8

## In plain words
- The idea: a frozen spec is the build's contract, so the repository's own check (the freeze gate) lets a spec freeze only with a reviewer's passing plan review on record.
- Established: the weekly count is out of the spec and the Chief of Staff confirmed the change adds nothing. But every S-019 review so far failed, so no pass is on record, and the Chief of Staff's own confirmation cannot stand in for a reviewer. Freezing with no further review, as chosen, would fail that check for good.
- Left open: how S-019 freezes.
- Next: on the recommendation, a fresh Critic reads draft 6. On a pass it is the plan review and S-019 freezes with no question to you; a fail comes back to you.
- Heading: the Build gate, where you set the size ceiling.
- Outlook: Plan adjusted, Process fault.

WHY: the freeze gate (D-043) cannot be met by the route chosen in the last answer; this was found only when the freeze was tried.
OPTIONS:
  A. One focused review of draft 6, then the freeze (confirm). Brings: a pass on record and the freeze with no question to you. Costs: one review, about 15 minutes; a FAIL comes back to you.
  B. Bring it back to me (hold). Costs: the freeze waits a session.
RECOMMENDATION: A. The gate is the repository's own rule and one short review meets it. Sure: high. Would change it: nothing found.
RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: S-019's freeze
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The freeze check fails without reviews/S-019/plan.md holding a PASS in or before the freezing commit (source: docs/reports/P-005-S-019-definer-6.md is followed by the Definer's freeze return, recorded in docs/reports/P-005-S-019-definer-freeze.md)
- The owner chose "Freeze once it's out (Recommended)" with no further review (source: decisions/questions/P-005-s019-count-stop.md, ledger L-0073)
