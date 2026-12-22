Verdict: FAIL
Outcome: Items 3, 4, 6 and 7 are done and nothing that passed before now fails. Item 5 is not: the timeline's answer buttons fill in different text from what Needs you fills in, so a gate Hold or Recycle answered from the timeline would be refused.

**What this means for you:** You can now answer a waiting card or question straight from its sheet on the timeline. But the file those buttons open is not the one Needs you opens for the same answer:
- A gate's Hold or Recycle leaves out the `Reason:` and `Into:` lines the gate needs. If you committed it as it opens, the orchestrator would refuse it and the card would stay open.
- A question's ruling leaves out its `Milestone:` line and the "Question, as put" / "Options, as put" lines.

The rest of round 3 checks out. This was the last round, so this FAIL goes to you. The fix is small: build the buttons the way Needs you does (board.js `answerButtons`), not through links.js `answerPlan`. The brief named `answerPlan`, so the Builder did what it was told. The mismatch is in the brief.

**Process notes**
- **Checklist file:** docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112) is still missing from /home/user/Service-Desk (there is no docs/archive/), so I worked from the brief, as in round 2.
- **PR-body rule:** it does not apply. There is no pull request, only one local commit.
- **Commit d7e93535:** authored by `builder <builder@agents.invalid>`. It carries `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12c`, `Spec: S-020` and an Outcome line, and has no co-author or model lines.
- **Limits kept:** I did not read docs/reports/. wt-review is clean (`git status` is empty). I did not do the Design reviewer's part (items 1, 2 and 8's look).

**What I ran**
- **Copies:** clean `git archive` copies of 35a742c0 and d7e93535 in /tmp/claude-0/s/314175813734/scratchpad/rv12c, with S-024's checks copied in from wt-item. Every run used `S018_CLONES=/home/user` and TMPDIR rv12c/tmp, emptied after each run. I deleted the copies afterwards. The output files are kept at /tmp/claude-0/s/314175813734/scratchpad/rv12c/{base,head}-{S-024,S-023,S-020,desk}.tap.
- **Locked runs, compared by test name** (rv12/cmp.py): identical at both commits, with nothing newly passing, failing or gone.

| Run | 35a742c0 and d7e93535 (pass / fail / skip) |
|---|---|
| S-024 | 348 / 105 / 80 |
| S-023 | 339 / 106 / 80 |
| S-020 | 325 / 114 / 79 |

- **`npm --prefix src test`:** 1814 of 1814 before, 1824 of 1824 after.
  - Two tests in tests/desk/s020-sheets-2.test.mjs were renamed and rewritten as the round 3 rulings require: "The key (11, 14)" now allows no line for commit, decision, answer and other, and "AC21 (15)" now expects the buttons.
  - Ten new round 3 tests pass. None regressed.
- **`npm --prefix src run build`** (in a third copy): PASS, 55 page modules in step. The built src/public matches the committed one (`diff -rq` is empty).
- **`cmp`:** the src/lib and src/public/lib copies are identical for tl-sheets.js, sessionevents.js, tl-home.js, tl-page.js, tl-waiting.js, states.js, links.js and config.js.
- **surface_guard:** `diff --range 225de94f..d7e93535 --branch build/builder/S-020-sheets` gives OK, 4 commits. On 35a742c0..d7e93535 it gives OK, 1 commit.
- **`v3_checks.py scope --base 225de94f`:** FAIL, 6 flags:
  - 5401afdf: tl-page.js, tl-sheets.js
  - 35a742c0: sessionevents.js, tl-page.js, tl-sheets.js
  - d7e93535: src/lib/tl-sheets.js (new)
  - S-020's Areas cover all six (specs/S-020.md:806, "src/lib/** (… named among them)"). This is the same fault in the check as in rounds 1 and 2 (L-0088).
  - None is a risk path (governance/risk-paths.toml:22-24), and nothing in src/notify imports tl-sheets.js.
  - Merging still needs a ledger entry like L-0088, or a fix to the check.

**Findings**

