# Who wrote a merge an agent made and signed itself: that agent, or GitHub?

Milestone: M7

## In plain words
- The idea: your last answer (L-0110) said a merge no agent signed was written by GitHub. This asks about the other case, a merge an agent signed itself.
- Established: the Orchestrator's own "Merge item/... into main" commits carry its session trailer and no `Merged-By:` line. Service-Desk has at least 14 such merges. The page names the Orchestrator as their writer ("the scheduler"), and the main-line events placed by them follow the same rule.
- Decoded: the plan says two things here. Its general writer rule says a commit an agent signs with its session trailer is written by that agent. Its merge line ends "writer GitHub" for every merge with no `Merged-By:` line, and lets the signature change only who acted. The build follows the first. The S-025 helper, as just corrected, follows the second.
- Left open: who acted stays the agent, marked "reconstructed", either way. Only the "written by" word changes. Today no row the locked test holds is affected: those 14 merges date only library facts, which the page does not read.
- Next: with A, the Check author takes the helper back to its first correction (fb830ab1), a Critic checks it, and the main-line fix joins. With B, the Builder changes the merge rows and their events to GitHub.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: what a frozen plan's words mean, and correcting a locked test, are yours (L-0070).
OPTIONS:
  A. The agent that signed it (keep the build) — Brings: a merge an agent made reads like every other record that agent signs, and the page stays as built. Asks of you: nothing more. Costs: one small Check author round and a Critic.
  B. GitHub, as the merge line ends (change the build) — Brings: every merge without a `Merged-By:` line reads the same. Asks of you: accept that the Orchestrator's own merges show GitHub as writer. Costs: one Builder round and its reviews.
RECOMMENDATION: A. The signed merge commit is a record the agent wrote, and your last answer spoke of "a merge no agent signed". Sure: medium. Would change it: reading the merge line's last words as covering signed merges too.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one helper in tests/acceptance/S-025, or the writer word on signed merge rows and their events
DEFAULT: none   TIMEOUT: none

## Context
- The general writer rule names the agent for a commit carrying its `Agent-Session:` trailer (source: specs/S-020.md:409 on item/P-005, "The record writer")
- The merge line gives `writer` `GitHub` for a merge with no `Merged-By:` line (source: specs/S-020.md:690 on item/P-005)
- The page gives an agent's own merge commit the agent as writer (source: src/lib/events.js:236-239 on item/P-005)
- Service-Desk's main line holds 14 such Orchestrator merges, all dating library facts (source: the Check author's second return, recorded in this session's records)
