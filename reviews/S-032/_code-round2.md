Verdict: PASS
Outcome: By reading alone, I find nothing left to mend at 068c2988: B1 and B2 are fixed, and I could not break the two new speed-ups in any way the desk uses them. **This is provisional, not the verdict to merge on.** I have run nothing and seen no test output, so the runs below come first.

Reviewed: 2344f7a1..068c2988, against specs/S-032.md and L-0198 and L-0199 as they stand on orch/P-005-next.

## The mends
- **B1: mended as L-0198 rules.** `ranOut` in src/lib/readyset.js is set when a head's 90 seconds end, is never cleared in that opening, and stops `takeHead`. A refusal before then still lets the next newest set's head show.
  - Two new tests cover a newer set's head after the 90 seconds, a head after a later refusal, a whole list still winning, and a head after an early refusal. The first would have failed on the old code.
- **B2: mended.** `headFor` now says whether a missing head is a fault. The job prints that in its last line, and the weekly check reads it there.
  - A head that can't be made or proved is a DIFFERENT. One that is too large is a note. Code from before S-032 says nothing, so it stays no difference (J1).
  - Differences between sets are taken from the list and records alone, so the new field can't show up as one.
  - The new weekly test covers all five cases through the script itself.
- **The tap test:** good. It tries no touch, a tap and a scroll, and then draws again. The case with no touch shows the row would have moved.
- **The wrong-words test:** good. It has 11 faults across `names`, `on`, `unlisted` and `here`, and first checks that the sample really holds each kind.

## 1. src/lib/eventbase.js: no stale result in real use
What is kept belongs to one set-of-files object, and is used only while its path is still there with the same text.

| Order tried, by reading | Result |
| --- | --- |
| Text changed in place | read again |
| Deleted, or renamed | looked up again |
| Missing first, added later | found, as a miss is never kept |
| Text unread first, there later | read again |
| Two versions of one spec, in two reads | kept apart |
| Two projects in one process | kept apart |
| Set of files replaced | starts afresh |
| S-7 beside S-007 | not mixed |

**One order does give another answer, but the desk never does it.** It needs all of these:
- two files match one spec id, such as S-7-a.md and S-7-b.md;
- the first is deleted from the same object and put back with the same text;
- nothing looks the spec up in between.

The old code would then take S-7-b, and the new one still gives S-7-a. The phone's reader builds a new object for each list (src/lib/scheduler.js, `form()`), and I found no code that edits a spec in place. No mend needed.

## 2. src/public/sandbox.js: nothing lost
- **Timeline pages, sheets and readers:** the three functions look for `sb-branch`, `v2-tlhead`, `v2-timeline`, `data-bt`, `data-clip`, `data-sum`, `data-line` and `data-since`. None of these appears in src/lib, timeline.js, tl-float.js or timeline.css. The timeline's own long-text measure is separate and still runs.
- **Core screens:** every one is still drawn through the full path, and so is the screen shown when drawing fails. Only the one call for a timeline place skips it.
- **Going between the two, or reloading:** each core drawing measures afresh, so nothing carries over from the timeline. A changed window size still runs all three everywhere, as before.
- **The new shell test** goes timeline, core, timeline, core. It checks two of the three functions; `fitTimelineHead` is not checked by name. It sits behind the same condition, so I don't ask for more.

## Areas, frozen words and locked checks
- **Areas:** all inside S-032's. .github is untouched.
- **Frozen words:** no conflict that stops the build, but one point to say openly. The plan lists "The time until the grey goes" under "What stays out", and says the grey "does not go sooner by this plan". AC1 also makes Service-Desk's 20 seconds on normal a stop for this build, and the trial before this change gave 20.5. Mending that is a fair reading. The pull request should say the grey went sooner and why. A short ruling beside L-0198 would settle it.
- **S-027 to S-031's locked checks:** none names the three functions or eventbase.js. What they measure stays the same. S-027's timings should come out shorter because the work is shorter. S-029's join check depends on src/joined.json, whose entries changed for app.js and the list builder. Those are the two I would expect.

## Small points
- L-0198 and L-0199 are on orch/P-005-next, not on this branch. The handover note cites L-0199, so they must reach main no later than the build.
- The handover note says a small list "is already there when the page starts". That rests on the builder's measurement, which I haven't seen.

## Still to run, once the machine is free
1. Desk tests, one at a time: s032-head, s027-weekly, s027-jumps, s018-events, s020-shell, the rest of the S-027, S-030 and S-031 files, and the core's ac49, ac84, ac89 and ac91 files, which use what sandbox.js now skips.
2. The locked S-032 checks, then s032-rerun.mjs (refuse, merges, checking, grey).
3. S-029's join check, src/lib against src/public/lib, and the ownership check.
4. My own trials:
   - old and new eventbase.js on the real projects' lists, and on random changes to a set of files
   - core to timeline and back in a browser, looking at the cut texts and branch lines
   - a card open as the list lands

## Not checked
- Any test result.
- The commit's claims: 20.5 to 17.1 seconds (called a trial), and all four projects' lists the same byte for byte.
- AC1's medians of five and its 94 KB, and AC2's year-long list.
- L-0199's 5.4 and 5.7 seconds.
- Whether the sums in src/joined.json are right.
- How anything looks in a browser or on an iPhone.
- The pull request's text, which must open with "What this means for you".

## Open question
- Should the faster grey have its own ruling, since the plan lists it as staying out? I would write one.

I changed nothing in any repository.
