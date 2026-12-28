Verdict: PASS

Outcome: S-036 with S-037, at 7d6d9c89392b018d40e8b4f071f434664d44d943, does what the two plans ask on everything I could check without a browser. I found no must-fix point. I found six smaller ones; the first is a gap against AC5's words. This passes the code only. It isn't ready to merge until the points under "Before merging" are done.

**Reviewed:** the diff from 877c4947 to 7d6d9c89, against the frozen S-036, the part of S-037 that L-0234 keeps, and L-0241 to L-0247 and L-0255. I also read the four reports and the real counting run.

## Must-fix
None.

## The new mend (7d6d9c89), read with extra care
It holds. I ran the real scheduler and page code in memory, with ten renamed pull requests over several of GitHub's pages. I looked at the page between the pages of the read.

| Case | What the page showed |
|---|---|
| A push, all pages answer | Grey from the first page to the last, then everything at once. One grey spell, and never confirmed while a page was missing. |
| A push, the second page refused | Grey, then the push and its merge show. The renames held back are missing, and the page's "can't read the pull requests since" state is set. |
| Main still, the daily read, the second page refused | Not greyed. The old titles stay, and the same "can't read" state is set. |

- The time the list is known to moves on only when the last page is in. A read that is cut short, begun again or closed with the app loses nothing.
- In a new opening, a list from the job stays unconfirmed until the last page is in (read in the code, not run).
- **One small window remains.** When main stands still, the page isn't greyed and says nothing between the first page and the next. That is normally one request long. It lasts longer if the phone is put away just then. See point 2.

## Not blocking, most serious first
1. **An old "Checks passed" can come back on a pull request closed without merging** (src/lib/tl-checks.js, `tipIn` and `placeChecks`).
   - **Scenario:** commit A passes and the small file says so. Commit B is pushed, and the line goes, as it should. The owner closes the pull request unmerged. Its step now has no commit link, so the page can't tell that B is newer. "Checks passed", about A, shows again.
   - I reproduced this with the real reader. AC5 says "If the pull request has a newer commit than the one the line is about, its line goes."
   - **How long:** until the next small file, about an hour in the public projects. In the private project it lasts until the next push or failed check of main, which can be days. The line does carry the time it was read.
   - A merged pull request has a narrower form of this: its last commit was made before the file but pushed after it. The merge itself soon brings a new file.
   - **Mend:** keep the last known newest commit when a pull request leaves the open list, or show no line where the newest commit isn't known. I'd do this before S-038.
2. **The small window above:** while the first pages hold a real change, let the page count as not current. It would still be one grey spell.
3. **A second review that ends in the same bare verdict line is dropped** (src/lib/reviewrounds.js, `roundsSince`).
   - **Scenario:** two different reviews in one folder each end with the pass line and nothing after it. Only text from the verdict line on is compared, so the second counts as a copy and gets no step. I reproduced it.
   - No file on the three projects' main since 6 December is affected. Older ones in the operating model have that form. Comparing the whole file mends it.
4. **If making the list fails, the small file isn't made either** (.github/workflows/desk-ready-list.yml). The reverse is handled. Phones keep the old file with its time, so nothing false is shown, but one list fault also stops the checks and deploys.
5. **A run started by hand to delete withdrawn sets can be pushed out of the queue.** An hourly or failed-check start can take its place, which is likelier now. Phones still obey the stop record, so the harm is only that the files stay on the release. The operating notes should say to check that the run finished.
6. **A read stops after about 2,000 changed pull requests and then counts as complete** (`PULLS_FAR`). That isn't realistic today.

## Your six points
1. **The server's new way out: good.**
   - Sign-in is checked before anything else. Only the desk's own projects are answered, and the portfolio is refused.
   - It passes on only a file GitHub records as put up by the job's account, unread, with GitHub's fingerprint. The key doesn't follow the redirect.
   - I found no private project's words in the code, tests or the counting run's output, which holds counts only.
   - The weekly check does print the private project's file names and words. The operating notes already say never to file that in a public project.
2. **The budgets.**
   - **GitHub:** the real run got through with nothing refused, nothing halved and none left out. If the requests run out, the file says how many pull requests are left. If main or the deploys can't be read, no file is made.
   - **Cloudflare:** AC8 is met as it is worded, "counted as #631 was": 8,831, so 1,169 stay free. I took the Builder's figures and didn't count again.
   - Flipping between three projects' pages all day leaves 949. I judge that no breach, because it is a harsher day than the plan's own count. The pull request's text must say it plainly, along with the Builder's remark that main is already near 8,975 when counted that way.
3. **Nothing unread looks passed,** but for point 1. A check still running gives no line. A failed run on main never reads as passed. A deploy that waits isn't in the file. With no file held, the key says checks and deploys couldn't be read.
4. **The join with S-039: good.** One push greys once, on both kinds of project, and nothing new greys nothing.
5. **The packed list: good.** One cut or damaged at GitHub won't open, so the plain one is asked for. One damaged on the way, or naming another version or commit, is refused. A packed list never stands without its plain one.
6. **The workflow: good.** The job that runs code can only read. The job that can write checks out nothing and runs no project code. Clearing touches only names of its own forms, keeps three sets and two small files for each of the two newest versions, and removes withdrawn sets only by hand.

**My four earlier must-fix points** (leaving a page, a still main, going back a version, the portfolio's page) are mended in the code. The locked check for the first three passes.

## What I ran
- **On 7d6d9c89, all passing:**
  - S-036's eight desk files, and the desk's files for the packed list and the weekly check.
  - Locked S-036 leave and file.
  - Locked S-037 server, maker and weekly.
  - Locked S-033 job.
- **On 938e2f2b only, all passing:** locked S-036 checks, list, job, bell, sessions, words, weekly and home. I didn't repeat them after the mend.
- **On 938e2f2b, one red:** the build test inside tests/desk/j7-config.test.mjs. The joining tool wasn't installed in my copy. The build check passes on 7d6d9c89 with the Builder's installed tool.
- **Guards:** the locked-plan check passes. The surface guard passes, read as an `orch/` branch.
- **Slow runs:** on the busy machine, locked S-036 leave and file were stopped by my own time limit at first. Both passed later with a longer one.

## Before merging
- No browser file and no timing has run on this code: S-036 look and standin, S-037 page, the older browser files, and AC8's one timing.
- `DESK_COMMIT` must move to a commit that holds the new code. Until then no version 2 list or small file is made. All three projects' lists must stand before the desk is deployed.
- The scope check needs your ledger entry.
- I didn't run S-036 real, S-034, the older locked files or the whole desk suite.
- I haven't seen the pull request's text. It must open with "What this means for you".
- OPERATING_MODEL_v2.5.1.md isn't in Service-Desk, so I couldn't read its §12 there. I used your six points and the plans.

## Open question
Shall point 1 be mended now, while the browser runs are still to come, or go on the list for S-038? I'd do it now, with a test of a pull request closed after a newer commit.

I changed no project file. I made two scratch copies of the code and removed both. Nothing here came from memory notes.

