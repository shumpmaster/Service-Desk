Ruling: A — the locked test on event numbers is corrected, so a merge may be numbered after the commits folded into it
Recorded: the owner's own answer, given in the Chief of Staff's session by the question tool on 22 December 2026, quoted verbatim below

Recorded by: the Chief of Staff (session_01QBwHGHzHFPtpDwprjqJr9A)
Milestone: M7

Question, as put: "One locked test (a check written before the work, which only you may change) wants a merge numbered before the commits folded into it. Your plan numbers events by time, and a merge always comes after its commits, so with folding the test can never pass. Correct the test?"

Options, as put:
  1. "Correct the test (Recommended)": "Brings: folded commits, numbered by time as your plan says. The test is looser on one point, where it was wrong, and stricter on another: no event may be numbered before an earlier one. Costs: nothing more; the fix is written, and all 51 tests in that file pass with it."
  2. "Keep test, unfold commits": "Brings: no change to a locked test. Asks you to accept a list nearly twice as long (about 6,480 rows, not 3,640), and M7 without the folding your plan asks for. Costs: taking out built work, and a change to the plan."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-22 by the session's question tool, with the question file filed in #606.

## The owner's words, verbatim
"Correct the test (Recommended)"

## How it is carried out
- The Check author's correction, commit 82aefd6e, joins the second merge of M7 unchanged. It is one file: tests/acceptance/S-018/d2-ac47-numbers.test.mjs.
- Ledger entry L-0128, in the second merge, records the ruling.
