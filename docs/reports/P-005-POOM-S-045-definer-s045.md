*Recorded verbatim by the Orchestrator from the helper's return (poom-definer-s045), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

## What this means for you
Draft 1 of the plan is written and committed on its own branch. Both faults are real and I confirmed each in the code. The Personal-Org-Operating-Model governance run fails one step. The surface guard refuses the commit because this repository's roster has no `definer`: it rejects both the branch name `build/definer/…` and the identity `definer <definer@agents.invalid>`. The brief asked for both. Earlier drafts here (S-043, S-044) were committed as `orchestrator`, so the orchestrator must land this file under its own identity. The other 11 steps pass. I ran the full suite only on a prototype, and it was stopped before it finished. The five test files that read the changed functions pass on that prototype. The plan has three questions for the owner: the freeze itself, confirming that a bracketed note never narrows its pattern, and whether to fix a related blind spot in the fix-plan rule.

## 1. Done
- Wrote `specs/S-045-check-faults-lettered-and-bracketed.md`, `status: draft`, in the form of S-044 and S-043. It has the header lines, mechanism, problem, the plain owner paragraph, the owner's words, a supersedes table, AC1–AC5 as scenarios with named tests, facts with evidence, risks, areas, open questions and a build brief.
- Committed it as `4e3a174` on `build/definer/S-045-check-faults`, as `definer <definer@agents.invalid>`. The commit has one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/definer-2` and `Spec: S-045`. Not pushed.

## 2. The two faults, confirmed in the code
- **Fault 1, lettered criteria.**
  - `tools/v3_checks.py:236` reads `- **AC3a**` as AC3, and `:237` needs `]` right after the digits.
  - `check_trace` on Service-Desk `origin/item/P-005` at `3e1d743d` reports "S-022.md line 45: AC3 has no [trace…]" and "S-023.md line 62: AC14 has no [trace…]". The model's copy and the desk's copy give the same result.
- **Fault 2, a bracket after a pattern.**
  - `areas_touched` (`:341-353`) splits each line at every comma and drops any piece that contains whitespace.
  - So `src/lib/** (src/lib/api.js …` loses the pattern `src/lib/**` itself. The ledger's description, "the list read as part of the path", gives the same result but is not the mechanism.
  - Desk forms found: "named among them" and "among them" (S-019:747, S-020:806, S-023:112) add examples and do not limit the pattern. "(the Check author: only …)" (S-022:134, S-023:112, S-024:281 with a trailing full stop, S-025:204, S-026:48) limits the work in words that are not paths.
- **No template copy.** There is no `v3_checks.py` under `template/` or `template-v3/`. The only copy is the desk's `governance/checks/v3_checks.py`, and its `areas_touched` is identical.

## 3. The fix, in brief
- **AC1:** a new pattern used only by the trace check's reader, `criteria()`. It reads `AC(\d+[a-z]*)` and the trace pattern matches. S-023 AC8's fix-plan bullet rule is left as frozen.
- **AC2:** a bracketed part (round or square brackets, nested pairs allowed) is taken out only where it follows a single pattern and ends the item, with an optional full stop. Everything else is read as today. The note neither narrows the pattern nor adds areas.
- **AC3:** the Builder proves no plan that passes today fails afterwards, over both repositories at both sides.
  - Prototype results: the trace check goes from 2 findings to none, with 189 criteria in both runs.
  - The scope check over `e2f2a542..item/P-005` goes from 47 findings to none with the desk's copy, and from 643 to 490 with the model's copy. Every finding after the fix was also a finding before it.
  - Items the old reader found and the new one drops are listed in AC3 (a). None of them names a file.
- **AC4:** version 3.10.2. **AC5:** nothing else changes.

## 4. Checks run
- `tools/check_all.sh . origin/main` with the file staged and again after the commit: 11 of 12 steps pass. `surface_guard diff` fails, for the roster reason above.
- Unit tests: I touched only the spec, so I did not run them on the branch. On a scratch copy carrying the prototype, these five gave OK: `test_s009_v3_checks`, `test_s019_definer_own_lane`, `test_s023_phases`, `test_s029_review_followups` and `test_s035_plan_per_project`. The full suite on that copy was stopped by the time limit before it finished. The spec says so, and AC5 makes the build's own run the proof.

## 5. Open questions and risks
- **Owner:**
  1. Approve the freeze.
  2. Confirm that a note never narrows its pattern, even where it says "only".
  3. Decide whether to fix S-023 AC8's fix-plan rule. It treats a lettered criterion like AC3a as AC3, and a fix ruling cannot name a lettered criterion. This is left out of this plan.
- **Out of scope (stated in the plan):**
  - A folder written with a trailing slash, such as `digest/`, covers no file.
  - The desk's Check-author exception in its scope check (desk L-0038) is not in the model's copy.
  - The warn lines in L-0105 are unrelated.
  - The desk takes 3.10.2 afterwards as its own step.

## 6. Files and next step
- `/tmp/claude-0/s/249873984055/scratchpad/wt-poom-def/specs/S-045-check-faults-lettered-and-bracketed.md`
- Next: plan review by the Critic, after the orchestrator lands the commit under its own identity.
- I removed the scratch worktrees I created. Prototype scripts remain in `/tmp/claude-0/s/249873984055/scratchpad/proto/` (`areas_narrow.py`, `run_scope.py`, `run_trace.py`).

Nothing came from memory, which held no notes. Possibly worth remembering, learned from this repository's git log and `governance/SURFACES.md` check: this repository has no `definer` in its roster, so a brief that asks a Definer to commit here as `definer` will always fail the surface guard.
