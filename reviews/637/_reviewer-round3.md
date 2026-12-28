Verdict: PASS
Outcome: The merged pull request's line is mended, the retry is sound, and the job's second half takes in nothing it shouldn't after a failed first half. I found no must-fix. Mend point 1 below before DESK_COMMIT moves: in a rare case the desk would say "No checks are recorded for it." for good, though checks ran. This pass covers the code; what it still waits on is listed near the end.

**Reviewed:** the whole of S-036 with S-037 at f4d893ae, the head of orch/P-005-gaps. New since my last round are c88e2af4..d6df9a3f, d6df9a3f..039f994b, 3b86b313..7647d6ec and L-0260. `src/` and `tests/` are the same at 039f994b and f4d893ae, so results from the first hold for the second.

**Must fix:** none.

## My last must-fix: mended (d6df9a3f)
- **With the real reader:** an ordinary merge now shows "Checks passed" or "Checks failed". A squash shows nothing, as it should.
- **The test is red without the mend.** I took the mend out in memory, and only the merged case went red. Its steps now come from the desk's own read of a small project, so an invented field can't hide this fault again.
- **The public copy** is the same as `src/lib`, and the build check passes, joined.json included.

## The retry (039f994b): good
I ran one project through a day in which every request hangs for 30 seconds:

| The day | Requests | Most at once | Shortest gap |
|---|---|---|---|
| Page left open | 25 | 1 | 60 min |
| Owner comes back every 3 minutes | 121 | 1 | 12 min |
| The same, and main moves every 20 minutes | 136 | 1 | 10 min |

- **Counted:** each request is written down before it is sent, so one that hangs counts too. The cap of 150 a day stands, so the Cloudflare budget doesn't change.
- **No new grey:** only the line under the icons changes. While the desk asks again, that line keeps saying the checks couldn't be read.
- **A late answer** can't overtake a newer one: a request that has been given up is ended and its answer dropped.

## The job after a failed first half (7647d6ec): good
I read each way the first job can end:
- **Only the list fails or hangs:** the set's files are dropped and `made` stays empty, so "Put the set up" is skipped. Only the small file goes up, after the same name and run checks as before. Nothing is cleared, and the run is red.
- **The stop record can't be read:** the second job doesn't start.
- **The first job breaks elsewhere or runs out of time before the upload:** the second job may now start where it didn't before. It finds nothing to download and stops red, with nothing put up or cleared.
- **Withdrawn sets:** the upload needs a list that didn't fail, so a failed list never leads to clearing.
- **Rights:** unchanged. The second job still opens no small file and runs no project code.
- **The new time limits have room.** In the three recent runs that made a list, reading the pull requests took 12 to 21 seconds (limit 2 minutes) and making the files 40 to 50 (limit 5).

L-0260 names just the two files, and the scope check passes with it.

## Not blocking
1. **"No checks are recorded for it." can be wrong, and stay wrong** (src/tools/ready-checks.mjs, the settled-line test in `smallOf`: `!(l[4] > t - WEEK)`).
   - **Scenario:** the job reads an open pull request before its checks exist and writes `none`, with no end time. The checks then run on the same commit, and it is merged before the next file. The next run takes the old line as settled and never reads it again.
   - **Shown:** I ran it through the real maker. The line stays `none` a day later. Without the earlier file it says `passed`. A failed check would be hidden the same way.
   - **How rare:** usually the gap is a few seconds after opening. It is longer where the checks start only later on the same commit.
   - **Mend:** never take over a `none` line that was made while the pull request was open (sixth field 1), and add a test. The fault is older, but before 039f994b the sheet said "not read yet", which was milder. The mend has to be in the commit DESK_COMMIT moves to.
2. **The same words can be early.** For an open pull request they can be wrong until the next file, up to about an hour in the public projects. They give no time, though a check's line does. Adding "as read at …" would make them true. A newer commit is handled well: the sheet goes back to "not read yet".
3. **While the list keeps failing, small files pile up,** about 24 a day in the public projects, since nothing is cleared. The next good run clears them, so this matters only if the job is red for weeks.
4. **If putting the list up fails in the second job,** the small file isn't put up in that run either. That was so before.
5. **The six new job cases aren't in the repository.** They are only in the scratch proof, so nothing there would notice if a later change undid this mend.
6. **Still open from round 1:** a read stops after about 2,000 changed pull requests and then counts as complete. That is far from today's numbers.
7. **Known limit, accepted:** a squashed pull request, or one closed without a merge, shows no line until the next file.

The other round 1 points stay mended, with the small effects I reported in round 2.

## What I ran

| Commit | Checks | Result |
|---|---|---|
| f4d893ae | Surface guard for the whole range from 877c4947, frozen plans, ledger, digest, scope | pass |
| f4d893ae | s036-job 7, s033d-job 7 | pass |
| 039f994b | Locked S-036: file 14, leave 5, checks 12, bell 5, words 12, home 18, sessions 6, list 7, job 7, weekly 1 | pass |
| 039f994b | Locked S-037: server 7, maker 13, weekly 4; S-033 s033d-job 7 | pass |
| 039f994b | Desk: small-file 18 (three times, on a busy machine), tl-checks 6, one-grey 5, reader 15, phone 15, home-lists 8, weekly-checks 4, maker 5 | pass |
| 039f994b | Build check, public copies, surface guard as the Builder | pass |
| d6df9a3f | ready-packed 12, and the red run without the mend | as expected |

**Not run by me:** any browser file, S-036 real, S-034, the older locked files, the whole desk suite, and the 35 job cases. For those cases I read the log, which shows all 35 ok. On 7d6d9c89 I also ran s027-weekly, 18 of 18, and not since.

**Only GitHub can show** that the second job really gets the outputs of a first job that failed. If it doesn't, the second job is skipped, as before this mend.

**Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md isn't in this repository, so I couldn't hold the change against §12 word for word.

## What it still waits on
- **Browser files:** S-036 look and standin, S-037 page, and those of S-027 to S-035, S-039 and S-040. They should run on 039f994b or later, since the line under the icons and the sheet's words changed there.
- **Timings:** AC8's one timing, six rows.
- **DESK_COMMIT:** it still names f4de2f75. It must move to a commit with the new code and point 1's mend, and version 2 lists must stand in all three projects before the desk is deployed. Until then each run warns that no small file was made.
- **The owner's verdict,** which L-0260 needs before the job's file goes live. The new words on the page should be shown to him with it: "Checks and deploys aren't read yet.", "The checks of n pull requests aren't read yet. Their rows don't show it." and "No checks are recorded for it."
- **The pull request's text.** None is open yet, so I haven't seen it, and this pass doesn't cover it. It must open with a plain "What this means for you". It must also say that flipping between the three projects' pages all day leaves 949 free Cloudflare requests, below the 1,000 the plan wants, and that main is already near 8,975 counted that way.

**Open questions:** none.

My three scratch copies are removed. I stopped one test run of my own, on the older commit, and changed nothing else.
