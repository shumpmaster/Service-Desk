# Ruling needed: let the Builder's reviewed due-time round join the timeline's branch, though a check misreads its plan's list of files

Milestone: M7

## In plain words
- The idea: every piece of the timeline joins its branch only after review, and only inside the files its plan names.
- Established: the Builder's round that dates every waiting step from a record (S-023 and S-022's items) passed its Reviewer (after one fail) and its Design reviewer. Its locked tests and the desk's own tests pass as reviewed. It changes five files under the desk's shared code folder (src/lib). S-023's plan names that whole folder ("src/lib/**"), but then adds a bracketed list of examples on the same line. The automatic scope check reads the bracket as part of the folder's name, so it reports all five files as outside the plan. The plan's words cover them; the check misreads them.
- Left open: how to get the round onto the branch. I may not widen a plan's scope on my own authority, so this is yours.
- Next: on A, a ledger entry says S-023's folder covers those five files for these three commits, nothing is rewritten, and the round joins the timeline's branch; the misreading goes to the checks' owner as a tooling fix. On B, the Builder remakes the three commits naming the parent plan S-020 (whose list of files reads cleanly), and both reviews are run again on the new commits.
- Heading: M7's remaining pieces, 10 to 15, built on top of this round.
- Outlook: Plan adjusted, Late.

WHY: Pieces 10 to 15 build on this round; until it joins the branch they wait, or are built on an older base and merged twice.
OPTIONS:
  A. A ledger entry, commits unchanged (approve) — Brings: the reviewed commits join as reviewed, as done for E2's result (L-0063). Asks of you: approve the entry. Costs: nothing more.
  B. Remake the commits under S-020 (revise) — Brings: no ledger entry. Asks of you: nothing more. Costs: a Builder session and both reviews again; the review records name commits that no longer land.
RECOMMENDATION: A. The plan's own words cover the files; only the check's reading of a bracket is wrong. Sure: high. Would change it: a reading of S-023's line that excludes those files.
RISK CLASS: R1 (records)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's branch only; nothing on the desk's main branch until the Build gate
DEFAULT: none   TIMEOUT: none

## Context
- The scope check flags 8 file-commit pairs in the round, all under src/lib (source: governance/checks/v3_checks.py)
- S-023's Areas touched reads "src/lib/** (src/lib/github.js, src/lib/api.js and src/lib/tl-waiting.js among them)" (source: specs/S-023.md, on item/P-005)
- A ledger entry widened a spec's areas for reviewed commits once before, with the owner's answer (source: docs/LEDGER.md on item/P-005, L-0063)
- The round's Reviewer PASS (source: reviews/S-020-pieces/_reviewer-due-round2.md)
