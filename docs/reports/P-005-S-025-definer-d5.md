## Outcome
Draft 5 of S-025 is committed as d1825d20 on `build/definer/S-025` and pushed. It makes the B1 fix the owner chose ("Add it, freeze, check at locking"). It also answers N1 and N2, and the optional N3 took one clause. Nothing else in the spec changed. `spec_check.py status` passes, `facts --base origin/item/P-005` passes (it notes 0 specs frozen since the base), and surface_guard on d9a410e7..HEAD passes. As the brief says, there was no fifth Critic round. The status stays draft until the owner's freeze.

Spec: /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md

## What changed, point by point
1. **B1 (blocking): the commit list no longer moves after a push.**
   - **AC4's `ahead` bullet:** once a first open's reads are pinned, the commit list is read to its end at that first pinned head. This holds whether its first page is asked before or after a compare. Each `ahead` compare's commits are added to the list. Only a rewritten main reads the list again at a new head. Only the page's other reads that begin after the compare move to the new head.
   - **The locked "push during a first open" case:** every commit-list page still asks `sha=e88db7f8…`. It now adds that the list plus the compares' commits must equal `git rev-list 131984fa`'s. It also says these assertions follow from AC4 for any order of the desk's and the page's calls: the first page can come before minute 10, between the moves, or after either compare.
   - **The second case:** it now says the list plus the one compare's commits must equal `git rev-list ede68a51`'s.
   - **Before locking:** a new sentence says the Check author must show that both cases hold for any call order, or stop back to the Definer. The cases cover the page's first call before or after minute 10, and the compare before or after the list's first page.
2. **N1: the kept date wins.** Words' "A file's adding commit" now names the exception: when the kept adding commit and the oldest commit from the new head differ, the kept one wins. It points to AC4, Known limits and the new open question 6.
3. **N2: the 300-file push case has a named start.**
   - It now starts from a kept store at 818df643 (1,862 commits and 1,995 files before 131984fa) and moves the head to 131984fa. It asserts one tree read, and adding commits equal to a first open's at 131984fa.
   - 818df643 is added to the adding-commit range check the Check author runs before locking.
   - I checked it with git: all 2,794 files in both trees have the same oldest commit, with 0 differing. That result is added to the Facts entry "Oldest commits across the locked ranges".
4. **N3 (optional, one clause): later opens compare heads in turn too.** AC4's "When the head has moved" bullet now says: when the poll has found more than one new head before the compare is made (for example, while the page's reads wait at the floor), each new head is compared with the one before it, in the order found. Known limits needed no entry for this.

The draft note at the top now describes draft 5 and points to round 4 and the second stop card. The brief for the surface owner now says "draft 5".

## What the owner's freeze approves, in plain words
**Readings of S-020 and S-023**
1. "The commit that added each record file" covers every record file on a project's page. Each file's history is read on main with no path limit, which is wider than today's build but not wider than S-020.
2. A record file's history read counts 1 request, not 2. The rare second page counts as one more part.
3. The page's list counts as one place, so "Checking <project>…" is drawn once.
4. The project's can't-read state is kept for reads GitHub refuses, and for the commit list, a branches page, a compare or the tree failing three cycles running. When one file's history fails three times, only that file shows "time not recorded".
5. The cap of 6 blob calls per read cycle stays.
6. A first open of Service-Desk is re-sized at about 4,150 requests, 260 calls and 40 minutes. That is inside the 3,500 to 5,200 range the owner already accepted, but above the old estimate of 210 calls and 35 minutes.
7. After a first open, the page reads only what changed: the desk's conditional head check, then one compare, made only when the head has moved.
8. "Loads earlier events in pages" refers to what the page draws, not what it reads.
9. Service-Desk's first open fits in the hour today, with about 175 record files to spare (about one and a half to two weeks of work). After that it waits across the key's hourly reset and still shows that it is being read.
10. "Read successfully" for the live label and the Late banner means the desk's own read of the project, not the page's list.
11. S-023's "that project's read is not finished" likewise means the desk's own read.

**Open questions for the owner**
1. On Service-Desk, 6 or 7 Chief of Staff sessions have a start and no end and are not placed in the project, so the page says "no AI session here". Confirm, or show them on the page of the repository that holds their lines.
2. With every part read, a plan, no status-file phase and no event in a phase, the pill names the plan's first phase. Confirm, or have it say "No phases yet".
3. On a new device, Service-Desk's page shows only "Checking Service-Desk…" for about 40 minutes. Within one to two weeks of work it will take longer than an hour, waiting for the key's reset. Every later open on that device draws at once. Confirm, or ask for a cheaper read, which needs an experiment and a new spec.
4. Two drawings are removed: the list's second "Checking" line, and At work now's "Checking" while the page's line already says it. Confirm, or keep either one.
5. Build waits for experiment E3 (whether the branches query uses the REST hour), and E3's third or fourth outcome stops the work. Confirm.
6. (New) After a push, a device keeps the date it already has for a record file. In a rare case, where a later merge takes another branch's copy of a file main already held, a device opening the page for the first time could date that file differently. No such file is in the ranges the checks use. Confirm, or ask that every device date it the same way, which costs a history read for every changed file after each push.

The freeze card should also say that the Check author proves the two push cases for any call order before locking, and stops back to the Definer if they can't.
