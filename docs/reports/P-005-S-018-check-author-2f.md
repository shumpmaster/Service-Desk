S-018 part 2, brief 2f: the eight tests now take the project from the desk's own output, and the fake passes every d2 check whether it writes short or full names. One thing is not done: the full re-run of the earlier deliberate breaks had only 6 of about 74 runs finished when I was made to hand back. The brief asked me to wait for them.

The work is committed as b6ab1cf4 on build/check-author/S-018-d2, on top of 173328f2. It is committed as `check-author`, with trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2f`, `Spec: S-018` and `Outcome:`. Nothing pushed or merged; no fakes committed.

## 1. Changes (file:line, under tests/acceptance/S-018/)

**New helpers in d2-lib.mjs:**
- `repoName` and `sameRepo` compare projects by repository name.
- `deskProject(caseData, project)` gives the desk's own name for a case's project. It reads it from the reader's events; for a case that hands events straight to the screens, it reads the view's `events`.
- `deskKey(map, project)` finds the desk's own key for a project in a map, such as the bell's counts.

**The eight tests, fixed as one class:**
1. Test 48, AC16 (d2-ac9-14-16-54-home.test.mjs:117): `read_at` is now set where `sameRepo(p.project, bad)`, with `bad` taken from J4's own `project`.
2. Test 62, J13 (d2-j13-addresses.test.mjs:136): `lp = deskProject(levels, …)`.
3. Test 63, J13 awkward (d2-j13-addresses.test.mjs:154): `project = deskProject(data, …)`.
4. Test 68, J14 (d2-j14-last-look.test.mjs:89-91): the bell's count is read under the desk's own key (`deskKey`).
5. Test 75, J15 awkward (d2-j15-at-work.test.mjs:105, :107): J4's deploys are filtered by `sameRepo`, and the page address uses `deskProject`.
6. Test 77, J17 no-plan test (d2-j17-not-recorded.test.mjs:166-167): it loops over the desk's own names for the four projects. Line ~203 had a hard-coded full name for Personal-Org-Operating-Model; that page now takes J4's `project` for Q-033.
7. Test 78, J17 plans test (d2-j17-not-recorded.test.mjs:221): `project = deskProject(levels, …)`.
8. Test 111, J3 awkward (d2-j3-screens.test.mjs:108): `project = deskProject(data, …)`.

**Search of every d2 test:** I looked for any other place that holds a case file's project name against the desk's output, and found none. The other uses read case files only, or compare by short name already:
- home :40 and :65;
- words test;
- j7;
- j13:35, which already uses the reader's own names.

**README:**
- D2-2 (:196) states the ruling, the helpers, and that the fake is run both ways.
- j17 line references are renumbered (tests now start at :80, :164, :218, :262, :281, :291, :308, :355, :398, :456 and :483).

## 2. Evidence

| Run of the whole d2 suite | Result |
|---|---|
| Correct fake, full names | 118 pass, 0 fail |
| ALT=1 | 118 pass, 0 fail |
| `short-project-ok` (fully consistent short-name desk) | 118 pass, 0 fail |
| `short-project-nr` (short names, "not recorded" everywhere) | 1 fail, the T11 test (j17:80), as it should |

- The `short-project-ok` stand-in is now consistent throughout. It shortens the projects in the case's `projects`, `next_reads` and `events`, and in J4's oracle, so every place the fake writes a project uses the short name.
- Full suite: 202 tests, 17 pass, 2 skipped, 183 fail. 180 of the failures say the adapter does not exist yet; 3 are the E2 handover file that is not in this checkout.
- Surface guard on 173328f2..HEAD: OK.
- The previous complete break run (brief 2e, before these edits):
  - every break failed as it should, including `form-every-project`;
  - `trailers-git-ok` passed;
  - the only exception was `short-project-ok`, the inconsistency now fixed.
- This re-run (brief 2f, all 2e breaks plus the 59 earlier ones):
  - finished: date-rule-ignored, plan-order-by-id, pr-form-ignored, pr-outcome-first-sentence, verdict-form-ignored and verdict-title-guess, each failing as it should;
  - still running: the rest;
  - results land in `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/_summary.txt`, which ends with `DONE`.

## 3. Open points
- None new. D2-2 now records the ruling: a desk may write `<repo>` or `<owner>/<repo>`.
- C2-AQ (a phase-only event drawn after a begun milestone's rows) still waits on the Chief of Staff.

## 4. Files (under /home/user/wt-check-S018-d2/tests/acceptance/S-018/)
- d2-lib.mjs
- d2-ac9-14-16-54-home.test.mjs
- d2-j13-addresses.test.mjs
- d2-j14-last-look.test.mjs
- d2-j15-at-work.test.mjs
- d2-j17-not-recorded.test.mjs
- d2-j3-screens.test.mjs
- d2-README.md

The fake is `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs`.

## 5. Not done
I could not wait for the re-run to finish. Before the re-check, read `_summary.txt` once it shows `DONE`, and confirm:
- every break fails at least 1 test;
- `short-project-ok` and `trailers-git-ok` fail 0.

## 6. Next step
Once that summary is confirmed, a fresh Critic re-checks these lines only.
