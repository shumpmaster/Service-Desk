All four Critic points are closed, and so are the second-part test and the "can wait" items. One J1 case is listed in the README instead of tested. Nothing went against the frozen plan.

**Commits** on build/check-author/S-027, in /tmp/claude-0/s/833008158648/scratchpad/ca27:
- 2adda43d: the S-018 title, on its own.
- 95e4b3e8: everything else.

The surface guard passes. Nothing was pushed. The review wasn't at the path you gave, so I read it from commit 493d16c3.

**New or stricter tests.** Each passes on my right desk (my own stand-in) and failed on a matching fault, except the workflow and steps-file checks, which are proved on wrong samples:

| Point | Test | Fault that fails it |
| --- | --- | --- |
| 1 | The second part fails once, then takes 60 s. The grey goes, with one first-part request in all. | `short` (30 s limit), `start-over` |
| 2 | A stop card and a question waiting in the portfolio: the page opens at Now with a line saying the step has no row. | `dead`, and `silent` on today's desk |
| 2 | The first part lands after today's reading is done: the confirmed list stays. | `late-over` |
| 2 | The step's file has no adding commit read yet. | `early-lost` |
| 3 | Home open for two minutes, then a tap: both log times run from the tap. README item 4 says so. | `page-start` |
| 4 | Both uploads need the label `<run id> <RFC 3339>`. | 14 wrong labels, plus no upload at all |
| Your extra | The second part holds the kinds of record you listed. | A maker that leaves out reviews fails, naming reviews/S-001/plan.md. The test also removes one file of each kind, and the ledger text, and checks each is missed. |
| Can wait | The run or time in the headers differs from the one in the file. | `no-run` |
| Can wait | A withdrawal is obeyed within the next check, now measured. | `slow-stop` |
| Can wait | The comparison goes in calls of its own. | `one-call` |
| Can wait | The steps file is refused if it touches the settings or exports anything but the named steps. | 11 wrong samples |

- **Other "can wait" items:** the README now says who runs these tests and when, and that S-027's own build adds no steps.mjs. Words kept only for screen readers no longer count as a visible count.
- **Sample records:** I added a triage, experiment, handoff and project file to the job test's sample, because it held none.

**Runs**
- **Today's desk, whole suite:** 202 s. 120 tests were red and 11 green. Ten greens are expected: seven guards on today's desk and three self-checks of the tests. The eleventh, "held back: a decision card", passed by luck on a busy machine. I gave those tests a longer window, and all 17 were then red in three runs side by side. I did not repeat the whole suite after that change.
- **Right desk, part by part:** everything passes except five expected failures. Two are J3's workflow tests, because no workflow exists yet. Three are jump tests my stand-in doesn't draw; those pass on today's desk with a right jump laid over it.
- **Steadier tests:** the one-second test now runs alone, and the rate-limit test counts from the first request. Both had failed once under load. The rate-limit test then passed three times on the right desk, and the one-second test passed when I reran the set part.
- **Earlier faults:** I reran 8 of the 23, and all still fail. I did not rerun the other 15.

**Not done**
- **A card and its question sharing one event.** I found no rule in S-027 or S-020 J1 for when the two share an event, and the samples hold no such pair.

**For you to know**
- **Kept-read list:** what a kept read holds comes from your reading of today's desk, because I may not open src/. The README says so.
- **For the Builder:** the names in README items 1 and 2 are unchanged. Item 1 now allows ledger lines to be stored once each. Item 2 now says the label's time must be the one given to the maker as `--now`. A time taken in the second job would not match the one inside the file, so every phone would refuse the set.
- **For S-028:** the Critic also asks for wording changes in S-028 itself, on the wait sheet and on the full stop in home's sentence. I did not touch them.
