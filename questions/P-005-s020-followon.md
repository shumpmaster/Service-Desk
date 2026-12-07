# Ruling needed: three locked tests that disagree with the timeline's frozen plan, and two things the plan leaves open

Milestone: M7

## In plain words
- The idea: the timeline's first build (M7) passes its locked tests, and those tests say what the frozen plan (S-020) says.
- Established: the test writer and the plan writer each answered the build's open questions, reading only. Three locked test cases count or number something differently from the plan: two count a second event the plan itself creates, and one cannot pass your ruling that phases keep fixed numbers. Five other points are wording the plan already settles; four build readings were wrong and go back to the Builder as fixes (that part is decided under your ruling on pace). The locked tests can change only through a small follow-on plan that extends S-020, which needs your freeze.
- Left open: whether to write that follow-on plan; and two meanings the plan does not settle: whether a phase with no events is drawn, and when a waiting step counts as stalled.
- Next: on yes, the plan writer drafts the follow-on plan with your two answers in it, a reviewer checks it, you freeze it, and the test writer changes the three cases; the build goes on meanwhile. On no, those tests stay failing and go to the Build gate as known failures.
- Heading: M7 built, its tests true to its plan, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: Three locked tests cannot pass a build that follows the plan and your numbering ruling, so the build would reach its gate with failures that are the tests' fault. And two screens (the numbered list, the stalled mark) cannot be finished until their open meaning is settled.

### Question 1: a follow-on plan for the tests
OPTIONS:
  A. Write a small follow-on plan (follow-on) — Brings: the three test cases fixed (two narrowed to the event they mean, one taking your fixed phase numbers), the five clarifications written in, and your answers to questions 2 and 3, all frozen by you. Asks of you: the follow-on plan's freeze. Costs: one plan writer and one or two review rounds, about $5 to $15; the build carries on alongside.
  B. Leave the tests as they are (leave) — Brings: no new plan. Asks of you: accepting at the Build gate three failures that are the tests' fault. Costs: nothing now; the numbered list can never pass its test.
RECOMMENDATION: A. The fixes are small, two keep the plan's meaning word for word, and leaving a test that cannot pass would make the Build gate argue about it later. Sure: high. Would change it: none foreseen.

### Question 2: a phase with no events
OPTIONS:
  A. Draw only the phases that have events, keeping their fixed numbers (only-used) — Brings: a project that skipped Discovery shows Design as 2 with no 1 above it; events with no milestone follow as 5, 6 and on; phases not reached stay in Ahead, as the plan's Ahead section says. Asks of you: nothing more. Costs: none.
  B. Always draw all four phase rows (all-four) — Brings: numbers run 1 to 4 with no gap; an empty phase shows as an empty row. Asks of you: nothing more. Costs: empty rows in the list, and future phases shown twice (in the list and in Ahead).
RECOMMENDATION: A. It follows your fixed-number ruling directly and keeps Ahead the one place for phases not reached. Sure: medium. Would change it: you wanting every phase visible in the list.

### Question 3: when a step is stalled
OPTIONS:
  A. Any later record restarts the two hours, and the automatic checks stall too (restart) — Brings: a step that shows signs of life reads running again, and a check run stuck for two hours shows stalled (as the oversized check run did last session). Asks of you: nothing more. Costs: none.
  B. Any later record ends the stall for good, and the checks never stall (once) — Brings: the plan's words read narrowly. Asks of you: nothing more. Costs: a stuck check run shows running indefinitely.
RECOMMENDATION: A. A stuck check is exactly what you want to see; a later record is the only sign a step is alive. Sure: medium. Would change it: you preferring fewer stalled marks.

RISK CLASS: R2 (locked tests and a frozen plan's meaning)   REVERSIBILITY: reversible (a follow-on plan can be superseded)   BLAST RADIUS: the timeline's tests and two of its screens; nothing on the desk's main branch until the Build gate
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The test writer, reading only, found case S018-J1-project-rounds's entry 4 reads 15 events, not 1, once summary rounds are on, and proposed narrowing it to the round-3 file, which keeps the plan's meaning (source: docs/reports/P-005-S-020-check-author-questions.md, point 1)
- It found cases S018-J1-who-decided-b-after and -b-no-uptake expect one event at a path where the plan makes two, and proposed matching the decision event only, which keeps the plan's meaning (source: same, point 6)
- It found tests/acceptance/S-018/d2-ac47-numbers.test.mjs:136-139 and :159-161 cannot pass fixed phase numbers whatever is drawn (source: same, point 2)
- It found the plan does not say whether a later record restarts the two-hour stall, or whether a checks step can stall (source: same, point 3; specs/S-020.md:432)
- It said the locked files stand unchanged by S-020's own words, so even a fix that keeps meaning needs a superseding plan (source: same, closing list; specs/S-020.md:803)
- The plan writer, reading only, found five points the plan settles with wording that keeps meaning (research titles, session ids, S-015's round 2, the freezing commit, merges) and three build readings that change meaning (rolled-up numbering, author emails, ledger dates), which go back to the Builder (source: docs/reports/P-005-S-020-definer-questions.md)
- The owner ruled phases keep fixed numbers and events with no milestone follow as 5, 6 and on: "After the phases (Recommended)" (source: decisions/questions/P-005-ac47-unplaced-events.md)
- The oversized check run errored before running a test and was not marked stalled anywhere (source: docs/handoff/2026-12-07-chief-of-staff-p005-47.md)
