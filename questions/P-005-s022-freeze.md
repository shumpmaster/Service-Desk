# Ruling needed: approve the follow-on plan that makes the timeline's tests true to its plan (S-022), and freeze it

Milestone: M7

## In plain words
- The idea: the timeline's first build (M7) is checked by tests that say exactly what its frozen plan says, with your answers of today written in.
- Established: the follow-on plan passed review at its third round (round 1 failed on four points, round 2 on one missing list of design files; both fixed). It adds no screen, word or component. Its criteria, decoded:
  - Phases in a project's list: only phases that have events get a row, each with its fixed number (Discovery 1, Design 2, Build 3, Launch 4), so a project that skipped Discovery starts at 2. Events that belong to no milestone follow the phases as 5, 6 and on, oldest first. Phases not reached stay in Ahead.
  - A line folded into another row (say a commit into the step it served) takes its number from the row that holds it, e.g. 2.1.2 beside 2.1.1.
  - Stalled: a step reads "stalled" once two hours pass with no new record for its piece of work; any new record sets it back to "running" and restarts the two hours. The automatic checks can stall too. A step is finished by the next result for the same work, role and route, even if its time stamp is a few minutes off; so today only the check run of 7 December 01:21, which never reported back, reads "stalled".
  - Six readings written down that keep the plan's meaning: a research memo with no heading has title "not recorded"; a helper's session id counts as its parent session's; a summary round's "round 2" in brackets matches; a spec's freeze is found from the line that says "frozen"; a merge's who comes from the merge line; the uptake commit is the one that first holds its ledger entry.
  - Three locked test cases narrowed to the event they mean; the numbering and screen tests changed for fixed phase numbers; six new stall cases.
  - Dark mode: the selected tab's icon in the lighter link blue, your answer; the design library moves to version 72 for that one colour; mockup v56 is not edited.
- Left open: only your approval.
- Next: on A, the plan is frozen on the timeline's branch, the test writer changes the tests and a Critic checks them, I make the library's one-colour change, and the Builder takes it into the shell; the build goes on. On B, it goes back to its writer.
- Heading: M7 built with tests true to its plan, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: Locked tests change only through a frozen plan; until this one is frozen, three tests stay wrong and the numbered list and stalled mark cannot be finished. Left unruled, those parts of M7 wait.
OPTIONS:
  A. Approve and freeze (approve) — Brings: the tests changed and the build's last open readings settled. Asks of you: nothing more until the Build gate. Costs: one test-writer session and a Critic, about $10.
  B. Change something first (revise) — Brings: the plan as you want it. Asks of you: say what. Costs: a new draft and review round.
  C. Not yet (hold) — Brings: nothing moves on these tests. Asks of you: an answer later. Costs: the numbered list and stalled mark wait.
RECOMMENDATION: A. Every criterion is one of your answers of today or a reading that keeps the plan's meaning, and the review passed. Sure: high. Would change it: none foreseen.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible (a frozen plan can be superseded)   BLAST RADIUS: the timeline's tests, its numbered list, its stalled mark and the dark tab; nothing on the desk's main branch until the Build gate
DEFAULT: none (a freeze is yours to approve and never defaults)   TIMEOUT: none

## Context
- S-022's plan review failed round 1 on four points and round 2 on one; the focused confirmation of draft 4 passed (source: reviews/S-022/_plan-review-round1-critic.md; reviews/S-022/_plan-review-round2-critic.md; reviews/S-022/_plan-review-round3-critic.md)
- S-022 draft 4 is on build/definer/S-022 at 370000b7 (source: build/definer/S-022)
- The owner's six answers it carries are recorded (source: decisions/questions/P-005-s020-followon.md; decisions/questions/P-005-s022-choices.md; decisions/questions/P-005-dark-tab-contrast.md)
- The only step with no result in the pipeline's log is the check run of 2026-12-07T01:21:50Z (source: dispatch-log/2026-12.jsonl:77)
