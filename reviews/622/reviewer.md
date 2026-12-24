Verdict: PASS
Outcome: Service-Desk's page no longer stays grey for two minutes waiting on the last pull requests, and the grey no longer goes on an out-of-date one.

P-005-pulls, fd4eeef8 and 15cc7c77 over main cab277a7. Judged against S-027 (AC1, AC2, AC4, AC6, AC8) and S-001 J12.

**Blocking findings:** none in the code. The pull request's text needs the four corrections listed below before it opens.

**The sentence in S-027 AC8: does it bind these reads?**
No. "More calls a minute bring the same reads sooner, not more of them" closes the bullet about "the page's reads". S-026 and AC8's own first bullet keep those apart from "the desk's own reads". Main's older commits are read here to date what waits on the owner (S-023 AC1), so they are the desk's own.

The extra is real but small:

| | 6 pages a call | 12 pages a call |
|---|---|---|
| Commit found on pages 2 to 7 | 7 pages asked for | 13 |
| Commit found on pages 8 to 13 | 13 | 13 |

- It is at most six requests more each time that reading starts. That is usually once an opening, but it can start again if main moves and something new waits while the page still fills.
- These reads still stop at the hour's floor (500 plus the desk's reserve), because `mainReads` asks for room first.
- The one question I found open on the real main is on page 5, so today a full block asks for six pages it does not need.
- They can't be asked only as far as needed in the same call: the desk doesn't know the page until it has read it. Six and then six more is the old way, and costs the call this saves.
- With a deploy waiting and the commit on pages 8 to 13, the grey went at once with 12. With 6 it took 62 seconds in all but one run, where the list's second part probably arrived first.
- From page 14 on, a waiting deploy still takes about a minute.

**What held**
- **Last review's fault is mended (AC2).** When main moves between two pages, the first page is read again before the grey goes. The new test fails without the mend.
- **What waits on the owner goes first (AC4, AC6),** after the first minute too.
- **The limits (AC8).** Never more than 12 calls in 60 seconds, nor more than 25 units in a call, in any trial.
- **Times, in a trial without a browser, with 850 pull requests:**

| Questions waiting | Grey gone, main | Grey gone, this change | Count whole, main | Count whole, this change |
|---|---|---|---|---|
| 0 | 1 s | 1 s | 1 s | 1 s |
| 36 | 120 s | 1 s | 1 s | 1 s |
| 60 | 120 s | 62 s | 1 s | 1 s |
| 90 to 130 | 120 s | 62 s | 120 s | 62 s |
| 200 | 240 s | 123 s | 240 s | 123 s |

- **Tests for each part.** I undid 13 parts. Ten now fail a test, among them all but one of the nine that had none last time. The other three are below.

**Not blocking**
1. Three parts can be undone with no test failing:
   - The guard against asking for two pages at once, as the Builder says.
   - "Only while a page fills": twelve pages at all times passes too. This one deserves a short test, since it is what keeps the extra requests small.
   - The pull requests' page riding in the calls made after the first minute.
2. The new test file took 74 seconds here, on a shared machine.

**The pull request's text, to correct before it opens**
1. L-0176 is cited, but it is not on main or on this branch. Bring it in or merge it first.
2. "BROWSER TIMES TO ADD" is still there and that task is unticked. Add the times, and make the first paragraph's 16 seconds agree with them.
3. Put the owner's own words from L-0176 in Why.
4. Say in Context that the desk may ask GitHub for up to six more pages of main's commits, and why. Also say that with very much waiting (200 questions in the trial) the grey still lasts about two minutes. The handover note calls two minutes a fault, so it needs that exception too.

**What I ran**
- One at a time, on 15cc7c77: s027-pull-pages (16 passed), -pulls (7), -unfinished (19), -read (15), -ready-list (14 passed, 3 did not run) and -count (4).
- Also s027-ahead, -grey, -jumps, -worker, -at-work, -sessions and -loading, three S-023 files and s025-page-round5. All passed.
- The new tests on main's code: 9 of 16 fail, as they should.
- The joined file, rebuilt with esbuild 0.28.1, is identical. The served copy matches the source. The ownership check is OK for both commits.

**What I did not check**
- No browser, no whole suite, no phone and no real GitHub. The draft's 16 and 127 seconds are the Builder's; I did not repeat them.
- The locked S-027 checks on this commit.

**Open questions**
- The newest-300 limit, already going to the owner as its own question.

My scratch copies are deleted and the repository is unchanged.

**Added after the verdict, for 72f1afa5 over 15cc7c77: PASS still stands.** Only tests and the handover note changed, and no page code. A new test holds main's older commits to six pages at a time on home, where no page is filling. It fails when twelve are asked for everywhere. A new line in an existing test holds the pull requests' page to riding in the comparison's calls after the first minute, and it fails when that is undone. Of the parts I undid, only the guard against asking for two pages at once still has no failing test. The handover note now names its exception: where very much waits on the owner, the grey can last about two minutes. That matches my trial with 200 questions waiting (123 seconds). I ran s027-pull-pages (17 passed), and the ownership check is OK. No browser, no whole suite.

**Added after the verdict, on the red locked checks and the times: PASS still stands for this change, but it does not meet S-027 AC1 on weak signal.** Parts 12 and 16 of s027-set failed four runs in 16 on this change and none in 15 on main. No changed line can run before the first check of GitHub is answered, and both faults can be made on main's code too. With the first request held 450 ms, part 16 fails 3 of 3 on main and 3 of 3 here, the other reads leaving 3 seconds after the page began, as the unchanged rule says. In ten plain runs here, nothing left while the first part was still coming. Part 12 fails 3 of 3 on both when the check's own look comes 1.3 seconds late. Blocking the page for 1.3 seconds does not cause it, as I had expected. What stays unproven: nobody caught the delay behind the first reds as it happened, so their cause is inferred. The times, for Service-Desk with its real list: on weak signal the grey goes after 61.0 to 62.0 seconds against a limit of 60 (main 135), and the rows come after 8.5 to 8.7 against 8 (main 8.6, so not from this change). On a normal signal the grey went after 17.7 to 21.7 seconds against 20, one opening in four being over (main 128.5). These are three openings and one with a deploy waiting, not the five AC1 asks for.
