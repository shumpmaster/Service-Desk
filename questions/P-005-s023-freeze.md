# Ruling needed: approve and freeze S-023, the plan that makes every "waiting since" time on the timeline come from a record

Milestone: M7

## In plain words
- The idea: your answers of today ("Write S-023", "Add the words", "When first listed") written into one plan that completes the timeline's test cases.
- Established: the plan passed review at round 2 (round 1 failed only on the due-time choice you have since made). Its criteria, decoded:
  - Every step's "waiting since" time comes from a record the desk has read: never a guess, never "not recorded". By kind: a gate from the commit adding its card; a question from the commit bringing its file to main; a decision card when its rule first shows it (24 hours after its log entry, or its notes, whichever is earlier); a deploy from its first "waiting" status; hold, merge and portfolio cards from the commit holding the card.
  - A step that stopped waiting on another card waits since the first commit from which its status file always shows it waiting.
  - Until a record is read, the project shows "Checking <project>…", and the record is fetched in a later call.
  - Your first-open Late words, exactly as approved. No other screen, word or colour changes.
  - The test cases gain the real records they lacked (commits, two deployments, one status file's history); one environment corrected from production to preview. Locked files are not edited; completed copies go in a new folder.
  - Also covered by this approval: the "Nothing waits on you" test is fixed so it reads the line with or without a full stop.
- Left open: only your approval.
- Next: on A, S-023 is frozen on the timeline's branch; the test writer adds the completed cases and a Critic checks them; the Builder then changes the due times to match. On B, it goes back to its writer.
- Heading: M7 built with tests true to its plan, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: Locked tests change only through a frozen plan; until it is frozen, 19 tests of the Needs you list stay red.
OPTIONS:
  A. Approve and freeze (approve) — Brings: the cases completed and the due times built. Asks of you: nothing more until the Build gate. Costs: a test writer, a Critic and a Builder round, about $15.
  B. Change something first (revise) — Brings: the plan as you want it. Asks of you: say what. Costs: a new draft and review.
  C. Not yet (hold) — Brings: nothing. Asks of you: an answer later. Costs: the 19 tests stay red.
RECOMMENDATION: A. Every criterion is one of your answers of today or a reading that keeps the plan's meaning, and the review passed. Sure: high. Would change it: none foreseen.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's tests and its Needs you times; nothing on the desk's main branch until the Build gate
DEFAULT: none (a freeze is yours to approve and never defaults)   TIMEOUT: none

## Context
- S-023's plan review failed round 1 on the due-time choice and passed round 2 (source: reviews/S-023/_plan-review-round1-critic.md; reviews/S-023/_plan-review-round2-critic.md)
- S-023 draft 2 is on build/definer/S-023 at d3bb506b (source: build/definer/S-023)
