# Answer-record drafts for #546's five cards (Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y)

Each section below is the full text of decisions/questions/<name>.md, to be filed after #546 merges.

## decisions/questions/P-005-s022-freeze.md

```
Ruling: Approve and freeze — S-022, the timeline's follow-on plan, is approved as drafted at draft 4 and frozen
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 7 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Question, as put: "Freeze the timeline's follow-on plan (S-022)? It passed review at round 3. Decoded: only phases with events get a row, keeping fixed numbers 1–4, and events with no milestone follow as 5, 6…; a folded-in line is numbered inside its row; a step reads 'stalled' after 2 quiet hours, any new record restarts the clock, and checks can stall too; a step is finished by the next result for the same work, role and route; six readings written down that keep the plan's meaning; three test cases narrowed, the numbering tests fitted to fixed phases, six new stall cases; dark-mode selected tab in the lighter link blue (design library v72). No new screens or words. (Card #546)"

Options, as put:
  1. "Approve and freeze (Recommended)": "Frozen on the timeline's branch; the test writer changes the tests and a Critic checks them; I make the one-colour library change; the build goes on. About $10."
  2. "Change something first": "Say what; it goes back to its writer for a new draft and review."
  3. "Not yet": "Nothing moves on these tests; the numbered list and stalled mark wait."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-07 by the session's question tool, after the question file was filed in #546 and before #546 merged.

## The owner's words, verbatim
"Approve and freeze (Recommended)"

## How it is carried out
- The round 3 PASS is recorded as reviews/S-022/plan.md on item/P-005; the Definer freezes S-022 at draft 4, correcting only the two citations round 3 named (its findings 7 and 8 are for the Check author and a citation slip); the freeze lands on item/P-005 with its ledger entry.
- The Check author makes S-022's locked-check changes on build/check-author/S-022 and a Critic checks them; the Chief of Staff makes AC14's design library change (version 72).
```

## decisions/questions/P-005-s023-due-times.md

```
Ruling: Write S-023 — a follow-on plan that completes the timeline's J4 test cases so every waiting time comes from a record
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 8 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Question, as put: "Timeline (M7): 19 locked tests fail because six test cases lack the records (commits, deployments) their expected 'waiting since' times came from; the plan's writer and the test writer both say the cases are short, not the plan wrong. Write a follow-on plan, S-023, that completes those cases and says every waiting time comes from a record (card: questions/P-005-s023-due-times.md, in #546)?"

Options, as put:
  1. "Write S-023 (Recommended)": "Definer writes it, a Critic reviews it, it comes back to you to freeze; the test writer then completes the six cases. About $15."
  2. "Allow 'not recorded'": "Change the plan so a waiting time may read 'not recorded' and sorts last; no case changes, a weaker list."
  3. "Not yet": "Nothing moves; the 19 tests stay red and block the Build gate."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-08 by the session's question tool, after the question file was filed in #546 and before #546 merged.

## The owner's words, verbatim
"Write S-023 (Recommended)"

## How it is carried out
- The Definer drafts S-023 (extends S-020 and S-022, milestone M7) from its draft in docs/reports/P-005-S-020-definer-due-times.md, with the Check author's per-case records (docs/reports/P-005-S-020-check-author-due-times.md) and AC14a (decisions/questions/P-005-late-first-open.md); a Critic reviews it; it returns to the owner to freeze.
```

## decisions/questions/P-005-late-first-open.md

```
Ruling: Add the words — on a first open with no read, the Late banner says no read has worked since the desk opened
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 8 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Question, as put: "Timeline (M7): on a device's very first open, if no read works for over 4 minutes, there is no 'last read' time for the Late banner. Add the words 'Late: no read has worked in the N minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet.' (card: questions/P-005-late-first-open.md, in #546)?"

Options, as put:
  1. "Add the words (Recommended)": "A first open with a broken connection says the desk is late and knows nothing yet; goes into the next plan as AC14a."
  2. "No banner on first open": "A first open only shows 'Checking <project>…' until a read works."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-08 by the session's question tool, after the question file was filed in #546 and before #546 merged.

## The owner's words, verbatim
"Add the words (Recommended)"

## How it is carried out
- The words go into S-023 as AC14a: only when the device holds no successful read; a device with an earlier read keeps AC14's own words with that read's time.
```

## decisions/questions/P-005-gate-question-due.md

```
Ruling: When first listed — a gate or a question on the timeline's Needs you list is waiting since the commit that first puts it on the list
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 8 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Question, as put: "Timeline Needs you list: from when does a gate or a question count as \"waiting since\"? The frozen plan holds two readings and never chose; S-023's Critic says the choice is yours (card: questions/P-005-gate-question-due.md, in #546). Either way the 5-minute measure keeps its own start."

Options, as put:
  1. "When first listed (Recommended)": "A gate from the commit adding its card to the queue; a question from the commit bringing its file to main. One rule for every kind, as the plan defines 'due'; no extra reads."
  2. "When the wait officially starts": "A gate from when its gate case was filed; a question from when its pull request opened (or its file's commit if none). Matches the 5-minute measure; more reads and one more test case to complete."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-08 by the session's question tool, after the question file was filed in #546 and before #546 merged.

## The owner's words, verbatim
"When first listed (Recommended)"

## How it is carried out
- The Definer keeps draft 1's choice in S-023 draft 2, cites this answer in place of "Settled here", and fixes the Critic's other round 1 findings; V8's measure keeps AC41's start.
```

## decisions/questions/P-005-s023-freeze.md

```
Ruling: Approve and freeze — S-023, the plan that makes every waiting time on the timeline come from a record, is approved as drafted at draft 2 and frozen
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 9 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y)
Milestone: M7

Question, as put: "Freeze S-023 (timeline's due times)? It passed review at round 2. Decoded: every 'waiting since' time comes from a record the desk read, never a guess or 'not recorded' (gate: commit adding its card; question: commit bringing its file to main; decision card: when its rule first shows it; deploy: its first 'waiting' status); until a record is read the project shows 'Checking…'; your first-open Late words exactly; the test cases gain the real records they lacked, locked files untouched; the 'Nothing waits on you' test reads the line with or without a full stop. No other screen, word or colour. (Card #546)"

Options, as put:
  1. "Approve and freeze (Recommended)": "Frozen on the timeline's branch; the test writer adds the completed cases, a Critic checks them, the Builder fixes the due times. About $15."
  2. "Change something first": "Say what; it goes back to its writer for a new draft and review."
  3. "Not yet": "Nothing moves; the 19 tests stay red."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-09 by the session's question tool, after the question file was filed in #546 and before #546 merged.

## The owner's words, verbatim
"Approve and freeze (Recommended)"

## How it is carried out
- The round 2 PASS is recorded as reviews/S-023/plan.md on item/P-005; the Definer freezes S-023 at draft 2, making only the wording edits round 2 routed to the freeze edit (M1-M3); the freeze lands on item/P-005 with its ledger entry.
- The Check author writes S-023's completed cases under tests/acceptance/S-023/ and a Critic checks them; the Builder then dates the waiting list by S-023.
```
