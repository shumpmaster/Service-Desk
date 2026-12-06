Verdict: PASS
Outcome: Round 1's blocking error is fixed: the pull request body and the code comment now say truthfully that two desk tests read a mockup page and that the check run never runs them; the round-2 commits change only the left-out label, the comment, the docstring and the review records, and a re-run of the direct test gives the same result as round 1.

*The Reviewer's round 2 return on #541, verbatim, at the pull request's head e201775c (dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 6 December 2026). Round 1's FAIL is reviews/541/_reviewer-round1.md.*

Checklist used: my instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 (L-0112), but that file is not in this repository. `git ls-tree -r --name-only origin/claude/chief-of-staff-p005-check-tree | grep -i -E 'operating_model|archive'` finds only governance/OPERATING_MODEL_VERSION and a copy of it under fixtures. Round 1 had the same problem. I reviewed against AGENTS.md (line 68, "Plain English first"; line 74, titles and outcomes), the CLAUDE.md landing steps and the brief. The required opening is there, so it is not a finding: the body starts with `## What this means for you`, followed by one plain paragraph. That paragraph opens with what failed, has no paths, code or ids, says what the merge brings, and says nothing is irreversible. The `pr-body` CI check on e201775c is `completed success`.

## Findings

1. **Not blocking: finding 1 is fixed. I checked every claim in the body and in the comment, and each is true.**
   - Commands: `gh api repos/shumpmaster/Service-Desk/pulls/541 --jq .body`, then `git show <ref>:<file> | sed -n <line>p` for each cited line.
   - Owner's paragraph: "two of the desk's own tests read one mockup page, but they run in the normal checks on every pull request, not in the check run". This is true:
     - The tests are tests/desk/ac81-bar-type.test.mjs:24 and tests/desk/ac88-dark.test.mjs:49. On origin/item/P-005, origin/main and the branch, both lines are `const MOCKUP = readFileSync(join(SRC, '..', 'docs', 'design', 'mockups', 'desk-v2.html'), 'utf8');`.
     - They run through src/package.json:13, `"test": "node --test ../tests/desk/*.test.mjs"`.
     - Both workflows trigger on `pull_request:`: governance.yml:14 and desk-build.yml:11.
   - Context, "Two desk tests read ... desk-v2.html; they run in the governance and desk-build workflows":
     - .github/workflows/governance.yml:60 and desk-build.yml:52 are both `npm --prefix src test`. Both citations are correct.
     - These are the only two tests that read a mockup file. `git grep -n -E "readFileSync|readFile|fetch\(|open\(" origin/item/P-005 -- tests src ':!**/fixtures/**' ':!**/cases/**' | grep -i mockup` prints exactly those two lines. The other files that mention mockups (the S-018/S-019/S-020 d2 tests and ac59-60-61-64) were shown by round 1 to be comments or source strings.
   - Context, "The check run runs only `bash governance/checks/check_all.sh .`": session_runner.py:1708 on the branch is `command = ["bash", "governance/checks/check_all.sh", "."]`. Correct.
   - "none of them reads that folder":
     - On both refs, `git grep -n -E 'npm|node |\.mjs' <ref> -- governance/checks/check_all.sh` finds nothing.
     - `git grep -i mockup <ref> -- governance/` finds only PACKS.toml pack globs, the domains/design README and the new comment. None of these is a check reading the folder.
     - Round 1 also ran check_all.sh on the full tree and on the smaller copy, and the only difference was the surface-map file count (round 1, finding 3).
   - "over the 128 MB size limit (RUNNER.toml:51)": line 51 is `change_set_bytes = 134217728   # 128 MiB`. Correct.
   - "about 92 MiB of mockup files, mostly HTML ... besides 106 MiB of design images": `git ls-tree -r -l origin/item/P-005 -- docs/design/` (164d19ba), summed with DESIGN_IMAGE_EXTS (orchestrator_git.py:834-835), gives images 105.54 MiB and non-image mockup files 91.62 MiB across 733 files, of which HTML is 89.04 MiB. True.
   - Direct-test numbers, 96,952,320 bytes and 3,725 files: I re-ran them myself (finding 2).
   - Code comment, orchestrator_git.py:853-856: "the mockup folder (about 92 MiB on item/P-005, mostly HTML) is left out of the check run's copy too; the check run runs only check_all.sh's governance checks, none of which reads it, and with it the copy is over RUNNER.toml's change_set_bytes. Two desk tests read docs/design/mockups/desk-v2.html; they run in the governance and desk-build workflows, not in the check run." Every part checks out against the evidence above.
   - Finding 6 is also fixed. The label is now "a mockup file" (:877), and the docstring says "the mockup folder" (:866).
   - Nit, not a finding: the owner's paragraph says "MB" where it means MiB (128, 92). It matches the MiB figures in Context, so I do not count it as false.

