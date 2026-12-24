Verdict: PASS
Outcome: My own cases on e9f4f78a all came out as they should, and every part of the mend I took out makes at least one test fail. Nothing new to mend.

I judged **e9f4f78a**, still the head of build/builder/P-005-worker.

## Blocking findings
None.

## My cases

| Case | What happened |
|---|---|
| The worker's code comes after 45 seconds, it answers 15 seconds later, then three commits | The same worker was kept throughout. The page built no list itself. |
| Every worker silent, then three commits | Waits of 80, 60, 60 and 60 seconds. One list built in the page each time, and no worker left running. |
| The slowest case: code just under a minute each time, then silence | 197 seconds for the first list, 119 for the next. My "about 200" and "about 120" hold. |
| Two projects, a newer list for the first, both workers silent | The newer list kept its place. The page built that one, and the other went on to the next worker. |
| Two projects with a commit every minute for 12 minutes, every worker silent | Neither was starved. They took turns: whole at 6 and at 5 of the 12 looks. |
| No worker can be made, two projects, a screen that really redraws | Whole at once at all four lists, with no further drawing needed. |
| The worker dies while the page is hidden for two hours, then a new commit | A fresh worker took over after 20 seconds of being seen, and the list was whole. |

**What the two-project case shows:** on a phone that ends every worker, with both projects busy, the page still builds about one list a minute itself. That is one freeze a minute in the worst case I could make. It is far from normal use, and I accept it.

## Each part taken out
`s027-worker` as it is: 17 of 17 pass.

| Taken out | Tests that fail |
|---|---|
| Telling after the drawing | 1 |
| The kept place in line | 1 |
| One worker after a list the page built | 2 |
| The "ready" word, not sent | 1 |
| The "ready" word, not heeded | 2 |
| The rule for a late timer | 1 |
| The rule for a hidden page | 2 |
| Not hearing an ended worker | 1 |
| The longer time for the second worker | 4 |

## Still needed before the pull request, from the Builder
- The whole desk suite, and S-025's and S-027's locked files, now running.
- One browser run with the worker's file held back 45 seconds. My cases use a stand-in worker and a clock moved by hand, so no real worker has been tried by me.
- At the join with S-029: a new sync, S-029's files and browser check, and the change to what counts as an answer. That change is needed in the Builder's check, in the locked page test and in its stand-in.

## Not checked
- Any browser, a real worker or an iPhone.

One process at a time, no browser. My copy is deleted, the repository is unchanged and nothing of mine is running.

**Open questions:** none for the owner.
