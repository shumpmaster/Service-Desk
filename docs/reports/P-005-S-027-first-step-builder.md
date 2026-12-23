**S-027 first step: built and committed, not yet proven on GitHub, Cloudflare or an iPhone.** No frozen line or locked test blocked it.

Branch `build/builder/S-027-first-step`, worktree `/tmp/claude-0/s/833008158648/scratchpad/bu27`, base d66cbb07:
- `cd770eaf`: the maker, the address `/api/ready`, the headerField fix and their tests.
- `64328cae`: the trial page.

surface_guard is OK. eb38e84d and 09bdde89 are not in the history. No new dependency. `src/node_modules` is left untracked.

## Went wrong or unproven, first
1. **I filled the shared disk.** At about 00:34 UTC on 23 December it reached 0 MB free, because my parallel locked-test runs left large folders in `/tmp`.
   - Another session, probably the Check author's (`ca27`), was working then. **Anything it ran around 00:31–00:35 may have failed for lack of space and should be rerun.**
   - I broke the 500 MB limit: one run's scratch alone reached 1.3 GB. 4.8 GB is free again.
   - I removed 111 folders from `/tmp`, matched to my runs by creation time, last write and count. I left `/tmp/s018-d3-2NWgxT` and `/tmp/s018-ac40-scratch-guOlde`, made just after I stopped my runs, so I couldn't show they were mine.
2. **Not provable from here:**
   - A real release, GitHub's real redirect, the workflow on GitHub's machines, Cloudflare's real processor time, and an iPhone.
   - Whether GitHub returns the file's label unchanged. The label carries the run and time. If it doesn't, the page shows "No" under Matched.
   - Reading pull requests with the job's own token. GitHub refused my dummy token here, so I built the pull request files from plain reads. The job has no `checks: read` (J3 allows only contents and pull requests). The code is written to tolerate GitHub withholding check results, but that is untested for real.
   - A real rate limit on the stop record. That is tested only with made-up answers.
3. **The stop record doesn't exist yet.** The live keyless read gave 404 at both addresses, so the job would stop, red, with "Nothing was made: the stop record could not be read…". It must be on main before the job first runs.

## What works
**The maker against the desk's own read: 0 different in all three projects.** The desk's read ran against a stand-in for GitHub built from the same clones and pull requests. The same input gave the same bytes twice.

| Project | Events | First part | Second part | Time to make |
|---|---|---|---|---|
| Service-Desk | 6,711 | 603 KB | 5.1 MB | 6–11 s |
| Model-Lab | 2,116 | 208 KB | 1.7 MB | 0.9–1.5 s |
| Personal-Org | 1,717 | 142 KB | 1.4 MB | 1.0–1.3 s |

**The address, in the local Cloudflare runtime with a stand-in redirect:**
- All six files came through with their SHA-256 matching.
- With no sign-in it answers 403, and GitHub is not asked.
- The desk's key never reached the file store.
- Processor time for the whole local runtime was about 4 ms a call for the first part and 9 ms for the second. This is only a hint of Cloudflare's own figure.

**The trial page, in Chrome at iPhone width** (4G speed, processor slowed 4 times, stand-in GitHub):
- It fits one screen, and kept nothing in local storage, session storage or IndexedDB.
- Today's count took 17.0 s, with a first number at 10.7 s.
- Service-Desk's parts took 1.2 s and 5.3 s. These are not iPhone figures.
- Picture: `/tmp/claude-0/s/833008158648/scratchpad/first-step/trial-page.png`

**Tests:**
- **Desk tests:** 2,280 passed, 0 failed, 4 skipped. Three of the skipped are the per-project comparisons above, which I ran separately; all three passed.
- **S-009 and S-018 to S-024 runners, without the clones:** many fail, and the same tests fail on the untouched base.
- **S-025's runner with the clones:** I never got one clean full run, because I deleted its scratch folder midway. The 67 failures it had logged also fail on the base. The messages I read mostly name parts not built yet.
- **S-025's own files, rerun separately:** 42 pass and 1 fails. It waits for experiment E3 and also fails on the base.

The build check passes: the page follows the site's script and style rules, and the `src/public/lib` copies are in step.

## Not in my lane: the workflow and stop record
Both are text in `/tmp/claude-0/s/833008158648/scratchpad/first-step/`: `desk-ready-list.yml` and `desk-ready-list.json`. I ran the main shell steps against a stand-in `gh`, including a run that dies between the two files, clearing old sets, withdrawal and bad names.
- `DESK_COMMIT` is 40 zeros. Set it to this pull request's merge commit.
- Personal-Org's copy must drop the `schedule` block.
- The job skips a commit whose set is already up. It keeps the newest three sets of each of the two newest versions.

## What the owner does
1. Merge this pull request and approve the preview deploy.
2. Merge the stop record on Service-Desk.
3. Merge the job's pull request in each project. Each merge should start the first run; if not, run `desk-ready-list` by hand under Actions. Wait for all three to go green.
4. On the iPhone, open a **private Safari tab**, sign in to the preview and go to `/ready-trial`. Keep the page open until it says "Done", then take a screenshot. A private tab matters because otherwise the desk's code may already be on the phone; the page says if it was.
5. For processor time: Cloudflare, Workers & Pages, the preview project, Functions Metrics, the CPU time chart ([Cloudflare's docs](https://developers.cloudflare.com/pages/functions/metrics/)). It covers every request to the preview, so read it right after the trial.

## The plan, and points for the Reviewer
- **One gap in the plan:** a step can turn from Running to Stalled just by time passing, so a ready-made list goes stale without any new record. The first part now carries those moments and the phone applies them. Service-Desk had one. This added a small optional input to `src/lib/recordevents.js`.
- **Version test:** it catches only changes that its fixed records exercise.
- **Trial page on production:** its files would ship with a production deploy, but there it only says it works on the preview.
- **Stop record fallback:** if GitHub's API is limited, the job reads the plain file address, which may be a few minutes old.
- **Seen by accident:** a process listing showed me a fragment of the Check author's unfinished S-027 tests. I didn't use it.
