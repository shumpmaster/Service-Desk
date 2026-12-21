# One more shared file for the merge into main: the main-line fix's change to the store file

Milestone: M7

## In plain words
- The idea: your route-to-main answer (L-0101) let S-020's areas widen to the nine shared code files the scope check flagged, so the merge into main can pass its checks.
- Established: the main-line fix, which you approved landing (L-0114, L-0115), joined after that widening. One of its commits changed a tenth shared file, the store file that keeps a phone's last read. Checked the way your merge into main will be judged, the scope check flags that one commit and nothing else. I first widened the areas to it myself; the Reviewer failed that, because your answer named nine files and this is not one of them.
- Decoded: "areas" are the list of files a frozen plan says its work may touch. The change itself is five lines inside the fix you approved. The question is only whether the plan's list grows by this one file (and its copy for the page), or the commit is handled another way.
- Left open: nothing else. On a trial merge into main every other check passes once the operating model's 3.10.2 is taken.
- Next: with A, one ledger entry widens the list and the merge branch goes to you for your verdict and your merge. With B, the change is taken out and rebuilt under a plan that lists the file, and M7 waits for that rebuild and its reviews.
- Heading: your verdict and merge into main, then the preview, your checks on a real phone and your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: a frozen plan's areas are yours to widen (L-0101 named the nine files; L-0070). The merge into main cannot pass its checks without an answer.
OPTIONS:
  A. Widen to the store file too (Recommended) — Brings: the merge into main passes its scope check now, as with the nine. Asks of you: one more file in S-020's list, within the fix you already approved. Costs: one ledger entry.
  B. Rebuild the change under a plan that lists the file — Brings: S-020's list stays at nine. Asks of you: a plan change and a rebuild of a reviewed fix. Costs: a Definer, Builder and two reviewer rounds; M7 later.
RECOMMENDATION: A. It is the same kind of widening as the nine, for a change you approved, and the Reviewer confirmed it is needed and enough. Sure: high. Would change it: the change reaching beyond the store's kept read.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the scope check on the merge of the timeline's branch into main
DEFAULT: none   TIMEOUT: none

## Context
- The owner's group 1 answer widened S-020's areas to nine named files (source: decisions/questions/P-005-route-to-main.md)
- Commit 7c3ecee5 in the main-line fix changes src/lib/store.js, flagged by v3_checks scope on a trial merge into main (source: the Reviewer's merge-branch return, docs/briefs/P-005-merge-branch-review.md)
- The main-line fix joined item/P-005 after the nine-file widening (source: ledger L-0116 on item/P-005)