1. **BLOCKING: item 5 / AC21, the answer text is not Needs you's.**
   - **Where:** src/lib/tl-sheets.js, `answersOf` (around :743-754) calls links.js `answerPlan` (src/lib/links.js:113). The core desk's Needs you no longer uses `answerPlan`: every button there is board.js `answerButtons` (src/lib/board.js:448), which builds the text with sandbox.js `composeAnswer` (src/lib/sandbox.js:818) and the link with `boxPlan` (:680). Both end in the same `newFileUrl`. The only callers of `answerPlan` are now the timeline's.
   - **What I saw:** I ran both on the same choices with a v3 project.
     - Gate hold: the timeline gives `Decision: hold\n`. Needs you gives `Decision: hold\n\nReason: \n`.
     - Gate recycle: the timeline gives `Decision: recycle\n`. Needs you gives `Decision: recycle\n\nInto: \nReason: \n`. The orchestrator refuses a gate hold without a `Reason:` line, and a recycle without one `Into:` line and a `Reason:` line (governance/checks/orchestrator.py:1488-1495).
     - Question A: the timeline gives `Ruling: A\n\nQuestion: questions/<name>.md\n`. Needs you adds the `Milestone:` line (S-001 AC53, J2, sandbox.js:833-837), then "Question, as put" and "Options, as put".
     - The copy-cause words differ too: links.js COPY_WORDS against boxPlan's "Too long to prefill, …".
   - **Why it blocks:** AC21 (S-020:468) says the answer "opens GitHub's new-file page with the answer filled in, as the desk does today". Brief item 5 asks for "the same answer buttons the core desk's Needs you draws".
   - **Why the tests miss it:** the locked S-018 J6 cases check only `Decision: <word>` and `Ruling: <letter>` (for example tests/acceptance/S-018/cases/d3-j6/S018-D3-J6-gate-hold.json), so they pass either way.
   - **Who caused it:** the brief told the Builder to reuse `answerPlan`. The fault is in the brief, not in how it was followed.
   - **Fix:** take each button's text and plan from board.js `answerButtons`, or `answerText` plus `boxPlan`. That still adds no read and no new link form.

2. **Item 5's other parts: met.**
   - No read is added: `projectConfigOf` and config.js are the generated J7 config, with no fetch.
   - No new link form: the links come from `newFileUrl` through `cappedNewFileLink`.
   - Labels match `answerButtons`: "Answer: <word> ↗" on a card, the word capitalised on a gate, "Answer <letter> ↗" on a question.
   - Copy matches the core desk's: a per-choice Copy only where the link can't carry the text, its aria "Copy: <label>", "Copied" on success, a failure message on failure, and the link also copying on click as sandbox.js answerLink does.
   - The comment at :715 is corrected.

3. **Not blocking: small differences from Needs you's Copy.**
   - The failure words are "Copy failed: select the text above", where choiceCopy says "Copy failed: select the text in the fold below" (src/public/sandbox.js:3245). The timeline's text sits above the button, so its words are accurate there.
   - There is no AC77 re-read before the link, consistent with "add no read".
   - `answered` is always null.

4. **Item 3: met** (tl-sheets.js:104-131).
   - Failure is "What a failure card is: the work could not go on." (README.md:80).
   - Commit, decision, answer and other have no line, and the sheets draw none (`kindWhat` returns null).
   - The ruling line is kept.
   - The merge event takes the Glossary's Branch entry exactly (v56:8687).
   - Research takes the Researcher entry exactly (v56:12027).
   - Hold, missing card and merge-by-hand take KIND_LINES (src/lib/waiting.js:9-11).

5. **Item 4: met.** `runRow` (tl-sheets.js, around :885) uses states.js `runState`, which gives J2's words: timed_out is Failed, queued and pending are Queued, and anything else is other with GitHub's own word.

6. **Item 6: met.** WRITTEN_BY takes the dated form. On docs/handoff/P-002-brief-notes.md, `readRecord` gives writer "the Chief of Staff" and the preamble as the grey summary (`openingIsSummary` true), never the opening.

7. **Item 7: met.**
   - Re-scope's and stop's words are README.md:60 and :59 (stop without its parenthetical), and confirm stays null.
   - Not blocking: "don’t" uses a curly apostrophe where README has a straight one. I leave that to the Design reviewer.

**Open questions**
1. **Item 5's means and ends:** should the fix reuse board.js `answerButtons` (the text Needs you actually writes)? The brief's `answerPlan` is no longer what Needs you uses.
2. **Scope flags:** they still need a ledger entry like L-0088, or a fix to v3_checks' reading of S-020:806.
3. **Checklist pointer:** the reviewer's checklist pointer (docs/archive/OPERATING_MODEL_v2.5.1.md, L-0112) still names a file that does not exist.
