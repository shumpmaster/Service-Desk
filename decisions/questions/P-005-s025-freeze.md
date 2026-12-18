Ruling: Approve and freeze — S-025 is frozen with the six points the card names; its locked checks prove the two push cases hold for any call order, or stop; experiment P-005-E3 runs before Build
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 18 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2)
Milestone: M7

Question, as put: "Freeze S-025, the spec for the project page's reads? It went through four plan reviews, and every finding is answered. GitHub matched git everywhere it was checked. Each record file gets a real date, branches are placed without a cap, reads are kept on your device, and a push costs only what it changed. Approving accepts six things. (1) On a new device, Service-Desk's page shows only 'Checking…' for about 40 minutes on its first open. Within one and a half to two weeks of work that passes an hour, waiting for GitHub's hourly reset while still saying it's being read. Every later open draws at once. (2) Six or seven open Chief of Staff sessions that aren't placed in a project don't show as 'at work'. (3) A plan with no events in a phase yet names its first phase in the pill. (4) Two drawings go: a second 'Checking' line and At work now's own 'Checking'. (5) Build waits for experiment P-005-E3, and two of its outcomes stop the work. (6) After a push, a device keeps a file's existing date; rarely, a new device could date it differently. The test writer must prove the push tests pass whatever order the desk makes its calls in, or stop."

Options, as put:
  1. "Approve and freeze (Recommended)": "S-025 is frozen with the six points above. The test writer writes its locked tests, E3 runs before Build, and the Builder finishes piece 10."
  2. "Revise": "Name which of the six points to change; the Definer writes another draft."
  3. "Not yet": "Nothing moves; piece 10 and the pieces after it wait."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-18 by the session's question tool, after the card was filed in #549 (questions/P-005-s025-freeze.md) and before #549 merged.

## The owner's words, verbatim
"Approve and freeze (Recommended)"

## How it is carried out
- The freeze gate (D-043, governance/checks/v3_checks.py check_freeze) needs a plan-review record with a PASS verdict before the freezing commit. Round 4 failed and no later round has run, so a Critic checks draft 5's one-clause fix against round 4's finding; on PASS it is recorded as reviews/S-025/plan.md and the Definer freezes S-025; on FAIL it comes back to the owner.
- The Check author's brief requires both push cases to be shown to hold for any order of the desk's and the page's calls, or a stop.
