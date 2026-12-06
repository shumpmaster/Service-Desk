Verdict: PASS
Outcome: The runner now briefs only the newest replaced spec that has a file. That clears the P-005 refusal and fixes round 1's B1, and I found no reachable sequence where a replaced frozen spec should be marked but is skipped.

*Recorded by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ), 6 December 2026: a fresh Reviewer's return on #530, round 2, verbatim below this line. Round 1 is reviews/530/_reviewer-round1.md.*

**Blocking**
None.

**Non-blocking (risks)**
N1. The repo has no test for this. The fix is backed only by the direct test in /tmp, which is copied into reviews/530/_direct-test.md. Round 1 asked for tests of both cases, and the PR carries that to S-044.
N2. The model's tools/session_runner.py still has the old loop. This is the unticked "not done" task, which points to S-044.
N3. Some states still lose a supersede, the same on the branch and on main. Example: list `[S-101 frozen, S-102 draft]` briefs S-102, and S-101 is never marked. This needs S-102's file to exist while S-101 is unmarked. check_supersede (orchestrator_git.py:2397-2417) makes S-102's first committed session mark S-101, so this state should not arise from the pipeline. Separately, a replaced draft is still briefed. That is round 1's N3, unchanged.
N4. The round 1 record's header says "at 59b7 (the first commit)", but the branch's first commit is a000c0d2. This is a provenance mismatch only.

**Refutation attempts, all held**
- AC7 (S-013:53) requires marking "the old spec the owner's answer replaces". orchestrator.py:610-614 `new_spec()` adds that spec to the end of the list, so the last listed spec with a file is that spec, or the one before it when the newest entry was never written.
- Every caller: session_runner.py:884 is the only one. check_supersede and the ledger path (`w["supersede"]`, which is filled only from `ctl["supersede"]` on an ok result) follow whatever the runner briefs.

**What I ran**
- `python3 -I /tmp/sstest/t2.py .../governance/checks` printed all six cases as expected and ended "ALL OK".
- /tmp/rv2/e.py ran on branch and main code against the real data (status/P-005.toml from origin/main, specs from origin/item/P-005):

| Case | Branch | Main |
|---|---|---|
| P-005 real state | None | S-018 |
| `[S-101 frozen, S-102 no file, S-103 no file]` (re-specify twice in a row) | S-101 | S-101 |
| `[S-101, S-102 superseded, S-101]` (S-101 frozen, listed twice) | S-101 | S-101 |
| `[S-101, S-104]` where S-104 is the current spec | S-101 (the current spec is skipped) | S-101 |
| S-101 superseded, S-102 draft | S-102 | S-102 |

  On main, S-018 is `frozen` and S-019 is `superseded` on item/P-005, as the PR states.
- I copied the model to /tmp/pomcopy2 and swapped in the branch's `superseded_spec` (the diff shows only that function changed). Then `python3 -m unittest test_s013_gate -k supersede -v` ran 2 tests in 58.7s, both OK.
- check_all.sh: the branch tip in a fresh worktree, the main checkout on the branch, and a simulated `--no-ff` merge into origin/main all ended "OK: all governance checks passed." The merge result is confirmed. The claim that record_checks merges fails locally on the tip is refuted: I could not reproduce it.

**PR body (AGENTS.md §4)**
- The body opens with "## What this means for you" and one plain paragraph of 148 words, with no paths or ids. It leads with the failure and says the change is reversible.
- The rest of the form is present: the Milestone line, a source on every Context bullet, Why quoting the ruling, Tasks, a one-sentence Purpose, and no trailing `Word: value` lines.
- Both ticked tasks are done and verified above. The two unticked verdict tasks are marked "(added: …)", as §4 allows.

**Open question**
The owner should decide whether S-044 must add the repo-side test (N1) along with the model fix.

Files: /home/claude/service-desk/governance/checks/session_runner.py, /home/claude/service-desk/governance/checks/orchestrator.py, /home/claude/service-desk/governance/checks/orchestrator_git.py, /tmp/rv2/e.py, /tmp/rv2/swap.py
