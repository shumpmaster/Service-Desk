**Verdict: FAIL** on S-027's locked tests at af1d15c7. There are four small must-fixes, all in the tests and README. None needs the plan reopened.

## The four points in S-028, "To check before the freeze"
No S-027 locked test has to change for S-028. But points 2 and 4 hold only if S-028's own words change first.

1. **Opening what waits can be replaced: holds.** `openWhatWaits(page, place)` is called for home and for a project's page, and a Builder's export replaces it by name (s027-steps.mjs:16, :28-30). When `place` is "home", the replacement must go home first, because s027-jumps.test.mjs:69 calls it from a project's page.
2. **`[data-wait]` with its Show on timeline inside: holds for the panel, not for the wait sheet as S-028 describes it.**
   - s027-jumps.test.mjs:45-51 needs at least one visible `[data-wait]` holding that link on the project's page.
   - Today the project pill opens only a menu of other projects (src/lib/tl-page.js:909-913). The wait sheet shows one step, with neither `data-wait` nor Show on timeline (src/lib/tl-sheets.js:1022-1086).
   - S-028 AC6 (:60) keeps that wait sheet "unchanged". So S-028:129 should say the step is reached **by the bar on a project's page too**, or AC6 must say the wait sheet becomes a list of these cards. S-028:125 relies on the same sheet.
3. **The panel closing and the address changing: holds.** `land` waits for a new address and a project's page (s027-jumps-lib.mjs:27-34). One caution for S-028: s027-jumps.test.mjs:78 and :85 read the first visible `[role="dialog"]`. The panel must stop being a dialog at the tap, not after its slide, or the test may read the panel or close it by mistake.
4. **The five count places: hold, with one condition.** Home's sentence is found only if it starts "10 things need you," and ends in a full stop (s027-phone.mjs:81; s027-count.test.mjs:50). S-028 AC6 writes "6 things need you, in 2 projects" with no full stop. Add it there.

## Outcome
- **Coverage:** the main promises are tested on what the owner sees, and the faults in README's table are well chosen.
- **The locked line:** S-018 d3-j9:39-40 gains exactly `list` and its fields, as the plan allows (S-027.md:107). I compared it with an older copy.
- **Names under "What the Builder provides":** fair readings, except the log's times (must-fix 3). Keeping the run and time in the release file's label is fair too, because the server passes the file on unread.

## Must-fix
1. **Two ways the grey could stay for good are neither tested nor listed.**
   - **The 90 seconds.** J2 gives a part 90 seconds, "not today's 30" (S-027.md:119). Today's calls stop at 30 (src/public/lib/scheduler.js:2382), and Service-Desk's second part is modelled at about 28 s on weak signal. A Builder who reuses that limit would pass every test here. The only slowed answer is the first part, at about 11 s (s027-set.test.mjs:94).
   - **A failed second part.** AC5 asks again for "a part" (:46). Only the first part is ever failed that way (s027-refuse.test.mjs:83-91).
   - **Fix:** one test in s027-refuse.test.mjs. The second part fails once with 502, then arrives in pieces over about 60 seconds. The grey must go, with no first part asked for again.

2. **Some of J1's and J2's awkward cases are missing and not listed.** The plan says the join tests cover them (S-027.md:114, :133). README.md:101-109 does not name them:
   - a waiting step in the portfolio, whose page keeps no list. The sample portfolio holds none (s027-projects.mjs:116), so a dead Show on timeline there passes;
   - a card and its question sharing one event;
   - an event whose file has no adding commit read yet;
   - a first part that lands after today's reading is done. It must not grey or replace a confirmed list.

   **Fix:** test the portfolio step and the late first part, since the owner would see both go wrong. Test the other two, or list them under "Not covered here" with the reason.

3. **README.md:54 makes the owner's weekly times wrong.** It says `rows_ms` and `confirmed_ms` "run from the page's start". AC9 logs "the two times of AC1", which run from the tap (S-027.md:18, :73). If the owner opens home and taps a project two minutes later, the log could say two minutes.
   - **Words:** "`rows_ms` and `confirmed_ms` run from the moment the project's page was asked for: the tap, or the start of the load when the address itself names the project."
   - **Test:** s027-keep.test.mjs:22-26 opens the address directly. Add one opening from home after a wait.

4. **The workflow check passes a job whose lists every phone would refuse.** README.md:50 says the job writes `<run id> <RFC 3339>` in the file's label, and the server reads the run and time there. s027-job.test.mjs never looks for a label, and its own "right" workflow uploads without one (:56). With no label the run in the headers cannot match the one inside the file, so the set is refused.
   - **Fix:** have `workflowErrors` require the label on both uploads, correct `RIGHT`, and add its removal to the wrong ones at :70.

## Can wait
- **The named steps can be used to cheat.** steps.mjs is ordinary code loaded into the test's own process (s027-steps.mjs:29). One line setting `S027_DESK` to `right` would test the Check author's stand-in instead of the build. Only the Reviewer's reading stops it. S-027 needs no such file, so add to README.md:62: "S-027's own build adds no steps.mjs; one that is there fails the review." Better still, have s027-steps.mjs refuse a file that changes `process.env`.
- `vis` (s027-phone.mjs:67) counts text hidden for screen readers as visible, so a replaced count selector could point at it.
- s027-stop.test.mjs:39 allows three minutes for a withdrawal, though its title says "within its next check".
- No test gives a run or time in the headers that differs from the one inside the file (README.md:52).
- s027-set.test.mjs:97 says the comparison goes "in calls of its own", but checks only the order and the time.
- README.md:13 and :103 suggest the other tests run on every push. The desk's build runs only `tests/desk/*.test.mjs` (src/package.json:13). Say who runs these, and when.
- The title at S-018 d3-j9:35 still names five kinds of line.

## What I could not check
- I ran nothing. The proof table, the timings and any flakiness are the author's word.
- I have no Git here, so I took the commit as given.
- I left the author's report closed, because my role bars the writer's own summary. Judge any answer it gives to these points separately.
- I read the stand-in's server in full, but only searched its page and the patch.
- **D-050:** I passed S-027's plan, and some of its wording was mine. Must-fixes 1 to 3 hold the tests to that wording.

**Next:** one short check of the four fixes is enough. It should include a run showing that the new tests fail on a matching fault.
