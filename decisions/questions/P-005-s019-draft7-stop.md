Ruling: after S-019's draft 7 review failed on a leftover import of the weekly count, the next session's Definer sweeps the spec and every locked test and contract file for every trace of the count, by search, in one pass; then one focused review; on a PASS, S-019 freezes with no question to the owner
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M7, M8

Question: questions/P-005-s019-draft7-stop.md, filed in pull request #507 (open) before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGMvQCRMb5u8iJENsG6 on 5 December 2026, by the question tool, after a worker restart. Recorded in the same pull request; the leftover question file is deleted in a pull request of its own once both are on main.

## The owner's words, verbatim
- "S-019's draft 7 review confirmed last round's moves, but failed on one more leftover of the weekly count: a test file the spec keeps still loads the piece of the count that draft 7 moved out, so it couldn't run at all. The cause is the method: each draft fixed only the lines the last reviewer listed. This session has also reached its limit. How do we go on?" Options: "Full sweep next session (Recommended)"; "Hold for now". Answer: "Full sweep next session (Recommended)"

## What it means for S-019
Next session: the Definer searches specs/S-019.md and every file under tests/acceptance/S-018/ (tests, cases, d3-lib.mjs, d3-README.md) for every trace of the weekly count (`unseen`, `unseen-count`, `d3-ac41`, "unseen count", "AC41's count", V8's count), lists what the search found, and moves or notes each in one draft (draft 8), with the draft 7 review's findings 1 to 5 among them, adding nothing. One focused review follows; a PASS is recorded as reviews/S-019/plan.md and S-019 freezes at draft 8; a FAIL goes back to the owner.
