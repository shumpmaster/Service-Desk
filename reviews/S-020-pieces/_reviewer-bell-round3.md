Verdict: FAIL
Outcome: Round 3 fixes B1, B3, B4, N1 and N2 and every run is clean, but Mark as seen can still lose events: the B2 fix covers only lists kept from an earlier visit, not a list read earlier in the same visit that has since gone out of date.

## In plain words
Most of round 2 is fixed:
- The portfolio is now described plainly.
- A fresh device no longer shows a Mark as seen button that would do nothing.
- "Nothing new" no longer appears anywhere on the bell while a project is not counted.
- Mark as seen no longer loses events when the list was kept from an earlier visit.

One case of the same loss remains. Suppose the desk read a project's list earlier in this visit and has not re-read it since. That happens after the tab sat in the background, or while GitHub's rate limit holds. Mark as seen still records the moment of the tap. Anything that happened between that list's read and the tap is then never shown as new. The fix is one line. No locked test got worse, and five more pass in every runner.

## What I ran
Setup:
- Checkout: /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell, detached at 752118af.
- Baseline: worktree at cee6618f in rv-bell/base, with `npm ci`. I removed it afterwards with `git worktree remove`.
- `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`. TMPDIRs rv-bell/tmp/{b,h,n}, emptied after each run.
- The repository tree is still clean.

Checks:
- **Surface guard:** `surface_guard.py diff --range cee6618f..752118af --branch build/builder/S-020-bell` printed "OK: 8 commit(s) in cee6618f..752118af checked (3 merge(s) skipped, 0 exempt, 0 human)" and exited 0.
- **cmp:** I compared every file in src/lib against its copy in src/public/lib. All are identical.
- **Desk tests:** `npm --prefix src test` gave 1861 tests: 1860 pass, 0 fail, 1 skipped.
  - The skip was the "first-open request count for Service-Desk" test, because I had not set S018_CLONES for this run.
  - I reran it with S018_CLONES set: 1 of 1 pass.
- **Build:** `npm --prefix src run build` printed "build: PASS (3 connected projects; 56 page modules in step)".
- **Commits:** all three commits (598683f8, 7f90fa7f, 752118af) carry `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13c` and `Spec: S-020`. None names a model or a co-author.
- **The merge (7f90fa7f):** it brings in only item/P-005's two files (reviews/S-020/_critic-checks-research.md and the AC56 test).

Locked runners, compared by test name:

| Runner | cee6618f (pass / fail / skip) | 752118af (pass / fail / skip) |
|---|---|---|
| S-020 | 324 / 115 / 79 | 329 / 110 / 79 |
| S-023 | 338 / 107 / 80 | 343 / 102 / 80 |
| S-024 | 347 / 106 / 80 | 352 / 101 / 80 |
| S-025 (whole run, about 59 min) | 389 / 107 / 80 | 394 / 102 / 80 |

- No test regressed and none is missing at head.
- In each runner the same five tests turn from failing to passing: S-018's J14 bell tests (the label and counts, Mark as seen, the first open, storage that can't be written, and "not recorded" times).
- The known "ledger: each S-020 copy…" test fails on both sides, as the brief says.

Probes:
- These were in-memory node scripts: rv-bell/probe3/p1.mjs (behaviour), ac5.mjs (cost per redraw) and flip.py (the test-name comparison).
- **AC5:** the event reader ran 0 times in 30 redraws of the page, the sheet and home.
  - bellModel takes about 0.02–0.03 ms with 5,000 events.
  - Page view() takes 1.3–3.6 ms, against 1.3–2.8 ms for round 2's tree (45c59398, unpacked with git archive, since deleted).
  - The machine was loaded by the locked runs, so the figures are noisy. Nothing new runs per event in round 3.
- **PR-body rule:** no pull request is open for this branch. The open-PR list through the REST API shows only #473, so there is no body to check.

