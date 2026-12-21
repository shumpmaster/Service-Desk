Verdict: PASS
Outcome: Both fixes are in and nothing that passed before fails: the timeline's answer buttons now fill in exactly the answer Needs you fills in (a gate's Hold and Recycle included), and a branch's sheet carries the Glossary's Branch line.

**What this means for you:** The timeline's buttons now open the same GitHub page, with the same answer filled in, as the Needs you buttons for the same choice:
- A gate's Hold opens with its `Reason:` line, and Recycle opens with its `Into:` and `Reason:` lines. A gate always offers Proceed, Hold, Recycle and Kill.
- A question's answer carries its `Milestone:` line, "Question, as put" and "Options, as put".

Just as on Needs you, you still type the reason (and, for a recycle, the phase) before committing. With those filled in, the orchestrator accepts the answer. A branch's sheet now says what a branch is; a merge's sheet shows no line. Round 4 was limited to these two fixes, and both are met.

**Process notes**
- **Checklist file:** docs/archive/OPERATING_MODEL_v2.5.1.md is still missing from /home/user/Service-Desk. I used the copy at /home/user/Personal-Org-Operating-Model/docs/archive/OPERATING_MODEL_v2.5.1.md (§12, "Reviewer brief", items 1 to 7), with the brief's own checks added on top.
- **PR-body rule:** it does not apply. There is no pull request, only one local commit, so there is no "What this means for you" paragraph to check.
- **Commit c1fd9324:**
  - Authored by `builder <builder@agents.invalid>`, with `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12d` and `Spec: S-020`.
  - No co-author lines and no model names.
  - The Outcome: trailer is missing (see finding 6).
- **Limits kept:**
  - I did not read docs/reports/ or the Builder's returns.
  - wt-review is clean at c1fd9324.
  - I did not do the Design reviewer's part.
  - The only files I wrote were in my scratch area, outside the project: run outputs in rv12d and one comparison script.

**What I ran**
- **Copies:** clean `git archive` copies of d7e93535 and c1fd9324 in /tmp/claude-0/s/314175813734/scratchpad/rv12d, with S-024's checks copied in from wt-item.
  - Every run used `S018_CLONES=/home/user` and TMPDIR rv12d/tmp, emptied after each run.
  - I then deleted the copies. The output files are kept at /tmp/claude-0/s/314175813734/scratchpad/rv12d/{base,head}-{S-024,S-023,S-020,desk}.tap.
- **Locked runs, compared by test name** (rv12d/cmp.py): identical at both commits, with nothing newly passing, failing or gone.

| Run | d7e93535 and c1fd9324 (pass / fail / skip) |
|---|---|
| S-024 | 348 / 105 / 80 |
| S-023 | 339 / 106 / 80 |
| S-020 | 325 / 114 / 79 |

- **`npm --prefix src test`:** 1824 of 1824 before, 1829 of 1829 after. The five new tests are the round 4 ones in tests/desk/s020-sheets-4.test.mjs. Nothing regressed and nothing disappeared.
- **Build:** `npm --prefix src run build`, run in a third copy, gives "build: PASS (3 connected projects; 55 page modules in step)". The built src/public matches the committed one (`diff -rq` is empty).
- **`cmp`:** the src/lib and src/public/lib copies are identical for tl-sheets.js, board.js, sandbox.js, records.js, sessionevents.js, tl-home.js, tl-page.js, tl-waiting.js, states.js, links.js and config.js.
- **surface_guard:** `diff --range 225de94f..c1fd9324 --branch build/builder/S-020-sheets` gives OK, 5 commits. On d7e93535..c1fd9324 it gives OK, 1 commit.
- **Comparison against Needs you** (/tmp/claude-0/s/314175813734/scratchpad/rv12d-scripts/eq.mjs):
  - **Scope:** every queue card and question in the four clones (Service-Desk, Model-Lab, Personal-Org-Operating-Model and the c1fd9324 copy). Each was run with linkCap 6000 and 100, and with content prefill on and off.
  - **What it compares:** the timeline's `answersOf` against board.js `answerButtons` for the text, label and plan (link, copy text and cause words). It also checks that each link and each cause's words appear in the rendered sheet.
  - **Result:** 1640 buttons compared, 88 of them on gates, and 0 differences. Every gate's choices start with proceed, hold, recycle and kill. No choice is left without a button.
- **Probe of the two rulings:**
  - A stop card with a choice `parseCard` misses ("- Re-scope (`re-scope`) — …") still gets "Answer: re-scope ↗". Its text, `Decision: re-scope\n\n`, is Needs you's own `answerText`, and its link comes from `boxPlan`.
  - A launch gate listing only proceed and hold, plus "Also accepted, as before: `build`", offers exactly the four rulings, without `build`.