2. **Not blocking: the round-2 commits change nothing beyond the label, the comment, the docstring and the review records.**
   - `git log origin/main..origin/claude/chief-of-staff-p005-check-tree` lists 4 commits: 36485974 and 5ee7e6f9 (round 1), and ac0e2504 and e201775c (round 2).
   - `git diff 36485974 ac0e2504 -- governance/` touches only the comment (4 lines replace 3), the docstring ("mockup pages" becomes "mockup folder") and the reason string ("a mockup page" becomes "a mockup file").
   - `DESIGN_MOCKUPS`, `is_design_mockup`, and the place and condition of the omission in `make_tar` are byte-for-byte what round 1 reviewed.
   - `git show --stat ac0e2504` changes only governance/checks/orchestrator_git.py (+6/-5). `git show --stat e201775c` changes only reviews/541/_direct-test.md (+6) and reviews/541/_reviewer-round1.md (+76).
   - Nothing matches on the old string: `git grep -n "a mockup page" origin/claude/chief-of-staff-p005-check-tree -- governance` finds nothing.
   - Direct test re-run, by me:
     - Setup: `git archive origin/item/P-005` and the branch's `governance/`, each extracted into the scratchpad, then `python3 -I scripts/direct.py <code>/governance/checks <tree> <out>`. A diff of the script against the copy recorded in _direct-test.md printed `SCRIPT_SAME`.
     - Output:
       ```
       tar bytes 96952320 omitted Counter({'a mockup file': 733, 'a design image': 600})
       untar ok: True files: 3725
       ```
     - This matches the re-run recorded in reviews/541/_direct-test.md exactly. Round 1's findings 2 and 3 therefore still hold.

3. **Not blocking: identity and landing.**
   - `python3 -I governance/checks/surface_guard.py diff --range origin/main..origin/claude/chief-of-staff-p005-check-tree --branch claude/chief-of-staff-p005-check-tree` printed `OK: 4 commit(s) ... checked (0 merge(s) skipped, 0 exempt, 0 human)` and exited 0.
   - ac0e2504 is by chief-of-staff and touches governance/. e201775c is by orchestrator and touches reviews/. Both carry `Agent-Session:` and `Outcome:` trailers, and neither has a model name or co-author line.
   - Neither commit has the `Spec:` trailer that CLAUDE.md asks for. The precedent chief-of-staff commits behind merge 022b89c7 (65374ef1, facd5a3d, 21cb3eaa) carry only `Agent-Session:` too, and the guard accepts this, so I do not block on it.

4. **Not blocking, carried from round 1 finding 5: the cited ruling is still not on main.**
   - `git cat-file -e origin/main:decisions/questions/P-005-m7-build-route.md` reports it missing.
   - It is on #540, which `gh api .../pulls/540` shows as open and unmerged.
   - Both the code comment (:853) and the Why section cite it. Merge #540 first, or #541 points at a file main does not have.

5. **Not blocking: CI was not finished when I reviewed.**
   - `gh api repos/shumpmaster/Service-Desk/commits/e201775c.../check-runs` shows `pr-body` completed success twice, while `governance` and `build` were `in_progress`.
   - The landing step "run the full suite" needs those two to finish green before merge.

6. **Not blocking, carried from round 1 findings 4 and 7: the operating model and a ledger entry.**
   - The desk's copy of model code now leaves out more than the operating model does. An operating-model lesson is still needed so that the next model update does not undo this omission.
   - No ledger entry has been added. That is consistent with the precedent (#530).

## Open questions
- If check_all.sh ever runs the desk tests, ac81-bar-type and ac88-dark would fail with ENOENT in the check run's copy. Should the copy keep docs/design/mockups/desk-v2.html (about one file) as insurance?
- Will #540 merge before #541?
- Who files the operating-model lesson for this omission?
- The reviewer checklist, docs/archive/OPERATING_MODEL_v2.5.1.md (L-0112), is still missing from Service-Desk. Should the reviewer instructions point at AGENTS.md instead?

Relevant paths: /home/user/Service-Desk/governance/checks/orchestrator_git.py (lines 853-880), /home/user/Service-Desk/governance/checks/session_runner.py (line 1708), /home/user/Service-Desk/governance/RUNNER.toml (line 51), /home/user/Service-Desk/.github/workflows/governance.yml (line 60), /home/user/Service-Desk/.github/workflows/desk-build.yml (line 52). On the branch: reviews/541/_direct-test.md and reviews/541/_reviewer-round1.md. Script I re-ran: /tmp/claude-0/s/879961061283/scratchpad/scripts/direct.py. I removed my scratch tree (/tmp/claude-0/s/879961061283/scratchpad/r2) and changed nothing in the repository.
