# GitHub's file history can skip commits: land the main-line fix with that as a known limit, or revise S-025 first?

Milestone: M7

## In plain words
- The idea: the main-line fix dates "A spec is frozen" from a spec's history, which the phone reads once from GitHub and then keeps (S-025).
- Established: fifteen review rounds have closed every wrong date the Reviewer could build except one kind. GitHub's history of a file skips commits when a merge took the other branch's copy of the file. A phone that read such a history, and then sees the spec change, can date the freeze at a commit where the spec was still a draft. Round 15 closes the case where the phone read at that merge itself, but not when it read at a later commit on top of it. The Reviewer's sweep of about 80,000 steps found no other wrong date.
- Decoded: the case needs a spec that already has a history on the phone to change afterwards. Frozen specs rarely change: none on Service-Desk's main since 1 December, so no row is affected today. Closing it fully means reading the history again when such a spec changes (one request per changed spec). But S-025 says a changed file is read with no history read (S-025:64, :99), so that needs a revision of S-025, which is the later item L-0112 already named.
- Left open: a fresh phone is not affected by this case.
- Next: with A, the fix joins item/P-005 at round 15 once the Design reviewer passes it, the case is recorded beside L-0113, and the re-read stays the next item after M7. With B, the Definer revises S-025 now, then a Critic, the Check author and the Builder, and M7 waits.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: S-020 AC1's "no event rather than a guess" cannot be fully met here without departing from S-025's "no history read", and a frozen plan's meaning is yours (L-0070).
OPTIONS:
  A. Land with the limit (Recommended) — Brings: the main-line fix reaches M7 now; rows stay. Asks of you: accept a possible wrong freeze date on a phone after a frozen spec changes following such a merge. Costs: nothing more now.
  B. Revise S-025 first — Brings: the case closed, at one request per changed spec. Asks of you: a spec revision before M7. Costs: a Definer, Critic, Check author and Builder round; M7 later.
RECOMMENDATION: A. The case needs a change to an already-frozen spec, which has not happened on main since 1 December, and the re-read is already the planned next item. Sure: medium. Would change it: frozen specs being edited often.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the frozen row on a phone that kept its read, after a frozen spec changes
DEFAULT: none   TIMEOUT: none

## Context
- A changed file keeps its adding commit with only a blob read (source: specs/S-025.md:64 on item/P-005)
- A kept phone shows no event rather than a guess (source: specs/S-020.md AC1 on item/P-005)
- The owner kept the frozen date after a merge and named the re-read a later item (source: docs/LEDGER.md L-0112 on item/P-005)
- The Reviewer's round 12 sweep found this case and no other wrong date (source: the Reviewer's return, recorded in this session's records)
