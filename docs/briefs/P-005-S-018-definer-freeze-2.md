# Brief: the Definer clears S-018's three freeze-check failures, then re-makes the freezing commit

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGKTEFs33uZUc51nZ5x), 3 December 2026. Sent to the same Definer, resumed. Follows docs/briefs/P-005-S-018-definer-freeze.md.*

spec: specs/S-018.md (frozen by the owner's ruling)   surface owner: definer
Branch: `build/definer/S-018` in /home/user/wt-definer-S018. Your freezing commit b4ae067c and its merge 2b6d0b1a are not pushed and not accepted: reset the branch to d8e222cc (`git reset --hard d8e222cc`), make the fixes below in one commit, then re-make the freezing commit (items 1 to 7 of docs/briefs/P-005-S-018-definer-freeze.md) on top, last. Same identity and trailers, with `Agent-Session: session_01QBwHGKTEFs33uZUc51nZ5x/definer-S018-freeze2`. Do not push. In scope: specs/S-018.md and specs/S-018-census.md (its move only, and its own path where it names itself).
Return: the six-part contract; the full diff of the fix commit; the output of each check below at the end, from your worktree: `python3 governance/checks/spec_check.py status --root .`, `python3 governance/checks/spec_check.py predates --base origin/item/P-005 --root .`, `python3 governance/checks/spec_check.py facts --base origin/item/P-005 --root .`, `python3 governance/checks/v3_checks.py trace --root .`, `python3 governance/checks/v3_checks.py freeze origin/item/P-005 --root .` (or its own usage), and AC61's check.

## Why
With the status line set to frozen, the repository's freeze checks found three things on the reviewed text (run by the Chief of Staff with check_all.sh against origin/item/P-005):
- `spec_check status`: specs/S-018-census.md's status `census,` is not a spec status, and its name gives it the spec id S-018, so "each spec id names one file" fails (and `spec_check predates` cannot resolve a ledger `spec: S-018`).
- `spec_check facts`: three facts in "Facts relied on" have no evidence in the form the lint reads (a path with a line, a command, or a docs/research/ spike): the lines beginning "(S-018) Every record form in the four connected projects…", "(S-018) Personal-Org-Operating-Model has no decisions/…" and "(S-018) The number in a gate's answer-record name…".
- `v3_checks trace`: the bullet under "Who decided" that begins "- AC40 counts a wait as the proxy's…" is read as a criterion line with no trace tag.
The fourth failure, `v3_checks joins` (no `join-test:` tests yet), is expected: the Check author writes those from the frozen spec next. None of these may change a criterion's meaning, a rule, a count or an event.

## What to do
1. **The census's name**: `git mv specs/S-018-census.md specs/_S-018-census.md` (a file in specs/ whose name starts with `_` is not a spec, govlib.is_spec_name). Update every place either file names the census's path: S-018's citations, AC61's text and its script (`CENSUS = …`), SD-F82's line, and the census's own self-check command and `CENSUS =` line. Re-run both self-checks and AC61's; if the census's group table placed the census by its old path, follow its move there too, and say so.
2. **The three facts**: give each its evidence in the lint's form (a path with a line, or a command), citing what the fact already rests on. Change no fact's words beyond the evidence.
3. **The AC40 bullet**: reword its opening only so it does not begin with a criterion id (for example "- The wait count (AC40) counts…").
4. "What changed from draft 5": a line for each, "No meaning change".

## Must not
Change any criterion's meaning, rule, count, form line's placement, join, test or registration; anything else you notice, report instead.
