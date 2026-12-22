Verdict: PASS
Outcome: Round 2 fixes all six of round 1's blocking findings and items 11 to 14, its locked checks now pass where they should, nothing that passed before fails, and the one claim I could not confirm (item 15) does not block.

**Process notes**
- **Checklist file missing:** my instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112), but that file does not exist in this repository, the same as in round 1. I worked from the brief instead: /home/user/Service-Desk/docs/briefs/P-005-S-020-sheets-review-2.md.
- **PR-body rule:** the rule that a PR body opens with "What this means for you" does not apply here. There is no pull request, only one new local commit.
- **Commit 35a742c0:** authored by `builder <builder@agents.invalid>`. It carries `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12b`, `Spec: S-020` and an Outcome line, and has no co-author or model lines.
- **Limits I kept:** I did not read docs/reports/. wt-review is untouched (`git status` is clean). I did not do the Design reviewer's part.

**What I ran**
- **Copies:** clean copies of 29dcbd5f and 35a742c0 made with `git archive`, in /tmp/claude-0/s/314175813734/scratchpad/rv12b/{base,head}. S-024's checks were copied in from wt-item and deleted afterwards. Every run used `S018_CLONES=/home/user` with its own TMPDIR, emptied after each run.
- **Outputs:** /tmp/claude-0/s/314175813734/scratchpad/rv12b/{base,head}-{S-024,S-023,S-020,desk}.tap. I compared them by test name with /tmp/claude-0/s/314175813734/scratchpad/rv12/cmp.py. The base run gives exactly round 1's head numbers.

| Run | 29dcbd5f (pass / fail / skip) | 35a742c0 (pass / fail / skip) | Now pass | Newly fail |
|---|---|---|---|---|
| S-024 | 343 / 110 / 80 | 348 / 105 / 80 | 5 | 0 |
| S-023 | 335 / 110 / 80 | 339 / 106 / 80 | 4 | 0 |
| S-020 | 321 / 118 / 79 | 325 / 114 / 79 | 4 | 0 |

- **Tests that now pass:**
  - In all three runs: d2-j17 "J17, AC55, AC51, J16 (present)" (:401), AC57 S018-D3-AC57B-gate, AC57B-handover and AC57B-question.
  - In the S-024 run only, also: "J17, AC55 (T21, T13, …)" (:331, the whole choice words).
- **`npm --prefix src test`:** 1797 of 1797 before, 1814 of 1814 after. There are 17 new tests, and none regressed or disappeared.
- **`npm --prefix src run build`** (in a third copy): PASS, 55 page modules in step.
- **`cmp`:** the src/lib and src/public/lib copies of sessionevents.js, tl-home.js, tl-page.js and tl-sheets.js are identical.
- **surface_guard:** `diff --range 225de94f..35a742c0 --branch build/builder/S-020-sheets` gives OK, 3 commits checked. The same command on 29dcbd5f..35a742c0 gives OK, 1 commit.
- **`v3_checks.py scope --base 225de94f`:** FAIL with 5 flags:
  - 5401afdf: src/lib/tl-page.js, src/lib/tl-sheets.js
  - 35a742c0: src/lib/sessionevents.js, src/lib/tl-page.js, src/lib/tl-sheets.js
  - S-020's Areas cover all five. specs/S-020.md:806 reads "src/lib/** (src/lib/api.js, … named among them)", and the check treats the bracketed list as part of the path, the same tooling fault as in round 1 and L-0088.
  - None of the five files is a risk path (governance/risk-paths.toml:22-24), and the sender (src/notify) imports none of them.
  - This is not the Builder's fault, but merging still needs a ledger entry like L-0088, or a fix to the check.

**Round 1's blocking findings**
1. **AC57, gate cards: fixed.** `gateCaseOf` and `decodedCard` read the plain parts from the gate case file the card names (src/lib/tl-sheets.js:687 onward). AC57B-gate passes in all three runs.
2. **AC57, the handover kind: fixed.** `recordPathOf` now gives a handover its session lines, and `handoverWordsOf` reads the end line's `snapshot`, checked by `snapshotOk`. AC57B-handover passes.
3. **AC57/AC55, choice words: fixed.** A question keeps its whole choice text, " — " and what follows included (src/lib/tl-sheets.js:644 onward). d2-j17:331 passes in the S-024 run.
4. **AC57, `would_change`: fixed.** The full stop is kept, and AC57B-question passes.
5. **AC51: fixed.** d2-j17:401 passes in all three runs.
   - J16 (src/lib/sessionevents.js) now reads name, from_handover, project, context_used, handover_required, handover and snapshot.
   - "It took" gives the time, and the tokens even when no context share is recorded (`spanOf` and `itTookOf`).
   - pagePlaces now takes the event at the pointer.
   - The reader shows a handover in the card map's parts (`handoverReaderParts`).
   - See open question 1 on which handover the card opens.
