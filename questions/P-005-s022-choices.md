# Ruling needed: two choices in the timeline's follow-on plan (S-022) before it is frozen

Milestone: M7

## In plain words
- The idea: the timeline's follow-on plan (S-022) makes the locked tests true to the frozen plan and to your answers on phases and stalls.
- Established: the reviewer failed draft 1 on four points; draft 2 fixes them all. Two of the fixes turn on a reading the plan leaves open, and each changes what you see.
- Left open: (1) where a line folded into another event's row is numbered; (2) how a finished step is tied to its result in the pipeline's log.
- Next: your answers go into draft 3, which goes to a fresh reviewer (round 2), then to you to freeze.
- Heading: S-022 frozen, the test writer changes the tests, the build goes on to the Build gate.
- Outlook: Plan adjusted, Late.

WHY: The plan cannot be frozen with these open: choice 1 decides whether a locked numbering test stands or changes; choice 2 decides whether three finished research steps read "stalled" for good.

### Choice 1: numbering a folded-in line
OPTIONS:
  A. Number it where it is shown, inside the row that holds it (where-shown) — Brings: a commit folded into the step it served is numbered beside that step, e.g. 2.1.2 next to 2.1.1, even when the commit's own record names no milestone; its own record's milestone field stays as it is. The locked numbering test and the current build already do this. Asks of you: nothing more. Costs: none; it reverses the plan writer's earlier reading, which I had reported would go back to the Builder as a fix.
  B. Number it by its own record (own-record) — Brings: a folded-in commit with no milestone is numbered 5, 6 and on at the project's level, away from the row it is folded into. Asks of you: nothing more. Costs: a locked numbering test changes too, and when you unfold a row its lines carry numbers from elsewhere in the list.
RECOMMENDATION: A. A line you see inside a row should carry that row's numbering; ten such lines already sit in the locked tests that way. Sure: high. Would change it: none foreseen.

### Choice 2: tying a finished step to its result
OPTIONS:
  A. Match by item, role and route (match-route) — Brings: the result line that follows a step for the same piece of work, role and route ends it, even when its time stamp differs by a few minutes; three finished research steps (Q-006, Q-013, Q-028) read finished, and only the check run of 7 December 01:21, which never reported back, reads "stalled". Asks of you: nothing more. Costs: none.
  B. Match by exact time only (exact) — Brings: the strict reading the build uses today. Asks of you: nothing more. Costs: the three finished research steps read "stalled" for good.
RECOMMENDATION: A. The three steps did finish; showing them stalled would be a false alarm. Sure: high. Would change it: a step whose result really belongs to a different run of the same route.

RISK CLASS: R2 (a plan's meaning before its freeze)   REVERSIBILITY: reversible (unfrozen draft)   BLAST RADIUS: the timeline's numbered list and stalled marks; nothing on the desk's main branch until the Build gate
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Critic's round 1 on S-022 draft 1 failed on four blocking points, among them the folded-in numbering clash and a wrong fact about which old steps read stalled (source: reviews/S-022/_plan-review-round1-critic.md)
- Of 17 folded-in events in the locked cases, 10 come from a record naming no milestone while their host names one (source: specs/S-022.md draft 2 on build/definer/S-022, 31269309, AC3)
- tests/acceptance/S-018/d2-ac47-numbers.test.mjs:141-147 numbers a folded-in event inside its host's parent (source: item/P-005 07a461ff)
- The research steps Q-006, Q-013 and Q-028 have result lines on the next log line whose session time is a few minutes earlier than the step's (source: dispatch-log/2026-10.jsonl:119-120, :258-259; dispatch-log/2026-11.jsonl:456-457)
- The check run dispatched at 2026-12-07T01:21:50Z has no result line (source: dispatch-log/2026-12.jsonl:77)
