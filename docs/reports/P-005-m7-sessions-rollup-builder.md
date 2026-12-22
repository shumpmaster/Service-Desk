Sessions, handovers and roll-up: `build/builder/S-020-sessions-rollup` at **9bc2d46d**, one commit on c0c964e4, worktree /tmp/claude-0/s/833008158648/scratchpad/b14. The surface guard passes. It is not pushed.

**This turns one locked check red, so it needs your decision before joining.** It is AC47 in `/tmp/claude-0/s/833008158648/scratchpad/b14/tests/acceptance/S-018/d2-ac47-numbers.test.mjs`. The check reads a host row's number first, then its rolled events' numbers, and wants them always rising. A merge comes after the commits it brought, so they can never rise. The numbers still run by time with no gaps, as AC47's own words ask ("an event by its time"). I see no way to meet the check, the frozen words and the roll-up together, and I did not touch the check.

**1. Changed**
- **Sessions:** an ended session is placed by its own commits' files, now including the commit that added each record file. It is marked reconstructed, with those commits as its support. A session whose own line names its project is placed by that. No new read.
- **A cause the audit did not name:** the page dropped any session line holding a key the model added later (`project`, `name`). For ended sessions those lines are now read; the Team screen is unchanged.
- **Handovers:** each shows as the full card in the list. One that no session's lines name still shows where its path names the item. The sessions sheet and "last there" now fill; "Handover needed" shows with its reason, though I found no real record that raises it.
- **Commits:** a pull request's commits roll into its merge, and a `build/` branch's commits into the merge that handed them back.
  - The line reads "20 changes · Show". Show brings the rows back in place, 20 at a time.
  - The choice holds across redraws and reload, and each rolled row opens its own sheet.
  - Rolled commits keep their own number, address and map station; the bell counts them in their step.

**2. Why**

| Whole history, my harness | Service-Desk (origin/main) | Model-Lab (32f1010) |
|---|---|---|
| Sessions placed | 64 of 84; the live page shows 63 | 11 of 18 |
| Handovers drawn | 97 of 118 | 26 of 39 |
| Commits rolled up | 2,987 of 3,706 | 1,378 of 1,382 |

- Service-Desk's 64 are 55 placed by commits and 9 by their own record. Of the 21 not on the live page, 8 are still open and 13 have no commit known to have added a work-item file. All 7 of Model-Lab's are open.
- Handovers not drawn: no placed session, and no path naming an item.
- Service-Desk's list goes from about 6,480 rows to 3,638.
- Personal-Org-Operating-Model has no session files or handovers.

**3. Verified**
- **Desk suite:** 2,213 passed, 0 failed, run in one process group. I updated three existing tests that expected the old roll-up line or counts.
- **New tests:** 7, in `/tmp/claude-0/s/833008158648/scratchpad/b14/tests/desk/s020-rolled-sessions.test.mjs`. Undoing the session, session-line, roll-up or page change makes some of them fail.
- **Locked files:** 28, by name against the base. 9 were red before and 10 are red now; the only new one is AC47 above.
- **Browser:** real Service-Desk records at 360, 414 and 1280, light and dark, on the final code. Nothing overflowed or was cut off. I viewed screenshots from the run just before the last small text changes, not the final ones. The bell was checked by tests, not in this run.
- **Speed and memory, Service-Desk (3,706 commits, not the brief's 5,900), on a busy machine:**

| | Before | After |
|---|---|---|
| Read | 5.6 to 6.7 s | 4.0 to 5.7 s |
| First model | 96 to 124 ms | 142 to 199 ms |
| First draw | 95 to 100 ms | 126 to 157 ms |
| Redraw, median | 8.3 to 9.6 ms | 7.9 to 8.3 ms |
| List memory | 4.1 MB | 5.6 MB |

  The first model and draw look slower. Machine load may explain part of it; I did not re-measure on a quiet machine.

**4. Undone**
- **A spec's revision into its review:** reviews name the draft only in free prose, so nothing fixed states the link.
- **Check runs into their pull request:** checks do not reach the live list, and the owner put them in the item after M7.
- **719 Service-Desk commits keep their rows:** most were made directly on main; the rest came in by merges that name neither a pull request nor a build branch.

**5. Needed outside my lane**
- The Check author's correction to the AC47 check, or a ruling that rolled events are numbered another way.

**6. Open questions**
1. **Open sessions:** AC51 would place them and AC49 would name them at work, but S-025 AC8's locked check allows none on Service-Desk at 131984fa, because several look stale. I left them unplaced, so a session that really is running is not named either. What should mark an open session as stale?
2. **Item-branch merges:** should commits brought in by a merge such as `Merge item/Q-…`, which names no pull request, roll into that merge? The frozen words do not say, so they stay as rows.
