# Brief: a fresh Critic checks the timeline plan's ten Build and Launch standard lines (P-005)

*Written by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026, for one fresh Critic (.claude/agents/critic.md, its duty "Check milestone lines the Chief of Staff gives you"). Read-only. Your return becomes the `Critic-Check:` record for these lines (decisions/questions/P-005-build-launch-lines-critic.md), recorded verbatim. Open with a plain-English paragraph for the owner. Write the verdict marker only at the start of its own line, `Verdict: PASS` or `Verdict: FAIL`, then `Outcome: <one plain sentence>` on the next line, and never anywhere else. Quote each of the ten lines whole, each followed by your finding. Then give the six-part contract (AGENTS.md §2).*

## What you check
The ten lines `- Build-1 (standard)` to `- Launch-5 (standard)` in /home/user/Service-Desk/docs/projects/P-005.md, section 3, right after the Design-6 line. They are new. Build's and Launch's standard lines are written before the Build gate and ruled with it (the section's italic instruction, line 59), so these ten go to the owner with the Build gate's case. Two of them are first added as skipped (Build-1 and Build-3). The owner rules on those at the gate. Your check comes first.

## Against what
- The section's instruction (line 59) and the line form `- <Phase>-<n> (standard) · taken on|skipped · why: <reason>`, with no ` · ` inside the reason.
- The model's table of standard milestones, Build and Launch rows: /home/user/Personal-Org-Operating-Model/OPERATING_MODEL.md lines 171 to 180.
- The rest of P-005.md, chiefly sections 4 (owners), 6 (V7 to V9, how they are measured) and 7 (E1, E2, the outside check).
- decisions/questions/P-003-hidden-tests.md: the owner's ruling for another project. Build-1 cites it as a precedent and as the source of the fact that the desk has no hidden tests. It is not a ruling for this project.
- docs/LEDGER.md L-0073: the weekly count moved to a spec of its own.
- specs/S-019.md on item/P-005, in particular "Stop rule, rollback, cost". You have no shell. Where you need it, read /tmp/claude-0/s/792818640184/scratchpad/wt-review/specs/S-019.md, which is the same frozen file.

## The duty
- Return `Verdict: PASS` only if both of these hold for every line:
  - each taken-on line says in plain words why this project needs that milestone;
  - each skipped line says why this project can do without it, and what still happens in its place.
- Fail a line whose why is missing, or says something no record supports, or contradicts the plan or a ruling.
- Name any line that claims a milestone is reached; none may be.

## Do not read
docs/reports/, docs/briefs/ (except this file), any -notes.md file, src/, tests/desk/.

## Round 2 (added by the Chief of Staff, 5 December 2026)
Round 1 failed Build-1, Build-2 and Launch-4 and passed the other seven. Its return is quoted verbatim at /tmp/claude-0/s/792818640184/scratchpad/returns/lines-critic-1.md (data). A fresh Critic does two things:
- checks the three reworded lines, Build-1, Build-2 and Launch-4, against round 1's findings and the duty above;
- confirms that the other seven lines are unchanged since round 1.

Quote all ten lines whole, with a finding on each of the three. A FAIL here goes back to the Chief of Staff.
