# Ruling needed: before the timeline's Build gate, point the pipeline's record at the frozen spec, and say whether the build goes without hidden tests

Milestone: M7, M8, Build-1, Build-3

## In plain words
- The idea: the next step is the Build gate. There you approve the frozen spec for the timeline's next two milestones, so the build can start.
- Established: the spec is frozen. Its tests are written and are being reviewed. The plan now lists the ten standard steps of the build and launch phases, each with why, and a Critic checked them. Two things stand in the way of the gate's case.
  - First, the automatic pipeline keeps its own record of which spec the timeline follows, and it still names a spec from four rewrites ago. When the case lands, the pipeline starts a fresh Critic on the gate, and that Critic would be handed the old spec. The pipeline has no route of its own to the frozen spec, because the last four rewrites came by your rulings rather than through its own rewrite step. Its record is changed by hand only with your approval, as you approved once before for the same reason.
  - Second, the model's build phase expects hidden tests, which the builder never sees. The desk has none, and its automated checks cannot run them. For the card fix you chose to go without them and to rely on the visible tests and the two reviews.
- Left open: these two answers.
- Next: on the recommendations, I open one pull request that changes the record. It is the high-risk kind, so it needs the Reviewer's verdict and yours. Once it is merged, the Build gate's case follows, with the two build lines marked as skipped and their reasons. You rule the gate as a whole, those lines included.
- Heading: the Build gate, then the build of the timeline itself.
- Outlook: Plan adjusted, Process fault.

WHY: without the first answer, the gate's Critic would review the case against a spec that no longer holds, and the case cannot land. The second answer decides what two lines of the case say.
OPTIONS:
  A. Point the record at the frozen spec, and go without hidden tests as for the card fix (approve). Brings: the gate's case can land next, read against the right spec. Two build lines are marked skipped, each saying what still happens instead: the tests are written before the work and a Critic passes them, the Reviewer tries to break each piece, and the design reviewer checks the page's code. Asks of you: your verdict on one pull request, and merging it. Costs: no test the builder cannot see, so a build shaped to its visible tests is caught only by the reviews.
  B. Point the record, but make a hidden set of tests first (hidden). Brings: the model's full build checklist. Asks of you: approving a change to the desk's automated checks and governance files, the highest risk class, and a place outside the repository for the hidden set, none of which exists today. Costs: that change is its own piece of work, done first, and the Build gate waits for it.
  C. Hold both for now (hold). Brings: nothing moves. Costs: the gate's case waits.
RECOMMENDATION: A. The first part only records what you already ruled when the frozen spec replaced the old ones. The second follows the same reasoning as your card-fix ruling, and the timeline is reviewed by two reviewers. Sure: high on the first part, medium on the second. Would change it: wanting the timeline held to the model's hidden tests, since it becomes the desk itself.
RISK CLASS: R3 (the pipeline's record)   REVERSIBILITY: reversible   BLAST RADIUS: the pipeline's record for the timeline work only, where the spec it names becomes the frozen one and the four it replaced are listed as replaced; and two lines of the plan
DEFAULT: none (an R3 change is the owner's to approve)   TIMEOUT: none

## Context
- The pipeline's record names S-015 and lists S-010 to S-013 as replaced (source: status/P-005.toml)
- S-019 is frozen at draft 9 on the timeline's branch; S-016 to S-018 came by the owner's rulings, outside the pipeline's re-specify route, the only route that sets the record's spec (source: specs/S-019.md on item/P-005; governance/checks/orchestrator.py:610-614; ledger L-0079)
- The gate Critic's pack reads the spec the record names and its reviews (source: governance/PACKS.toml, `[roles.critic-gate]`); the pipeline copies that spec from the item's branch (source: governance/checks/orchestrator_git.py:696-707)
- The owner approved the same one-line hand change once before, from S-013 to S-015 (source: decisions/questions/P-005-s015-status.md)
- status/** is risk class R3 (source: governance/risk-paths.toml)
- The plan's Build and Launch standard lines are written before the Build gate and ruled with it; a line first added as skipped is the owner's to rule (source: docs/projects/P-005.md, section 3's instruction)
- The Critic's check of the ten lines (source: decisions/questions/P-005-build-launch-lines-critic.md)
- The owner's ruling for the card fix: go without hidden tests, both lines skipped with their reasons (source: decisions/questions/P-003-hidden-tests.md)
- The model's Build rows: "locked checks plus hidden holdouts" and "it holds against the hidden tests too" (source: Personal-Org-Operating-Model OPERATING_MODEL.md, the standard milestones table)
