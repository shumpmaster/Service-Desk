Ruling: A — approve the one-line change: the timeline work's pipeline record names S-015, with S-013 listed as replaced

Question: questions/P-005-s015-status.md, filed in pull request #480 (merged by asks-merge at 2026-11-30T00:13:50Z) before it was put, and put to the owner in the Chief of Staff's session session_01QBwHGMLWzp7jH53Evoj2Tk on 30 November 2026, in chat, by the question tool.
Milestone: M7, M8

## The owner's words, verbatim
Put as: "The timeline work's pipeline record still names the old spec (S-013). Point it at the rewritten one (S-015), with S-013 listed as replaced? Only you can approve a hand change to that record; nothing else in it changes, and it is reversible. (The question is filed in Service-Desk #480.)" Options: "Approve the change (Recommended)"; "Leave it as it is".

"Approve the change (Recommended)"

Asked with it, in the same prompt, and answered: "May I push the timeline's branches this session: the item branch with S-015 merged in, its eight small fixes and the ledger record that S-013 is replaced, plus the spec writer's branch? Last session needed your leave for the same; without it they stay in this container and are lost when it ends." Options: "Push them (Recommended)"; "Keep them local". The owner's words: "Push them (Recommended)".

## Read by the Chief of Staff as
A: status/P-005.toml's `spec = "S-013"` becomes `spec = "S-015"` and its `superseded` list gains "S-013", nothing else, in a pull request of its own (R3: the Reviewer's verdict and the owner's, reviews/<PR>/). The push leave covers item/P-005 and build/definer/S-015 for this session only; both were pushed at once (item/P-005 at 3a9431d1, with S-015 merged in and L-0062 recording S-013 superseded).
