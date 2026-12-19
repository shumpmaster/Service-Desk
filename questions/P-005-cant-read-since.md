# When only a project page's own reads fail, which time should "Can't read since" give?

Milestone: M7

## In plain words
- The idea: a project's page tells you plainly when it cannot read that project, and since when, so you know what may be missing.
- Established: a project's page has two kinds of reads. The desk's own read (what waits on you, the live label) and the page's own reads (the longer list of commits and branches it draws). The frozen plan says that if the page's own reads fail three times running, the page shows the "Can't read since <time>" block (S-025 AC3). It says the time is that of "the last finished read" (AC11), and counts only the desk's own read as finished (AC10). So, as built, when only the page's own reads fail, the desk's read keeps finishing and the time moves each minute: "Can't read since 8:02", then 8:03, then 8:07. The block also says "nothing from Service-Desk after 8:07 shows", while in fact the page's list has been stuck since 8:00. The Reviewer flagged it (round 5, N2), and the Design reviewer asked for a ruling (round 6).
- Decoded: a time that moves each minute reads as "it just worked", which is the opposite of what the block means. The plan's words can be read two ways: "the read the page shows" as the desk's read (as built), or as the read the page's list was drawn from (held at 8:00).
- Left open: nothing else. That the block shows at all is settled by AC3; only its time is open.
- Next: with your answer, the Builder makes the change in a short round (if any), both reviewers check it, and it joins the timeline's branch, with a ledger entry recording how AC11 reads.
- Heading: pieces 11, 13, 14 and 15 are next; nothing reaches the live desk until your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: Which reading of a frozen plan holds is yours (L-0070: critical decisions; a frozen plan's meaning).
OPTIONS:
  A. Hold the time still (revise) — Brings: "Can't read since 8:00", the time the page's list was last read whole, which stays put while the failure lasts; "nothing after 8:00 shows" is then true. Asks of you: read AC11's "the read the page shows" as the read the list is drawn from, when only the page's own reads fail. Costs: one short Builder round, reviewed; under half a day.
  B. Keep it as built (keep) — Brings: no change; the plan's letter as the Reviewer read it. Asks of you: accept a time that moves each minute while the list is stuck. Costs: nothing now; the block may mislead.
  C. No block for the page's own reads (revise) — Brings: the page stays in its greyed "being read" look, as it does when GitHub's hourly allowance is low, and no "Can't read" block. Asks of you: a short plan that extends S-025, since AC3 says the block shows. Costs: a plan, its review and a freeze card; a day or two. You would not be told the list is stuck.
RECOMMENDATION: A. It keeps the block's meaning true with the smallest change, and both reviewers' notes point there. Sure: medium-high. Would change it: a wish to keep the page's own reads out of sight altogether (then C).
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one line and one sentence on a project's page, when only its own reads fail
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer's round 5 found the time moves each minute while the page's commit list fails, and that the reader already holds the first failure's time (source: reviews/S-020-pieces/_reviewer-page-round5.md, N2)
- The Design reviewer's round 6 asked whether a failure of only the page's own reads should draw the block, and with which time (source: reviews/S-020-pieces/_design-page-round6.md)
- S-025 AC3 shows the block from the page's own reads' third failure; AC10 and AC11 set its time (source: specs/S-025.md, on item/P-005)
- Part 49's Still open 1 names this card (source: docs/handoff/2026-12-19-chief-of-staff-p005-49.md)
