Verdict: FAIL
Outcome: Both earlier must-fixes are mended, and the small file is the right way. But the plan doesn't say where its steps stand or what each part of the page does with them. By today's code, failed checks of main and deploys would fall outside the phases, miss the map, and could all ring the bell as new. One short table mends most of it.

Base: scratch/df36/. Line numbers are specs/S-036.md's unless named.

## The two earlier must-fixes

1. **A phone that already holds a list: mended.** The small file reaches it, each file has its own run number, and S-027 AC4 stands.
2. **The queue: mended.** A start that goes no further gets a queue of its own (:82), a fork's run and a pull request's don't count (:80), and J2 tests both.

## Must fix

**1. Steps without a number have no stated place.** The plan says only that they carry none (:77, :136). It compares them with sessions' starts, but the code gives those a special rule that these wouldn't get.

| Part | What today's code does, or what is unsaid |
| --- | --- |
| **The list** | A row with no number goes to the project's own level, after all the phases (src/lib/tl-page.js:230). Rows there are sorted by number first, then by time (:296) |
| **The map** | It leaves out a row with no number (src/lib/tl-map.js:248-249). A failed check of main or a deploy would have no mark |
| **The bell** | Unsaid. When the first file lands, up to about 870 old steps could count as new. The same goes for each phone that gets it later |
| **The counts** on phases, milestones and "n events" | Unsaid whether these steps are in them. If they are, the counts move each time a file lands |
| **The filter** | Unsaid which kind they belong to |
| **Sheet and jumps** | Unsaid whether each has an address that outlives the file, and what an address says when no file is held |
| **S-035's cards** | A pull request's checks are folded into its row, so they are in its card. A failed check of main or a deploy names a commit. By S-035's rule 4 it would join that pull request's card where the commit is its merge. Say whether that is meant, and what happens when such a row lands between two rows of another card |

*Mend:* one table with a rule for each. For the list, I suggest its own time among the steps of the merge it ran on, as sessions are placed. For the bell, nothing older than the first file a phone receives counts as new.

**2. "Needs you" and the timeline could say different things about a deploy.**
- What waits on the owner is read live from GitHub. The small file can be an hour old, or older.
- So a deploy the owner has just approved could still say that it waits. AC5 gives no word for a waiting deploy; it is only an awkward case in J4.
- *Mend:* say that a deploy is amber, or "waiting on you", only while the live list has it. The file alone never says so.

**3. The grey isn't settled now that it ends in two steps.**
- This plan says the new steps join "with the end of the grey" (:77). S-037 says they "wait for none of this" (its :64), and its grey ends twice.
- *Mend:* say in both plans what a check looks like on a step that is still grey, and at which draw it comes.

**4. A wrong small file can't be taken back.**
- The stop record withdraws a set by its commit (S-027 AC9). The small file is no part of a set, and "the last ones held stay" (:78).
- *Mend:* let the stop record name a run of the small file, or say that stopping a project also clears what phones hold of it.

## Is there room enough in the daily requests?

- **Within the limit, but thin.** 8,525 is the count for the worst day before this plan. With 9,400 the room is 600, and all these figures are sums. S-037's extra request for each new opening, and home's daily fetch, aren't in it.
- **Asking less often does as well.** Ask on opening, on coming back to the page, about 10 minutes after main has moved, and otherwise once an hour.
  - The 10 minutes matter: a check on main ends about 5 minutes after the push, so asking at the push alone would miss it.
  - The hour catches the job's hourly look.
  - By December's 470 merges that is about 60 requests a day for each page, not 144, and a failure shows as soon as today's plan has it.
- I'd take that way. Also add this plan's and S-037's other new requests to the sum.

## Old, or not readable

- **Old:** each pull request's line gives the time it was read, and the key gives it for all. Good. Say the same for a deploy and for a failed check of main.
- **Can't be read, none held:** only the key says so. That is enough if the pull request's own sheet says it too, so that a missing line isn't taken for "nothing failed".

## The questions and the smaller promises

- **Question 1:** true and complete.
- **Question 2:** true, plain and well split. The freshness is told honestly, the private project's too.
- **The smaller promises:** short enough. "Checks and deploys carry no number" says little by itself. Add where they stand, once must-fix 1 is settled.
- **The steps at the end:** clear and complete for both plans together.

## Can wait

1. **A locked test** wants every event's row to carry a number (tests/acceptance/S-018/d2-j3-screens.test.mjs:69). Say that its samples hold none of the new steps, or name it as changing.
2. **40 requests a run** must cover the last commit of 783 pull requests, now every hour. First step 1 tries it. Say that settled ones needn't be read again.
3. **:200** lacks a full stop after "gives none".

**Not checked:** the counts, the three linked runs, the file's sizes, the 8,525 itself, and the locked tests named.

**D-050 flag:** I asked for a small file in round 3, and didn't say then that its steps would need a place. I also passed S-027 and S-028, whose words points 2 and 4 rest on.
