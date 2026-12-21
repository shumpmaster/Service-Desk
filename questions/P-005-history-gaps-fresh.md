# Correction: GitHub's history gaps can also give a fresh phone a wrong freeze date. Does your answer stand?

Milestone: M7

## In plain words
- The idea: your last answer (L-0114) landed the main-line fix with one rare wrong freeze date as a known limit on a phone that kept its read.
- Established: my card said "a fresh phone is not affected by this case". That was wrong. The Reviewer's confirmation found that a phone reading fresh can name a drafted commit too, in the same rare case: a merge took the other branch's copy of a frozen spec, and the spec changed afterwards. This was already true on item/P-005 before the main-line fix (its base gives the same answer), so the fix does not cause it. Every wrong date on a kept phone the Reviewer found is inside your two limits.
- Decoded: no row is affected today; the Reviewer checked every frozen spec in both repositories and the dates agree. Closing the case on either phone needs the same history re-read that L-0112 and L-0114 named as the next item after M7.
- Left open: nothing else changes. Missing events stay allowed.
- Next: with A, the limit is recorded for both phones and the fix joins item/P-005. With B, the Definer revises S-025 now, and M7 waits.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: your answer was given on my wrong statement, so it is yours to confirm or change (L-0070).
OPTIONS:
  A. Answer stands, limit covers both phones (Recommended) — Brings: the fix reaches M7 now. Asks of you: accept the same rare wrong date on a fresh phone as on a kept one. Costs: nothing more now.
  B. Revise S-025 first — Brings: the case closed on both phones. Asks of you: a spec revision before M7. Costs: a Definer, Critic, Check author and Builder round; M7 later.
RECOMMENDATION: A. It predates this fix, no row is affected, and the re-read that closes it is already the next item. Sure: medium. Would change it: frozen specs being edited often.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the frozen row after a frozen spec changes following such a merge
DEFAULT: none   TIMEOUT: none

## Context
- The earlier card said a fresh phone is not affected (source: decisions/questions/P-005-history-gaps.md on main)
- The day rule keeps the last placed change on or before the day (source: src/lib/recordevents.js:309-327 on item/P-005)
- The base of the main-line fix gives the same fresh answer (source: the Reviewer's confirmation return, recorded in this session's records)
