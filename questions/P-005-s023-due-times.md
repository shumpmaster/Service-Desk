# Ruling needed: write a follow-on plan (S-023) that completes the timeline's test cases so every "waiting since" time comes from a record

Milestone: M7

## In plain words
- The idea: on the timeline's Needs you list, every step shows when it started waiting. The desk must never guess that time.
- Established: piece 9 (home) now refuses to guess and shows "not recorded" where its read lacks the record. That fails 19 locked tests that expect a real time. The plan's writer (Definer) and the test writer (Check author) both looked, separately, and agree:
  - The plan never allows "not recorded" for a waiting time. While a record is not yet read the desk should show "Checking <project>…".
  - Six test cases are short: the commits, deployments or file history their expected times came from were looked up by hand but never put into the case. The real records exist on GitHub (named in the reports).
  - One case (question Q-033) already holds its record; there the build is wrong. A question added straight to main is due at the commit that brought its file to main, which the plan already allows.
  - Locked tests change only through a new frozen plan, as with S-022.
- Left open: whether to write that plan.
- Next: on A, the Definer writes S-023 (every waiting time from a record; an unread record shows "Checking…"; a question due at the commit holding its file; the six cases completed, meaning kept), a Critic reviews it, and it comes back to you to freeze. The Builder fixes the two build points after. On B, the plan instead lets a waiting time read "not recorded" and gives it a place in the order.
- Heading: M7 built with tests true to its plan, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: Until the cases hold their records, 19 tests of the Needs you list stay red whatever the build does, and the Build gate cannot pass.
OPTIONS:
  A. Write S-023 and complete the cases (approve) — Brings: tests that check real times, and a desk that never shows a made-up or missing waiting time. Asks of you: a freeze approval later. Costs: a Definer, a Critic, a Check author and a Critic on the checks, about $15.
  B. Let a waiting time read "not recorded" (revise) — Brings: no case changes. Asks of you: accept steps with no time sorted last. Costs: a spec change all the same, and a weaker list.
  C. Not yet (hold) — Brings: nothing. Asks of you: an answer later. Costs: the 19 tests stay red.
RECOMMENDATION: A. Both writers found the cases short, not the plan wrong, and every missing record exists. Sure: high. Would change it: none foreseen.
RISK CLASS: R2 (a spec)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's tests and its Needs you times; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The Definer's read-only answer, with draft criteria (source: docs/reports/P-005-S-020-definer-due-times.md)
- The Check author's read-only answer, per case, with the records to add (source: docs/reports/P-005-S-020-check-author-due-times.md)
- The Reviewer's round 3 count of 19 tests failing only on these entries (source: reviews/S-020-pieces/_reviewer-home-round3.md)
