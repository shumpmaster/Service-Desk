# Brief: the Check author writes only the locked checks S-019 changes, from the frozen spec

*Written by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. The owner's start prompt: "freeze it on a PASS as I ruled ("Full sweep next session (Recommended)"), then have the Check author write the tests it changes and bring me the Build gate's case." Rulings: L-0071 ("the Check author's tests for what S-019 changes"), L-0078. The earlier brief for S-018's checks (docs/briefs/P-005-S-018-check-author.md) holds where this one does not change it: its "Where and how you work", "What to write" points 1 to 6, and "Must not".*

spec: specs/S-019.md (frozen; it supersedes specs/S-018.md for M7 and M8)   surface owner: check-author

## Where and how you work
- **Worktree:** /tmp/claude-0/s/177609107540/scratchpad/wt-check, branch build/check-author/S-019 from item/P-005 at the freeze's merge, a sparse checkout with src/, docs/handover/, docs/reports/ and tests/desk/ left out. Never open those paths anywhere, nor any builder's work or return.
- **Write lane:** tests/acceptance/** and checks/** only. S-019's checks go in tests/acceptance/S-019/ (rubric lines, if any, in checks/S-019/), each superseding the S-018 check it replaces; S-018's files stay as they are, since a locked check is never edited, and S-019's README says which S-018 test or line each S-019 check supersedes and which S-018 parts move to the weekly count's own spec and are not run for S-019.
- **Commit** on your branch only, never push or merge: `GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, plain subject first, trailers `Agent-Session: session_01QBwHGLxL1Y4CMTUWrrEXuK/check-author-S019`, `Spec: S-019`, `Outcome: <one plain sentence>`. No model names anywhere.

## What to write
Exactly what the spec's section "Locked checks whose meaning S-019 changes" lists, and nothing else:
1. **Changed:** the addresses (J13, AC10, AC48, AC24, under `#/t/`); J4's nine kinds (with AC18, AC58, AC20, AC44, AC53, AC57); the alerts (J5, AC23, AC50: no grouped notice, the sealed record's lines, the filter's cases); the registrations (J11, E1 for S-019).
2. **New checks:** `join-test: S-019/AC62`, `S-019/J13` and AC9's, `S-019/J11`, `S-019/J4` and `S-019/AC20`, `S-019/AC63`, `S-019/J6`'s three Open on GitHub pages, and AC40's cases for the three kinds listed apart.
3. **Moved, not run for S-019:** every part the section names as moving to the weekly count's own spec (L-0073), checks/S-018/review-rubric-d3.md:29's AC41 part among them. Write no check for the weekly count.
4. **Everything the section says stands unchanged** is run as it is, from tests/acceptance/S-018/, by S-019's runner. Say how in the README.
Each check cites the spec line it holds; every join test is real-on-real with its sources named; each must fail on a deliberately broken adapter (fakes in scratch, not committed); `node --test tests/acceptance/S-019/` runs now without the build and fails only with "does not exist yet" messages; and `python3 governance/checks/v3_checks.py joins --root .` finds every `join-test: S-019/…` the spec names.

## Return (the six-part contract)
changed (by file) · why · verified (the commands and outputs above, and each fake's failing line) · undone · needed outside your surface · open questions. Add a table: every item of the spec's section → its check file:line, or "moved", or "stands (S-018 file)". A contradiction or gap in the spec is an open point, never resolved by choice.

## Added after the freeze (5 December 2026)
S-019 froze at draft 9 (5631ec2f; item/P-005 at aeaf4bef; L-0079). Your branch starts there. The freeze's confirmation (reviews/S-019/plan.md) left three non-blocking notes; one is yours: d3-README.md:11's "eleven kinds" counts the `unseen-count` kind, which moves, so S-019's README says which kinds S-019's checks use. The spec's lines are draft 9's; cite them as they stand at the freeze.
