# Mark as seen: record the moment you tap it, or the time of the list it counted from?

Milestone: M7

## In plain words
- The idea: Mark as seen keeps, on this device only, when you last looked at each project (your answer "One time per project", L-0095). The bell then counts what happened after that time (S-020 AC50, J14).
- Established: the plan says Mark as seen writes "the moment" you pressed it. The desk only knows a project's events up to its list's last read. That read can be hours old when you tap: the tab sat in the background, GitHub's request limit held, or the reads kept failing. The Reviewer showed the effect. You looked at 9:00, the list was read at 10:00, something happened at 12:00, and you tapped at 15:00. The look moved to 15:00, and the 12:00 event was never shown as new.
- Decoded: "the moment you tapped" says you saw things the desk had not read yet.
- Built, pending your answer: piece 13 now writes the earlier of the list's read time and your tap, never earlier than your previous look. Both reviewers check it.
- A known limit either way: the plan counts a commit by the time it was written, so a commit written before your look but pushed after it is never shown as new. That is the plan's own rule, and it is recorded in the ledger as a known limit.
- Next: with your answer, a ledger entry records how J14 reads, and piece 13 joins when both reviewers pass it.
- Heading: pieces 10, 11, 13 and 14 near their joins, then piece 15, the sweep.
- Outlook: Plan adjusted, Late.

WHY: J14's "the moment" is a frozen plan's words, and its meaning is yours (L-0070).
OPTIONS:
  A. The list's time (revise) — Brings: Mark as seen records the time of the list it counted from, never later than your tap, so nothing the desk had not yet read is passed over. Asks of you: read J14's "the moment" as the moment the bell's count was true. Costs: none; it is built.
  B. The moment you tap (keep) — Brings: the plan's words as written. Asks of you: accept that events between a stale list's read and your tap are never shown as new. Costs: a short round to put it back.
RECOMMENDATION: A. It keeps your "nothing lost" from the last answer. Sure: high. Would change it: a wish that Mark as seen means "I've seen everything up to now", whatever the desk has read (then B).
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: what the device keeps for the bell; nothing leaves the device
DEFAULT: none   TIMEOUT: none

## Context
- The Reviewer failed piece 13's round 3 on a stale list from this visit (source: the Reviewer's round 3 verdict, to be recorded verbatim as reviews/S-020-pieces/_reviewer-bell-round3.md)
- The owner ruled one look per project, with nothing lost (source: decisions/questions/P-005-bell-mark-seen.md)
