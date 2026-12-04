# Brief: the Definer writes S-017, superseding S-016 by the owner's "re-specify"

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026. The record of what the Definer was told (docs/briefs/README.md). Follows docs/briefs/P-005-S-016-definer-5.md. Ordered by the owner's answer to stop card 8 (decisions/P-005/stop-8.md, "re-specify (Recommended)").*

spec: specs/S-017.md (new, draft; supersedes specs/S-016.md)   surface owner: definer   budget: one session
Branch: `build/definer/S-017`, from `origin/item/P-005` (tip 9705d8ba, which holds S-016 draft 5 and its round 5 review), in a worktree of your own (`git worktree add /home/user/wt-definer-S017 -b build/definer/S-017 origin/item/P-005`). Commit as `definer <definer@agents.invalid>` (`GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=definer -c user.email=definer@agents.invalid commit`), with the trailer paragraph `Agent-Session: session_01QBwHGMfdSfBcgWxEqp5vaC/definer-S017` and `Spec: S-017`. No model names anywhere. Do not push, merge or touch another branch.
Locked checks (read-only): none yet; S-017 is a draft for plan review.   In scope: specs/S-017.md (new); specs/S-016.md's status line only (`status: superseded by S-017`); experiments/P-005-E1.md and P-005-E2.md only to re-point their `spec:` line to specs/S-017.md and any line citing an S-016 criterion by name.   Out of scope: everything else.
Return: the six-part contract, then one line for each numbered item below saying what you did and where (S-017 line numbers), then one line for each of round 5's N to Q.

## Why a new spec
S-016 failed its plan review three times (rounds 3, 4 and 5: reviews/S-016/_plan-review-round3.md, _plan-review-round4.md, plan.md in your worktree). Triage traced all three blocking findings (A, H, N) to one cause (/home/user/Service-Desk/triage/P-005-S-016-round5.md, part 2): J1's review source is built from the records side, folder by folder, with open question 22 as a catch-all, and never starts from the design's card map; so each round found the next row the design draws that J1 drops, and one more is already known. The owner answered the stop card "re-specify (Recommended)": a new spec superseding the current one, rounds reset, a strike (governance/checks/orchestrator.py:871-873). Id S-017: the highest spec id on main and on every item branch is S-016 (model S-038's count, checked).

Start from S-016 draft 5 as it stands on item/P-005. Keep what round 5 found fixed (H to M); change what this brief, round 5's N to Q and Triage's parts 2 and 6 ask for. Lineage: [S-010, S-011, S-012, S-013, S-015, S-016].

## The owner's rulings this spec carries (read them; quote their words, not this brief's)
1. decisions/P-005/stop-8.md (on the branch `claude/chief-of-staff-handoff-bqf20z`, read it at /home/user/Service-Desk): "re-specify (Recommended)".
2. decisions/questions/P-005-s016-choices.md (questions 12 to 21, "All as recommended (Recommended)"): at /home/user/wt-records until #489 merges.
3. Every ruling S-016 carries (its "Owner's rulings" section), unchanged. The design is frozen (mockup v56, library 71); every card keeps the black box decoded in plain English.

## What S-017 must do
1. **The row-by-row pass, first (Triage part 2, "What would stop it").** In J1, a table with one line for every row of the card map (/home/user/Service-Desk/docs/design/cards/README.md, the table from :99, with each row's sources at :245 onward). For each row whose "Record exists" cell names a record: the J1 source that makes that row's event (the record kind; for a dispatch-log row its route and role, e.g. a critic outcome line with a `_critic-dor.md` record, a `_critic-checks.md` record, a `checks` role line, a reviewer line). For each other row: "not drawn from records", with the row's own "Record missing" text. Check every row against the records on main (/home/user/Service-Desk) and say in the return how many rows there are and how many have a source. Do not skip rows because an earlier draft or review did not mention them.
2. **A test that fails when a row lacks a line** (in J1's test, or a check of its own), so a missing row fails before review.
3. **N, inside the pass.** The readiness and checks outcome lines (round 5's N gives them); the `checks` role lines dispatch-log/2026-11.jsonl:264, :270, :282, :298 for "The automatic checks on the builder's work" (cards/README.md:128, :283); and the reviewer line :300 for "The build fails independent review" (:132), which Triage names as a candidate only: check it. Read rows 114 and 115 together, as round 5 says. Say whether a checks round with no log line is drawn from its return or is open question 23's class: if the design settles it, follow the design; if not, put it in question 23 without choosing.
4. **Open question 22** holds only files that no row's source names. List each file it holds; for each, say which rows you checked it against.
5. **Open question 23** restated with today's facts: round 4 is now reviews/S-016/_plan-review-round4.md and plan.md holds round 5, so the rounds with no log line are ten, not nine (Triage part 6); name S-017's own hand-run rounds as the same class; and limit it to plan-review rounds unless item 3 puts checks rounds in it. No round under both questions.
6. **O, P and Q** as round 5 states them.
7. **"What changed from S-016"**, one line per change, each saying whether a criterion's meaning changed. **Plan review section**: "None yet; rounds reset by stop-8 (re-specify)."

## Must not
Choose for the owner where a ruling or the design does not settle a point; add recommendations (the Chief of Staff adds those). Change any design file, status, ledger, decision, result or test. Read a record's free prose to decide who acted.

## Paths
S-016, its reviews and the registrations: your worktree (item/P-005). Triage on rounds 3 and 5: /home/user/wt-records/triage/P-005-S-016-round3.md and /home/user/Service-Desk/triage/P-005-S-016-round5.md. The design, dispatch log, reviews and session lines on main: /home/user/Service-Desk.
