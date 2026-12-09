Outcome: S-023 is frozen at draft 2 and pushed. I made the four wording edits the round-2 PASS routed to the freeze (M1, M2, M3, and M4's citation fix). No criterion, join or check changes meaning, and specs/S-023.md is the only file changed.

**Commit:** 3ecdbcf8 on build/definer/S-023, pushed to origin (1a8b6274..3ecdbcf8). Authored as `definer <definer@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S023` and `Spec: S-023`. I left out the Co-Authored-By line because the repo's CLAUDE.md forbids AI co-author lines. That follows S-022's freeze commit, e2242037.

**Word-diff summary** (`git diff --word-diff HEAD~1 HEAD`: 15 lines in, 8 out, one file). Nothing else moved.
- **Header (:3):** `status: draft` became `frozen`, and `frozen_at: —` became `2026-12-09`.
- **Draft note (:9):** one sentence added after "both to land with #546.": frozen at draft 2 by the owner's "Approve and freeze (Recommended)" (decisions/questions/P-005-s023-freeze.md, landing with #546), after round 2's PASS (reviews/S-023/plan.md), with only the M1–M3 wording edits and M4's citation fix, no meaning changed.
- **Plan review:** a new "Round 2 (draft 2, d3bb506b): PASS" entry records the freeze and the owner's words, lists M1–M4, and says "No criterion, join or check changes meaning. Nothing else changes."
- **M1 (AC1, the decision-card bullet):**
  - "a card that no dispatch-log file on main holds a `card` entry for was raised before the log, and S-009 shows it at once (S-009 AC7)" now reads "a card that has no `card` entry in any dispatch-log file on main, which S-009 reads as raised before the log, is shown at once (S-009 AC7; S-009:77)".
- **M3 (same bullet):** added "Main as it stood and main at the head give the same answer here, since a card's `card` entry lands on main with its card file (S-009:106)."
- **M2 (AC3):** added "To find that no dispatch-log file on main holds a decision card's `card` entry (AC1), the read holds every month's dispatch-log file on main."
- **M4 (Risks):** "the owner chose this with that stated" now continues "in the question as put" before the quoted "Either way the 5-minute measure keeps its own start". That matches a-P-005-gate-question-due.md, where the words are in the question as put, not in the answer.
- **Owner's rulings:**
  - The date line now reads "8 and 9 December 2026".
  - A new bullet: "Approve and freeze (Recommended)" (decisions/questions/P-005-s023-freeze.md), not chosen "Change something first" and "Not yet".
  - The item-7 sentence now reads "none of the first three", and quotes the freeze card's wording on the quiet line: "the 'Nothing waits on you' test reads the line with or without a full stop".
- **Brief:** "frozen @ <commit>, by the owner's approval;" now reads "frozen at draft 2, @ the freeze commit, its date in the header, by the owner's approval, decisions/questions/P-005-s023-freeze.md;", in S-022's form.

**One thing for you:** I put M2 in AC3, not in Risks with the first-open call count; the Critic offered either. It states what AC1 and AC3 already require, but it is a new sentence inside a criterion. If you would rather keep criteria word-for-word, it can move to Risks.

Files:
- /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-023.md
- /tmp/claude-0/s/954784658202/scratchpad/wt-definer/reviews/S-023/plan.md
