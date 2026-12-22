**Builder return, round 2: the live desk's gaps**

`build/builder/S-020-live-gaps`, `5f1b356a..ad1b4602`: three commits, worktree clean, nothing pushed or merged. The Reviewer's and Design's blocking findings are fixed, and your two extra points are done.

## 1. What changed
- **`eb5417f7`, merged pull requests** (`pullcommits.js`, `scheduler.js`, `timeline.js`): one that leaves GitHub's open list is now settled from main's own commits, in v2.5 and v3 alike.
- **`04f9c46a`, the key** (`tl-page.js`, `timeline.css`, `timeline.js`):
  - The seven GitHub kinds hold one row from 360 to 414 px, no name cut. Names are 11 px, a size the desk already uses.
  - It sits after At work now, above Ahead, in the list's column.
  - The Words sheet opened from it closes back to the project's page.
- **`ad1b4602`, checks** (`tl-sheets.js`): "The desk does not read its checks, so they are not shown here. They are one tap away on GitHub." It shows for any pull request not in the open list, so ordinary merged ones say it too. An open one still says "not read yet". One expectation in `s020-sheets.test.mjs` changed with it.

## 2. How each kept entry now ends

| What happened | What it shows |
|---|---|
| Merged, squashed, or named by two merges | Merged, one row, marked reconstructed, keeping the title and opening time already read |
| Merge commit names no number | Merged, matched by its head commit |
| Closed, main unmoved | "closed", once the next poll confirms main stood still |
| Reopened | "open" again |
| Left the list as main moved, nothing held says it merged | As last read until every read is in, then "not recorded" |
| v3, closed while the desk was shut | "closed", if the kept list held it as open |

- **A rebase merge that names no number** can't be told from a close, so it reads "not recorded". In v3 the full pull request read corrects it.
- **In v3**, the real row replaces the rebuilt one once it is read.

## 3. A missing card's full cost
Live path, home only, made-up three-commit repository, polls excluded:

| | At `4680532f` | Now |
|---|---|---|
| First open | 3 | 7: plus one history, one earlier version, the commit list, the branches |
| A push | 1 | 4: plus one compare, one branches, one history |
| Next opening | 0 | 2: one history, one version |

- **The commit list is the large part.** It is one request per 100 commits: by my clones about 49 for Service-Desk, 16 for Model-Lab and 12 for the operating model. It is read once per device and then kept.
- **Limits:** the list waits at the request floor. The history and versions are inside the cycle's six calls.
- **Each further rewrite** of the status file while the card is missing adds one version.
- **No card missing:** no added requests.

## 4. Verified
- **Desk suite, once on the final head:** 2,083 tests, 2,082 pass, 0 fail, 1 skipped.
- **The 13 locked files it can reach:** the same 8 failures as at `4680532f`, by name and message.
- **New tests:** v2.5 and v3 for each way above, doubling included, plus the key's return and the checks' words. Undoing each part of the first commit failed its tests. I did not do that for the key or the checks' words.
- **Key measured in a browser:** one row for the seven at 360, 375, 390 and 414. At 360 it ends at 333 of 344 px. I looked at the final layout at 360, light only, in a small test page rather than the full desk.
- **`surface_guard` and `v3_checks` scope:** OK.

**Not run:** the S-025 files.

## 5. Joining the trial copy
Against `j1` (`4251487d`), only `tl-sheets.js` conflicts, in three places. I read these but did not run the join:
- **Words list:** keep both sides' words.
- **`pageExtras` comment:** keep theirs, adding "false where the desk never reads them".
- **`pullChecks`:** keep my line and their `holdPage` line.

`build/builder/S-020-kind-marks` conflicts in five files: `events.js`, `recordevents.js`, `tl-page.js`, `tl-sheets.js` and `timeline.js`. I only listed those.

## 6. Open questions
None new. The key's place is still the owner's to move. I used nothing from memory.
