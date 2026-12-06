Ruling: after S-019's one confirmation review failed on the weekly count's timing, the alert job keeps its sealed record 35 days instead of 7 and the count runs when the week's device log lands; one more focused review of only that; S-019 is frozen once it passes, with no further question to the owner
Recorded: the owner's own answer (the owner answered in the session by the question tool, verbatim; the Chief of Staff wrote it down)
Milestone: M7, M8

Question: questions/P-005-s019-confirm-stop.md, filed in pull request #507 (open) before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGMvQCRMb5u8iJENsG6 on 5 December 2026, by the question tool. Recorded in the same pull request as its question, as for decisions/questions/P-005-s019-stop-and-open.md; the leftover question file is deleted in a pull request of its own once both are on main.

## The owner's words, verbatim
Put as two questions, in one prompt:
- "S (stop rule, again): the one focused review of the superseding spec's draft 4 found your ten answers written in faithfully, but failed it on one new point. The weekly count that measures whether alerts reach you within 5 minutes would run as soon as a week ends, before your phone's log for that week can be committed, so it would count every step as missed. It cannot just wait, because the alert job keeps its sealed record only 7 days. How do we go on?" Options: "Keep 35 days, count on log (Recommended)"; "Re-scope: count later"; "Re-specify from scratch"; "Drop the timeline". Answer: "Keep 35 days, count on log (Recommended)"
- "F: Freeze the superseding spec S-019 once that one focused review passes, with no further question to you? A FAIL comes back to you." Options: "Freeze once it passes (Recommended)"; "Bring it back to me". Answer: "Freeze once it passes (Recommended)"

## What it means for S-019
- The alert job's sealed record is kept 35 days (`retention-days: 35` in .github/workflows/desk-notify.yml, inside the areas touched since draft 4), and AC41's weekly count runs when that week's device log lands under value/P-005/, not as soon as the week ends. The Definer writes it as draft 5, with the confirmation review's two non-blocking notes; one more focused review checks only that.
- On a PASS, S-019 is frozen with no further question; a FAIL goes back to the owner.
