Three verdicts, the short ones first. (A) weekly check, 8f870778: PASS. (B) list switch: PASS. (C) S-029, 69be067c: FAIL on one narrow point; no browser was run.

# (A) The weekly check, round 2

Verdict: PASS

Outcome: The blocking point and the three smaller ones are closed. Step 3 of the notes is enough to merge on. One added sentence would make it easier to apply.

**Is step 3 enough? Yes.** The person must say which change moved the row and why it landed there; if they can't, it counts as a difference. So a doubtful case fails safe. I planted a false number ("99" where "28" is right) on a commit's row, beside a pull request changed in different ways:

| What changed in the pull request | How the false number is listed |
|---|---|
| Only commented on | DIFFERENT |
| A line added to its description | DIFFERENT |
| Its session link | DIFFERENT |
| Its title | CHECK |
| It was closed | CHECK |

Without the planted fault, neither a new title nor a closing moved any number in my samples. A changed milestone did, in the Builder's own test.

**Can wait:** add to step 3, "A new title moves no number by itself; a changed milestone can." That settles the commonest false case at once.

**Round 1's points**
- **False number beside a comment:** closed, with its own test.
- **A fault lost when a later set fails:** closed. It is printed and written to the report before NOT DONE.
- **Wrong copy:** closed. It ends NOT DONE before GitHub is asked anything.
- **A part missing while the job runs:** NOT DONE. With no run under way it is DIFFERENT.
- **V9's sample:** the notes and L-0152 both record it as owed.

**What I ran**
- The Builder's tests: 16 of 16.
- 18 planted cases, some of them in the table above.
- The real check, on Service-Desk only: 2 sets, both the same, 29 seconds, 15 calls. My copy's branches were unchanged.
- The Builder's runs on the other two projects are its word.

# (B) The list switch, round 2

Verdict: PASS

Outcome: Round 1's two word faults are mended, and the workflow and check files are unchanged since then.

- **L-0151** is there, with "longer if that run fails too". It says the workflow change still waits for the owner.
- **The notes** now cover the new start, the six-hour backstop, each project's own timing, and saving a copy before a withdrawal is filed.
- **asks_merge.py** is byte for byte the operating model's own file.
- **On the joined branch (5be63521),** all governance checks pass, and so does the scope guard on its 8 commits.
- **Not checked:** the start itself on GitHub. After the first automatic merge, look that `desk-ready-list` ran.
