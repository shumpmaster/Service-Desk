# Brief: the Definer fixes the Critic's eight small findings on S-015 and marks S-013 superseded

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGMLWzp7jH53Evoj2Tk), 29 November 2026. The record of what the Definer was told (docs/briefs/README.md). Follows docs/briefs/P-005-S-015-definer.md.*

spec: specs/S-015.md (draft; plan review round 2 PASS)   surface owner: definer   budget: one short pass
Branch: `build/definer/S-015`, continuing from its tip `757b4747` (worktree /home/user/wt-definer-S015). Commit as `definer <definer@agents.invalid>` with the trailer paragraph `Agent-Session: session_01QBwHGMLWzp7jH53Evoj2Tk/definer-S015-2` and `Spec: S-015`. No model names anywhere. Do not push, merge or touch another branch.
Locked checks (read-only): none yet.   In scope: specs/S-015.md; specs/S-013.md's status line only; experiments/P-005-E1.md and experiments/P-005-E2.md for N2 only.   Out of scope: everything else.
Return: the six-part contract (changed · why · verified · undone · needed outside your surface · open questions), with one line per finding saying what you changed.

## Why
The Critic passed S-015's plan at round 2 with eight non-blocking findings, N1 to N8 (reviews/S-015/plan.md on `origin/orch/S-015-plan-review`; read it whole). The handoff orders them fixed before the criteria gate. S-015 supersedes S-013, so S-013's status line is marked superseded, as S-012's was (specs/S-012.md:3, `status: superseded`; model S-013 AC7).

## What to do
1. **S-013's status.** In specs/S-013.md, line 3, change `status: draft` to `status: superseded` and nothing else in that file.
2. **N1.** Correct the spec's own join-up draft (around :190-192): drop the claim that Model-Lab's short Can't-read line and the no-plan maps' 23 points are v56's undone items (docs/design/mockups/build-v56/README.md:20 records the 23-point move as done; :23 lists what is not built), and make "The freeze keeps the accent" past tense, replaced by ruling 1A of decisions/questions/P-005-s015-rulings.md.
3. **N2.** In experiments/P-005-E1.md and P-005-E2.md, make every plan line citation say which copy it cites: renumber them to docs/projects/P-005.md on item/P-005 (the copy the spec cites, :25), checking each against that file. Change nothing else in either registration.
4. **N3.** Define "the handover's start prompt" under the spec's words used throughout: the text under the handoff's `## Start prompt for the next session` heading (docs/handoff/*.md, as every Chief of Staff handoff ends; the operating model's batch 1 keeps that heading), and if a handoff has no such heading, the whole handoff file. Make AC21 and J6 use the definition.
5. **N4.** Make AC26, AC60 and J9 agree on which week More's "This week's log" row offers and what it shows otherwise, using only More's existing row and button (MoreSheet) and words; the Critic suggests the last complete week. Cover in J9 a commit made before the week ends and a second commit for the same week and device. If any choice here changes what the design draws, or is not settled by decisions/questions/P-005-s015-undrawn.md, do not choose: add it to the open questions for the owner with the design's place and the ruling's words.
6. **N5.** At every bare "ruling 2A" (and any other bare ruling letter), name its record: P-005-freeze.md, P-005-s015-rulings.md or P-005-s015-undrawn.md.
7. **N6.** In AC5, cite the design's own drawings for the blue next gate and recommended choice (AheadSection, DecodedCard README:10) beside library/README.md:158, and say "amber (the token `status-wait`, which the library calls yellow)" once where amber is first used.
8. **N7.** In AC20, say plainly which check is meant: the new rows are built in the core screens' existing row form, and the Design reviewer checks the built rows against it in Build (not at Design-5).
9. **N8.** Pull request #478 is merged: both ruling records are on main (Service-Desk main e26c8fc). Where the spec cites them, nothing need change; if the spec says anywhere that they are not yet on main, correct it.
10. Add a line to the spec's "Plan review" section: round 2's N1 to N8 fixed after the PASS, with this brief's path; no criterion's meaning changes beyond N3, N4 and N7's clarifications.

## Must not
Change any criterion's meaning beyond what a finding asks, any design file, any status, ledger or decision file, or any test. Where a finding cannot be fixed without a new choice, list it as an open question instead.

## Paths
The main-line checkout, with the newest design records and rulings: /home/user/Service-Desk (decisions/questions/P-005-*.md, docs/design/). The item branch's copy: your worktree.
