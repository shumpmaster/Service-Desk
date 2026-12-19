# Three of S-025's locked checks are stricter than the frozen plans: let the Check author correct them?

Milestone: M7

## In plain words
- The idea: the locked tests check the page against what the frozen plans say, no more and no less.
- Established: the Builder, the Reviewer, the Definer and the Check author agree that three parts of S-025's locked checks go further than the plans:
  - A later-open test forbids "Not begun" in a minute when everything is already read again. The plan forbids it only while something is unread.
  - A dating test wants handovers written by the commit that added them and an open card timed by its commit. The older frozen plan (S-018), which S-025 leaves standing, says a handover is written by the Chief of Staff and a card is timed by its dispatch-log line. Three older locked tests hold that rule, and the Builder's work passes them.
  - The test's fake GitHub refuses to read a tree by its own id, as real GitHub does and the plan's reads do. The Builder had to work around it in the desk's code.
  - Each correction narrows a test to the plan's own words. None changes what a plan means. The Definer notes one sentence of S-025 (a greyed kept list and "Not begun") that could be read two ways; the corrected test leaves that case as the plan's wording has it.
- Left open: nothing else in S-025's checks.
- Next: with your yes, the Check author makes the three corrections on a branch, a Critic checks them, and they join the timeline's branch before piece 10's next round. The Builder then drops its tree-read workaround.
- Heading: piece 10 joins the timeline's branch.
- Outlook: Plan adjusted, Late.

WHY: Changing locked tests after they are locked has come to you before (your answer "Restart, checks too").
OPTIONS:
  A. Correct the three (revise) — Brings: the tests hold the plans as written; piece 10 can go green. Asks of you: allow a change to locked tests without a new plan. Costs: about an hour of helpers' time.
  B. Write a short plan first (revise) — Brings: the corrections recorded as a plan that extends S-025, reviewed and frozen by you. Asks of you: one more freeze card. Costs: a few hours more.
  C. Leave them red (defer) — Brings: no change; the two tests stay red, and the fake stays unlike GitHub. Asks of you: accept red tests at the Build gate. Costs: the Build gate's checks will not pass as written.
RECOMMENDATION: A. All four helpers agree, and no plan's meaning changes. Sure: high. Would change it: a reading under which S-025 replaces S-018's rule for handovers and cards.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's locked tests only
DEFAULT: none   TIMEOUT: none

## Context
- The Definer answered all three as tests that go further than the frozen plans (source: docs/reports/P-005-S-025-questions-definer.md)
- The Check author answered the same, with the one-sentence correction for each (source: docs/reports/P-005-S-025-questions-check-author.md)
- The Reviewer's round 4 found both red tests contradict the frozen plans and the fake differs from GitHub (source: reviews/S-020-pieces/_reviewer-page-round4.md)
- The owner allowed locked tests to be restarted before (source: decisions/questions/P-005-s020-followon.md)
