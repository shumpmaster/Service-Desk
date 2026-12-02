# Brief: the Definer fixes the census's fourth review findings EA to EH

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026. Sent to the same Definer, resumed. Follows the census briefs 1 to 4, whose terms hold where this brief does not change them. The owner chose "Fix, then a focused check (Recommended)" (decisions/P-005/census-round4.md): after this revision a fresh Critic checks only these fixes and their class.*

spec: specs/S-018-census.md (revision 5)   surface owner: definer
Branch: `build/definer/S-018-census`; first merge `orch/P-005-S018` into it (`--no-ff`, as definer) to see reviews/S-018/census.md (round 4; rounds 1 to 3 at _census-round1.md to _census-round3.md). Same identity and trailers. Do not push. In scope: specs/S-018-census.md only.
Return: the six-part contract, one line per finding EA to EH (census line numbers), the new totals and the self-check with its output.

## Why
The fourth review failed on EA (blocking; I checked Personal-Org-Operating-Model reviews/20/reviewer.md:1-6) with EB to EH non-blocking. Read it in full; its words govern.

## What revision 5 must do
1. **EA, as the whole class: rounds summarised in a fixed line.** Sweep every review and verdict file in all four repositories, and every `## Plan review` section of a spec (EH), for lines that summarise rounds (`… plan review: FAIL rounds 1 to 4, PASS round 5`, `Build review: round 1 FAIL …`, `rounds 1 to 6 FAIL, round 7 PASS`, `Round <k> (<commit>, PASS|FAIL …)`, and any like them). Count their rounds per spec and per kind with each verdict, mark them "summary" so S-018 can rule how they are read, say whether another fixed record holds the same rounds, and place them under the rows they bear on (:117 to :119 for plan reviews, :131 and :132 for builds). List every such file.
2. **EB to EH**, each as the review's fix says.
3. Re-run the self-check; add "What changed from revision 4".

## Must not
As before.
