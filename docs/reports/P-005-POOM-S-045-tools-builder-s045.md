*Recorded verbatim by the Orchestrator from the helper's return (tools-builder-s045), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

S-045 (both reading fixes) is built and every check passes. The tip is **9041d69cfe9ac5ab7ed180724354d2fc229c06dd**, on `build/tools-builder/S-045`, one commit on a09c240. It is committed locally and not pushed. The full suite passes on the base and on the head, and AC3 matches the spec's figures. One thing differs from the spec: at Service-Desk's current item/P-005 tip, the desk's own copy already gives no scope finding before the fix (explained under AC3 (d)).

## 1. Changed, by file
- `/tmp/claude-0/s/249873984055/scratchpad/wt-poom-tb/tools/v3_checks.py`
  - **AC1:** added `_TRACED_CRITERION_RE = re.compile(r"^- (?:\*\*)?AC(\d+[a-z]*)(?!\d)")`. `criteria()` now uses it in place of `_CRITERION_RE`. `_TRACE_RE` is now `\[trace:\s*(V\d+)\s*→\s*AC(\d+[a-z]*)\s*\]`. `_CRITERION_RE`, `criterion_blocks`, `criteria_strays` and the `fixes:`/`Fixes:` forms are unchanged. The usage text's `trace` paragraph now says a criterion's id may carry lower-case letters after its number (model S-045 AC1).
  - **AC2:** added `strip_area_notes(line)` with its helpers `_matching_close` and `_NOTE_PATTERN_RE`. `areas_touched` calls it after removing the list marker and before the comma split. It removes a bracketed note when the item is one pattern, then whitespace, then `(` or `[` closed on the same line (nested brackets matched in pairs), followed only by an optional full stop and then a comma or the line's end. The rest of the line is read as before.
  - The `areas_touched` docstring now cites model S-045. The `scope` usage paragraph gains the spec's sentence, wrapped over two lines.
- `/tmp/claude-0/s/249873984055/scratchpad/wt-poom-tb/tests/test_s045_check_faults.py` (new, 23 tests). No fixture directory was needed; the two Service-Desk lines are inline and verbatim.
  - **AC1**, `LetteredTraceTests` (end to end with `trace`, targets V1 and V9):
    - `test_a_numbered_and_lettered_criteria_each_carrying_their_own_trace_pass`
    - `test_b_lettered_criterion_without_trace_is_named_whole`
    - `test_c_lettered_criterion_tracing_its_number_alone_is_drift`
    - `test_d_numbered_criterion_tracing_a_lettered_id_is_drift`
    - `test_e_lettered_criterion_tracing_an_unknown_target`
    - `test_f_service_desk_lines_verbatim_pass`
    - `test_upper_case_letter_is_read_as_today`
  - **AC1**, `LetteredReadersTests`:
    - `test_g_criterion_blocks_and_strays_read_the_number_alone`
    - `test_criteria_reads_the_id_whole`
    - `test_the_bullet_pattern_itself_is_unchanged`
    - `test_usage_text_names_the_lettered_id`
  - **AC2**, `AreaNoteTests`:
    - `test_a_round_bracket_list_after_a_pattern`
    - `test_b_notes_saying_only_do_not_narrow`
    - `test_c_note_ending_with_a_full_stop`
    - `test_d_square_bracket_after_a_backticked_pattern`
    - `test_e_nested_bracket_in_a_note`
    - `test_f_exclusion_with_a_note`
    - `test_g_other_forms_read_as_at_the_base` (each base output written out literally)
    - `test_list_markers_and_several_lines`
    - `test_docstring_and_usage_cite_the_rule`
  - **AC2**, `AreaNoteScopeTests` (end to end with `scope`):
    - `test_h_path_under_the_pattern_passes`
    - `test_i_path_outside_the_pattern_fails`
    - `test_j_a_file_named_in_the_note_is_not_an_area`
  - Against the base's tools, 18 of the 23 fail. The 5 that pass there are the unchanged-behaviour cases: (g), the upper-case case, (i), (j) and the AC2 (g) forms.

## 2. Why
These are the two faults that block Service-Desk's item/P-005 from merging into main. The orchestrator's brief and the spec's "Brief for the build" set the rules, quoted exactly, and they were built from the spec's words, not the plan review's prototype.

