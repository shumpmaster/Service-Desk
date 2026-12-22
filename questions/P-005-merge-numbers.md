# One locked test wants a merge numbered before the commits inside it: correct the test?

Milestone: M7

## In plain words
- The idea: every event in a project's list has a number, and numbers follow time. In the second merge, commits fold into the merge that brought them in, so Service-Desk's list drops from about 6,480 rows to about 3,640.
- Established: one locked test reads a merge's number first, then the numbers of the commits folded into it, and wants them to rise in that order. A merge always comes after its commits, so with folding the test can never pass. The Reviewer tried numbering the merge first: two other locked tests then fail.
- Decoded: a locked test is a check written before the work, which only you may change. "Numbered by time" means the commit made at 2 pm has a lower number than the merge made at 3 pm.
- Left open: nothing about the numbers themselves; your plan already says an event is numbered by its time.
- Next: with A, the corrected test joins the second merge. With B, the commits show as separate rows again, and you judge M7 without the folding.
- Heading: the second merge, a fresh audit of the whole desk, then your acceptance of M7.
- Outlook: On plan, Late.

WHY: the corrected test and the folding must join together, or the full test run shows a fault that is not one.
OPTIONS:
  A. Correct the test (Recommended) — Brings: folded commits, numbered by time as your plan says. The test drops one demand, that a folded commit's number be higher than its merge's, and gains one: no event may be numbered before an earlier one. The old test let that through. Asks of you: this ruling. Costs: nothing more; the correction is written, and with it all 51 tests in that file pass on the second merge's code.
  B. Keep the test, unfold the commits — Brings: no change to a locked test. Asks of you: accept a list nearly twice as long, and M7 without folding, which your plan asks for. Costs: taking out built work, and a change to the plan.
RECOMMENDATION: A. The Check author and the Reviewer each judged it from the plan's own words and agree. The new test is looser on one point, where the old one was wrong, and stricter on another. Sure: high. Would change it: you wanting a merge numbered ahead of its commits.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one locked test file, and the numbers on folded commits
DEFAULT: none   TIMEOUT: none

## Context
- An event is numbered "by its time" (source: specs/S-020.md, AC47)
- A folded event is counted "in the order of their time" (source: specs/S-022.md, AC3)
- The plan before this one says the test's order check stands, and that changing a locked file is a stop (source: specs/S-022.md:100 and :136)
- The Reviewer found no numbering that meets both, and judged the desk right (source: reviews/P-005/_reviewer-m7-sessions-rollup-round1.md, on the second merge)
