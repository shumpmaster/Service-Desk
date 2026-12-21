# Brief: Reviewer, which red locked checks M7 still owes (P-005, S-020, Build gate)

*Written by the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A), 21 December 2026.*

Work read-only. The timeline's gate run is `node --test tests/acceptance/S-025/`. Its README allows two kinds of red once the build is in (AC61's census with its one expected finding; the E3 test) and "None else". On the merge branch (32d13652, worktree /tmp/claude-0/s/833008158648/scratchpad/s025run; item/P-005's desk code at 2a781c97) 98 tests fail so far. TAP: /tmp/claude-0/s/833008158648/scratchpad/s025.tap (the run may still be going: check its end, and count any later failure too). Parsed list, numbered from 0, as [name, location, message]: /tmp/claude-0/s/833008158648/scratchpad/fails.json. No record sorts them by milestone. S-020 covers M7 and M8 together. The owner ruled that item/P-005 merges at M7 with later milestones' joins marked as theirs (decisions/questions/P-005-route-to-main.md, group 4); that ruling is on the joins check, not on red tests.

**The Chief of Staff's sort, to refute, not to trust** (by the headings of specs/S-020.md:424-548):
- *What needs the owner (M8), 52:* J5, AC23 to AC25, AC62 (34-37, 72, 73, 89-93); J6, AC21, AC22 (38-62, 94-96); J9, AC26 (63-66); J4, AC18, AC20, AC58, AC59, AC63 and J13's answered step (30-33, 74, 85-88).
- *After graduation, 32:* AC40 (2-23, 68-70); AC42 (24, 25); AC43 (27-29); AC45 (26, 84).
- *The timeline (M7), 11:* 78, 79, 80, 83 (said to be fixed by build/builder/S-020-m7-audit at d7bb36b2, under review apart) and seven left: 0, 1, 75, 76, 77, 81, 82.
- *Allowed or records, 3:* 67, 71 (the census: more findings than the one allowed), 97 (E3).

**Judge:**
1. Is each test in the right group, by the criterion it checks and the plan's words (docs/projects/P-005.md section 3; S-020)? Name each one that M7 owes and the sort puts elsewhere, above all in the J4 rows (30-33, 74, 85-88), since home, the wait sheets and now Needs you draw that list in M7; and any the sort gives to M7 that is later work (More's places in 82, home's handover flag, the core Waiting screen in 77).
2. For every test M7 owes: the cause (desk code, the adapter in tests/desk/S-018/, the locked test or case, or a conflict between frozen lines), with file and line; what the owner would see on the desk because of it; which role fixes it; which files; and which fixes share files or a cause, so it is plain how many builders could work at once. Read earlier returns that touched them first (reviews/S-020-pieces/, docs/handoff/ parts 49 to 51, docs/reports/) and cite any settled answer.
3. The census (67, 71): are the lines it finds faults of the desk's reader, or records filed since the census in forms it does not know? What would the owner see for them?
4. Is anything passing or skipped (80 skips) that hides an M7 gap? Say what the skips wait on.

Do not start another whole S-025 run; run single files where you need to, with S018_CLONES=/tmp/claude-0/s/833008158648/scratchpad/clones and a TMPDIR of your own, in a worktree of your own under /tmp/claude-0/s/833008158648/scratchpad that you remove.

**Return.** A plain-English paragraph first: how many red checks M7 truly owes and what they mean on the screen. Then `Verdict: PASS` if the sort stands as written, else `Verdict: FAIL`; then `Outcome: <one plain sentence>`; then a table of the M7 tests (number, cause, seen by the owner, role, files, group) and your corrections to the sort. Do not repeat the verdict line. No model names. Do not end your turn waiting for runs.
