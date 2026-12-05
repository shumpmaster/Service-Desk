# Ruling needed: S-019's draft 7 review failed on another leftover of the count; sweep it all in one pass

Milestone: M7, M8

## In plain words
- The idea: S-019 freezes once a reviewer passes it; the weekly alert count has moved to a spec of its own.
- Established: draft 7 moved the leftovers the last review named, and the review confirmed those moves and both facts. But it failed again on one more leftover: a test file the spec keeps still loads the piece of the count that draft 7 moved out, so that file could not run at all. It also found a few more lines still naming the count. The cause is the method: each draft has fixed only the lines the last reviewer listed, so each review finds the next ones.
- Left open: how to go on.
- Next: on the recommendation, the Definer searches the spec and every locked test and contract file for every trace of the count, by name, and moves or notes each one in a single pass, listing what the search found; then one focused review; on a pass, S-019 freezes with no question to you; a fail comes back to you. This starts next session, since this one has reached its limit.
- Heading: the Build gate.
- Outlook: Plan adjusted, Process fault.

WHY: the spec cannot freeze while a kept test cannot load; and patching one list at a time has not converged.
OPTIONS:
  A. A full search-based sweep, then one focused review, then the freeze, next session (confirm). Brings: the freeze, with the cause fixed. Costs: one draft and one review; a FAIL comes back to you.
  B. Hold for now (hold). Costs: the freeze waits.
RECOMMENDATION: A. Every finding in the last three reviews is the same kind, a leftover of one removal, which a search finds whole. Sure: high. Would change it: a finding of a different kind.
RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: S-019's freeze
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's focused review of draft 7: FAIL on one blocking finding (d3-j9-device-log.test.mjs:10 imports the moved `unseen`), four non-blocking notes (source: reviews/S-019/_plan-review-draft7-critic.md)
- The draft 6 review failed on the same kind of leftover (source: reviews/S-019/_plan-review-draft6-critic.md)
- The owner chose to move the leftovers, review once and freeze (source: decisions/questions/P-005-s019-draft6-stop.md, ledger L-0075)
