# After a merge, does a kept phone keep a spec's frozen date, drop it, or read it again?

Milestone: M7

## In plain words
- The idea: a phone that already read a project keeps what it read, then reads only what changed (S-025). The question is what it does with a spec's "frozen" date after main moves by a merge or a push of several commits.
- Established: such a move hides its inner commits from the phone. If one of those commits changes a spec and another restores its exact text, the true frozen date can move, and the phone cannot see it. Round 8 keeps the old date, which in that rare case can be wrong. Round 9 forgets every kept spec history at such a move, so the date is never wrong. But "A spec is frozen" then disappears from that phone after the next merge and does not come back on its own. On Service-Desk that is 2 rows (S-009, S-014). Since 1 December, main has had 80 merges and 73 single commits.
- Decoded: the third way is to read the frozen specs' histories again after such a move. Today that costs 2 GitHub requests, inside S-026's 100-request margin. But S-025 says a changed file is read with no history read and counts no such request (S-025:64, :99), so it needs a revision of S-025 and its locked checks.
- Left open: drafted, registered and filed events are not affected either way. A fresh phone is always right.
- Next: with A, the Builder puts back round 8's keeping, keeps round 9's other fixes, and the rare case is recorded as a known limit. With B, round 9 stands as built. With C, the Definer revises S-025, a Critic and the Check author follow, then the Builder.
- Heading: the Build gate, your acceptance of M7, the merge to main and the deploy.
- Outlook: Plan adjusted, Late.

WHY: S-025's "no history read" and S-020 AC1's "no event rather than a guess" pull apart here, and a frozen plan's meaning is yours (L-0070).
OPTIONS:
  A. Keep the date (round 8's keeping) — Brings: the frozen rows stay on every phone. Asks of you: accept a wrong date in the rare case of a merge that changes a frozen spec and restores its exact text. Costs: one Builder round and its reviews.
  B. Drop it (round 9 as built) — Brings: a kept phone never shows a wrong date. Asks of you: accept frozen rows vanishing from a kept phone after the next merge, until it starts afresh. Costs: nothing more now.
  C. Read it again (revise S-025) — Brings: right and visible, at 2 requests a merge today. Asks of you: a spec revision before M7. Costs: a Definer, Critic and Check author round, then the Builder; M7 later.
RECOMMENDATION: A now, with C as a later item. Rows that vanish after every merge would be seen at once; the wrong date needs an edit undone inside one merge on a frozen spec. Sure: medium. Would change it: frozen specs being edited and reverted inside merges in practice.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the frozen rows on a phone that kept its read
DEFAULT: none   TIMEOUT: none

## Context
- A changed file keeps its adding commit with only a blob read (source: specs/S-025.md:64 on item/P-005)
- The push figure counts no history re-read (source: specs/S-025.md:99 on item/P-005)
- A kept phone shows no event rather than a guess (source: specs/S-020.md AC1 on item/P-005)
- Round 9 drops every kept spec history at a move of several commits (source: build/builder/S-020-mainline at 907ccd2c, src/lib/scheduler.js)
