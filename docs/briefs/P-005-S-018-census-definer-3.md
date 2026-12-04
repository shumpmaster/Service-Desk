# Brief: the Definer revises the census again, from its second review's findings CA to CF

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026. Sent to the same Definer, resumed. Follows docs/briefs/P-005-S-018-census-definer.md and -definer-2.md, whose terms hold where this brief does not change them.*

spec: specs/S-018-census.md (revision 3)   surface owner: definer   budget: the rest of one session
Branch: `build/definer/S-018-census`; first merge `orch/P-005-S018` into it (`--no-ff`, as definer) to see the review at reviews/S-018/census.md (round 1 now at _census-round1.md). Same identity and trailers. Do not push. In scope: specs/S-018-census.md only.
Return: the six-part contract, one line per finding CA to CF (census line numbers), the new totals and the self-check with its output.

## Why
The census's second review failed (reviews/S-018/census.md: CA and CB blocking, CC to CF not); it found BA to BN fixed. I checked CA (reviews/447/_reviewer-round1-verbatim.md :1, :5, :7; reviews/251/reviewer.md) and CB (Model-Lab reviews/S-002-rulings to -7). Where this brief and the review differ, the review's words govern.

## What revision 3 must do
1. **CA to CF**, each as the review's fix says.
2. **The class behind CA: verdict lines are not rounds.** For every form that holds review verdicts, in all four repositories, say how a round is told (a heading such as `## Round <k>`, `## The Reviewer's return`, `## Earlier round`, a file name, a part) and give rounds and verdict lines as separate counts. Name each line that copies another (a recorder's copy, a summary, a header restating the latest) as such, with its count. A file whose verdict lines cannot be matched to rounds by a field goes to "Open for S-018" with the facts for each reading.
3. **The class behind CB and CE: what a review says it reviewed.** Sweep every review file in all four repositories for fixed lines naming the subject (`Reviewed:`, `Spec:`, a heading naming a spec, question or commit) and give, per form, how many carry each. Then re-check rows :117 to :119, :122, :131, :132 and :152 to :155 in every project against forms whose subject line names a spec, an experiment or a build step, wherever the folder is.
4. Re-run the self-check; recount totals and the open-question lists; add "What changed from revision 2".

## Must not
As before: no spec rules, no choices for the owner, no recommendations, no prose read to decide who acted, no file but specs/S-018-census.md.
