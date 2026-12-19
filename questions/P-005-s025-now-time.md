# One more of S-025's locked tests is stricter than the frozen plan: let the Check author correct it?

Milestone: M7

## In plain words
- The idea: the locked tests check the page against what the frozen plan says, no more and no less.
- Established: piece 10 (a project's page) passed both reviewers in its fifth round and has joined the timeline's branch. One locked test stays red. It checks a later open of the page and treats the clock beside "Now" moving from 8:00 to 8:01 as the list changing. The plan says a minute's passing may change exactly that clock (S-025 AC5), and your ruling at round 4 asked for the clock to move. The Definer and the Check author both say the test goes further than the plan. The correction: compare the Now row without its time. No plan's meaning changes.
- Also found, and being fixed without you: with the clock left out, the Definer's probe shows the page drops its greyed "still checking" look a minute early on a later open, before the branches are read again, and shows "Not begun" for that minute. The plan forbids that. A Builder fix round is under way, and both reviewers will check it.
- Left open: nothing else in S-025's checks.
- Next: with your yes, the Check author makes the one correction on a branch, a Critic checks it, and it joins the timeline's branch with the Builder's fix.
- Heading: the page's locked tests all pass except E3, which is red by design until the desk's key is set.
- Outlook: Plan adjusted, Late.

WHY: Changing locked tests after they are locked is yours (your answers "Restart, checks too" and "Correct the three").
OPTIONS:
  A. Correct the one (revise) — Brings: the test holds the plan as written and can pass. Asks of you: allow one more change to a locked test without a new plan. Costs: under an hour of helpers' time.
  B. Write a short plan first (revise) — Brings: the correction recorded as a plan that extends S-025, reviewed and frozen by you. Asks of you: one more freeze card. Costs: a few hours more.
  C. Leave it red (defer) — Brings: no change. Asks of you: accept a red test at the Build gate. Costs: the Build gate's checks will not pass as written.
RECOMMENDATION: A. The Definer, the Check author and the Reviewer agree, and no plan's meaning changes. Sure: high. Would change it: a reading under which the Now row's time is one of the list's kept states.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's locked tests only
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer's round 5 passed piece 10 and found the red test compares the Now row's time, which S-025 AC5 lets move (source: reviews/S-020-pieces/_reviewer-page-round5.md)
- The Check author answered that the test goes further than the plan, and gave the one-sentence correction (source: docs/reports/P-005-S-025-questions-check-author-2.md)
- The Definer answered the same, and found the early end of the greyed state with a probe (source: docs/reports/P-005-S-025-questions-definer-2.md)
- The owner allowed locked tests to be corrected before (source: decisions/questions/P-005-s025-checks-fix.md)