6. **AC13, a pull request's checks: fixed, with no new read.** `pageExtras` (src/lib/tl-sheets.js:835-842) matches runs by head sha, using `snap.pullPages` and `snap.checkPages`. The scheduler already holds both (src/lib/scheduler.js:1972). Where nothing is read, the sheet says "Its checks are not read yet."

**J16 against the batch 1 rules (governance/checks/v3_checks.py:2645-2745)**
- **Keys:** J16 reads each batch 1 key from the lines that rule allows it on: name and from_handover on the start line, handover_required on a check-in or end line, context_used, handover and snapshot on the end line, plus check-in context_used.
- **Forms:** each key is accepted only in the form SESSION_TYPES fixes. That covers the name rule with the same code pattern, a share from 0 to 1, a flag with exactly `reason`, and a snapshot with exactly the eight keys, the five outlooks and the three marks. Anything else reads "not recorded", and the locked "J17 (unreadable)" test passes.
- **Small differences, not blocking:**
  - `project` is read only from the start and end lines (sessionevents.js:126), though the rule allows it on any line.
  - A latest `context_used: null` gives "not recorded" without falling back to the usage peak (:142).
  - `nameOk` counts length in UTF-16 units, where Python counts characters (:62).

**Placement, checked against AC51**
- **Placed by its own record:** a session whose record names a piece is placed by that record, not marked reconstructed (sessionevents.js:159; tl-page.js:414-424).
- **No record:** it is placed only where its own commits touch a piece, marked reconstructed.
- **Otherwise:** in no project's list.
- **Edge, not blocking:** `named` is built from every project's sessions by session id (tl-page.js:420). So if two repositories both had lines for one session id, both would place it.

**Items 11 to 14: all done**
- **11:** the kind word is "Check", decisions/ files are "Decision", and the choice list stops at "Also accepted". I confirmed this on queue/P-005-dor-3.md and P-005-criteria-8.md.
- **12:** the reader's top line gives who wrote it and when, and "Open on GitHub" uses the record's own `@version`.
- **13:** a dotted word opens Words with its entry lit, closing returns to where it was opened from, and the reader's back link names what opened it.
- **14:** every sheet's top has the kind's icon, its word and the line on what it is.
- **Stop-card words:** CHOICE_WORDS and GATE_WORDS match v56's PWANS and PWGATE (timeline-v56-craft.html:8645-8654).

**Item 15: the Builder's claim is only partly true (not blocking)**
- **What is true:** nothing in the timeline's code (src/lib/tl-*.js) draws AskSheets or answer buttons, and the timeline's Needs you is not built.
- **What is not:** answer buttons are built elsewhere. `answerButtons` in src/lib/board.js:448 (AC80) makes them, and the core screens draw them (src/public/sandbox.js:2920, :3412, :3515).
- **Comment to correct:** "not built yet" (src/lib/tl-sheets.js:715) is accurate about the timeline's Needs you, but "not built anywhere" is wrong.

**Other findings, not blocking**
- **"Written … by" with a date in between:** the preamble rule `^Written by` (tl-sheets.js:315) misses "*Written 2026-11-04 by …*" (docs/handoff/P-002-brief-notes.md:3). There, the preamble becomes the reader's opening.
- **Checks that still fail:** d2-j17:265 (a run's session), the AC53 Words checks (`AI sessions`, J4's names) and d2-j17 test 7 (a project still "Checking"). Each is already ruled to the owner or to S-025.

**Open questions**
1. **The part 34 handover card now shows part 35.** `handoverOf` (src/lib/tl-sheets.js:516) also matches a handover by the session that *started from* it. So the list's part 34 item (written by session_…HGHq66) opens a card titled part 35, with part 35's parts and "Read the handover" pointing to part 35. Two list items open the same card, and part 34's own words are never shown on a card. The locked check needs this, because `sessionViews` takes the first handover event, which is part 34 (d2-j17:353). I raised the "wrote, not started from" point myself in round 1. Is the locked check right here, or should a handover's card always show its own file?
2. **Item 15:** should the wait sheet reuse `answerButtons` from board.js now, or wait for the timeline's Needs you?
3. **Scope flags:** they still need a ledger entry like L-0088, or a fix to the check, before merging.
4. **Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112) is still missing from Service-Desk. Should the reviewer's instructions point to the brief or AGENTS.md instead?
