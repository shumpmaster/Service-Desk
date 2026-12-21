# Who wrote a record's event when a pull request's merge put the record on main: "GitHub", or "not recorded"?

Milestone: M7

## In plain words
- The idea: since your answers of 21 December (L-0102, L-0107), "a spec is drafted", "a spec is frozen" and "an experiment is registered" show on a project's page, each dated by the merge that put the record on main, beside that merge's own row.
- Established: the merge's own row says its record was written by GitHub, as the plan's merge line says for a merge no agent signed. The 13 new events beside those merges say "GitHub" too. One locked S-025 test expects "not recorded" for them, so it fails on all 13 and on nothing else.
- Decoded: the plan dates these events "as J1's commit line gives them". The test reads that as the rule for a plain commit (a commit nobody signed is "not recorded"); the build reads it as the merge line, since the commit is a merge (a merge nobody signed was made by GitHub). The plan's words fit both.
- Left open: the "who" on these rows stays "not recorded" either way; this is only the "written by" word.
- Next: with A, the Check author corrects the one helper so merge-dated rows follow the merge line, a Critic checks it, and the main-line fix can join once the Reviewer passes it. With B, the Builder changes the 13 events to "not recorded", while the merge beside each still says GitHub.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: what a frozen plan's words mean, and correcting a locked test, are yours (L-0070).
OPTIONS:
  A. "GitHub", as the merge's own row says (revise the test) — Brings: an event and the merge beside it agree. Asks of you: nothing more. Costs: one Check author round and a Critic.
  B. "Not recorded", as the test says (keep the test) — Brings: no change to locked tests. Asks of you: accept the event and its merge disagreeing on who wrote it. Costs: one Builder round.
RECOMMENDATION: A. The event's record is the merge, and the plan says GitHub writes a merge no agent signed. Sure: medium. Would change it: reading "the commit line" as meaning a plain commit's rule even for a merge.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one helper in tests/acceptance/S-025, or one word on 13 rows
DEFAULT: none   TIMEOUT: none

## Context
- The plan's merge line gives `writer` `GitHub` for a merge with no `Merged-By:` line (source: specs/S-020.md, J1's merge line, on item/P-005)
- Rule (x) takes who, writer and time from the main-line commit "as J1's commit line gives them" (source: specs/S-020.md:581 on item/P-005)
- The locked helper gives `not recorded` for a merge with no `Merged-By:` line (source: tests/acceptance/S-025/s025-lib.mjs:419-440 on item/P-005)
- The test fails on exactly the 13 merge-dated rows, before and after the Builder's round 3 (source: the Builder's round 3 return, recorded in this session's records)
