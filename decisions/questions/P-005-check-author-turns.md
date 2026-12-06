Ruling: Raise to 100 — every helper session's step cap (governance/RUNNER.toml `max_turns`) goes from 50 to 100, so S-020's Check author can finish

Recorded: 2026-12-06, by the Chief of Staff (session_01QBwHGMJyUcbt3451YLzV8g)
Milestone: M7

Question, as put: "S-020's test writer (the Check author, rewriting the timeline's tests to your three rules) stopped twice, at 20:11 and 20:31, both times at exactly 51 steps. The pipeline gives every helper at most 50 steps (governance/RUNNER.toml line 13), and this job needs more: it rewrites S-019's whole test set. Each try cost about $3.50 and 8 minutes and left nothing. Retrying unchanged will fail the same way. The pipeline is stopped now. Raising the cap is a change to the pipeline's settings (a rule change: a Reviewer checks it, then you merge it). What should I do?"

Options, as put:
  1. "Raise to 100 (Recommended)": "Brings: the test writer can finish; every helper gets the same higher cap. Asks of you: merging one small pull request after the Reviewer passes it, then a yes to restart the pipeline. Costs: a long session may cost up to ~$7; ordinary sessions stop when done, so most cost nothing more."
  2. "Raise for the test writer only": "Brings: only the Check author gets 100; others stay at 50. Asks of you: the same merge and restart. Costs: a code change to the runner as well, so a builder writes it, tests run and the Reviewer checks it — about an hour more."
  3. "Split the job instead": "Brings: no setting changes; the test writer is told to do M7's tests first, then M8's in a second session. Asks of you: a restart. Costs: a brief rewrite and two sessions; the generic retry brief may ignore it (the fault S-044 fixes), so it may fail again."

How it was answered: put to the owner in the Chief of Staff's session on 2026-12-06 at about 20:40 UTC by the session's question tool, without a question file filed first (a process slip: the question was urgent, the pipeline stopped). The evidence: status/outcomes.jsonl on main, two check-author lines with "result": "error" (sessions P-005:freeze-frozen:2026-12-06T20:03:21Z and P-005:ready-dispatch:2026-12-06T20:22:54Z), both runs' session logs ending at 51 turns; governance/RUNNER.toml:13 `max_turns = 50`, read by governance/checks/session_runner.py:423-425 and passed as `--max-turns` (:1228).

## The owner's words, verbatim
"Raise to 100 (Recommended)"

## How it is carried out
- governance/RUNNER.toml's `max_turns` goes from 50 to 100, in a pull request for the owner to merge (risk class R3: a Reviewer's verdict, then the owner's).
- After the merge the pipeline is restarted only on the owner's yes; the Check author's next try then runs under the new cap.
- If the pipeline raises a failure card for the two errors first, the Chief of Staff recommends `retry`, to be answered after the merge.
