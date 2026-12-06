*Recorded by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ), 6 December 2026: the Reviewer's return on #530 at a000c0d2 (the first commit), round 1, verbatim.*

Verdict: FAIL
Outcome: The one-line change fixes the S-018 refusal, but it opens a reachable case where a replaced frozen spec is never marked `superseded`, which breaks AC7.

**Blocking**

B1. The change can drop a supersede that AC7 needs. governance/checks/session_runner.py:698 now reads only `old[-1:]`. orchestrator.py:610-614 `new_spec()` adds the current `st["spec"]` to the end of the list, even when that spec has no file yet. Here is the path:
1. The owner's re-specify replaces frozen S-101, and S-102 becomes the new spec.
2. Every S-102 Definer session errors, for example with the same refusal this PR fixes.
3. The failure card offers `re-specify` (ROUTING.toml:417), and the owner picks it. The list becomes `[..., S-101, S-102]`, and S-102 has no file.
4. The S-103 Definer is then briefed to mark nothing. S-101 stays `frozen` for good, gets no ledger entry, and surface_guard does not block commits made under it.

Reproduced with /tmp/rvchk/edge.py (status `["S-101","S-102"]`, S-101 frozen, no S-102 file):
- new code: `None`
- origin/main: `S-101`

This also makes the new docstring's claim false: "Earlier specs on the list were their own successors' to mark." A fix that keeps the P-005 case working: walk back from the end, skip ids with no spec file, stop at the first id that has one, and return it only if it is not yet marked. Add a test for both cases.

**Non-blocking (risks)**

N1. The model's own tools/session_runner.py:696 still has the old loop. The PR leaves this as an open Task (S-044), so for now Service-Desk and the model differ.

N2. The last Context bullet cites "reviews/530/", which does not exist on the branch (`git ls-tree` shows nothing). Its claim does reproduce (below).

N3. When the replaced spec was a draft (not frozen), the Definer is still briefed to mark it. This is unchanged from before and is outside AC7's "frozen spec".

**Confirmed**
- Main's status/P-005.toml lists `superseded = [..., "S-018", "S-019"]`. S-019 is `superseded` on item/P-005, and S-018:3 is `frozen`. S-020:11 records "S-018 is frozen and stays the record of M6".
- The new code returns None for this state, and the old code returns S-018.
- The orchestrator puts the newly replaced spec last (orchestrator.py:613). So in the normal case, the first Definer after re-specify, criteria-wrong or checks-wrong is still briefed.
- The only caller of `superseded_spec` is session_runner.py:884. `check_supersede` (orchestrator_git.py:2389-2417) and the ledger path (2505-2508, 2569-2570) only use the control file's `supersede`, so they follow whatever the runner briefs.

**What I ran**
- `python3 -I /tmp/sstest/t.py .../governance/checks` printed `S-102`, `None`, `None`, all as expected.
- Run 47677050817 log: "17:10:57Z REFUSED: entry 0 (P-005 definer): it was briefed to mark S-018 superseded and did not change specs/S-018.md (model S-013 AC7)". This matches the PR.
- I copied the model repo to /tmp/pomcopy and patched it to `old[-1:]`. A generated project carries the patched line (checked). `python3 -m unittest test_s013_gate -k supersede -v` (from tests/) passed both tests, `test_the_definer_supersedes_and_the_committer_adds_the_ledger_entry` and `test_a_definer_record_that_does_not_supersede_is_refused`, in 53.9s. Neither test covers B1.

**PR body form (AGENTS.md §4)**
The body has all the required parts:
- "What this means for you" is a plain paragraph of 144 words (limit 150).
- The Milestone line is there.
- Each Context bullet has a source.
- Why, Tasks and Purpose are there.

The two ticked Tasks hold for the P-005 case, and I reproduced the direct test. But the first one, "Only the spec the owner's latest answer replaced is briefed", fails in the B1 case: there nothing is briefed, though the owner's answer replaced frozen S-101.

**Open question**
Should the fix land here, or as a follow-up with B1 carried as a risk, given that the P-005 timeline is blocked until this merges? That is the owner's call.

Files: /home/claude/service-desk/governance/checks/session_runner.py, /home/claude/service-desk/governance/checks/orchestrator.py, /tmp/rvchk/edge.py
