Verdict: PASS
Outcome: On the live desk, what waits in the portfolio is dated and listed, a waiting deploy is listed or honestly "Can't read", and nothing a caller sends widens the read; one brief false "Can't read since" and some smaller gaps remain, none blocking.

**Which commit this covers.** This verdict is for ec80a437 only. While I worked, build/builder/S-020-portfolio-waits moved to 12d4d7ed ("A card or question whose history GitHub does not give says 'Can't read'"). That commit changes scheduler.js, tl-waiting.js, records.js and timeline.js, and I have not reviewed it. From its diff alone, it does not touch finding 1.

## What I ran
All of this was in detached worktrees of my own, now removed. No shared ref was moved.

- **New and touched tests:** s020-portfolio-waits, j23-portfolio and s020-actions-live: 42 pass, 0 fail. ac87-portfolio-6b: 20 pass, 0 fail.
- **Locked files:** six files, run at head and at d7609b17 with the S-020, S-023 and S-024 hooks and redirects.
  - The files: S-020 j4-waiting, j6-actions, ac57-card and d2 home; S-023 d2 home and ac14a.
  - Both sides give 49 pass, 3 fail, with the same names and the same messages: J4 nine kinds, AC20 and AC24.
  - I did not run the other locked files or the same six at b88bb223.
- **Guards:** `surface_guard` is OK from both d7609b17 and b88bb223, with merges skipped (I read those by hand). `v3_checks scope` is OK from both. The build passes, with the public copies in step.
- **Reverting or widening the code:** 11 changes, one at a time. Nine made tests fail and two did not (finding 2). My "key by path only" change broke the key's form, so it proves little on its own. The builder's test that a changed card costs one new history read covers that case.
- **Probes of my own:** through `createDesk`, `deskWorld` and the real `handle`.
- **Not run, as told:** the whole desk suite and the S-025 files.

## Evidence by item
1. **Server surface: holds.**
   - `PORTFOLIO_HISTORY_RE` (src/lib/github.js) takes only a `.md` file directly in queue/ or questions/. It refuses `_` files, queue/README.md, subfolders, a leading slash, `?ref=` and a trailing newline.
   - The path is URL-encoded. The repository and branch come from the configuration: `queue/a&sha=dev.md` still asked for `sha=main` in the portfolio.
   - Each history counts 2 of the call's 25, repeats are merged, and other keys still get 400 with no GitHub call. The worst case stays under S-020:553's 30.
   - No new permission, dependency or secret path.
2. **Listing and dates: hold.** A card and a question show on home and in Needs you, dated by the oldest commit in the file's history. Templates, answered questions and the idea log are never asked for.
3. **Cost with nothing waiting: unchanged.** The first read is 1 branch, 1 tree and 1 blob; a later one is 1 branch; no history key is sent. One card and one question add 2 history requests, once.
4. **"Can't read since": holds, but for finding 1.** It recovers at the next good read and keeps the last whole read's steps. A rate limit on histories also recovers.
5. **Waiting deploy: holds.**
   - It is listed, due at its review request, and leaves once approved.
   - Over 60 simulated minutes with GitHub refusing, there is one deployments request a minute, the same as before this branch.
   - With only another run's deployment on the commit, the list is re-read every 5 minutes (12 an hour, where it was 0). That is bounded, does not loop, and happens only while a waiting run cannot be dated.
   - I did not measure S-025's figures; the later whole run must confirm them.
6. **History by version: holds.** The key is path plus blob, and entries are looked up only through the current tree.
7. **Changed older tests: neutral.**
   - j23-portfolio drops `history` from the refused keys, which S-020:553 requires. It now pins the exact path asked for, and the new function test covers refused paths.
   - ac87 allows `history` as an optional key and nothing else.
8. **Merge resolutions: correct.** ec80a437 joins the plain titles with the holds-up arguments. 71b9f92b had no conflict.

## Findings, all non-blocking
1. **A false "Can't read since" from an old failure** (src/lib/scheduler.js, `pf.historyFailedAt` and `desk.portfolio()`).
   - The time is cleared only by a later history answer, not when the failing file leaves the portfolio.
   - Reproduced: a question's history fails, the question is removed, and the portfolio reads fine. A new question then arrives. While its first read is under way, home says "Can't read" with the old failure's time, though nothing now needed has failed.
   - It normally lasts only for that call. It lasted a full 5-minute round when 25 new cards filled the call.
   - It clears itself and hides no step already listed. It does break "only for a read that failed", so I recommend fixing it: clear the time when no waiting file lacks its history, or keep failures by file version as the deploys do.
   - By reading only, `d.failed` for deploys has a milder form: an old failure on the same commit can colour a new attempt until its first answer.
2. **Two lines no test guards.** Removing `|| pf.checking` (src/public/timeline.js), or the `d.failed.delete(k)` that clears a deploy failure (src/lib/scheduler.js), leaves all 42 tests green.
3. **Failing histories can hold back others.** The portfolio always asks for the first missing ones. With 16 cards and the first 12 failing, the last 4 were never asked for in 20 minutes. The portfolio says "Can't read" meanwhile. This is unlikely at today's size.
4. **A waiting deploy can still stay at "Checking".** This happens if another deployment on the same commit, made since the attempt began, has no statuses at all. It was still there after 60 minutes, and base does the same. The new `others` rule requires a non-empty status list.
5. **A card removed and put back with identical contents** keeps its earlier `changed_at`, because the kept history is reused. The due time was the same in my probe.
6. **The ac87 test edit sits only in merge commit ec80a437.** `surface_guard` skips merges and the message does not mention it. The path is the builder's own and the edit is sound, but it should be stated in the pull request.

## Open questions
- Does 12d4d7ed get its own review? At ec80a437 a connected project's own card or question whose history fails is not given "Can't read" (`cantDate` there covers deploys only), and that commit says it fixes this.
- src/public/** changed, so governance/risk-paths.toml also asks for the design reviewer's verdict.
- I saw no pull request body for this piece, so its opening paragraph is unchecked.

