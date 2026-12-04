S-018 part 2, brief 2e: the fixes for C2-AL, C2-AM, C2-AN, C2-AO, C2-AP and C1-X are committed. The break runs had not finished when I was made to hand back, so the four new 2e breaks and variants have no results yet.

Commit 173328f2 on build/check-author/S-018-d2 (based on 052061e0), as `check-author`, with trailers `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2e`, `Spec: S-018` and `Outcome:`. Nothing was pushed or merged, and no fakes were committed.

## 1. Fixes (file:line)

- **C2-AL / C1-V: projects compared by repository name.**
  - In d2-t11.mjs, `FORM_REPOS = ['Service-Desk']`, `repoOf` and `sameProject` sit at :21-26, matching part 1's `repoOf`.
  - `t11Of` now checks `FORM_REPOS.includes(repoOf(e.project))`, so `project: "Service-Desk"` and `"shumpmaster/Service-Desk"` read the same.
  - `PR_OUTCOMES` is keyed by repository name (`Service-Desk#494`, `Service-Desk#497`).
- **C2-AP: pull requests looked up in the event's own project only.** `pullOf` searches only projects whose repository name matches the event's, as part 1 does.
- **C2-AO: verdict files read as part 1 reads them.** `verdictT11(path, e, data)` reads the file only for `review` events, in the event's own project. It allows invisible characters before `Verdict:`, and takes the file's made time from its earliest adding commit on that project's main (`commits`).
- **C1-X (at will): one sentence only.** `outcomeMeets` now accepts exactly one sentence of a pull request's paragraph, split as part 1 splits it, instead of any run of sentences.
- **C2-AM: a real trailer on ffbefc49.**
  - In cases/d2/S018-D2-first-record-altered.json, ffbefc49's message is now `"…(#497)\n\nSpec: S-014\n"`, a trailer paragraph after a blank line. a5bf98b8's `Spec: S-009` stays in its existing trailer paragraph.
  - The `altered` note says a trailer paragraph was added and that `verification.payload` still holds the real messages.
  - README case line :148 says the same.
- **C2-AN: another project's pull requests with the form.**
  - Model-Lab #69 is dropped from cases/d2/S018-D2-t11-forms.json: its body has no `## Purpose` section.
  - In its place are Personal-Org-Operating-Model #65, #66 and #69, each with its own `## Purpose` section, read from GitHub on 3 December. #65 and #66 are the operating model's own batch 1 uptake.
  - d2-j17-not-recorded.test.mjs (about :110-116) requires each of the three to be in the case with its `## Purpose`, and to give "not recorded" for both fields.
  - The rows check now runs on each project's own page.
  - The case's `about` field, README line :146 and D2-24 (:218) are corrected.
  - README row 9 and D2-24 also state the repository-name rule, the verdict-file scope and the one-sentence rule.
  - README j17 line references are renumbered: the T11 test is now at :80.

## 2. Evidence

- **Correct fake:** 118 pass, 0 fail, 1 skipped.
- **T11 test on part 1's newest cases (a637c34e):**
  - passes with the correct fake;
  - passes with `short-project-ok`, the correct variant that writes `project` as "Service-Desk".
- **Full suite:** 202 tests, 17 pass, 2 skipped, 183 fail.
  - 180 fail because the adapter does not exist yet.
  - 3 fail because the E2 file under docs/handover is not in this checkout.
- **Surface guard** (052061e0..HEAD): OK.
- **E-mail addresses in the changed cases:** only agents.invalid, noreply@anthropic.com and noreply@github.com.
- **Break runs:** not finished.
  - Done so far, 6 of 74: date-rule-ignored, plan-order-by-id, pr-form-ignored, pr-outcome-first-sentence, verdict-form-ignored and verdict-title-guess. Each fails at least one test, as it should.
  - Still running, with no result yet:
    - `short-project-ok` (correct variant, must pass);
    - `short-project-nr` (short name with "not recorded" everywhere, must fail);
    - `trailers-git-ok` (correct variant that reads trailers only from the last paragraph, as git does; must pass);
    - `form-every-project` (the form applied in every project from its own uptake, giving Personal-Org-Operating-Model #65, #66 and #69 their titles; must fail);
    - the other three 2d breaks;
    - the 59 earlier ones.
  - Results land in `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/breaks/_summary.txt`, which ends with `DONE`.
  - C2-AO has no break of its own: no record in any case tells the old and new verdict-file scope apart, as round 4 found.
- **Fake:** `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs`.

## 3. Open points

- **D2-24 (corrected):** the only other-project records with the form are Personal-Org-Operating-Model pull requests #64 to #69 that carry `## Purpose` (#64, #65, #66, #67 and #69), all opened before the cutoff. "Another project" is checked on #65, #66 and #69.
- **For the Chief of Staff, not changed by me:**
  - C2-AQ: is a phase-only event drawn after a begun milestone's rows a reading the row form must carry?
  - Should the contract fix J1's `project` as `<owner>/<repo>`? Both parts now compare by repository name.
  - Part 1's matching gap under C2-AN.

## 4. Files (under /home/user/wt-check-S018-d2/tests/acceptance/S-018/)

- d2-t11.mjs
- d2-j17-not-recorded.test.mjs
- d2-README.md
- cases/d2/S018-D2-t11-forms.json
- cases/d2/S018-D2-first-record-altered.json

## 5. Not done

- The brief asked me to wait for the break runs before returning; I was made to hand back first. Before the focused re-check, read `_summary.txt` and confirm:
  - `short-project-ok` and `trailers-git-ok` fail 0 tests;
  - every other entry fails at least 1.

## 6. Next step

A fresh Critic re-checks these lines only, once the break summary shows `DONE` and confirms the above.
