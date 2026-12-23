**Verdict: PASS** for S-027's locked tests at 95e4b3e8, with the S-018 title at 2adda43d.

**Outcome:** all four must-fixes and every "can wait" point are closed in the code. I found nothing new that demands more than the frozen plan. The tests can be merged. S-028 draft 9 carries my conditions rightly, but five of its line citations are out of date and must be corrected before its freeze.

## The four must-fixes
1. **The grey staying for good: closed.** s027-refuse.test.mjs:91-96 fails the second part once, then sends it over 60 seconds. The grey must go, the retry must come within 6 seconds, and no first part may be asked for again. That holds J2's 90 seconds and AC5's "made again at once".
2. **The awkward cases: closed, with one listed instead of tested.**
   - **Portfolio step:** s027-jumps.test.mjs:66-75, on a stop card and a question. It asks for the page at Now and a line naming the step, which is AC10's "no event" case.
   - **Adding commit not read yet:** :141-145.
   - **First part landing after today's reading is done:** s027-refuse.test.mjs:129-133. The plan names this case without its result. "The confirmed list stays" is a fair reading of AC5, which has the page ask only "until that reading is done".
   - **Shared event:** see below.
3. **The log's times: closed.** README.md:62 has the corrected words. s027-keep.test.mjs:22-27 waits two minutes on home, taps, and compares both times with what was painted.
4. **The label: closed.** `labelErrors` (s027-job.test.mjs:21-34, :49) requires the run and the first job's time on every upload, and refuses a time taken in the second job. `RIGHT` now carries the label (:76), and :94-99 tries three right ways of writing it and seven wrong ones for each part.

## The "can wait" points: all closed
- **Steps file:** s027-steps.mjs:14-20 and :39-42 refuse extra exports, changed settings and the words that reach them. It can still run code in the page, so the Reviewer's reading still matters. README.md:70 says so, and fails any such file in S-027's own build.
- **Hidden text:** counts must now be more than 3 px each way (s027-phone.mjs:68).
- **Withdrawal:** limited to 75 seconds (s027-stop.test.mjs:39).
- **Run and time that differ:** s027-refuse.test.mjs:45-46, :64.
- **The comparison's own call:** s027-set.test.mjs:101.
- **Who runs the tests:** README.md:7-13.
- **The S-018 title:** it now names `list`. The plan cites only :39-40, so :35 is one line more. It changes no assertion, and I had suggested it. Name it in the Build gate's case.

## The list of records a kept read holds: right
- `KEPT` (s027-job.test.mjs:108), with the ledger checked apart, matches `pageFileClass` (src/lib/scheduler.js:61-69) kind for kind. A few patterns differ slightly at the edges, which changes nothing on these samples.
- Leaving out status files, open questions, and hold and merge cards is correct. None of them matches `pageFileClass`, and the kept read stores only files that do (scheduler.js:2654-2663, :2605-2619).
- The later-work list also matches it. J2 puts that in the first part, and the test looks for it there.
- The test also proves itself: each kind must be in the sample, and taking one out must be noticed.

## A card and its question sharing one event: listing it is enough
I found no rule in S-020 J1's text or the event reader (src/lib/events.js) that joins an open question to a card's event. A test would have to invent one. The frozen plan does say a test covers this case (S-027.md:114), so README's line is a gap in the plan's promise. **Name it in the Build gate's case**, so the owner sees it.

## Two cautions for the build, not blocking
- s027-refuse.test.mjs:131 needs today's reading of the small sample to end within 88 seconds, counting the 30-second wait first. Only the stand-in has shown that. If the real desk takes one more minute's calls, a right build would fail there. That would be the test's fault, not the Builder's.
- s027-keep.test.mjs:25 allows 4 seconds of desk time, which is 0.4 seconds of real time. A busy machine could fail it by chance.

## S-028 draft 9
**The conditions are carried rightly:**
- the bar opens what waits on a project's page, and the pill's menu is unchanged (AC6, :60);
- the panel stops being a dialog at the tap (AC4, :51);
- home's line ends in a full stop, and the owner is told that the approved mockup's did not (:9, :180; mockup :292);
- the reading of S-020's test at :125 is right, and its wait-sheet lines :175-179 are cited correctly.

**The cited lines do not match this version.** They are right for af1d15c7, which :128 names. Change:

| In S-028 | Now | Should be |
| --- | --- | --- |
| :128 | "as committed at af1d15c7" | 95e4b3e8, and name this review too |
| :129 | s027-jumps.test.mjs:69 | :89 |
| :130 | s027-jumps.test.mjs:45-51 | :53-59 |
| :131 | s027-jumps.test.mjs:78 and :85 | :98 and :105; add :70, which closes the first dialog on the portfolio's page |
| :132 | s027-phone.mjs:81 | :82 (s027-count.test.mjs:50 is still right) |

- **Replace :134** with: "The four fixes that review asked for are in, and these points were checked again at 95e4b3e8."
- **Add to :128 or :129:** "The replaced file may export only the named steps and counts, and s027-steps.mjs refuses certain words in it (S-027's README, 'The named steps')."

I checked the four points again on this version, and they hold. With these corrections, S-027's tests no longer stand in the way of S-028's freeze. They are citations only, so comparing the lines is enough. No further review is needed.

## What I could not check
- **I ran nothing.** On the author's word: that every fault in README's table fails where it says, that `right` passes, that the portfolio test passes on today's desk with the patch, and all timings. I did see that the nine new faults exist in the stand-in's code.
- I have no Git. I read the files as they stand, not the commits' differences.
- I searched S-020 for a shared-event rule but did not read it all again.
- I did not open the author's report.
- **D-050:** this checks fixes I asked for, some in my own words, against a plan I passed.
