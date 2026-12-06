# Ruling needed: let the Critic, the Builder and the design reviewer read the design folder's records only, so the build can start

Milestone: M7, M8

## In plain words
- The idea: the pipeline hands each AI helper a bundle of the files it may read. Since November a bundle may be at most 128 MB. The design folder has grown to about 205 MB, nearly all of it old mockup versions (132 MB) and build screenshots (56 MB). On 6 December you narrowed the gate Critic's bundle to the design folder's records, and it ran. Three more roles still read the whole folder: the Critic, the Builder and the design reviewer.
- Established: it has now happened. After the Build gate, the pipeline queued the Critic to confirm the timeline's locked tests before the Builder starts on M7. The pipeline refused the Critic's bundle (about 235 MB) before it started, and queued it again. One more refusal raises a failure card. The Builder's bundle (about 242 MB) and the design reviewer's (about 241 MB) would be refused the same way next.
- Established: narrowed as the gate Critic's was, each bundle comes to 42 to 48 MB. They keep the frozen mockup v56 and its build notes, which the timeline's spec cites, the element library, the card map, the screens, the audits, the requests and the owner's notes among the references. The Builder keeps everything else it reads today. Only the older mockup versions, the build screenshots and the reference pictures are left out.
- Left open: which way to fix it. The change is to the pipeline's own settings, the highest-risk class, so it needs your approval, the Reviewer's verdict and yours, and your merge.
- Next: on A, the change is written as for the gate Critic (one file), the Reviewer checks it, you give your verdict and merge. Then the Critic runs on the tests; if they pass, the Builder starts on M7. If the failure card comes first, you answer `retry` once the change is in.
- Heading: the build of the timeline, M7 then M8.
- Outlook: Plan adjusted, Process fault: flagged in part 43 and not raised before the pipeline reached it.

WHY: the build cannot start until the Critic's bundle fits, and the Builder's must fit next. Left unruled, the pipeline refuses the Critic again and raises a failure card, and the Builder waits.
OPTIONS:
  A. Narrow all three to the design folder's records plus the frozen v56 mockup (narrow) — Brings: every bundle at 42 to 48 MB, and it keeps working as old mockups pile up; it is the fix you chose for the gate Critic. Asks of you: the Reviewer's verdict and yours on one settings file, and your merge. Costs: one review round, minutes.
  B. Raise the limit to 256 MB (raise) — Brings: nothing to choose about what each helper reads. Asks of you: the same approval. Costs: bundles of about 240 MB, slower runs and more to read; the folder grows with every mockup and outgrows it again.
  C. Move the old mockups and screenshots out of the repository first (archive) — Brings: a smaller repository for everyone. Asks of you: a separate piece of work and its own approval. Costs: the build waits for it.
RECOMMENDATION: A. It is the fix you already chose for the gate Critic, it loses nothing any of the three roles needs for this build, and it stays true as the folder grows. Sure: high. Would change it: a role that needs an older mockup version, which none of S-019's citations does.
RISK CLASS: R3 (governance/**)   REVERSIBILITY: reversible (the old lists come back by reverting the one change)   BLAST RADIUS: what the Critic, the Builder and the design reviewer may read, on every project; the timeline's build waits on it
DEFAULT: none (R3)   TIMEOUT: none

## Context
- The pipeline refused the Critic's session on the timeline's locked tests: "the pack is over RUNNER.toml's caps: the folder is over the total cap of 134217728 bytes", recorded as an error, and dispatched the Critic again (source: dispatch-log/2026-12.jsonl, the lines of 13:56:50Z; orchestrator run 47657895784, the prepare step)
- The Critic, the Builder and the design reviewer read the whole design folder (`docs/design/**`, and the Builder `docs/**`) (source: governance/PACKS.toml, [roles.critic], [roles.builder], [roles.design-reviewer])
- The gate Critic reads only the design folder's records, by the owner's ruling A of 6 December, and its bundle is about 29 MB (source: decisions/questions/P-005-gate-critic-pack.md; governance/PACKS.toml, [roles.critic-gate])
- Part 43 noted that the Critic and the design reviewer would hit the same cap, to be raised as a question when the pipeline next ran them (source: docs/handoff/2026-12-06-chief-of-staff-p005-43.md, Process faults)
- Measured on the timeline's branch with the pipeline's own pattern matcher: the Critic 235.3 MB now and 41.8 MB narrowed; the Builder 241.7 and 48.2; the design reviewer 240.6 and 47.1; of `docs/`, only the design folder's older mockups, build screenshots and reference pictures are left out (source: governance/checks/govlib.py glob_match over item/P-005 at 207ce85e)
- The timeline's frozen spec cites the design folder's card map, library, join-up form, requests, inventory, and mockup v56 with its build notes; it cites no other mockup version (source: specs/S-019.md on item/P-005)
- The freeze step returned, and the test writer changed nothing, the tests being locked at review round 3 (source: docs/reports/P-005-definer-freeze.md and docs/reports/P-005-check-author.md on item/P-005)
