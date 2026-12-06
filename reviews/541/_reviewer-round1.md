*The Reviewer's round 1 return on #541, verbatim, at the pull request's head 5ee7e6f9 (dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 6 December 2026).*

Verdict: FAIL
Outcome: The code change works and is limited to the check run's copy, but the pull request tells the owner that no test reads the mockup pages, and two desk tests do read one of them, so the owner would be approving this R3 change on a false fact.

Checklist used: the checklist named in my instructions, docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112), is not in this repository. `ls docs/archive/` gives "No such file or directory", and earlier handoffs already note it is missing (for example docs/handoff/2026-11-30-chief-of-staff-p005-25.md:60). I reviewed against AGENTS.md §1, §4 and §5, the CLAUDE.md landing steps and the brief. The required PR-body opening is there: the body (`gh api repos/shumpmaster/Service-Desk/pulls/541`) starts with `## What this means for you` followed by a plain paragraph. That item is not a finding.

## Findings

1. **BLOCKING: the PR body states something false, in the owner's paragraph and in Context.**
   - The owner's paragraph says "the mockup pages, about 92 MB that no test reads".
   - The third Context bullet says "No locked check or desk test reads a file under docs/design/mockups/; the one mention is a fact's source string (source: tests/desk/ac59-60-61-64-timeline.test.mjs:541)".
   - Two desk tests on item/P-005 read a mockup file when they load:
     - `tests/desk/ac81-bar-type.test.mjs:24`: `const MOCKUP = readFileSync(join(SRC, '..', 'docs', 'design', 'mockups', 'desk-v2.html'), 'utf8');`
     - `tests/desk/ac88-dark.test.mjs:49`: the same line.
   - Command: `git grep -n -i mockups origin/item/P-005 -- 'tests/desk/*.mjs' ... | grep -v /fixtures/`. It also printed comment-only mentions in tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:198, S-019:188 and S-020:188.
   - The change still works today, because the check run never runs these tests. session_runner.py:1708 runs only `bash governance/checks/check_all.sh .`, and check_all.sh on item/P-005 runs only the Python governance steps (no npm or node). The desk tests run in .github/workflows/governance.yml:60 and desk-build.yml:52, on a full checkout.
   - Fix (the body only, no code change): say that the check run runs only the governance checks and that none of them reads these files. Say that two desk tests read docs/design/mockups/desk-v2.html but are not run by the check run. Correct the "no test reads" phrase in the owner's paragraph the same way. Then I would expect PASS.

2. **Not blocking. Correctness: the change only affects the check run's copy.**
   - `make_tar(..., check_tree=False)` defaults to off. The only caller that sets it is `put_tar(tree, "tree", n, hashes, check_tree=True)` in `checks()` (orchestrator_git.py:1872 on the branch).
   - Every other caller of `make_tar` leaves it off: cmd_tar :916, the pack :1307/:1318/:1321, decided :1644, runner :1901, bundle :2014, and the `changes` put_tar in checks().
   - The new test sits after the design-image test and before the per-file and total caps (diff hunk at :872-877), so omitted files never count toward `total`.
   - `safe_untar` (:926-1000) never sees omitted members, so it has nothing to accept or reject.
   - The left-out list is written as JSON pairs (:1873-1875). `load_left_out` (session_runner.py:752-763) accepts any string reason. `record` prints the pairs as text (session_runner.py:1857-1861).
   - No search I ran found any code outside orchestrator_git.py that matches on the reason strings (`git grep -E "left_out|a design image"` over governance/ found only the files above). There is no size cap on the control file (`load_control`, session_runner.py:644-660).
   - Applying the builder's change set tolerates paths the copy lacks: deleting a missing file is skipped (session_runner.py:1642-1644). That was already true for design images.

3. **Not blocking. No check the check run runs reads docs/design/mockups/. I proved this by running them, not just by searching.**
   - I built the tree with `git archive origin/item/P-005 | tar -x` (tip 164d19ba) and made two worktrees, one at the PR head (5ee7e6f9) and one at origin/main (f55891ff).
   - Direct test from reviews/541/_direct-test.md, run with `python3 -I`:
     ```
     == pr
     tar bytes 96952320 omitted Counter({'a mockup page': 733, 'a design image': 600})
     untar ok: True files: 3725
     == main
     CapError: the folder is over the total cap of 134217728 bytes
     ```
     This matches the recorded output exactly.
   - I then gave both the full tree and the PR's unpacked copy a one-commit git repository, as the check run does. I ran `env -i PATH HOME LANG bash governance/checks/check_all.sh .` in each and diffed the logs. The only difference:
     ```
     < OK: surface map is coherent; 5058 file(s) each have exactly one owner
     > OK: surface map is coherent; 3725 file(s) each have exactly one owner
     ```
     Both exited 1, with the same two failing steps (`review_check lint`, `v3_checks joins`). Those failures already exist with or without this change and are not caused by it.
   - The governance checks' only docs/design reads are in v3_checks.py:3068/3317/3453 (gate cases, docs/design/screens/, steps that need a base ref). None of them touches mockups.

