# Four rulings before M7 can be accepted: later work's red tests, Words, recent reviews, one faulty test

Milestone: M7

## In plain words
- The idea: the plan reads one set of locked tests to decide whether the timeline is built. Before you accept M7, every red test in it needs a reason you know about.
- Established: 98 tests were red when a reviewer sorted them. M7 owes 14: four are fixed by the new Needs you screen, and the other ten are being fixed, or wait on questions 2 and 4 here. The rest test work that is not built yet (M8's alerts, one-tap actions and handovers, and the weekly counts, value targets and operating notes that run after launch), plus the experiment only you can run, and a check on how review files are written.
- Decoded: a "locked test" is written before the work and never edited by the builder. "Red" means failing. "Words" is the sheet the ? opens, which explains the desk's words.
- Left open: E3, the experiment you will run when you can.
- Next: your answers go in the ledger; the test writer corrects what you allow; the fixes are reviewed and joined; then the merge comes to you.
- Heading: your verdict and merge into main, the preview, your checks on a real phone and your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: the tests' own notes allow two red and "None else"; two frozen lines disagree on Words; M7's done-when says "every recorded event"; and a locked test is changed only with your word.
OPTIONS:
  A. As recommended in all four (Recommended) — Brings: (1) a ledger entry lists every later-work red test by name, and any red test not on the list blocks the merge; (2) Words stays as you froze it, and the test stops asking for the four names; (3) recent reviews are read by the timeline as the next item after M7, a recorded limit until then; (4) the test writer corrects the one faulty test, and a Critic checks it. Asks of you: accept M7 with those known gaps. Costs: about one test-writer round.
  B. Choose per question — (1) or wait to merge until M8 and the after-launch work are built; (2) or add "Question", "Design gate", "Failure card" and "Deploy" to Words, a change to the frozen design; (3) or teach the timeline the new review files before M7: a plan revision, its reviews, tests and a build; (4) or leave the faulty test red and on the list. Asks of you: more work before M7. Costs: from a small change (2) to weeks (1).
RECOMMENDATION: A. It gets the timeline in front of you soonest with every gap named. Sure: medium. Would change it: you wanting review results on the timeline from its first day.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: what counts as M7 done, and the merge into main
DEFAULT: none   TIMEOUT: none

## Context
- The run the Build gate reads allows two kinds of red test and "None else" (source: tests/acceptance/S-025/README.md on item/P-005)
- S-020 covers M7 and M8 in one plan, with its tests in one run (source: specs/S-020.md on item/P-005)
- The Words sheet of the frozen design has no entry for four kinds of waiting step, while AC53's test asks for them; your earlier answer on Words was "Design stands, fix test (Recommended)", for its order and wording (source: decisions/questions/P-005-words-sheet.md)
- The timeline makes no "review passed" or "review failed" row from 82 reviews of the timeline's pieces, nor from 18 reviews of four recent plans; their commits still show (source: the Reviewer's sort of the red tests, a part read, not the live desk)
- One locked test stops on a case entry that has no id, so it fails whatever the desk does; behind it is a real fault, an answered question's address opening no sheet, which is being fixed (source: tests/acceptance/S-020/s020-j13-addresses.test.mjs:164 and :176 on item/P-005)
