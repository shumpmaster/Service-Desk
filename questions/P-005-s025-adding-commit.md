# A locked test holds every record event to the file's first commit: let it follow the plan's merge rule for four kinds?

Milestone: M7

## In plain words
- The idea: a project's page shows events such as "a spec is drafted", "a spec is frozen" and "an experiment is registered". S-020 dates these four kinds by the main-line commit: the merge that put the record on main, at its time.
- Established: the Build gate's hand check found that on a real page these events never appeared at all, because the page knew each file's first commit, which for most files is on a side branch. The Builder fixed it: on Service-Desk's page, 13 such events now appear, each dated by the merge that placed it (for example specs/S-009.md drafted at 763f2a6f, frozen at 1fbd30b1). The desk suite and three locked runners are unchanged.
- Decoded: one locked S-025 test now fails. Its helper holds every event of a record file to that file's first commit, with exceptions for handovers, session starts and cards, but none for these four kinds, which the plan dates differently. Before the fix the events never showed, so the test could not see the conflict.
- Left open: two build choices, reviewed next: other record events keep the file's first commit, as S-025 AC1 says; and where no main line is held, a merge that lists the file as added places it.
- Next: with A, the Check author adds the four kinds to the helper's exceptions, a Critic checks it, and the fix goes to both reviewers before it joins. With B, the fix is set aside and the four kinds stay missing from every page.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: correcting a locked test is yours (L-0070), as with #569 and #577.
OPTIONS:
  A. Let the test follow the plan's merge rule for the four kinds (revise) — Brings: the four kinds show on pages, dated as the plan says, and the test still holds every other event to its first commit. Asks of you: nothing more. Costs: one Check author round and a Critic.
  B. Keep the test as it is (keep) — Brings: no change to locked tests. Asks of you: accept that pages never show these four kinds. Costs: the fix is set aside.
RECOMMENDATION: A. The test's helper predates the rows it now meets; the plan's own words date them by the merge. Sure: high. Would change it: finding that S-025 meant these rows to follow the first commit.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one helper in tests/acceptance/S-025
DEFAULT: none   TIMEOUT: none

## Context
- On a real Service-Desk page, no "spec drafted", "spec frozen" or "experiment registered" event appeared (source: the Reviewer's hand check, recorded as reviews/P-005/_n3-hand-check-reviewer.md in this session's records pull request)
- S-020 dates a record by its main-line commit (source: specs/S-020.md:510 and its table rule (x), :581, on item/P-005)
- The helper exempts only handovers, session starts and cards (source: tests/acceptance/S-025/s025-lib.mjs:443-485 on item/P-005)
- The fix on build/builder/S-020-mainline (7d38cc38) makes 13 such events and fails only s025-reads.test.mjs:63 among the four locked runners (source: the Builder's return, recorded in this session's records pull request)
