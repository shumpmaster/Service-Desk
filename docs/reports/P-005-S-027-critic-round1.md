Verdict: FAIL
Outcome: The plan answers all four of the owner's requests, but several criteria contradict each other or cannot be met as written, a wrong ready-made list can stay on a phone for good, and the write job's rights cannot be split the way it says.

This is a plan review of /tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md (draft 2, commit 428d6902). Bare line numbers are that file's. Other paths are in the same worktree. The marked gap G is not a reason for the fail.

## Must fix before the freeze
Everything routes to Design (the Definer) unless a finding says otherwise.

**What the owner sees could be untrue**

1. **A wrong list can stay on a phone for good (:40, :63-64, :177).**
   - A device that holds a list never asks for the file again, and later reads only add to it. Remaking the file, or removing it after the weekly check, does nothing for a phone already filled from a bad one. So "an error never carries over" is false.
   - The phone checks only the texts in the second part. Dates, writers and adding commits, which V9 counts, are never checked. The index test names this risk ("believed for good", section 5).
   - Removing the file does not last either: the next push remakes it with the same fault.
   - Fix: keep the file's commit, version and run with the kept list. Give a way to withdraw a list that makes phones drop it. Have the weekly fix stop the job, not only delete the file.

2. **The grey goes before the texts are checked (:32, :46).**
   - Rows can look confirmed, then vanish as refused.
   - Waiting costs nothing against the targets. The 20 s and 60 s for Service-Desk already count fetching the second part (:202).
   - Fix: keep the grey until the second part has landed and matched.

3. **The two parts can come from different commits (:173, :175).**
   - The second part goes up first, and the address takes only "a project and a part". A phone that has list A can be given B's records.
   - An older open page also cannot say which version it needs, though :173 promises each version finds its own.
   - It is not said how the phone receives GitHub's fingerprint, when the body is passed through unread.
   - Fix: the request names the version and commit, and the answer carries the fingerprint and uploader.

4. **A page closed between the two parts loses the fast route (:40, :45, :53).**
   - It now "holds a list", so it never asks for the file. It must read about 5 MB of records directly.
   - On weak signal that gap is about 28 s, so this will be common.
   - Fix: let it fetch the missing second part of the same commit.

**Criteria that contradict each other or the evidence**

5. **"There within 3 minutes of a push, nine times in ten" (:63) cannot be met when Part A ships.**
   - 46 of the last 50 pushes come from asks-merge. Until asks-merge changes, the job runs every 15 minutes (:182), up to 24.7 measured. Yet Part A "does not wait for it" (:191).
   - Fix: set two figures, before and after that change, or make Part A wait. The 3 minutes also rests on an estimate, not a real run.

6. **"At most 60 requests, up to 50 pushes behind" (:57) fails on Service-Desk.**
   - S-025 AC4 needs a history read and a text read for each new record file (specs/S-025.md:64, :99).
   - Service-Desk gained 224 files in a week (:198), and 50 pushes is about 14 days. That is several hundred requests (my estimate).
   - The "7 to 8 requests" was measured on the two smaller projects only (:211), and those took up to 3 minutes.
   - Fix: use S-025's formula, or a much smaller lag.

7. **The AC1 test setting is incomplete (:18-25).**
   - It does not say how far behind the file is. "Confirmed in 20 s" is impossible at 50 pushes behind.
   - Weak signal's "1.5 Mbit/s with 300 ms" is not in the index test report.
   - GitHub's delays are not in [IT 4]. They are in that report's "Modelled, not measured" note, which also says the slowing did not reach the background worker, so confirm times may be low. The plan leaves that out.
   - No delay is set for a release file or its redirect.

8. **A stalled file blocks the page for up to 90 s (:39, :175).**
   - Every other read waits until the first part "has landed or failed", and a part may take 90 s. That breaks AC5's 30 s and holds back what waits on the owner.
   - Fix: start the other reads after a few seconds without progress.

9. **AC10 with no list contradicts AC5 (:72 against :48).**
   - The step's row must show within 15 s, but rows may only be an unbroken run from one moment to Now. A step from three weeks ago needs three weeks of records first.
   - Fix: show the step's own card or sheet first, and land on its row when the run reaches it.

10. **The parts are not independent (:9, :242-245).**
    - Part B's Show on timeline "lands by AC10" (:115), and AC10 and J1's `event` are Part A. If B merges first it fails its own criterion. If A is reverted later, B breaks, so "each reverts alone" (:240) is false.
    - If A merges first, the round button stops leading to what waits before the bar exists, so the reason in owner point 3 is not yet true.
    - Fix: merge A first and say so, or move AC10 and J1 out as a small first piece.

**Security of the write job**

11. **Read and write rights cannot be split by step (:183).**
    - GitHub sets a workflow's rights for a whole job, not a step. As written, project code would run in a job whose token can write.
    - Fix: two jobs. The first is read-only and saves the files. The second can write, checks out nothing, and treats the files as data.
    - Pin Service-Desk's code to a reviewed commit, not `main`. Otherwise any merge there runs at once against the private repository's content. Keep no token on disk, as .github/workflows/asks-merge.yml:41-46 does.
    - Say plainly at :177 that the uploader check proves only "some job in this repository", including one on a branch.

