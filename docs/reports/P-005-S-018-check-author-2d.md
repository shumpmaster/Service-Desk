Check author, S-018 part 2, brief 2d (with the Chief of Staff's addendum on the cutoff time). Committed on build/check-author/S-018-d2 as 052061e0 (based on 75ae41d7), author `check-author <check-author@agents.invalid>`, trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2d`, `Spec: S-018`, `Outcome:`. Nothing was pushed or merged, and no fakes were committed.

**One thing is unfinished:** the deliberate-break runs on the fake had not all completed when I handed back. 18 of the 59 breaks had finished, each failing at least one test as intended. The other 41 were still running, including all 11 new 2d ones (the 9 breaks and the 2 correct variants that should pass). Their results will be in `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/_summary.txt`, which ends with `DONE` when the run is over.

## 1. What changed (each fix by file:line)
- **C2-AE (T11 read the owner's way, for every kind):**
  - New helper `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-t11.mjs`. It holds the cutoff `DESK_TOOK` = 2026-12-01T02:20:43Z (L-0062 written, 6fa6c955), counted from that moment on, and limits the form to Service-Desk records (`FORM_PROJECTS`, :21-23).
  - `commitOf` matches a commit by any sha of 7 or more characters (prefix match). `commitT11` reads only the last paragraph, which must carry both `Agent-Session:` and `Outcome:`, and uses the committer time.
  - `pullT11` needs the body's own `## Purpose` and uses `created_at`. `PR_OUTCOMES` writes out the outcome sentences of #494 and #497. Any other pull request with the form must draw one whole sentence of its "What this means for you" paragraph.
  - `verdictT11` gives the `Outcome:` line straight after `Verdict:`, with `plain_title` "not recorded", timed by the commit that added the file. Anything else gives "not recorded" for both.
  - `d2-j17-not-recorded.test.mjs`: `outcomes()` now calls `t11Of` (:45-64). The T11 test is at :79.
    - It requires the exact `plain_title` and `outcome` on every record of part 1's cases j1, j2, j16 and ac8, and on history, four-projects and the new case.
    - It names each record of the new case and which side of the cutoff it falls on (:105-110).
    - It checks rows, the ShortCard, the sheet and the bell.
  - New real case `cases/d2/S018-D2-t11-forms.json`:
    - #490: has `## Purpose` but was opened before the cutoff, so "not recorded".
    - Commit ff94249b and the verdict file it added, reviews/490/reviewer.md: made at 02:31:55Z, after the cutoff, so they give their outcomes.
    - #494 and #497: give their titles and outcome sentences.
    - Model-Lab #69: "not recorded" (another project).
  - On part 1's cases at a637c34e it gives exactly the addendum's values:
    - reviews/490/reviewer.md gives its Outcome line;
    - #497 gives its title and "The merge brings this session's records …";
    - #44, #407 and #483 give "not recorded" for both.
  - Open point D2-23 is corrected (d2-README.md:217).
- **C2-AF (milestone order shown on altered cases):**
  - Two new altered cases, each with an `altered` field saying what changed and that no real record exists:
    - `S018-D2-levels-plan-order-altered`: P-005's M9 and M10 lines swapped. Both are Build milestones, so they are siblings. The brief's example, M6 and M7, are in different phases.
    - `S018-D2-first-record-altered`: two real commits given `Spec: S-009` (the earlier) and `Spec: S-014` (the later), with those specs set to `milestones: M10` and `milestones: M9`.
  - The order test is rewritten at `d2-ac47-numbers.test.mjs:184`:
    - it reads levels by their numbers wherever the row is drawn, including under Ahead;
    - it compares every sibling pair;
    - each altered case must compare at least one pair of sibling milestones in its own way and number M10 before M9.
- **C2-AG (project summary):** j17:157 test, at the former :141. It accepts null or "Nothing waits on you" and rejects "not recorded" and `/\b\d+ things? waits? on you/`. It also rejects other "waits on you" wording, which is a little stricter than the brief asked.
- **C2-AH:** D2-23 is rewritten. Rubric D2-16 now says the handover waits in S018-D2-session-batch1, leaving only the pull request kind to the rubric. Rubric D2-18 states the T11 reading (`checks/S-018/review-rubric-d2.md`).
- **C2-AI:** every 10-tap 'load earlier' is now 60 taps: j17:79 rows test, the session-batch1 list, the sprint page, d2-ac12-13-53-56-words.test.mjs:25 and d2-j15-at-work.test.mjs:46.
- **C2-AJ:** `session project` passes if it includes P-005 or "the desk's timeline" (j17 present test, at the former :381).
- **C2-AK:** an event's parent must be the nearest open row above it (d2-ac47-numbers.test.mjs:136-138). D2-17 is updated to say so.
- **C3-AG:** from-d3 -sd-2026-11-13 and -sd-main-pulls were re-copied byte for byte from 918fa757. All seven files now match it. The README case list (:153) and the header of d2-ac12-13-53-56-words.test.mjs:4 now say so.
- **README:**
  - AC55 rows 1-9, 12, 25 and 32 rewritten;
  - case list extended (:146-148);
  - new open points D2-24 and D2-25 (:218-219);
  - every j17 and ac47 line reference renumbered.

## 2. Evidence
- **Good fake:** 118 pass, 0 fail, 1 skipped. ALT=1 gives the same result.
- **T11 test on part 1's newest cases** (root3, a637c34e): passes.
- **Full suite:** 202 tests, 17 pass, 2 skipped, 183 fail.
  - 180 fail only because the adapter does not exist yet.
  - 3 fail because docs/handover E2 is not in this checkout.
- **Surface guard** on 75ae41d7..HEAD: OK. All six join-test markers are present.
- **E-mail addresses** in d2 files: only agents.invalid, noreply@anthropic.com and noreply@github.com.
- **Breaks:** 18 of 59 finished, each failing as intended (results in the scratch folder above). Still running:
  - the rest of the earlier set;
  - the 9 new 2d breaks: date-rule-ignored, pr-form-ignored, pr-outcome-first-sentence, verdict-form-ignored, verdict-title-guess, plan-order-by-id, summary-nr, parent-not-nearest, session-project-wrong;
  - 2 correct variants that should pass: summary-null-ok, session-project-long-ok.
- The fake (`/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs`) now:
  - reads T11 the owner's way;
  - draws not-begun plan milestones under Ahead with numbers;
  - says "Nothing waits on you".

## 3. Open points (new or changed)
- **D2-23:** corrected. Both parts now share one T11 reading.
- **D2-24:** some sides of the T11 rule have no real record.
  - No Service-Desk commit or verdict file holds the form before the cutoff (all branches searched).
  - No other project's commit or verdict file holds it at all.
  - So "made before" is checked only on #490, and "another project" only on Model-Lab #69.
  - Picking a pull request's outcome sentence is a reading of its words. Two are written out; any other must be one whole sentence of the paragraph.
- **D2-25:** milestone order rests on the altered cases. The check assumes a not-begun milestone is drawn as a numbered row of the list, under Ahead or elsewhere. The Critic should confirm that reading.

## 4. Files
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-t11.mjs` (new)
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs`
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac47-numbers.test.mjs`
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs`
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-j15-at-work.test.mjs`
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/d2-README.md`
- `/home/user/wt-check-S018-d2/checks/S-018/review-rubric-d2.md`
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/S018-D2-t11-forms.json` (new)
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/S018-D2-levels-plan-order-altered.json` (new)
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/S018-D2-first-record-altered.json` (new)
- `/home/user/wt-check-S018-d2/tests/acceptance/S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-13.json` and `S018-D3-J4-sd-main-pulls.json` (re-copied)

## 5. For the Chief of Staff
- Part 1's checkout still holds cases older than a637c34e on this branch. The T11 test reads whatever part 1 cases are in the tree when the branches merge, and I checked it against a637c34e.
- I left out the attribution line the environment suggested for commits, because the project rules forbid AI co-author lines.

## 6. Next step
Read `_summary.txt` once it ends with `DONE`, to confirm that the 9 new breaks each fail and that summary-null-ok and session-project-long-ok pass. After that, the focused review of these fixes can run.
