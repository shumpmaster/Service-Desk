# The Definer's return: S-017, superseding S-016

*Recorded by the Orchestrator (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026, word for word as returned. Brief: docs/briefs/P-005-S-017-definer.md (90f4a693). The commit, 842d5797 on build/definer/S-017 (from origin/item/P-005 at 9705d8ba). The container restarted after the helper ended and before its return was delivered; the return was taken from its SubagentHandback call in its task output file. Tokens and duration: not delivered (the restart).*

---

I've written the new timeline spec (S-017) and committed it on its own branch. Nothing is pushed or merged, and it has not been reviewed yet; its review rounds start again from zero. As you asked, it starts with a pass over every one of the design's 98 card kinds. Each kind now either names the record that makes its event, or says it is not drawn from records and quotes the design's own words on what is missing. A new test fails if any kind is left without a line. That pass turned up more gaps than the reviews had found. Several steps had no source rule, beyond the readiness and automatic-checks lines the last review named: passed spec reviews that were set aside, the build and launch reviews, Triage's returns, and spec, experiment and permission records. All of them now make events. Two things now wait on you:
- **The earlier question about old review files** now covers only files that no card kind names: 572 files in 84 folders. Each file is listed, with the card kinds it was checked against.
- **The question about failed rounds with no log entry** now counts eleven rounds, not nine. It also covers your own spec's hand-run rounds.

There is also one new question for you. For eight card kinds, the records exist but nothing in them tells that kind apart without reading free text, for example which experiment result counts as a pass. None of the questions carries a recommendation. Nothing here is irreversible.

**Six-part contract**
- **Changed:**
  - `specs/S-017.md` (new draft).
  - `specs/S-016.md`: only its status line, now `status: superseded by S-017`.
  - `experiments/P-005-E1.md`: lines 3, 13, 26, 28 and 30 now name S-017 where they cited S-016's AC40, J4 or "Who decided". Line 30 keeps "S-016's open question 14".
  - `experiments/P-005-E2.md`: line 3 now names S-017.
  - One commit, 842d5797, on `build/definer/S-017` (worktree `/home/user/wt-definer-S017`, from origin/item/P-005 at 9705d8ba). Author is `definer <definer@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGMfdSfBcgWxEqp5vaC/definer-S017` and `Spec: S-017`.
- **Why:** the brief `docs/briefs/P-005-S-017-definer.md` (90f4a693) and stop-8's "re-specify (Recommended)".
- **Verified:**
  - `surface_guard.py diff --range 9705d8ba..build/definer/S-017` returned "OK: 1 commit(s) … checked".
  - `spec_check.py status` and `spec_check.py frozen`/`facts --base 9705d8ba` all returned OK.
  - A script compared the J1 table with the card map's Coverage table: 98 lines for 98 rows, family and kind match, and every "not drawn" quote matches the row's "Record missing" text word for word (0 mismatches).
  - The open question 22 file list was generated from `git ls-tree origin/main reviews/` (890 files).
  - Every dispatch-log citation was checked against the line itself.
- **Undone:**
  - No review yet.
  - I did not check the `reviews/` folders on item/P-005 file by file; they are carried from S-016's list.
  - Model-Lab rows were checked on its origin/main for the pre-mortem files only.
- **Needed outside my surface:**
  - Orchestrator: a ledger entry for the supersession (re-specify's effect); `status/P-005.toml` is stale.
  - Chief of Staff: open questions 22, 23 and 24 for the owner.
  - Your attention (open question): `triage/P-005-S-016-round5.md` and `decisions/P-005/stop-8.md` are not on main yet (they arrive with #490).
- **Open questions:**
  1. Rule (R) is my reading of the design. A scheduler log line is a card kind's source only where that kind's "Record exists" cell, or its "Where each kind comes from" entry, names the log; a route alone does not count. So a passed spec review's log line (2026-11.jsonl:249) makes no event, because the design names the verdict file, which is not on main. The Critic should check that reading.
  2. A third readiness FAIL with no card after it (2026-10.jsonl:162) is drawn as "The brief fails its readiness check" from the log line alone. That is also a design reading.

**Per brief item** (S-017 line numbers)
1. The row-by-row pass is the table at :183-284, with rules (R), (S) and (x) at :183. 98 rows: 65 have a source, 7 wait on open question 24, and 26 are not drawn from records (18 name no record; 8 have records the design says hold no such event or the desk does not read). Each line names what was found on main (origin/main 6bcce6e4, which matches the checkout for reviews/, the dispatch log and the card map).
2. The test is `join-test: S-017/J1-rows`, at the end of the J1 test paragraph (:307). It fails on a missing row, an extra line, an empty source, an inexact "Record missing" quote, or unequal counts.
3. Inside the pass (J1 (viii) and (ix), in :181):
   - Readiness PASS lines (:168, :129, :442) make "passes" events. A FAIL line is folded into its dor-fail card's event, so rows 114 and 115 are read together; :162, which has no card, is its own event.
   - The tests-review lines :260, :213, :217 and :221 (third fail, followed by the `third-fail` line :222) make events.
   - The `checks` lines :264, :270, :282 and :298 are "The automatic checks on the builder's work", kind `check`.
   - Reviewer line :300 was checked and is not a source: row 132's record is the verdict, its sources name no log, and `reviews/S-007/_reviewer-build.md` is not on main.
   - A checks round with no log line: a PASS is drawn from the return (the design names "The Critic's return"). A FAIL is not settled by the design (row 125 names only the log), so it goes to open question 23 without a choice.
4. Open question 22 (:515) holds only files no row names: 572 files in 84 directories on main. The six groups, (a) to (f), each name the rows they were checked against, and every file is listed under "Open question 22's files" (:521).
5. Open question 23 (:516) is restated:
   - Ten spec-review rounds, since S-016's round 4 is now `_plan-review-round4.md`.
   - Plus one tests-review round, `reviews/S-009/_critic-checks.md` round 1.
   - S-017's own hand-run rounds are named as the same class.
   - It is limited to failed spec-review and tests-review rounds, and no round is under both 22 and 23.
6. O, P and Q are covered in the lines below.
7. "What changed from S-016" is at :17-38, one line per change, each saying whether a criterion's meaning changed. The Plan review section (:40) reads "None yet; rounds reset by stop-8 (re-specify)."

**Round 5's findings**
- **N:** fixed inside the pass, J1 (viii)(a) to (c) and (ix)(b), with test cases. `_critic-dor.md`, `_critic-checks.md` and `_reviewer-build.md` left open question 22.
- **O:** J1 (vi)'s third step now matches the answer record `decisions/questions/<item>-<gate>-gate[-<n>].md` by name alone. The P-003 sentence and the test case are worded the same way.
- **P:** open question 22's choice (iii) is withdrawn rather than restated. The design now draws the set-aside passing spec rounds from row 117's record (J1 (ix)(a)), and its pull-request half gave no event.
- **Q:** the registrations change line (:37) cites E1:3 ("nothing has been run") and E1:5 (only what the template asks for "is added before the run, never after") for what they actually say.

Files are in /home/user/wt-definer-S017:
- specs/S-017.md
- specs/S-016.md
- experiments/P-005-E1.md
- experiments/P-005-E2.md