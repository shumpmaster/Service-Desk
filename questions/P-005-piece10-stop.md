# Stop card: the project's page (M7 piece 10) failed review three times

Milestone: M7

## In plain words
- The idea: a project's page shows its whole history from what the desk has read, dated, with "Checking" for anything not yet read.
- Established: the page is built and most of it works: phases and milestones, folds, "Earlier", the phase pill, Now, At work now, contrast in both themes. No locked test that passed before fails. But round 3 failed both reviews, and under the plan's stop rule the piece stops and comes to you. Two faults block. First, record files (decisions, reviews, stop cards, handovers) draw as about 855 undated rows next to Now on Service-Desk, because dating them needs the commit that added each file, and the page does not read it. Second, deciding whether an old branch is still open needs the whole commit history; that read stops at 5,000 commits, and Service-Desk (4,680) passes it in one to two weeks, after which its page says "Checking" for good.
- Left open: how the page should get these reads. Both faults are about what the spec lets the page read and what it says when a read is too big, not about drawing. Also found: each opening re-reads about 1,600 GitHub requests (the spec says only a device's first open costs that), and a full Service-Desk page takes about 3 seconds of work each minute on a mid-range phone.
- Next: on A, the Definer writes a short spec settling the page's reads (dating record files, branches past the cap, keeping reads on the device, drawing only what is shown); it goes through plan review and comes to you to freeze; the Builder then finishes piece 10 under it. Pieces 11 to 15 go ahead meanwhile where they do not depend on the page's reads. On B, piece 10 joins the timeline's branch now with these faults written down as known gaps to close before the Build gate. On C, M7 stops here for you to rethink.
- Heading: M7's pieces 10 to 15, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: The plan's stop rule sends a third failed review to the owner; the fix changes what the frozen spec's reads mean.
OPTIONS:
  A. A short spec for the page's reads, then finish piece 10 (revise) — Brings: a page that dates every row and stays fast, within a budget you have frozen. Asks of you: approve that spec's freeze later. Costs: a Definer and Critic round and more Builder rounds; piece 10 lands later.
  B. Take piece 10 as it is, faults on record (approve) — Brings: the page's working parts join the timeline now. Asks of you: accept that the live page shows undated rows and will stick at "Checking" on Service-Desk within weeks. Costs: the faults must still be fixed before the Build gate.
  C. Stop M7 here (stop) — Brings: time to rethink the page. Asks of you: a new direction. Costs: pieces 11 to 15 wait.
RECOMMENDATION: A. Both faults come from reads the spec does not size, so the fix belongs in a spec, not a fourth build round. Sure: high. Would change it: a reading of S-020:553 that already settles how record files are dated within budget.
RISK CLASS: R2 (scope)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's branch only; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer's round 3 FAIL: branch placing needs the whole history, capped at 5,000 commits (source: reviews/S-020-pieces/_reviewer-page-round3.md)
- The Design reviewer's round 3 FAIL: 855 undated record rows next to Now, and about 3 seconds of work a minute on a mid-range phone (source: reviews/S-020-pieces/_design-page-round3.md)
- The page may read the commit that added each record file, and shows "Checking" until every part a place needs is read (source: specs/S-020.md on item/P-005, line 553)
- A FAIL at review round 3 stops the work and goes to the owner (source: docs/briefs/P-005-S-020-builder-page-3.md)
