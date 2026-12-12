# Ruling needed: freeze S-024, the plan that completes the timeline's remaining short test cases with their real records

Milestone: M7

## In plain words
- The idea: on the timeline's Needs you list, every step's "waiting since" comes from a record, never a guess. The tests must hold the records that time comes from, or no honest build can pass them.
- Established: S-024 passed its plan review at round 3 (rounds 1 and 2 failed: an undercount of what changes, a history list in the wrong form, an instruction that could not be carried out, no way to tell a main-branch commit from a side-branch one, and one case checked on one row only). It changes tests only: no screen, word or colour. It completes 26 test case files with the records they lacked (commits, check runs, deployments, a file's history), all read from GitHub and git today. Every change to what a test expects, which is what you approve here:
  - Steps added to 10 case files: the four November cases now say the hold card is not waiting (your "real runs" answer); one 12 November case now lists its hold card and a question with their times; one 3 December case lists the newest hold card with its time and the two older ones as not waiting.
  - One step tightened: a handover in one case gains its time.
  - One step moved: the alert test for a fifth project no longer expects that hold card to be sent (your "real runs" answer).
  - One test's own explanation corrected twice (its reason and its description), naming the commits that really froze a spec; nothing it checks changes.
  - A new check that audits every case for missing records against the full history, so a list made from a count cannot happen again.
- Left open: whether to freeze it.
- Next: on A, the plan freezes on the timeline's branch; the test writer makes the copies, and a Critic checks them; the Builder's next round builds against them. On B, it goes back to its writer for a draft 4 and a further review, which counts under the stop rule.
- Heading: M7 built with tests true to its plan and to GitHub, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: The roughly 20 red Needs you tests from short cases stay red until these copies exist. The Build gate reads S-024's run once it is frozen.
OPTIONS:
  A. Approve and freeze (approve) — Brings: the copies are made and checked; the known short cases stop being a gap. Asks of you: approve the expectation changes listed above. Costs: one Check author session and one Critic, about $10.
  B. Change something first (revise) — Brings: what you name changes. Asks of you: say what. Costs: a draft 4 and a review round; a fail there comes back to you.
  C. Not yet (hold) — Brings: nothing. Asks of you: an answer later. Costs: about 20 case files stay red at the Build gate.
RECOMMENDATION: A. It carries your "real runs" answer exactly, adds no meaning, and passed review once every count was made into an audit. Sure: high. Would change it: none foreseen.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's tests; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- S-024 draft 3 passed its plan review at round 3 (source: reviews/S-024/_plan-review-round3-critic.md)
- Rounds 1 and 2 failed, with their findings (source: reviews/S-024/_plan-review-round1-critic.md)
- The round 2 findings that draft 3 answered (source: reviews/S-024/_plan-review-round2-critic.md)
- The Definer's return on draft 3 (source: docs/reports/P-005-S-024-definer-d3.md)
