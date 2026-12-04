# Brief: the Definer revises the census a third time, from its third review's findings DA to DC

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026. Sent to the same Definer, resumed. Follows the census briefs 1 to 3, whose terms hold where this brief does not change them. The owner chose "One more revision (Recommended)" (decisions/P-005/census-round3.md).*

spec: specs/S-018-census.md (revision 4)   surface owner: definer
Branch: `build/definer/S-018-census`; first merge `orch/P-005-S018` into it (`--no-ff`, as definer) to see reviews/S-018/census.md (round 3; rounds 1 and 2 at _census-round1.md and _census-round2.md). Same identity and trailers. Do not push. In scope: specs/S-018-census.md only.
Return: the six-part contract, one line per finding DA to DC (census line numbers), the new totals and the self-check with its output.

## Why
The third review failed (DA and DB blocking, DC not; CC to CF fixed, CA and CB partly). I checked DA (Model-Lab reviews/S-001/_critic-checks.md: one verdict line, five `## Round` headings; Service-Desk reviews/52/reviewer.md :5, :7, :9) and DB (Model-Lab reviews/Q-018-recode-4/critic.md:2). The owner has allowed one more revision.

## What revision 4 must do
1. **DA, as the whole class.** Apply the census's own round rule (:80) to **every** review form in all four repositories, not only the four DA names: for every file, count the rounds by its structure (round, confirmation, return or earlier-round headings; label lines such as `Round <k> at <commit>: FAIL.` or `Round <k> verdict:`; table rows naming rounds; a `Reviewed:` line listing rounds), whatever its count of verdict lines. Give each round its verdict and that verdict's spelling, or "prose" or "none". Name every line that copies another. Re-take the rounds table, every Rounds line, the copy total, and Open items 17, 18 and 20 from that.
2. **DB, as the whole class.** Tell a spec review by any fixed line naming `specs/S-<nnn>.md` or a spec's step anywhere in it (in `Reviewed:`, a heading or a title), in all four repositories, and list every file so told with its verdicts and rows; say in Open item 16 which judge a spec change together with another subject.
3. **DC.**
4. Re-run the self-check; add "What changed from revision 3".

## Must not
As before.