## 3. Verified, with output
- **Full suite on the base** (a09c240, run in a detached worktree so my edits could not affect it): `Ran 2098 tests in 994.073s`, `OK (skipped=3)`. The clone is not shallow (`git rev-parse --is-shallow-repository` gives `false`), so the two shallow-clone failures did not arise.
- **Full suite on the head:** `Ran 2121 tests in 985.074s`, `OK (skipped=3)`. No existing test was edited.
- **Neighbouring test files** (s009, s019, s023, s029, s035, s005_followups, including the "model S-nnn" prefix test): `Ran 369 tests`, `OK`.
- **`tools/check_all.sh . a09c240`:** rc 0, `OK: all governance checks passed.`
- **Surface guard** (`python3 tools/surface_guard.py diff --range a09c240..build/tools-builder/S-045 --branch build/tools-builder/S-045`): rc 0, `OK: 1 commit(s) in a09c240..build/tools-builder/S-045 checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`bash -n tools/check_all.sh`:** ok. No script was changed.

**AC3 proof.** I fetched Service-Desk's origin/item/P-005 read-only; it is at **138fe14a27856f95c8330ce5ddcc5d4f32427542**. I also ran at **3e1d743d**, the commit the spec measured. The (a) and (b) lists are identical at both commits.

- **(a) Areas lost** (each names 0 files at that repository's head):
  - This repository (46 specs):
    - S-025: `PROJECT.md`, `SETUP.md`
    - S-031 and S-032: `docs/sprints/m1.4-v3-build.md:5`
    - S-036: `AC6)`
  - Service-Desk (22 specs):
    - S-023: `tests`, `table`
    - S-024: `tests`, `table`, `hooks`

  Both lists are exactly the spec's.
- **(a) Areas gained:**
  - This repository:
    - S-022: `digest/tooling.md`, `digest/**`
    - S-024: `tests/test_s005_followups.py`, `template-v3/docs/playbooks/software.md`
    - S-025: `tests/test_s024_gates.py`, `template-v3/`
    - S-029: `tests/test_s029_review_followups.py`, `tests/test_s026_plain_english.py`, `digest/`
    - S-031 and S-032: `digest/`, `CHANGELOG.md`
    - S-035: `tools/governance_checks.py`, `digest/`
    - S-036: `tests/test_s033_file_every_ask.py`, `digest/`
    - S-037 and S-038: `digest/`, `docs/LESSONS.md`
    - S-039: `reviews/S-039/`, `digest/`
    - S-041: `specs/S-039-sandbox-probe-target.md`, `reviews/S-041/`, `digest/`
    - S-045: `digest/**`
    - S-030, S-034, S-040, S-042, S-043, S-044: `digest/`
  - Service-Desk:
    - S-019 and S-020: `src/lib/**`
    - S-022: `tests/acceptance/S-018/**`, `docs/design/library/**`
    - S-023: `tests/acceptance/S-023/**`, `src/lib/**`
    - S-024: `tests/acceptance/S-024/**`
    - S-025 and S-026: `tests/acceptance/S-025/**`
    - S-001: `AC91`, from the prose "AC91 (f)," in an instruction line of its Areas touched; it names no file.
- **(b) `criteria()`:** only lettered ids change.
  - This repository: S-007 AC3→AC3a, S-010 AC3→AC3a, S-014 AC10→AC10a, S-015 AC12→AC12a, S-039 AC1→AC1a. In S-045 itself, AC1's trace list grows, because its text quotes example traces.
  - Service-Desk: S-022 AC3→AC3a with `[('V9','3a')]`, S-023 AC14→AC14a with `[('V8','14a')]`.
- **(c) `trace --root`:** same result at both commits.
  - Base: `specs/S-022.md line 45: AC3 has no [trace: V<n> → AC3]`, `specs/S-023.md line 62: AC14 has no [trace: V<n> → AC14]`, `FAIL: 2 violation(s)`.
  - Build: `OK`.
  - Both sides: `NOTE: 189 criteria in 10 frozen spec(s) checked`.
- **(d) `scope --base e2f2a542`** (the merge base with origin/main is the same for both commits):

| Commit | Copy | Base | Build | Findings new at build (`comm -13`) |
|---|---|---|---|---|
| 3e1d743d | desk's (only its areas reading patched) | 47 findings, in 39 commits to nine src/lib files | 0, `OK` | none |
| 3e1d743d | model's | 643 | 490 | none |
| 138fe14a | desk's | 0 | 0 | none |
| 138fe14a | model's | 597 | 490 | none |

At 138fe14a the desk's copy already gives 0 at the base because L-0103's `extends_scope` has since been merged into item/P-005, widening S-020 to those nine files. So the 47 → 0 result is shown at 3e1d743d. The 490 left in the model's copy are the Check author paths the spec puts out of scope.

**Cleanup:** I removed the worktrees I made (the base worktree and Service-Desk's `wt-sd-p005` and `wt-sd-3e1d`) and pruned. Other worktrees in Service-Desk are not mine and were left alone. The `git fetch` updated Service-Desk's FETCH_HEAD and origin/item/P-005 ref; nothing else there changed. Run outputs are in `/tmp/claude-0/s/249873984055/scratchpad/s045-ac3/`, and the suite logs are `/tmp/claude-0/s/249873984055/scratchpad/s045-base-suite.log` and `/tmp/claude-0/s/249873984055/scratchpad/s045-head-suite.log`.

## 4. Undone
- AC4 (VERSION 3.10.2 and CHANGELOG.md) and AC2's template line in `template-v3/specs/_TEMPLATE.md` are the orchestrator's, as the brief says.
- I ran `check_all.sh . a09c240` as the brief says, not `. origin/main` as AC5 words it.

## 5. Needed outside the surface
- The template line, VERSION, CHANGELOG.md, the ledger entry, the digest and the reviews (orchestrator).
- Service-Desk taking 3.10.2 into its `governance/checks/` by its own ledger entry, after this merges.

## 6. Open questions
- AC2's rule, applied literally, also takes out a note after a "pattern" that is really a word of prose, when it sits right after a comma. That is how S-001's `AC91 (f),` becomes the area `AC91`. Such gains can only widen an area to that literal path, never narrow one, and none names a file. The reviewer may want to note it.
- AC3 (d)'s 47 → 0 is shown at 3e1d743d rather than at the current tip, for the reason above.

Memory: nothing used or new to report.
