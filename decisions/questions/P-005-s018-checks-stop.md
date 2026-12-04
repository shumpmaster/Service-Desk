Ruling: fix the four blocking findings on S-018's locked checks and allow one focused confirmation review of those fixes only; a pull request's title and outcome sentence and a verdict file's Outcome line are required in both parts as an event's plain title and outcome where the record carries the form; two altered cases allowed for milestone order; the checks stay off item/P-005 until they pass
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M6, M7, M8

Question: questions/P-005-s018-checks-stop.md, filed at f5ae6d11 on the records branch before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGLvA3CDc4eWNRUY8GQ on 3 December 2026, by the question tool. This answer is recorded in the same pull request as its question (AGENTS.md §5), because this session can push one branch only; the question file is deleted in a pull request of its own once both are on main.

## The owner's words, verbatim
Put as four questions, in one prompt:
- "Stop card: the timeline spec's (S-018's) locked checks failed their third and last review in parts 1 and 2; part 3 passed. Four findings block, each with a small fix the reviewers named. How should we go on?" Options: "Fix, one focused review (Recommended)"; "Accept as they stand"; "Re-specify first".
- "T: when do a pull request's title and a review verdict file's Outcome line count as an event's plain title and outcome? (AGENTS.md §4 says they do; part 2 forbids them, part 1 only allows them.)" Options: "Required in both parts (Recommended)"; "Commits only".
- "M: no real record lists milestones in an order different from their codes, so the milestone-order check can't fail today. May the checks use two made-up ('altered') cases, each saying what was changed?" Options: "Allow altered cases (Recommended)"; "Leave it to screen review".
- "May I push the locked checks and their review record to item/P-005 now (local branch orch/P-005-S018-locked, 395 tests, all 'does not exist yet' failures)?" Options: "Hold until they pass (Recommended)"; "Push now".

S. "Fix, one focused review (Recommended)"
T. "Required in both parts (Recommended)"
M. "Allow altered cases (Recommended)"
Push. "Hold until they pass (Recommended)"

## What it means for S-018
The locked checks' review gets one round beyond the three it allows, round 4, limited to the fixes of C1-R, C2-AE, C2-AF and C2-AG (reviews/S-018/_critic-checks.md, round 3), one fresh Critic per part 1 and 2; part 3 stands as passed. T11 (AGENTS.md §4) is read in both parts as: a commit's subject and Outcome: line where it carries both Agent-Session: and Outcome:; a pull request's title and its outcome sentence where its body carries its own "## Purpose" section; a verdict file's Outcome: line as its review event's outcome, with no plain title; any other record "not recorded". The Chief of Staff's three smaller settlings in the question's Context stand, as the owner did not change them. The checks and their review record stay on the local branch until round 4 passes; pushing them to item/P-005 is then asked again.

The Chief of Staff's first settling made precise after brief 1h: "made after the desk took the form" means made at or after 2026-12-01T02:20:43Z in Service-Desk, when L-0062 was written (6fa6c955, in pull request #490, which d4b8f1bd brought to main), so that #490's own review verdict, written in the pull request that took the form, carries it.