- **Orchestrator answer check:** I copied the check's logic into a small script (DECISION_RE taken from orchestrator.py:156, plus the logic at :1430-1495).
  - Opened as-is, Hold and Recycle are refused for having no reason, exactly as Needs you's own Hold and Recycle are.
  - With the `Reason:` filled in (and `Into: Discovery` for a recycle), they pass at dor, criteria and launch.
  - Round 3's text, `Decision: hold\n`, could never pass, because it has no `Reason:` line.
- **`v3_checks.py scope --base 225de94f`:** FAIL, 7 flags. They are the six from round 3 plus c1fd9324's src/lib/tl-sheets.js. All are covered by S-020's Areas (specs/S-020.md:806): this is the same fault in the check as before (L-0088).

**Findings, by checklist item**

1. **Mechanism, not just passing tests (non-blocking, met).**
   - **Fix 1:** src/lib/tl-sheets.js `answersOf` (around :772-797) now calls board.js `answerButtons` with a Needs you item built from the record already read (`needsYouItem`, around :743-754). A choice Needs you's parser misses falls back to `answerText` plus `boxPlan`.
   - **Gates:** `gateRulings` (around :732-737) puts GATE_STANDARD_WORDS first, filling a ruling the card doesn't list from the design's words with its parts "not recorded".
   - **v2.5 questions** stay as text to copy (AC19).
   - **Fix 2:** in `KIND_WHAT` (:124), `merge` became `branch`. events.js:300 and :319 emit `branch` events, so the line shows. A merge wait card keeps KIND_LINES.merge through `kindWhat` (:133).
   - Nothing is special-cased or hard-coded.
2. **Test-file changes (non-blocking).**
   - **s020-sheets-4.test.mjs (new):** it strengthens coverage. It compares against `answerButtons` directly, using the repository's real gate (queue/P-003-criteria-13.md) and stop card (queue/P-001-stop-6.md).
   - **s020-sheets-2.test.mjs:222:** neutral. A merge now expects no line, as the brief asks.
   - **s020-sheets-3.test.mjs:**
     - The gate fixture moved from P-005-design-2 to P-005-dor-2. This is neutral and correct: `design` is not a gate word (src/lib/j11.js:24, `dor`/`criteria`/`launch`), so the old fixture was not a real gate.
     - :149 now overwrites `plan.url` with the new expected link rather than asserting `answerPlan`'s. This is neutral: the rendered-href check after it is stricter than before.
     - The cause-words check is now stricter: it uses `boxPlan`'s words and requires links.js COPY_WORDS to be absent.
3. **Likeliest production failures (non-blocking, covered).**
   - **A gate answered from the timeline being refused:** the fields now match Needs you's, as shown above.
   - **A record not in `files`:**
     - A gate still gets the four buttons.
     - A question gets Needs you's single "Answer ↗" button, exactly as Needs you does.
     - The page passes `files` as before (src/lib/tl-page.js:340, :355).
   - **The public copy drifting from src/lib:** `cmp` shows the copies identical and the build is in step.
4. **New dependencies, network calls or reads (non-blocking, none).**
   - tl-sheets.js now imports board.js and sandbox.js. None of their imports (model.js, j22.js, sheets.js, page.js, timeline.js and others) runs code at load.
   - The diff adds no fetch or API call. The only `readFileSync` is in the new test.
   - The page-module count is unchanged (55), and there is no new link form: every link still comes from `newFileUrl` through `boxPlan`.
5. **Active rulings (non-blocking, met).** Both L-0070 rulings in the brief hold: a gate offers only the four standard rulings plus the card's current options, and a choice Needs you's parser misses still gets a button built from Needs you's own functions. The owner's card (P-005-piece12-stop.md) limited the round to two fixes, and nothing else changed.
6. **Commit trailer (non-blocking).** c1fd9324 has no `Outcome:` trailer. AGENTS.md:74 (L-0164) asks for one on v3 agent commits, and all four earlier commits of the piece carry one. No tool checks this; the desk would show "not recorded" for it.
7. **Surface (non-blocking, met).** surface_guard gives OK on both ranges. The scope flags are the known check fault covered by S-020:806. Merging still needs a ledger entry like L-0088, or a fix to the check.

**Open questions**
1. **Outcome: trailer:** should the merge commit carry the missing `Outcome:` line, or is "not recorded" accepted for c1fd9324?
2. **Scope flags:** they still need a ledger entry like L-0088, or a fix to v3_checks' reading of S-020:806, before merging.
3. **Checklist pointer:** the system's pointer to docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112) still names a file that is not in Service-Desk. I used the Personal-Org-Operating-Model copy.
