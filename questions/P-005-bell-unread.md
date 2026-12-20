# The bell can say "Nothing new" while it has not looked at some projects: what should it do?

Milestone: M7

## In plain words
- The idea: the bell's dot and its sheet tell you what happened since you last looked, across every project (S-020 AC50).
- Established: piece 13 (the bell) is built. To count what is new in a project, the bell needs that project's full list of events. The desk reads a project's full list only when you open its page, because one first read of a project's list uses about 4,150 of the 4,500 GitHub requests the desk allows itself an hour (S-025, S-026). So on a fresh visit the bell has counted only the projects you have opened (or whose list this device kept from an earlier visit). The portfolio has no page list yet, so it is never counted. As built, the bell still says "Nothing new since you last looked" when the projects it counted had nothing new, and the sheet says "Checking <project>…" for the others, although nothing is checking them. The Design reviewer failed the round on this (finding 2).
- Decoded: "Nothing new" would be a promise the bell cannot keep. The plan says the bell lists what happened "across projects", but reading every project's list at each visit would use several hours of GitHub's allowance.
- Left open: the bell's dot colour (blue where the design has ink) is being fixed without you; it is not a choice.
- Next: with your answer, the Builder makes the change in the piece's fix round, both reviewers check it, and a ledger entry records how AC50 reads.
- Heading: pieces 11, 14 and 15 are under way or next; nothing reaches the live desk until your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: Which reading of a frozen plan holds is yours (L-0070: a frozen plan's meaning).
OPTIONS:
  A. Say which it hasn't counted (revise) — Brings: the bell counts the projects it holds a list for, and says plainly which it has not looked at: "Not counted yet: Model-Lab, portfolio. Open a project to count it." It never says "Nothing new" while any project is uncounted, and a count from a list kept from an earlier visit says how old that list is. Asks of you: read AC50's "across projects" as across the projects the desk holds a list for, the others named. Costs: one short Builder round, reviewed; under half a day.
  B. Read every project's list (revise) — Brings: a full count across all projects. Asks of you: accept the cost. Costs: a fresh device would take several hours of GitHub's allowance before the bell could count, while the desk's own reads go first; a short plan extending S-025 and S-026, its review and a freeze card; a few days.
  C. Keep it as built (keep) — Brings: no change. Asks of you: accept "Nothing new" while some projects are not counted. Costs: the bell can mislead.
RECOMMENDATION: A. It keeps the bell honest at no read cost, and the plan's figures rule out B for now. Sure: high. Would change it: a later plan that reads every project's list cheaply.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the bell's label and sheet, home's project line count
DEFAULT: none   TIMEOUT: none

## Context
- The Design reviewer failed piece 13's round 1 on "Nothing new" while lists are unread, and on the dot's colour (source: the Design reviewer's round 1 verdict, to be recorded verbatim as reviews/S-020-pieces/_design-bell-round1.md)
- A first open of one project's list costs about 4,150 of 4,500 counted requests in an hour (source: specs/S-026.md, on item/P-005)
- S-020 AC50 and J14 define the bell, its count and the last look (source: specs/S-020.md, on item/P-005)
