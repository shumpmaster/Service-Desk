# Home's phase for a project: fix home so it reads the gates already passed?

Milestone: M7

## In plain words
- The idea: home names each project's phase, worked out from its open project item and the phase gates it has passed (S-020 AC52). A project's page names the phase from its own records (L-0097).
- Established: before you first open Service-Desk's page, home says "Discovery" while the page says "Build". After the page is read, home takes the page's label and they agree.
- Decoded: I traced the cause. Home's rule counts the gates passed by reading their rulings, but home only loads a ruling while its card is waiting on you. The Design gate and the Build criteria gate were passed long ago, so their rulings are never loaded, no gate counts as passed, and home falls back to the first phase. Run with every ruling loaded, the same rule gives "Build", as the page does. So this is a reading fault, not a new meaning.
- Left open: nothing about the plan's words; the fix follows them.
- Next: with A, a small build round (home loads the open item's passed-gate rulings, a few small files, read once each), with a test, both reviews, then it joins the timeline's branch. With B, nothing changes.
- Heading: the Build gate, your acceptance of M7, then the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: the previous handoff listed this as your question; with the cause found, it is a fix I would make under your pace ruling, but you asked to see this card, so it comes to you with the recommendation.
OPTIONS:
  A. Fix home's reading (revise) — Brings: home and the page say the same phase from the first read. Asks of you: nothing more. Costs: one small build round and two reviews; a few more reads per project, once.
  B. Keep as built (keep) — Brings: no more work. Asks of you: accept home saying an earlier phase until you open the project's page. Costs: none.
  Not offered: home reading every project's page in the background, which would cost many more GitHub reads and change S-025's reading plan.
RECOMMENDATION: A. It removes a wrong word on home at little cost, within the plan. Sure: high. Would change it: the fix needing more than a few reads.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the phase home shows for each project
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer measured Discovery on home against Build on the page for Service-Desk (source: reviews/S-020-pieces/_reviewer-sweep-round1.md, finding 6)
- Home's phase rule counts passed gates from their rulings (source: src/lib/tl-home.js:173-190 on item/P-005)
- Home loads a gate ruling only for a raised or waiting card (source: src/lib/model.js:296-312 on item/P-005)
- Run with every ruling of Service-Desk's main loaded, the same rule gives Build for P-005 (source: the Chief of Staff's probe, session_01QBwHGKhdwRfXMZn4KWkxwf)
