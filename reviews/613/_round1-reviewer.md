Verdict: FAIL

Outcome: #613 at d2d3d6e0 has one blocking fault in the code. The grey can go before GitHub's pull requests are read, so a list marked as confirmed can be missing a merged pull request. The rest of what I tested held up: refused lists, the count, the limits, the jumps and the speed test's correction. The governance check is also red, partly because three review files have the wrong names.

## Blocking

**1. The grey goes without the pull requests (AC2: "Never sooner").** AC2 says the grey goes only once everything newer "in its pull requests has been read in".

- **Cause:** `whole` in src/public/timeline.js:640 only asks `!pullsUnread(snap)`. src/lib/scheduler.js:3012 calls the pull requests unread only if this device has never read them and no read has failed. So these two cases count as read:
  - a list of pull requests kept from an earlier opening;
  - a read that failed.
- **How I tested it:** real desk, in a browser, on sample Model-Lab with a ready-made list. One pull request had been merged since the list was made.

| Opening | Pull request read | Grey gone after | What the ungreyed list showed |
|---|---|---|---|
| Second | answers | 4.0 s | "Merge" row and pull request row, right |
| Second | still out | 2.9 s | A plain "Commit" row, no pull request row, different numbers, **and no warning** |
| Second | refused | 2.9 s | The same wrong rows, with "Can't read … pull requests" |
| First | answers | 6.8 s | "Merge" row and pull request row, right |
| First | still out | 32 s, when the call times out | The same wrong rows, with that line |
| First | refused | 8.1 s | The same wrong rows, with that line |

- **Why the locked tests miss it:** their stand-in GitHub always answers this query with no pull requests (s027-github.mjs:59). Their "open pull requests" test covers only a first opening, held for 20 seconds. I changed that line in my own copy so it returned the merged one.
- **Possible fix:** for a list that came from a set, also require the pull requests read at this head, with no failure and no read under way. `snap.pulls.current` already says that. Keep the grey, with a reason, while the read fails. A test should cover a second opening and a failed read, with a stand-in that returns a pull request.
- Lists read without a set follow S-025, so I am not asking to change those.

**2. The governance check fails, and part of that is the files.**
- reviews/S-027/jumps-round1.md, reviews/S-027/tests.md and reviews/S-028/tests-round1.md are refused for their names and for how their verdict line is written. Earlier rounds pass with a leading underscore, as in `_round1-reviewer.md`.
- The other three violations are the missing verdicts for #613: the design reviewer's, the owner's and mine.
- The "test weakening" flag is a false alarm: it reads `process.exit(` as `xit(`. The `package.json` flag is the tests' own two-line file. Tell the owner both.

## Should fix, not blocking

**3. The opening paragraph leaves out a condition for going live.**
- L-0142 says the weekly comparison must be built before the timeline goes live. It is not built, and the body says only "Two things are not shown yet".
- AC9's operating notes are not written either: I found none that explain "checking for anything newer".

**4. The same record can be asked for twice.** This happened once in five runs of the "file lands late" test: seven texts were read twice.
- The code allows it in two ways: a call still out when the list lands answers the old reader, and the page no longer waits for texts the desk is already fetching. I did not establish which one caused it.
- It wastes requests. Nothing wrong shows on screen.

## Your two loose ends

**s024-ledger, item 11: not a fault, and L-0126 need not name it.**
- The Builder did not use the S-025 runner. Their own helper (w27m/hooks-j.mjs) switches on S-023's file swaps before loading S-024's module. That module then takes the swapped reader for the original.
- The real runner loads both modules first. The test passes there and alone, and it passed in all five earlier full runs.
- With the Builder's helper pointed at my copy, I got the same red. "The same on main" came from the same helper.

**The two s027-refuse tests: weak under load, not a fault in the desk.**
- **"None within 30 seconds":** failed once in my full run (48.6 s against 42), then passed 4 of 4 alone. It runs at 5 times speed, so about 1.3 s of real delay was enough.
- **"Once a minute":** passed in my run.
- The desk's own tests hold both rules on an exact clock and pass.
- One s027-set test, "however slowly", did the same: red once, then 5 of 5.
- Run these files alone on a quiet machine, and don't loosen them.

## What you asked me to press

| Point | Result |
|---|---|
| Damaged, withdrawn or other-version sets; main rewritten | Held, in all the locked tests for them |
| A kept list looking confirmed | It opens grey, but loses the grey too soon (item 1) |
| A set newer than the last check of main | By reading and the desk's own test: not mistaken for a lost commit |
| The count (AC6) | 24 of 24. I found no way to an early "Nothing needs you", and no count from the file |
| Limits (AC8) | 6 of 6: 12 and 24 calls, and the hour's floor. The three kept-back calls I checked by reading only |
| recordevents.js, model.js, scheduler.js | The card rule changes no existing event (checked in round 1). model.js only remembers its answers and names the dating reads. In scheduler.js I found no change to the core screens |
| tests/desk/S-018/reads.mjs | Not loosened. It answers side-by-side calls one at a time, so each is counted |
| Other older desk tests | They follow AC6, AC4 or AC11. The J24 test now expects one call where it expected two, because the count's reads go first |
| My round 1 findings | All four closed, by the code and the desk's jump tests (19 of 19). Library version 73 is in |

**The speed test's correction (8e730ebc) is right.** The trial behind AC1's limits used HTTP/2 and compressed code. The limits, delays, network speeds, sample and number of runs are unchanged. Only the measuring script, its new helper and two README lines moved. Its compression is slightly weaker than the trial's by its own note, so it does not flatter the result.

**The processor time (AC8): nearly plain enough.** The body does say it must be read on the preview before anything goes live. Add one sentence: this was due before the merge (L-0141), it can't be done because the preview deploys only from main, and nothing goes live if a call takes over 10 ms. The Builder also could not confirm that Cloudflare gives this figure for Pages, so say who takes the reading and what happens if it is missing.

**The rest of the opening paragraph is plain and matches its sources.** "Greyed until GitHub confirms it" becomes true once item 1 is fixed.

## What I ran
- **Locked S-027 files:** limits 6/6, count 24/24, stop 12/12, keep 5/5, server 8/8, jumps 15/15, now 4/4, set 18/19, refuse 27/29, job 8/9.
- **The job red** is the check on the other two projects' main. On GitHub, all three projects now have the job file and a published set, so I read it as my local copies being old.
- **CI on d2d3d6e0:** build, pr-body and owner-signal pass; governance fails.

I opened the Builder's report after most of my checks but before I had proved item 1. Its item 4 is wrong, as above, and its item 3 is out of date.

## Not checked
- AC1's times: I read the script and did not run it again.
- A real iPhone, and Cloudflare's processor time.
- The older locked suites in full.
- Whether item 1 has already happened on the real projects.

I removed my worktree and scratch folder, and changed nothing in /home/user/Service-Desk. Its checkout has since moved to 6aea603a, which was not me. This verdict is for d2d3d6e0 only.

