# The Definer's return: S-016 draft 4

*Recorded by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026, word for word as returned. Brief: docs/briefs/P-005-S-016-definer-4.md (7d4e2130). The commit, 0497af3c on build/definer/S-016-d4 (from orch/P-005-S016-d2 at a8a54b80), merged into orch/P-005-S016-d2 at fc580e6f. Tokens: 221,798; about 7 minutes. The malformed verdict it reports in reviews/S-016/plan.md was the Orchestrator's record, fixed at 6648a328.*

---

I've written draft 4 of S-016 and committed it to its own branch. It deals with all seven findings, A to G. The spec's own check on what each commit may touch passed. The full governance suite fails on two checks, and both fail the same way at the base commit.

The blocking problem, A, is fixed. The owner's answer "an experiment's checks make no event of their own" now covers only experiment checks. Draft 2 named two folders of milestone plan reviews as examples of experiment checks, which was wrong. The answer put to the owner named no examples, so it still stands for experiment checks and does not need asking again. The Critic's cold readings of questions and its views of gate cases now show as events, because the frozen design draws them that way; that follows the design rather than making a choice. Everything else goes to open question 22, now widened to cover every remaining review file, with no recommendation. A new open question 23, also with no recommendation, asks what a failed spec review run by hand with no dispatch-log line should show; P-005's own reviews of S-015 and S-016 are like that. I changed nothing beyond the two files in scope and did not push or merge.

**Six-part contract**
- **Changed:**
  - `/home/user/wt-definer-S016-d4/specs/S-016.md` (draft 3 → 4)
  - `/home/user/wt-definer-S016-d4/experiments/P-005-E1.md`: only the new line 30, plus a blank line 29. E1's later lines move down by two.
  - Commit `0497af3c` on `build/definer/S-016-d4`, in worktree `/home/user/wt-definer-S016-d4`, created from `orch/P-005-S016-d2` (a8a54b80). Author is `definer <definer@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGMumkGccqsZYqqubbL/definer-S016-d4` and `Spec: S-016`.
- **Why:** the brief `docs/briefs/P-005-S-016-definer-4.md`, round 3's findings, Triage parts 1 and 2, and the owner's answer.
- **Verified:**
  - `python3 governance/checks/surface_guard.py diff --range orch/P-005-S016-d2..build/definer/S-016-d4 --branch build/definer/S-016-d4` gives `OK: 1 commit(s) ... checked`.
  - `check_all.sh .` passes everything except two checks, each with the same output at the base commit (checked in a temporary detached worktree):
    - `digest check`: 3 violations; the digest files need regenerating.
    - `review_check lint`: `reviews/S-016/plan.md: malformed verdict`.
  - Facts checked with `git ls-tree` / `git show` on main:
    - the list of every review folder that is neither a pull request number nor a spec id, and the first lines of their files;
    - question, card and gate-case file names, and experiment registrations;
    - dispatch-log lines 2026-11.jsonl:495-497 and 2026-10.jsonl:180-188;
    - no dispatch-log line names S-015 or S-016, on main or on `orch/P-005-S016-d2`;
    - no dispatch-log line names any `reviews/<number>/` file.
- **Undone:** no recommendations on questions 22 and 23; those are the Chief of Staff's. No push, no merge.
- **Needed outside my surface:**
  - Orchestrator: `reviews/S-016/plan.md` fails `review_check lint` as a malformed verdict (it was already failing before this draft); the digest files need regenerating.
  - Chief of Staff, when putting question 22 to the owner: say that draft 2's examples for 20(a) were wrong but were never shown to the owner, and in question headings name only the classes actually offered.
- **Open questions:**
  1. Gate views have no `Verdict:` line, so by the spec's existing verdict rule they show state `unknown`. The Critic should judge whether that reads right.
  2. To find a failed round's `_` file, J1 (iv) numbers a spec's outcome lines in log order (round k). This is how I made the owner's answer computable, not a new choice; the Critic should confirm.
  3. Readiness-check returns (`reviews/P-00x/_critic-dor.md`) appear in the dispatch log but are not on main. The design draws "The brief passes/fails its readiness check", but once on main J1 would fall back to open question 22 for them. Outside this brief; flagged.
  4. Carried from round 3: freeze should wait until #489, which holds the owner's answer record, is merged to main.

**Per finding (draft 4 line numbers in `specs/S-016.md`)**
- **A (blocking):**
  - J1 :256 limits (iii) to a folder named for a registration in `experiments/` on main. `reviews/P-005-E2/`, whose registration is on the item branch only, falls under (vii) until that registration reaches main, and makes no event either way.
  - J1 :256 adds (v) cold readings (design :122) and (vi) gate views (design :112) as events read from the design, not chosen. It lists the 20 cold-reading folders on main.
  - J1 :256 adds (vii) for every other folder, naming M3B, M3C, M3D, M3E, M3G, HD1, LA1 and LA2.
  - J1's test :278; the owner's ruling on 20 :470, which declares the wrong examples; question 22 widened :480; "What changed in draft 4" :96-99.
- **B:** J1 (iv) :256:
  - names the outcome line and its time, with no event from the two dispatch lines;
  - makes one event per failed outcome line, which is the plan.md event when plan.md still holds that FAIL;
  - puts in its Records the round's `_` file, or else plan.md as it stood at the first main-line commit holding the line;
  - leaves a round with no line to new question 23 :481, with no recommendation.
  - Test cases are in :278.
- **C:** "except under (b)'s `Proxy:` mark" added at :126 ("Who decided"), :265 (J1 gate/decision line) and :419 (Risks).
- **D:** E1 line 30 added; J11 and its test :288, with E1's line citations updated to 33 and 13-30; Known limits :398; owner's ruling on 14 :464; experiments line :438.
- **E:** question 22 :480 now lists every unplaced file, grouped (a) to (e). It says J1's interim (no event) is choice (i)'s outcome. It also says choice (iii) gives no event where no log line exists, and the log has no line for any pull request's review file.
- **F:** records row :307 now reads "12 to 18 fill the rows; the record changes are 15's and 19's".
- **G:** J1 merge :263: the only records of a merge are the merge commit with an `Agent-Session:` trailer and a session line naming the merge; the head commit is never one, so the builder is never taken as who merged. Test case in :278.

Plan review round 3 is recorded at :116.
