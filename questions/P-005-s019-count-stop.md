# Ruling needed: the weekly alert count failed its focused review; move it to its own spec, or try once more

Milestone: M7, M8

## In plain words
- The idea: the phone alerts carry a target, that each step needing you reaches you within 5 minutes. A weekly count measures it, using the alert job's sealed record of what it sent and your phone's weekly log.
- Established: draft 5 wrote in your choice (keep the record 35 days, count when the log lands) correctly, but its review failed it on the count again. A second phone's log arriving late could recount a week whose first days have already expired, replacing a right figure with a wrong one. The count also has no lasting memory of which weeks it has done. The reviewer adds a doubt about whether it can work at all: the job writes a separate record every 5 minutes, about 2,000 a week, and one run of the job has 10 minutes. Everything else in the spec has passed: your ten answers, the earlier fixes and the rest of the alerts.
- Left open: how to go on (S below), and the freeze (F).
- Next: on my recommendation, the weekly count moves to a short spec of its own, designed around one running record rather than thousands. This spec loses only the count, and freezes. The build can then start toward its gate, and the count's spec follows before alerts have run long enough to be counted.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8); then the Build gate.
- Outlook: Plan adjusted, Process fault.

WHY: the count has now failed three reviews, each on a new point, and the last raises a doubt about its basic shape. It is the one part holding the freeze, and the alerts themselves do not depend on it.

### S. How to go on (stop rule)
OPTIONS:
  A. Move the weekly count to its own spec (re-scope). Brings: this spec freezes now and the build can start; the count gets a design fit for it (one running record of what was sent and which weeks are done). Asks of you: the 5-minute target is not measured until that spec is built; you approve its freeze later. Costs: a short spec of its own, a few days, not on the build's path.
  B. Try once more in this spec (confirm). The Definer gives the count one running record, one age limit for every count, and the tests the reviewer names, then one more focused review. Brings: everything in one spec. Costs: a bigger change than the last two, and its review may find more; a FAIL comes back to you again.
  C. Re-specify from scratch (re-specify). Costs: days, and a new round one; nothing found argues for it.
  D. Drop the timeline (drop). Can't be undone; the only choice on this card that is not reversible.
RECOMMENDATION: A. The count is the only part still failing, it is separable, and it needs a different design, not more wording. Sure: medium-high. Would change it: wanting the 5-minute figure from the build's very first week (then B).

### F. The freeze
OPTIONS:
  A. Freeze S-019 once the count is moved out, with no further question to you: the Definer removes the weekly count and names the later spec; the change adds no criterion, so I confirm it by the diff and the checks, with no further review round.
  B. Bring the freeze back to me.
RECOMMENDATION: A. Taking a part out adds nothing to judge, and your answers for the rest stand as reviewed. Sure: medium. Would change it: wanting one more reviewer to read the removal (it can be added at no cost to you).

RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline (P-005): its spec, the alert measure and the build's start
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's focused review of draft 5: FAIL on one blocking finding, a recount with no age limit and no lasting memory of weeks counted; open questions on reading about 2,000 run records within the job's 10 minutes (source: reviews/S-019/_plan-review-draft5-critic.md).
- The confirmation review before it failed on the count's timing (source: reviews/S-019/_plan-review-confirm-critic.md).
- The owner chose "Keep 35 days, count on log (Recommended)" and "Freeze once it passes (Recommended)" (source: decisions/questions/P-005-s019-confirm-stop.md, ledger L-0072).
- The alert job keeps one cumulative sealed memory between runs today, and reads only the latest (source: src/notify/state.mjs:1-16, :277-307).
