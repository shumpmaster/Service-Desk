# Ruling needed: S-019's draft 6 review failed on three tests left over from taking the count out

Milestone: M7, M8

## In plain words
- The idea: S-019 freezes once a reviewer passes it; the weekly alert count has moved to a spec of its own.
- Established: the reviewer found the count taken out cleanly from every criterion, link, ruling and fact, nothing added, and both new citations correct. It failed on bookkeeping: three existing tests, which the spec lists as standing unchanged, still run the weekly count or ask the notes to explain it, and one link's text (the phone log's) still names the count. Frozen as it is, the build would be locked to tests it cannot pass without building the count. Two further notes: the freeze lines still say "no further review", and a few risk lines lean on the count.
- Left open: how to go on.
- Next: on the recommendation, the Definer moves those three tests' count parts and the link's line to the count's own spec, and fixes the two notes, adding nothing; a fresh reviewer checks only that; on a pass, S-019 freezes with no question to you; a fail comes back to you.
- Heading: the Build gate.
- Outlook: Plan adjusted, Process fault.

WHY: the spec cannot freeze while it locks tests for something it no longer builds.
OPTIONS:
  A. Move the leftovers, one focused review, then freeze (confirm). Brings: the freeze, probably today. Costs: a few lines and one review; a FAIL comes back to you.
  B. Hold until next session (hold). Costs: the freeze waits.
RECOMMENDATION: A. The fix only moves lines the reviewer named; the rest passed. Sure: high. Would change it: a fault of meaning, which this is not.
RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: S-019's freeze
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's focused review of draft 6: FAIL on one blocking finding (three locked tests listed as standing still run or need the weekly count; J9's text still joins the count), two non-blocking notes (source: reviews/S-019/_plan-review-draft6-critic.md)
- The owner chose one focused review, then the freeze (source: decisions/questions/P-005-s019-freeze-gate.md, ledger L-0074)
