Ruling: Correct the one — S-025's later-open test keys the Now row by its item alone, so the clock S-025 AC5 lets move is not counted as the list changing
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 19 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2)
Milestone: M7

Question, as put: "Timeline (M7): piece 10, a project's page, passed both reviewers and has joined the timeline's branch. One locked test is still red. It checks the page on a later open, and it counts the clock beside \"Now\" moving from 8:00 to 8:01 as the list changing. The plan lets that clock move (S-025 AC5), and you asked for it to move. The Definer and the Check author agree the test asks for more than the plan. Changing a locked test is your call. Card: questions/P-005-s025-now-time.md, in #560."

Options, as put:
  1. "Correct the one (Recommended)": "The Check author leaves the clock out of that one comparison, a Critic checks it, and it joins with the Builder's fix. No plan's meaning changes. Under an hour."
  2. "Short plan first": "Record the correction as a plan that extends S-025, reviewed and then frozen by you. One more freeze card, a few hours more."
  3. "Leave it red": "No change. You accept a red test at the Build gate, whose checks then won't pass as written."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-19 by the session's question tool, after the question file was filed in #560.

## The owner's words, verbatim
"Correct the one (Recommended)"

## How it is carried out
- The Check author's 14e084be keys the Now row by its item alone in tests/acceptance/S-025/s025-lib.mjs `listKey`; every other row is keyed as before.
- A Critic passed it (reviews/S-025/_critic-checks-round5.md), and it joined item/P-005 at 0f79ffde.
- The Builder's fix for the early end of the greyed state on a later open (S-025 AC6) is reviewed by both reviewers before it joins.