**Changes not listed (:128-166)**

12. **Missed frozen texts and tests.** The stop rule (:240) would halt the build on each.
    - tests/acceptance/S-025/s025-lib.mjs:85 allows only `poll` and `blob` calls, and :22 and :88 fix the read kinds. A call to `/api/ready` fails there, and so do the S-025 first-open runs that use it.
    - The same form is frozen in S-025's J2 (specs/S-025.md:195). Neither is listed.
    - S-020 J4's exact entry form (specs/S-020.md:708) gains `event` (:169). It is not listed.

**Criteria with more than one meaning**

13. Small wording fixes:
    - :86: buttons 34 px high, 44 px to touch and 8 px apart overlap by 2 px when stacked, and they do stack at 360 px (mockup report). Use 10 px.
    - :112: "within 100 ms" names no device or setting, nor whether it means starts or finishes.
    - :113: Back "closes the panel and leaves the page" can be read as leaving the page.

**For the owner**

14. **Two choices are not among the owner's six points.**
    - **Speed on weak signal.** The plan sets 10 s for Service-Desk. The index test measured about 7 s with the code in one file, and about 4 s with a first part of the newest 300 events. Both are put off at :229 and :234. The owner asked for "as near 0 time requirement as possible", so this is theirs to decide.
      - The 10 s has 0.6 s to spare. At 224 new files a week, growth could use that up within weeks (my estimate).
      - My recommendation: take the single code file now, and keep the 300-event part for later.
    - **What waits on a new phone.** The timeline may fill in 3 s while Needs you still says "Checking…". The desk's own read is modelled at up to 25 minutes, and how much of it is needed is unknown (:222). This sits in Facts and Risks. Tell the owner in the points, with a figure if one can be had first.

15. **The glass does not exist yet (:92, :122).** A frozen criterion cannot point at a mockup the owner has not approved. Freeze Part B once the approved file and commit are named, or freeze Part A alone now.

## Gap G: what must be true before the freeze
AC5's outcomes hold either way. Its times and the lists around it do not.
- **If Git's own download wins:** it needs a server address other than J2's, which the stop rule forbids (:240). The tests' stand-in refuses any POST but GraphQL (tests/acceptance/S-025/s025-github.mjs:405-421). It must be shown working with the desk's read key, through Cloudflare, with an unpacker on a phone.
- **If newest first, then GraphQL wins:** Service-Desk needs about 60 calls. At 6 a minute that is about 10 minutes, so the 3-minute target requires lifting the cap. Name S-020:553, S-023:59, S-025:95 and s025-lib.mjs:133 as changed.
- **Either way:** "each row final" (:48) is not yet proven. The direct-reads test got 2 of 315 rows wrong in one window and says the rule needs that case handled. The plan omits this.
- Replace AC5's estimated times with measured ones.

## Can wait
- **Cut or simplify for speed (Design):**
  - If the newest file is bad, try the previous kept set before reading directly. Three sets are kept anyway.
  - Direct reading could then be its own later piece, so G would not hold up the fast route.
  - Drop "at most the last 10 seconds are read again" (:54) for file-fed opens, which finish in under a minute.
  - Settle release or branch storage by trying it before the freeze, instead of specifying both.
- **Owner points 4 and 5** were in the mockup the owner liked. They could be told, not asked. Points 1, 2, 3 and 6 are truly the owner's. All six carry a clear recommendation.
- **Tell the owner** the new cards are clearer but not shorter: about 234 px against 228 today (mockup report).
- **The release** should be marked as not the project's "latest" (Build).

## What holds
- All four requests are covered, and I found nothing substantial added unasked.
- 3.5 s on normal signal is fair against 2.7 s measured, since the real server and redirect are untested.
- The frozen-criterion and locked-test line numbers I checked are right.
- Never using the file for what waits (AC6), and working out time-dependent states on the phone (AC2), are sound.

## Join-up review (Design)
Made from the plan and the mockup report, not by opening the mockup.

| Check | Result |
| --- | --- |
| One meaning per colour or signal | Passes |
| One navigation | Non-blocking: the bar, the tab, home's line and the project pill all lead to what waits. They share one list, so they cannot disagree. |
| Consistent type and spacing | Blocking for Part B until the glass is approved and its text contrast measured |
| No two screens doing the same job | Non-blocking: the panel and the tab overlap, by the owner's ruling (L-0133) |
| Data available from the records | Blocking until finding 12's J4 change is listed |

**Self-implication flag (D-050):** the missed jump had no locked test (:166), and the 40-minute first open went through S-025's plan reviews. Both were the Critic role's earlier checks. This was a fresh session.

## What I could not check
- I had read and search tools only: no tests run, no GitHub or Cloudflare, no phone.
- I did not repeat the 43-minute run or the file counts at :197-198.
- That GitHub sets rights per job, and how its release files behave, are from my own knowledge and the plan's citation, not looked up today.
- I did not read all of src/public/timeline.js or sandbox.js, nor S-018's still-running tests one by one, so finding 12 may not be complete.
- No fact here came from memory notes.

