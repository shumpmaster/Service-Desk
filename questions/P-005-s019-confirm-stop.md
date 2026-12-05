# Ruling needed: the superseding spec's one confirmation review failed on how alert timing is counted

Milestone: M7, M8

## In plain words
- The idea: the timeline's phone alerts carry a target: each step that needs you reaches you within 5 minutes. A weekly count measures it, using the sealed record of what the alert job sent and your phone's weekly log of what you saw.
- Established: draft 4 fixed every earlier fault and wrote in your ten answers faithfully; the reviewer checked each one. It failed on one new point the Definer added. The weekly count would run as soon as a week ends, but your phone's log for that week can only be committed after the week ends, by your link. So every week it would find no log and count every step as missed. It cannot simply wait either: the alert job keeps its sealed record only 7 days, so by the time the log lands, the start of the week is gone. The reviewer also notes that an earlier review should have caught this in the question you answered (29); that is a process fault, recorded.
- Left open: how to go on (S below), and whether the freeze still follows a pass (F).
- Next: on my recommendation, the Definer changes two things only: the alert job keeps its sealed record 35 days instead of 7, and the count runs when your weekly log lands. One more focused review checks only that. If it passes, the spec freezes on your F answer. If it fails, it comes back to you.
- Heading: the one timeline (M7), then what needs you first, with alerts (M8); then the Build gate.
- Outlook: Plan adjusted, Process fault.

WHY: as written, the alerts' 5-minute target could never be measured. Every other part of the spec is ready to freeze.

### S. How to go on after the confirmation review failed (stop rule)
OPTIONS:
  A. Keep the record longer, count when the log lands, one more focused review (confirm). Brings: the 5-minute target measured as you approved it. Asks of you: nothing more if it passes. Costs: one small Definer change and one review, about an hour. The longer record costs nothing: the desk's repository is public, and GitHub stores its workflow files free.
  B. Re-scope: take the weekly count out of this spec into a later one (re-scope). Brings: the spec can freeze now, minus the count. Asks of you: the 5-minute target goes unmeasured until that later spec. Costs: a later spec.
  C. Re-specify from scratch (re-specify). Costs: days, and a new round one; nothing found argues for it.
  D. Drop the timeline (drop). Can't be undone; the only choice on this card that is not reversible.
RECOMMENDATION: A. It is a two-line change inside the spec's own areas, and it keeps the measure you approved. Sure: high. Would change it: GitHub refusing a 35-day keep for this workflow (then B).

### F. The freeze
OPTIONS:
  A. Freeze S-019 once that one focused review passes, with no further question to you; a FAIL comes back to you.
  B. Bring the freeze back to me after the review.
RECOMMENDATION: A, as you chose for draft 4. Sure: high. Would change it: wanting to read the change first.

RISK CLASS: R0 (records)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline (P-005): its spec, the alert measure and the build's start
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's confirmation review: FAIL on one blocking finding, the weekly count's timing against the device log and the sealed record's 7 days; two non-blocking notes (source: reviews/S-019/_plan-review-confirm-critic.md).
- The owner chose one focused confirmation review after round 3, and a FAIL in it goes back to the owner (source: decisions/questions/P-005-s019-stop-and-open.md, ledger L-0071).
- The alert job keeps its sealed record 7 days (source: .github/workflows/desk-notify.yml:106).
- The weekly device log offers only the last complete week (source: specs/S-019.md AC26 and J9, on build/definer/S-019).
