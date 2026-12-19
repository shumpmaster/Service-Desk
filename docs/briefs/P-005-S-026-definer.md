# Brief: Definer, S-026 — the desk's own reads go first under the floor (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026, from the owner's answer "Desk's reads first (Recommended)" (decisions/questions/P-005-s025-floor.md, on the records branch claude/chief-of-staff-p005-m3mm0f at 394a3220; the card is questions/P-005-s025-floor.md, PR #551).*

Work in /tmp/claude-0/s/314175813734/scratchpad/wt-def26 on build/definer/S-026 (from item/P-005 at 5307ab18). Commit as `git -c user.name=definer -c user.email=definer@agents.invalid commit`, ending the message with a trailer paragraph `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-26` and `Spec: S-026`. No Co-Authored-By or Claude-Session lines, no model names. Push with a normal push; never force-push.

## What to write
specs/S-026.md, a short spec in the template's form (specs/_TEMPLATE.md; S-024's header is the model for an extending spec), status `draft`, lineage [S-025], extending S-025 and superseding none of it. It adds one rule and nothing else:
- **The order under the floor.** In every read cycle, the desk's own reads (Words, "The desk's own read") are made before the page's reads whenever the page's reads would take the key's remaining below what the desk's own reads of that cycle need, so the desk's own reads are never refused by the rate limit because of the page's. Write it as a criterion that extends S-025 AC4 ("whatever share of a cycle's calls the desk's own reads take first") and AC7 (the 500 floor; "The desk's own reads keep their own rule, unchanged"), saying exactly which words of those two it narrows. Above the floor, either order stays allowed as S-025 says.
- **The checks.** The Check author's S-025 checks then hold: the any-order proof covers every order the extended AC4 allows, and the floor case's rule that no desk read is refused stands. Name that S-026's checks are S-025's completed checks (tests/acceptance/S-025/), not a new runner, unless you find a reason they cannot be.
- **Facts.** Every Facts bullet carries its evidence (a command and what it gave, or a file and line); spec_check facts must pass on a frozen-status copy.
- Keep it short. Do not reopen anything else in S-025.

Before returning, run `python3 governance/checks/spec_check.py facts` on a scratch copy with `status: frozen` (do not commit that), and `python3 governance/checks/surface_guard.py diff --range 5307ab18..HEAD --branch build/definer/S-026`. Return: what you wrote, in plain English, the commit, and both checks' output.