4. **Not blocking. No frozen spec in this repository is contradicted, but the desk now runs ahead of the operating model.**
   - specs/ has no S-036. It is a model spec, adopted by L-0023 (docs/LEDGER.md:315).
   - The ruling decisions/questions/check-run-tree-limit.md (A) limits the check run's copy to "leave out the design folder's images" and says to fix it "in the operating model". This PR adds a second omission in the desk's copy of model code. Changing desk code this way has precedent (19715c4f, 32b329b8), and the newer ruling P-005-m7-build-route.md calls for "the check run's size limit is fixed alongside as a rule change".
   - "Every other bundle ... keeps today's limits" still holds (finding 2).
   - Follow-up: file a lesson or plan in the operating model so the next model update does not silently undo this omission.

5. **Not blocking. The cited ruling is not on main.** decisions/questions/P-005-m7-build-route.md exists only on origin/claude/chief-of-staff-handoff-ctxknd (#540); `git cat-file -e origin/main:...` reports it missing. The code comment (orchestrator_git.py:853) and the Why section both cite it. Merge #540 first, or the reference has nothing behind it.

6. **Not blocking. The new reason is broader than its label.**
   - The rule removes everything under docs/design/mockups/, not just pages. The 733 non-image files there total 96,074,222 bytes (91.6 MiB): HTML is 89.0 MiB, and the rest includes 133 .py, 116 .js, 106 .css, 82 .md and 1 .json.
   - The rule also removes TIMELINE-CURRENT.md and build-v56/**, which PACKS.toml:50/94/145 deliberately give to reviewers' packs. That does not matter to the check run (finding 3).
   - The label "a mockup page" and the comment "about 92 MiB of HTML" are slightly off. Something like "a mockup file" would be accurate.

7. **Not blocking. Identity and landing.**
   - `surface_guard.py diff --range origin/main..origin/claude/chief-of-staff-p005-check-tree --branch claude/chief-of-staff-p005-check-tree` prints `OK: 2 commit(s) ... checked`.
   - 36485974 is authored by chief-of-staff (governance/** is its surface). 5ee7e6f9 is authored by orchestrator (reviews/** is its surface), with the same Agent-Session as the earlier orchestrator review commits (4a1bc182, e10034f4).
   - Both commits carry Agent-Session and Outcome trailers.
   - There is no ledger entry. AGENTS.md §4's landing line asks for one, but the precedent pull requests changing governance/checks (#530; merge 022b89c7) added none either.
   - There is no unit test for the omission. The desk has no tests for governance/checks, so the direct test is the only evidence.

Cleanup: I removed both worktrees I created (wt-pr, wt-main) and the scratch trees. The worktrees wt-builder and wt-item in the scratchpad were there before I started and were left alone. The logs are kept at /tmp/claude-0/s/879961061283/scratchpad/check-full.log and /tmp/claude-0/s/879961061283/scratchpad/check-omit.log, and the extracted script at /tmp/claude-0/s/879961061283/scratchpad/scripts/direct.py.

## Open questions
- Should the check run's copy keep docs/design/mockups/desk-v2.html (and any other file a desk test reads), in case check_all.sh later runs the desk tests? If it did, ac81-bar-type and ac88-dark would fail with ENOENT in this copy.
- Will #540 (the ruling file) merge before #541?
- Who files the operating-model lesson so the next model update keeps this omission (finding 4)?
- The reviewer charter's checklist, docs/archive/OPERATING_MODEL_v2.5.1.md and L-0112, is still missing from Service-Desk.

Relevant paths: /home/user/Service-Desk/governance/checks/orchestrator_git.py, /home/user/Service-Desk/governance/checks/session_runner.py, /home/user/Service-Desk/governance/RUNNER.toml, /home/user/Service-Desk/decisions/questions/check-run-tree-limit.md. On origin/item/P-005: tests/desk/ac81-bar-type.test.mjs and tests/desk/ac88-dark.test.mjs.
