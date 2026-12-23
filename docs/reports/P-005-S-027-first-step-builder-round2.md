**The first step now uses the locked tests' names, and the trial page has the Design reviewer's five points.** s027-server is all green. s027-job has one red test beyond the two you expected. I stopped on it because it asks for more than the frozen spec does.

Branch `build/builder/S-027-first-step`, in `/tmp/claude-0/s/833008158648/scratchpad/bu27`, not rebased:
- `b3e7a3cd`: merge of build/check-author/S-027
- `3468d476`: the maker, the address and the label
- `2bf35692`: the trial page

## Needs you
1. **A locked test goes beyond the spec.** It is s027-job, "the second part: every current record's text…".
   - It wants the texts of `questions/*`, `status/*.toml`, hold cards and merge cards in the second part.
   - J2 says the second part holds "everything else a kept read holds, in that form". A kept read holds none of those files (`pageFileClass`, `src/lib/scheduler.js:61`). J2 also says nothing that waits on the owner is ever taken from the set.
   - In a scratch copy with the test narrowed to the files a kept read holds, the whole test passed. The Check author needs to narrow it, or the spec needs to change.
2. **The weekly comparison can report false differences.** `--against` works on a set compared straight away. But Git and GitHub give only today's branches and pull requests. If any moved after a set was made, a true set reads as "different", and by AC9 that would withdraw good sets. The command prints where the two differ, so a person can tell. The rule needs settling before the weekly check is used.
3. **surface_guard fails on `d66cbb07..HEAD`.** It lists only the Check author's two commits, which came in with the merge you asked for. On `build/check-author/S-027..HEAD` it is OK. Merge the Check author's branch into the pull request's branch first, or CI may stop on this.

## Results
| Check | Result |
|---|---|
| s027-server | 8 of 8 pass |
| s027-job | 5 pass, 2 fail, 1 skipped without the clones |
| Its two failures | the workflow isn't on main; the test in point 1 |
| The skipped test, run with the clones | fails, as you expected: Model-Lab has no workflow on main |
| Workflow check on `first-step/desk-ready-list.yml`, in a scratch copy | passes; the private project's version, with no schedule, passes too |
| All desk tests | 2,281 pass, 0 fail, 4 skipped |
| Maker against the desk's own read | 0 different: Service-Desk 6,709 events, Model-Lab 2,116, Personal-Org 1,717 |

I did not rerun S-009 or S-018 to S-025 after this change, or the other S-027 files. Real GitHub, Cloudflare and iPhone behaviour is still unproven, as in my last report.

## What changed in the maker, address and job
- **Maker:** it has the command line in the README. My `stop` and `pulls` subcommands stay because the job needs them; `make` is gone. `--against` ends with 0 for the same, 1 for different and 2 if it could not compare. It needs no stop record.
- **Files:** only `made_at` and `run` now depend on when a set was made. The list stands as at its commit's own time, and the phone applies what time alone changes.
- **Version:** still 1, with new fingerprints in `versions.json`, because no set has been released yet.
- **Pull requests:** `--pulls` also takes GitHub's plain list, but only of open ones. It refuses a list with closed ones, and warns that merged and closed ones are missing. The job and the weekly check should use the file `pulls` writes.
- **Job text:** it has the new command and the label `<run id> <RFC 3339>`. I ran its main shell steps against a stand-in `gh`. `DESK_COMMIT` is still 40 zeros.
- **Stop record:** Service-Desk's main still had none when I checked at about 01:44 UTC, so the job would stop, red. Your branch at 6b48cc5a holds one.

## Trial page
I checked these in Chrome at 360 and 390 px. Every state fits one screen.
- **Running:** it uses the words you gave.
- **Page left or phone locked:** that message replaces "Done" and says to run it again in a new private tab.
- **Signed out:** it says so at once, stops, and names the projects still unread.
- **Server failing:** it says so at once with the unread projects, then tries for 75 seconds before ending. The desk's own next try is a minute later, so a short blip can recover.
- **Figures:** they stay whole at 360 px, tried with long ones such as "Yes, 12.3 s".
- **Plain words:** "Can't be checked", "GitHub said no" and "GitHub says wait". "None needed" is now "None".
- **After a server blip:** the portfolio can stay unread, because the desk reads it only every 5 minutes. The page then says so in red, and the trial is best run again.

## Files changed since 6b48cc5a
- **Mine:**
  - `src/lib/ready.js` and its copy `src/public/lib/ready.js`
  - `src/lib/readyserve.js`
  - `src/tools/ready-list.mjs`
  - `src/public/ready-trial.js` and `src/public/ready-trial.css`
  - `tests/desk/s027-ready-list.test.mjs` and `tests/desk/s027-ready-address.test.mjs`
  - `tests/desk/fixtures/ready-list/versions.json`
- **From the merge, unchanged by me:** `tests/acceptance/S-027/**` and `tests/acceptance/S-018/d3-j9-device-log.test.mjs`
- **Outside the repository:** `/tmp/claude-0/s/833008158648/scratchpad/first-step/desk-ready-list.yml`, and `trial-page.png` there, taken just before the last small wording change.

Scratch stayed around 30 MB in my own folder and is deleted; 4.5 GB of disk is free.

The Check author's note, that a set can be newer than the phone's last check of main, is not handled here. It is for the later build.
