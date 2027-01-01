Verdict: PASS
Outcome: The page does what S-038 and its four small plans ask, and no step was checked wrongly in any counted run on the finished code. Every miss of a limit is accepted by the owner or told in the pull request.

This is the code review of the whole change, S-038 with S-053 to S-056. It was read at 03596e3e, whose src is that of 13486e56, against main at 7ecd6fdf.

## An earlier round failed

My last round, at 96f3dea2, failed on one point: s038-agree, a locked check of S-038, was red on the finished code, 10 of 28. The record said it was green on older code and had not been run again.

- **Cause:** the check's setting, not the page. The page now rightly says "not read yet" where a handover's record isn't in. The check still compared with a list drawn without those records.
- **Mend:** e75a0820. The check now reads the job's handovers with the records in. It asks more than before: what a handover "got done" is held to the job's reading too. Each of the 14 page cases plants three wrong handovers, and each is found.
- **Now:** I read the change and ran the file whole: 28 of 28. src did not change.

After that round, every locked file the plans name was run on the finished code.

## The plans' points

| Point | Finding |
|---|---|
| Nothing confirmed wrongly | Held: 292,467 steps in the four sets, 1,568,191 in the 148 made-up cases, every push since, 17 and 50 pushes ahead, and 690 random sessions, which are a thin test |
| Share confirmed, 9 in 10 | 98.1% at 1 push. 88.8% at 5: missed, and accepted (L-0312) |
| Service-Desk's times today | Every limit met at the middle, on both signals. On a normal signal the newest steps came early in three of five openings, the least S-054 allows, at 19.62 seconds against 20 |
| The year ahead | First rows 6.96 seconds against 7. Newest steps 59.66 against 30: missed, and accepted (L-0306) |
| The other two projects | Within their limits. On a weak signal their first rows are at most 0.14 and 0.11 seconds slower than before, 0.15 allowed |
| Five pushes behind | Nothing was checked early in five of five openings. The grey lasts about 80 and 88 seconds, as on today's desk |
| The dashed circle (S-055) | Passed by the Design reviewer. The picture under the icon is filed, in light and dark, with the counts |
| Grey numbers and headings (S-056) | Passed by the Design reviewer; s038-number 14 of 14 |
| The worker's file asked for later (S-053) | s053-worker 7 of 7, and s027-set 21 of 21 alone |
| The job | Its red end is tested. Nothing reaches the three projects until each job's own small merge |
| Security | A separate review covers this code and passed, with no must-fix |

## The locked checks

- **Run by me on the finished code, all green:** s038-agree 28, newer 79, number 14, again 3, lists 2, part 3, open 3, early-cases 6, apart 10, lost 6, turns 25, maker 20, job 21, packing 9, weekly 9, rename 9, judge 8, year 7 and server 8; s053-worker 7; s033d-size 4; s036-weekly 1; s027-job 9.
- **The list of 148 cases:** the finished test, run on the figures kept from the whole run, gives 3 of 3.
- **Read in the logs, green:** the browser files, and the older files that S-038's and S-053's plans name. s038-branches went red once for want of the private project's list of branches, and is 9 of 9 with it.
- **Red on main and here alike:** s033d-steady, s032-year, d3-j9 and four older checks of addresses and words.
- **s027-keep** went red once in four runs here and never in four on main. The cause found is a race that is on both.

**Tests that ask less.** The owner approved each in advance (L-0306, L-0307, L-0308, L-0310). I found no other.

**The repository's own record checks,** run from main to this head, pass but for two:
- One waited for the reviews' files: this one and the owner's.
- The other objects to the Orchestrator's own commits on the branch. It objects in the same way on #643, which was merged.

The checker also lists lines that "skip" tests and new package files. The ones I looked at are harmless: the package files only name the program that starts the tests.

## The pull request's text

It opens with a plain "What this means for you", at 150 words the most it may have, and names what falls short first. It puts the three small merges before the preview deploy, and that order matters: deployed sooner, every project opens slower than today. It says that nothing was tried on a real phone. I found no claim in it that would mislead the owner.

## Known limits, accepted or told

- The newest steps with five times the history, and the share at 5 pushes.
- In the week looked at, the list was never more than two pushes behind.
- The new file holds seven days of steps at today's size, not 14.
- The circle stands under the icon on up to 45% of rows at 320 px.
- On a normal signal the last grey ends about two seconds later.
- Someone with the right to write to the release could make a false list show a wrong step as checked (the security review).

## Not checked

- A real phone, or Safari.
- The browser timings, and the browser files named from the logs: I read them and did not repeat them.
- Older files outside the plans' names, still running when this was written. The merge waits for them.
- The other two projects' job changes, which aren't part of this request.

## Open questions

None.

## Added after the verdict: one test line

The PASS holds at 1dd98038. Since the head I reviewed, 03596e3e, one line of code has changed: 73dcbe06 gives a commit that a desk test makes (tests/desk/s038-newest.test.mjs:115) an author's name and address, which GitHub's machine doesn't fill in. What the test checks is the same, no locked test moved, and src is still that of 13486e56. I read the change and ran nothing; that the desk's own tests are green again (2,949 passed, 5 skipped) is the Builder's report in _tests.md.

## Added after the verdict: two desk tests that came and went

The PASS holds at d3f4a640. Since 1dd98038 only files in tests/desk and the record have changed (591e9a53); src is still that of 13486e56, and no locked file changed. Two desk tests rested on a fixed wait and on which of two answers came first. They now wait until the page is at rest, and name the order.

I reviewed the change as strictly as the page's own code. With rows that never come, rows drawn while the page is still checked, and a page that never comes to rest, the test goes red. It gives up one thing: rows that come seconds late no longer turn it red. It caught that only by accident, and no plan sets that time. The new waiting helper also serves the locked checks of S-034, S-036 and S-038. It waits for work on other threads only, and ends red if that never ends.

I ran both tests, s038-open, s038-agree, s038-newer, three of S-036's files and the whole desk suite. All are green, once my copy had the joining tool that 13 of the desk's tests need. GitHub's build check on this head is green too.
