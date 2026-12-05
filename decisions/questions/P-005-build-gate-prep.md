Ruling: A — the pipeline's record names S-019, with S-015 to S-018 listed as replaced; the timeline's build goes without hidden tests, Build-1 and Build-3 going to the Build gate as skipped

Question: questions/P-005-build-gate-prep.md, filed in pull request #513 and put to the owner in the Chief of Staff's session session_01QBwHGHsN2Jf15LUEhKnRUj on 5 December 2026, in chat, by the question tool, as two questions.
Milestone: M7, M8, Build-1, Build-3

## The owner's words, verbatim
Put as: "The timeline's Build gate needs one change first. The automatic pipeline keeps its own record of which spec the timeline follows, and it still names the spec from four rewrites ago (S-015, not the frozen S-019). When the gate's case lands, the pipeline would hand the gate's reviewer that old spec. Only you can approve a hand change to that record; you approved the same change once before (S-013 to S-015). It is one line and reversible. It needs the Reviewer's verdict and yours on its own pull request. (Filed in Service-Desk #513.)" Options: "Approve the change (Recommended)"; "Leave it as it is".

"Approve the change (Recommended)"

Put as: "The model's build phase expects hidden tests, which the builder never sees. The desk has none, and its automated checks cannot run them today. For the card fix you chose to go without them. The plan now marks those two build steps as skipped, saying what still happens instead: the visible tests are written before the build and a reviewer passes them, the Reviewer tries to break each piece, and the design reviewer checks the page's code. Do the same for the timeline? You rule both lines with the Build gate either way." Options: "Go without, as for the card fix (Recommended)"; "Make a hidden set first".

"Go without, as for the card fix (Recommended)"

## Read by the Chief of Staff as
- status/P-005.toml: `spec = "S-015"` becomes `spec = "S-019"`, and `superseded` gains "S-015", "S-016", "S-017" and "S-018". Nothing else changes. S-018 stays frozen as the record of M6; it is replaced for M7 and M8 only, as S-019 says.
- The question said this change "needs the Reviewer's verdict and yours on its own pull request". That was wrong. Under governance/risk-paths.toml today, status/** is R0, which needs no verdict, and the card's R3 came from the S-015 card's wording. The owner's approval is what the hand change needs, since the record is the Orchestrator's own. So the change lands in the same pull request as this record and the Build gate's case, and the owner's merge takes it.
- Build-1 and Build-3 go to the Build gate as skipped, with their reasons as the Critic passed them (decisions/questions/P-005-build-launch-lines-critic.md). The owner rules them with the gate.
