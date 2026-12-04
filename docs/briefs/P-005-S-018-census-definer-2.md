# Brief: the Definer revises the census, from its review's findings BA to BN

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026. Sent to the same Definer, resumed. Follows docs/briefs/P-005-S-018-census-definer.md, whose terms hold where this brief does not change them.*

spec: specs/S-018-census.md (revision 2)   surface owner: definer   budget: the rest of one session
Branch: `build/definer/S-018-census`, in /home/user/wt-definer-S018-census; first merge `orch/P-005-S018` into it (`git merge --no-ff orch/P-005-S018`, as definer) so you see the review at reviews/S-018/census.md. Same identity and trailers (`Agent-Session: session_01QBwHGKkV6dkCqU6DEjHngF/definer-S018-census`, `Spec: S-018`, `Outcome:`). Do not push.
In scope: specs/S-018-census.md only.
Return: the six-part contract, one line per finding BA to BN saying what you did and where (census line numbers), the new totals table, and the self-check command with its output.

## Why
The census review failed (reviews/S-018/census.md: BA to BG blocking, BH to BN not). Read it in full; where this brief and the review differ, the review's words govern. I checked BA, BB, BC, BD and BF against the files. The branch point 6aa6ef9e is on origin/main and on item/P-005 (after deepening the clone, `git merge-base origin/main origin/item/P-005` gives 6aa6ef9e; the three-dot diff of the first brief now works), so the item listing stands.

## What revision 2 must do
1. **BA to BN**, each as the review's fix says.
2. **The class behind BB, BC, BD and BF: how a verdict is written.** These are one class, and the first pass found its members by name and line form, not by sweeping. Before you return, sweep every tracked file of all four repositories (not only review folders) for every way a verdict or round outcome is written: a `Verdict`/`VERDICT` line in any case, emphasis or position (column 0, in a heading, in an opening paragraph, after a label such as `Verdict on this file:` or `ROUND <k> VERDICT:`), any verdict word (PASS, FAIL, NOT JUDGED, GAP, `not given yet`, none, and any other you find), PASS or FAIL in a heading or table cell, the LL-68 sentence, and template lines that only look like verdicts. Give each spelling, its count per project and the forms it falls in, in "How to read". A file the census calls "no verdict line in any form" must have been checked against this sweep.
3. **The class behind BA and BM: one file, several things reviewed.** Sweep for every file that holds verdicts on more than one step, spec, question or stage, told by headings, and list each with its parts. Correct every "N files hold two" figure.
4. **The class behind BD and BG: what a file is.** For every form and every not-drawn group, confirm that its members are what its name says (a review, a brief, a template, a filled-in record). Any record in a not-drawn group moves to a form.
5. Re-run the self-check; recount the totals, open questions 22 to 25's bearing lists and "Open for S-018".
6. Add a short **"What changed from revision 1"** section, one line per change.

## Must not
As in the first brief: no spec rules, no choices for the owner, no recommendations, no prose read to decide who acted, no file but specs/S-018-census.md.
