# Brief: Definer, S-025's Facts evidence before freezing (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026.*

The owner approved S-025's freeze ("Approve and freeze (Recommended)") and its freeze-gate review passed (reviews/S-025/plan.md). But `python3 governance/checks/spec_check.py facts`, which only lints a spec once it is frozen, flags two Facts bullets with no evidence:
- specs/S-025.md line 218, "Compare's answers for a kept head and a new one."
- specs/S-025.md line 236, "The measures this spec sizes against."

A frozen spec cannot be edited, so the freezing commit on build/definer/S-025 (e1ee52b8) will not be merged. Work on a new branch, `build/definer/S-025-r`, already checked out in /tmp/claude-0/s/314175813734/scratchpad/wt-definer at fde031c8 (draft 5 with the PASS merged in, before the freeze).

1. Add evidence to those two bullets only, in the form the lint accepts (a path with a line, a command, or a docs/research/ spike): for 218, the section of specs/_S-025-github-checks.md that records those answers (section 3 starts at line 312); for 236, the review files and lines the measures come from. Change no other words.
2. Commit (draft, trailer `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025-facts`, `Spec: S-025`, `Outcome:`).
3. Check: copy the spec to a temporary file with `status: frozen` and run the facts lint on it in a scratch copy, or run governance/checks/spec_check.py's facts logic directly on the file, so you know it passes once frozen. Say how you checked.
4. Then make the freezing commit: set line 3 to `status: frozen   frozen_at: 2026-12-18`, nothing else, message "S-025 frozen at draft 5", body citing reviews/S-025/plan.md and the owner's answer (questions/P-005-s025-freeze.md, #549), trailers as above with `/definer-S025-freeze`.
5. Push `build/definer/S-025-r`. No Co-Authored-By or Claude-Session lines; never force-push or amend.

Return `## Outcome` first, then the two shas and how you checked the lint.
