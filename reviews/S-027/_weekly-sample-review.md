Verdict: PASS

Outcome: The draw is fair as described and repeatable. No private row reached the public file or the terminal, and I found no missing question, card or pull request. One guard on the output folder should be tightened.

## The hardest points
1. **Fair and repeatable: yes.**
   - The same seed gives the same draw in any order. Over 3,000 seeds I saw no event favoured within its kind.
   - It is spread by project and kind, not even by event. In last week's file, 1 of 194 Service-Desk commits was drawn, and 2 of 2 of Model-Lab's. The file and notes say so.
2. **Private rows: none leaked.** I ran the real week of 14 December: 399 events, 80 waiting steps, 66 calls, 57 seconds.
   - The public file held no row, link or name of the two private repositories. The terminal named the repositories and gave totals.
   - By reading, one rare error ("Git holds no history of …") would print a private file's path. Naming only the project would close it.
3. **Every waiting step: I found none missing.**
   - All 40 of the week's Service-Desk pull requests from GitHub's list are there.
   - So is every question and card file added to Service-Desk's or Model-Lab's main that week.
4. **Fields: those of today's code,** as the file says. I compared a few rows with their commits and pull requests; times, author and outcome agreed.

## Should fix soon
**`--out` can be inside a repository after all.** If Git refuses the folder because another user owns it, the script takes that as "not a repository". I confirmed it goes past the guard. Accept only Git's own "not a git repository", and stop on any other error. The file still says PRIVATE in its name, so this need not hold the merge.

## Can wait
- **Questions held or being recorded:** the desk takes these off the list, but the sample still shows them. So it can say a step waited longer than the owner saw. One line under "What this can't show" is enough.

## What I ran
- Its tests: 9 of 9.
- The real week, once. The copies were unchanged afterwards.

## Not checked
- The two faults it already found in the desk, or a week with a waiting deploy.

My scratch folder is deleted, the private sample with it, and nothing of mine is running. Nothing here came from memory.

**Open questions:** none.
