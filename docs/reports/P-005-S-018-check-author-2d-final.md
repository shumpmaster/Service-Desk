S-018 part 2, brief 2d: all six findings are fixed and committed, and every check now fails on its deliberate break. This updates my earlier report, whose break runs had not finished.

Commit 052061e0 on build/check-author/S-018-d2 (based on 75ae41d7), as `check-author`, with the trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2d`, `Spec: S-018` and `Outcome:`. Nothing pushed or merged; no fakes committed.

## 1. Fixes, by file:line

**C2-AE: plain title and outcome read as the owner ruled, for every kind**
- New helper `d2-t11.mjs`. Its `t11Of` gives each event a plain title and outcome:
  - **The cutoff:** only Service-Desk records made at or after 2026-12-01T02:20:43Z count (L-0062, 6fa6c955; set at :21-23). "Made" means a commit's committer time, a pull request's `created_at`, or the committer time of the commit that added a verdict file.
  - **A commit:** found by any sha of 7 characters or more. It counts only if its last paragraph has both `Agent-Session:` and `Outcome:`.
  - **A pull request:** its body must have its own `## Purpose` section. `PR_OUTCOMES` writes out the outcome sentences of #494 and #497. Any other must give one whole sentence of its "What this means for you" paragraph.
  - **A verdict file:** the `Outcome:` line right after `Verdict:`; the plain title is "not recorded".
  - **Anything else:** "not recorded" for both.
- `d2-j17-not-recorded.test.mjs`:
  - `outcomes()` now uses `t11Of` (:45-64).
  - The T11 test (:79) requires the exact values on every record in part 1's j1, j2, j16 and ac8 cases. It also covers the history, four-projects and new t11-forms cases, and names each of the new case's records with the side of the cutoff it falls on (:105-110). Rows, the ShortCard, the sheet and the bell are all checked.
- New real case `S018-D2-t11-forms`:
  - #490: has `## Purpose` but was opened before the cutoff, so "not recorded".
  - Commit ff94249b and the verdict file it added, reviews/490/reviewer.md: made after the cutoff, so they give their outcomes.
  - #494 and #497: their titles and outcome sentences.
  - Model-Lab #69: "not recorded", since only Service-Desk has taken the form.
- On part 1's cases at a637c34e this gives exactly the addendum's values:
  - reviews/490/reviewer.md gives its `Outcome:` line;
  - #497 gives its title and its outcome sentence;
  - #44, #407 and #483 give "not recorded" for both.
- Open point D2-23 is corrected (d2-README.md:217).

**C2-AF: milestone order on altered cases**
- `S018-D2-levels-plan-order-altered`: P-005's M9 and M10 lines are swapped. I used M9 and M10 rather than the brief's M6 and M7 because M6 is a Design milestone and M7 a Build one, so they are not siblings.
- `S018-D2-first-record-altered`: two real commits are given `Spec: S-009` (earlier) and `Spec: S-014` (later), and those specs read `milestones: M10` and `milestones: M9`.
- Each has an `altered` field saying what changed and that no real record exists.
- The order test is rewritten at d2-ac47-numbers.test.mjs:184:
  - it reads each level by its number, wherever the row is drawn, Ahead included;
  - it compares every sibling pair;
  - each altered case must compare at least one pair of sibling milestones in its own way, with M10 numbered before M9.

**C2-AG: the project summary**
- The j17:157 test now accepts null or "Nothing waits on you". It rejects "not recorded" and any count (`/\b\d+ things? waits? on you/`).
- It also rejects any other wording that says something waits on you, which is a little stricter than the brief asked.

**At-will fixes**
- **C2-AH:** D2-23 is rewritten. Rubric D2-16 now says the handover waits in S018-D2-session-batch1. Rubric D2-18 states the T11 reading.
- **C2-AI:** every 10-tap "load earlier" is now 60 taps: in j17, at d2-ac12-13-53-56-words.test.mjs:25 and at d2-j15-at-work.test.mjs:46.
- **C2-AJ:** `session project` now accepts any words that include P-005 or "the desk's timeline".
- **C2-AK:** an event's parent must be the nearest open row above it (d2-ac47-numbers.test.mjs:136-138). D2-17 is updated to match.
- **C3-AG:** the from-d3 cases -sd-2026-11-13 and -sd-main-pulls are re-copied byte for byte from 918fa757; all seven now match it. The README (:153) and the header of the words test (:4) say so.

**README:** AC55 rows 1-9, 12, 25 and 32 rewritten; the case list extended; open points D2-24 and D2-25 added; line references renumbered.

## 2. Evidence
- **Correct fake:** 118 pass, 0 fail, 1 skipped. ALT=1 gives the same.
- **T11 test on part 1's a637c34e cases:** passes.
- **Breaks:** all 57 deliberate breaks fail at least one test.
  - The new ones each fail one: date-rule-ignored, pr-form-ignored, pr-outcome-first-sentence, verdict-form-ignored, verdict-title-guess, plan-order-by-id, summary-nr, parent-not-nearest, session-project-wrong.
  - The two correct variants, summary-null-ok and session-project-long-ok, fail nothing.
- **Full suite:** 202 tests, 17 pass, 2 skipped, 183 fail. 180 fail only because the adapter does not exist yet; the other 3 because the E2 result file under docs/handover is not in this checkout.
- **Surface guard** (75ae41d7..HEAD): OK. All six join-test markers are present.
- **E-mail addresses** in d2 files: only agents.invalid, noreply@anthropic.com and noreply@github.com.

## 3. Open points
- **D2-24:** some parts of the T11 rule have no real record to test on.
  - No Service-Desk commit or verdict file holds the form before the cutoff (all branches searched), and no other project's commit or verdict file holds it at all.
  - So "made before the cutoff" is tested only on #490, and "another project" only on Model-Lab #69.
  - Picking a pull request's outcome sentence is a reading of its words: two are written out, and any other must be one whole sentence of its paragraph.
- **D2-25:** milestone order rests on the two altered cases. The check assumes a milestone not yet begun is drawn as a numbered row of the list, under Ahead or elsewhere. The Critic should confirm that reading.

## 4. Files (under /home/user/wt-check-S018-d2/)
- tests/acceptance/S-018/d2-t11.mjs (new)
- tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
- tests/acceptance/S-018/d2-j15-at-work.test.mjs
- tests/acceptance/S-018/d2-README.md
- checks/S-018/review-rubric-d2.md
- tests/acceptance/S-018/cases/d2/S018-D2-t11-forms.json (new)
- tests/acceptance/S-018/cases/d2/S018-D2-levels-plan-order-altered.json (new)
- tests/acceptance/S-018/cases/d2/S018-D2-first-record-altered.json (new)
- tests/acceptance/S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-13.json and S018-D3-J4-sd-main-pulls.json (re-copied)

The fake used for the evidence is /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs, and the break results are in /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/_summary.txt.

## 5. For the Chief of Staff
- This branch still holds part 1's cases from before a637c34e. The T11 test reads whatever part 1 cases are in the tree when the branches merge; I checked it against a637c34e.
- I left the suggested attribution line out of the commit because the project rules forbid AI co-author lines.

## 6. Next step
The focused review of these fixes can run on 052061e0.
