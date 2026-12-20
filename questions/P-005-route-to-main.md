# The timeline's route into main: how to clear the checks the merge would fail

Milestone: M7

## In plain words
- The idea: once M7 passes its Build gate, the timeline's branch merges into main, the preview deploys, you hand-check it on your phone, and production follows.
- Established: a Reviewer simulated that merge and ran every governance check on it (reviews in the records of this session). No project branch has ever merged into main here before; only research items have. Seven checks would fail on the real merge:
  - Fixed without you: a review record filed under a name the check refuses (renamed, as earlier rounds were); 19 links between parts of the plan ("joins") with no test that names them, most of them already built and tested under their older names (tests are marked); and the ledger, which must keep main's entries first (composed so at the merge).
  - Yours, group 1, records: 47 changes in 9 shared code files that the scope check reads as outside S-020's areas, the same misreading you ruled on twice before (L-0091, L-0092); and one commit of mine that wrote the ledger under the wrong identity (751e0690), which only an exemption line can clear, since pushed history stays.
  - Yours, group 2, two faults in the checks themselves: the trace check misreads lettered criteria such as AC3a, and the scope check misreads a bracketed list after a pattern. Both are the operating model's code.
  - Yours, group 3, frozen plans the checks refuse: S-019 was frozen twice (the second by the pipeline), so no single text satisfies the frozen check; and S-021 to S-024 cite evidence in short forms the facts check cannot read. Writing them out (done, and passed by a Critic for 16 of 21) itself breaks the frozen check, and 5 lines have nothing to write out.
  - Yours, group 4, timing: some joins belong to later milestones (M8, the weekly count, the widget) and cannot have tests until those are built.
- Decoded: the build is not at fault here; the records and the checks disagree about history that cannot be rewritten. Each fix that touches the checks' own settings is R3, so it needs your verdict on its pull request.
- Left open: E3's result and the main-line dating fix, both in progress.
- Next: with your answers, I file one records pull request per group, each with the verdict links you need, and prepare the merge branch with main's ledger first; the merge itself stays yours, by hand (the merge gate sends P-005 to you because the design review is not one it runs).
- Heading: the Build gate, your acceptance of M7, the merge to main, the preview, your phone checks, production.
- Outlook: Plan adjusted, Late, Process fault.

WHY: the merge into main is a direction and governance step (L-0070: scope, frozen plans, milestone acceptance, R3 settings).
OPTIONS:
  Group 1, records.
  A. Widen S-020's areas to the 9 files by a ledger entry, and exempt 751e0690 by a ledger entry and an exemption line (revise) — Brings: two checks pass as they did for L-0091 and L-0092. Asks of you: your verdict on the exemption's pull request (R3). Costs: two small records pull requests.
  B. Leave them (keep) — Asks of you: the merge cannot pass. Costs: blocks the deploy.
  Group 2, the checks' faults.
  A. Send both to the operating model as one change, fixed there and taken by the desk (revise) — Brings: the checks read lettered criteria and bracketed lists correctly for every project. Asks of you: approving the model change at its freeze. Costs: one model round, a few days.
  B. Set the two checks to warn for this merge, by a ledger entry (revise) — Brings: faster. Asks of you: your verdict on the settings change (R3). Costs: the faults stay for the next project.
  Group 3, frozen plans.
  A. Let the facts and frozen checks warn for this merge's range only, citing a ledger entry that names S-019 and S-021 to S-024 (revise) — Brings: the plans stay as frozen and reviewed; the merge passes; later merges are checked as before. Asks of you: your verdict on the settings change (R3). Costs: one records pull request. The citation fix is not joined.
  B. Supersede S-021 to S-024 with successor plans carrying full citations, and S-019's double freeze waived (revise) — Brings: no warn setting for the facts. Asks of you: four new plans to review and approve. Costs: about a week.
  Group 4, timing.
  A. Merge at M7, marking the later milestones' joins as theirs by a ledger entry so the joins check warns for them until they are built (revise) — Brings: what is built reaches you now. Asks of you: your verdict on the settings change (R3). Costs: one records pull request.
  B. Wait and merge at M8 (keep) — Brings: more joins tested first. Costs: the timeline stays off the live desk for M8's length.
RECOMMENDATION: A in all four groups. They keep the frozen plans and the reviewed build as they are, fix the checks' own faults where they belong, and get M7 to you soonest. Sure: medium. Would change it: a wish never to set a check to warn, even for one range (then group 3 B and group 4 B).
RISK CLASS: R3 (governance settings)   REVERSIBILITY: reversible   BLAST RADIUS: the governance checks on item/P-005's merge into main; the frozen plans' records
DEFAULT: none   TIMEOUT: none

## Context
- A simulated merge of item/P-005 into main fails nine checks, seven of them real (source: the Reviewer's merge-readiness return, recorded as reviews/P-005/_merge-readiness-reviewer.md in this session's records pull request)
- The merge gate sends P-005 to the owner by hand, because its design review is not one the gate runs (source: governance/checks/record_checks.py:231-233)
- The owner widened S-020's areas by ledger twice before (source: docs/LEDGER.md L-0091 and L-0092 on item/P-005)
- Commit 751e0690 wrote the ledger under the Chief of Staff's identity (source: docs/handoff/2026-12-20-chief-of-staff-p005-50.md:66-67)
- The Critic passed 16 of the 21 written-out citations; editing frozen plans trips the frozen check (source: the Critic's and the Definer's returns, recorded in this session's records pull request)
- A check set to warn still runs and prints its findings, and needs a ledger entry (source: governance/enforcement.toml:1-5)