## Blocking finding
**R3-B1. Mark as seen still loses events when the list is from this visit but out of date (L-0095, and the Chief of Staff's "nothing is lost" reading).**
- What Mark as seen writes:
  - Its limit (`upTo`) is the list's own time only when the list was kept from an earlier visit (src/lib/tl-bell.js:201, 205).
  - "Kept" means the list was read before the desk was opened this time (src/public/timeline.js:658).
  - For any other counted project, Mark as seen writes the moment of the tap.
- Why a list from this visit can be old:
  - Its time (`listAt`) is `st.pageAsOf`, the last time it was read whole (src/lib/scheduler.js:931, 1860).
  - Reads stop while the tab is hidden (scheduler.js:1878, 1915–1919) or while the rate limit holds. They also stop for a page whose reads keep failing.
  - So a list from this visit can be hours old when the owner taps.
- Probe P2:
  - The look was at 09:00 and the list was read at 10:00 in this visit.
  - An event happened at 12:00, and the owner tapped Mark as seen at 15:00.
  - The stored look became 15:00. After a full read, the total is 0, so the 12:00 event is never shown as new.
- Fix: write `min(listAt, tap)` for every counted project, not only kept ones. This is one change at tl-bell.js:205. Add a desk test with P2's times.
- The Chief of Staff's call kept "the tap's moment, as now" for a list read in this visit. That call assumes such a list is current, and it isn't always.

## Round 2 findings
- **B1 (the portfolio told to "Open a project to count it"): fixed.**
  - noListWords (tl-bell.js:47–58) gives "The portfolio isn't counted: the desk keeps no list of its events" in the label, in uncountedLine and on ProjectLine ("not counted: the desk keeps no list of its events").
  - "Open a project to count it" now appears only for projects that have a page.
  - Probes: P3, P4 and P5.
- **B2 (events lost after a kept list): fixed for kept lists.**
  - Probe P1 (my round 2 probe) now gives total 1.
  - The time never moves back to before the earlier look, and it never passes the tap.
  - The same loss remains for lists from this visit (R3-B1).
- **B3 (a button that does nothing on a fresh device): fixed.**
  - With no project counted, there is no `data-seen` button in either branch, and the "Once you tap Mark as seen" line is gone.
  - The sheet says "The count starts from a project's page, once you open it." (P3).
  - Not blocking: P6 shows a similar but harmless case, where the button is offered and writes nothing (see N-A).
- **B4 ("Nothing new" while a project is not counted): fixed.**
  - In P4's six states, "Nothing new" appears in the label or sheet only when every project is counted and compared.
  - A counted project with no look yet reads "Nothing to compare yet in …", in the label too.
  - The test at s020-bell.test.mjs:142 no longer strips the phrase; it now asserts `!/Nothing new/i` (lines 141–147).
- **N1 (a kept list's age missing from the label): fixed.** The label now gives the age (tl-bell.js:230, 234).
- **N2 ("You looked at" using the latest look): fixed.** lookedWords (tl-bell.js:354) gives each project's own look.
- **N3 (a comment sharing a line with an assertion): not fixed.** It is still there at s020-bell.test.mjs:426. Cosmetic.

## Rulings and calls
- **L-0094:**
  - Uncounted projects are named, and "Nothing new" is never said while one is uncounted.
  - A kept list's age is given.
  - No new read is made: timeline.js only reads `world.pages`.
  - Every other connected project is named with how to count it, except the portfolio, which cannot be counted. The ruling's own "asked" line says the portfolio has no page list. See open question 2.
- **L-0095:**
  - Each project has one look, and only counted projects are moved.
  - Looks stay on the device only.
  - "Nothing lost" fails in R3-B1.
  - The kept-list case writes the list's time rather than "the moment" (open question 1).
- **Call: home's ProjectLine.** Holds.
  - A counted, compared project with nothing new reads "nothing new" even while another project is uncounted (P4 quietPlusLab and quietPlusPf).
  - An uncounted project reads "not counted yet", never "nothing new".
  - The portfolio reads its own no-list words.
- **Call: the portfolio is recognised by its page having no `listAt`.** Holds.
  - deskWorld gives `listAt` to every project it builds (timeline.js:342) and none to the portfolio (timeline.js:381). The check is `'listAt' in pg(p)` (timeline.js:658).
  - It is fragile: if `world.pages` ever lacks an entry for a project, the fallback `{}` makes that project read as the portfolio. This is not blocking. An explicit flag would be safer.
- **Call: the Builder's words.**
  - "The count starts from a project's page, once you open it." is plain and true.
  - "Nothing since you looked in …" is plain, and true when the list is as new as the look or newer.
  - It is not quite true when a kept list is older than the look. Probe P4 quietKeptPlusPf: the look was at 6:00 am and the list was read at 2:00 am. The bell compared nothing after the look, yet the label says "Nothing since you looked in Service-Desk. Service-Desk: counted from the list kept from an earlier visit, as read at 2:00 am". The age follows straight after, so this is not blocking (N-B).

## Checklist (OPERATING_MODEL v2.5.1 §12, "Reviewer brief")
1. **Mechanism:** real and not special-cased, apart from R3-B1.
2. **Test changes:**
   - Strengthened: the B4 assertions, the new tests for the portfolio, B2, B3 and N1/N2, the fold mark's position, and the 600 weight.
   - Neutral: view.mjs now passes `bell.seen` to Mark as seen.
   - Gap, not a weakening: the locked J14 test "Mark as seen writes the moment it was pressed" passes only because the S-018 adapter never passes a kept list. The departure from J14 for kept lists is tested only in the desk test.
3. **Likeliest production failures:**
   - R3-B1 (hidden tab or rate limit): not covered.
   - The portfolio's detection relying on a missing key: covered by the DOM test.
   - A Mark as seen button that writes nothing (P6): not covered.
4. **New dependencies, network calls or data flows:** none.
5. **Rulings:** L-0095's "nothing lost" is broken by R3-B1.
6. **Redesigns:** not applicable.
7. **Surface guard:** OK.

## Non-blocking findings
- **N-A.** When every counted project's kept list is older than its look and another project is uncounted, Mark as seen is shown but writes nothing (P6: stored looks unchanged). The cause is the `seenBtn` condition at tl-bell.js:384. It is harmless, but it is a button that does nothing.
- **N-B.** For a kept list older than the look, "Nothing since you looked in X" is said although nothing after the look was compared (P4 quietKeptPlusPf). "Nothing to compare yet" would be truer. In the same state the label names Service-Desk twice.
- **N-C.** The quiet sheet's heading repeats its first line ("Nothing since you looked in Service-Desk", then "Nothing since you looked in Service-Desk (last …)"). Likewise "Not counted yet", then "Not counted yet: …". This is the Design reviewer's to judge.
- **N-D.** N3 at s020-bell.test.mjs:426 is not fixed.

## Open questions
1. Writing a kept list's own time (and, if R3-B1 is fixed, every list's time) departs from J14's "the moment pressed" and L-0095's "writes the moment". Under L-0070, a frozen spec's meaning is the owner's to decide. Should the owner confirm this reading, or should it go in the ledger?
2. L-0094 says every uncounted project is named "with how to count it". The portfolio can't be counted, so the built words say so instead. Is that taken as the ruling's meaning, as the Chief of Staff's call reads it?
3. Process, as in earlier rounds: the reviewer instructions cite docs/archive/OPERATING_MODEL_v2.5.1.md, which Service-Desk does not hold. I used /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md §12 "Reviewer brief" (items 1–7).

## Housekeeping
- When I finished, some processes were still running that I did not start: `node --test --test-reporter=tap tests/acceptance/S-020/`, `…/S-023/` and `…/S-025/`, under `timeout 6600`. I left them alone.
- I edited nothing in the repository. The baseline worktree is removed, and my TMPDIRs are empty.
- Nothing in this report came from memory. I found nothing worth saving.

Run outputs are in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/out3/ (b-/h-S-020.tap, S-023, S-024, S-025.tap, head-npm.txt, status). Probes are in /tmp/claude-0/s/370755368728/scratchpad/rv-bell/probe3/ (p1.mjs, ac5.mjs, flip.py).

Key files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/tl-bell.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/src/lib/scheduler.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-rev-bell/tests/desk/s020-bell.test.mjs
