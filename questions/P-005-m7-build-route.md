# Ruling needed: how the timeline's first build (M7) gets built, now that the pipeline's Builder could not start it

Milestone: M7

## In plain words
- The idea: the timeline's first build (M7) is built to its frozen plan (S-020) and passes its locked tests and reviews.
- Established: the pipeline's Builder ran for 8 minutes on M7 and changed nothing. It stopped on purpose, and its reasons hold up: the job is far bigger than one session (14 of the 16 kinds of screen and record the tests ask for are unbuilt), and its working copy lacked what the tests need (the three other repositories' copies, the older plan S-018 with its census, and experiment E1). The pipeline's check run after it never ran its tests either: its working copy is about 180 MB, over the 128 MB limit, mostly the mockup pages. The pipeline has stopped and will not restart on its own. None of this is a fault in the plan or the tests.
- Left open: which way to build M7.
- Next: on A, I brief the Builder on the first piece (the event numbering and the reading of session lines) in this session, with everything the tests need, and you see each piece's reviews in the handoffs; in parallel I fix the check run's size limit, which comes to you as a rule change. On B, I write a fix plan for the pipeline's four faults and bring it to you for its freeze before any building. On C, nothing moves.
- Heading: M7 built and through the Build gate, then M8 and M11.
- Outlook: Plan adjusted, Late, Process fault (the pipeline cannot yet build a milestone of this size).

WHY: M7 cannot be built by the pipeline as it stands; retrying it unchanged would fail the same way and spend another session. M6 was built the way option A describes, in pieces, by Builder helpers in these sessions, with every piece reviewed. Left unruled, the timeline waits.
OPTIONS:
  A. Build M7 in pieces in these sessions, as M6 was (pieces) — Brings: building starts tonight, each piece with the full locked tests run against the real repository copies, and the Reviewer's and Design reviewer's verdicts before it joins the timeline's branch; the check run's size limit fixed alongside, so the pipeline's own check run and review judge the whole build at the end. Asks of you: the rule change for the check run's limit (your verdict), and the Build gate at the end. Costs: about $10 to $12 for each full Builder session, likely five or six pieces, plus their reviews; about two days.
  B. Fix the pipeline first, then let it build (fix-first) — Brings: the pipeline able to build large milestones by itself, in several dispatches. Asks of you: a fix plan's freeze and its pull request's verdict before any M7 work. Costs: several plan-review rounds and a tools build first (the last pipeline fix, S-044, took five drafts); M7 starts days later.
  C. Not yet (hold) — Brings: nothing moves. Asks of you: an answer later. Costs: the timeline waits.
RECOMMENDATION: A. It is how M6 was built and landed, it starts now, and the one pipeline fix the end needs, the check run's limit, is small. Sure: medium. Would change it: you wanting the pipeline to be able to build alone before M7, as a test of it.
RISK CLASS: R2 (how a milestone is built)   REVERSIBILITY: reversible (pieces land on the timeline's branch only after review, and can be reverted)   BLAST RADIUS: the timeline's branch and this project's spend; nothing on the desk's main branch until the Build gate
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Builder was dispatched on S-020 at 22:11 and its session ended ok at 22:19 with no change; its report says "I stopped before writing any code because this session can't build it or check it" (source: dispatch-log/2026-12.jsonl; docs/reports/P-005-builder.md on item/P-005, 164d19ba)
- The Builder ran the locked tests: 495, of which 74 pass, 349 fail and 72 are skipped; 14 of the adapter's 16 case kinds report `not_built` (source: docs/reports/P-005-builder.md on item/P-005)
- The Builder's pack held 1,877 files and one spec, S-020; specs/S-018.md, specs/_S-018-census.md and experiments/P-005-E1.md, which the S-020 tests read, were not in it (source: reviews/S-020/_control/0-12f66414bd7d.json on item/P-005)
- No workflow or runner file sets `S018_CLONES` or provides the repository copies the tests read (source: a search of .github/ and governance/ on item/P-005)
- The check run errored at 22:19: "the tree is over RUNNER.toml's caps: the folder is over the total cap of 134217728 bytes"; the run did not dispatch itself again (source: orchestrator run 47708962293; governance/RUNNER.toml:51)
- item/P-005's tree is 286 MiB, of which design images are 106 MiB; the check run leaves out only design images, and docs/design/ holds about 95 MiB of other files (source: git ls-tree of item/P-005; governance/checks/orchestrator_git.py make_tar)
- M6 was built in pieces by Builder helpers in Chief of Staff sessions, each reviewed by the Reviewer and the Design reviewer before its merge into item/P-005 (source: docs/handoff/2026-12-04-chief-of-staff-p005-39.md; reviews/S-018-pieces/)
- A full 100-step session costs about $10 to $12 (source: reviews/536/reviewer.md)
