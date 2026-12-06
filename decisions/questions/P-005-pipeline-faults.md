Ruling: fix all three of the pipeline's faults found on 6 December (a retry's generic brief, Triage's brief without feedback, and the held self-dispatch's limit) by one spec, built and reviewed as usual, with the owner's verdict
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 6 December 2026, quoted verbatim below

Question: none filed; put to the owner in the Chief of Staff's session session_01QBwHGLdzSj8fxqDRpSFrkZ on 6 December 2026, in chat, by the question tool, from handoff part 44's "Still open", item 2.
Milestone: M7, M8

## The owner's words, verbatim
Put as: "The pipeline stalled three times today for reasons of its own: a 'retry' sends the reviewer generic instructions (that wasted a test-review round); Triage is given none of the earlier feedback; and it stops starting its own next run after two waits on GitHub's checks, so each time you had to say yes. Fixing them changes the pipeline's code, which needs your approval. Should I have them fixed?" Options: "Fix all three (Recommended)"; "Fix only the stall"; "Not now".

"Fix all three (Recommended)"

## Read by the Chief of Staff as
- One spec for the three fixes, in governance/ (an R3 path: the Reviewer's verdict and the owner's), built alongside M7, never in its way:
  1. A `retry` on a failure card resumes with the route and brief that was dispatched, not ready-dispatch's generic brief.
  2. Triage's brief carries the feedback of the chain it traces.
  3. Self-dispatch does not stop for good while governance runs on main's newest commit, which the pipeline's own commits keep making new.
- Found after the answer, in the same family, and folded into the same spec for the owner's verdict on it: after stop card 11, the Definer's pack held the card's answer but not the Chief of Staff's notes on it, so S-020's draft 1 could not carry what the ruling adopted (open question 38; decisions/questions/P-005-s020-q38.md).
