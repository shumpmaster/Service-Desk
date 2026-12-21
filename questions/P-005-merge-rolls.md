# When a merge places a record on main, does the merge stay its own row, or fold under the record's event?

Milestone: M7

## In plain words
- The idea: S-020 rule (x) dates four record events (a spec drafted, a spec frozen, a fact filed, an experiment registered) by the main-line commit that put the record on main, and says "the commit's own event rolls into it".
- Established: with your answer of 21 December (L-0102), those commits are now mostly merges of pull requests. The Design reviewer found that 9 such merges on Service-Desk's page now fold under the new rows, so "Big moments" shows none of them (it showed all 9) and "Only what was merged" shows none of the 3 it showed; on the branch map they lose their merge mark.
- Decoded: rule (x) was written when that commit was a plain commit with no row of its own. A merge has its own row, and your two filters are named for merges. The plan's words don't say which wins.
- Left open: one merge carries a spec and four experiments; folded, it sits under the first experiment's row by file order, which the plan does not settle either. With A that question goes away.
- Next: with A, the Builder keeps merges as their own rows (the new events still take the merge's time and name it in their Records), the Design reviewer checks the filters, and the fix goes on to join. With B, the filters are changed to look inside folded rows, which is a change to your design ruling on the filters, and the spec-or-experiment question comes back to you.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: what a frozen plan's words mean is yours (part 50: readings of a frozen plan go to the owner first).
OPTIONS:
  A. Keep the merge its own row (revise the reading) — Brings: your filters keep showing every merge; the new events sit beside their merge at the same time. Asks of you: nothing more. Costs: one Builder round, both reviewers.
  B. Fold the merge under the event, as rule (x) reads (keep) — Brings: one row per record. Asks of you: a change to what "Big moments" and "Only what was merged" hold, and a ruling on which event a merge with several records folds under. Costs: a Builder round on the filters and a second card.
RECOMMENDATION: A. The roll was meant for a plain commit that only carried the record; a merge is an event in its own right and your filters are built on it. Sure: high. Would change it: wanting one row per record above showing every merge.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: four record events and the merges that place them, on every project's page
DEFAULT: none   TIMEOUT: none

## Context
- S-020 rule (x) says "the commit's own event rolls into it" (source: specs/S-020.md:581 on item/P-005)
- The four rows are dated by the main-line commit by the owner's answer (source: decisions/questions/P-005-s025-adding-commit.md)
- Nine merges fold and the two filters lose them (source: the Design reviewer's round 1 on build/builder/S-020-mainline, recorded as reviews/S-020-pieces/_design-mainline-round1.md in this session's records)
- The filters judge a row by the event it sits under (source: src/public/lib/tl-map.js:80-88 on build/builder/S-020-mainline)
