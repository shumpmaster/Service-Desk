Verdict: FAIL
Outcome: Draft 2 fixes every round 1 finding, but two blocking gaps remain: the ledger has no way to tell a main-line commit from a side-branch one, and the audit behind item 12 checked one row of the one case where it found the same fault in other rows.

There are two blocking findings, B4 and B5. A third round decides, so I have named every blocking issue I could find. Neither changes meaning, and both are small to fix in draft 3.

**Round 1 findings, rechecked against draft 2**
- **B1 – resolved.**
  - The preamble now lists every change to an expectation, by kind: entries added (items 1, 3, 4), one tightened (item 4), one moved (item 2) and one `why` corrected (item 12). The freeze card puts that list to the owner.
  - Item 2 now says "the one entry S-024 moves".
  - AC1 now correctly names items 1 and 3 as the S-023 copies replaced.
  - Your brief's point 2 still says "named as the one locked expectation that changes". Draft 2 is right and that wording is not: please change it on the freeze card. Route: Chief of Staff.
- **B2 – resolved.**
  - `file_history` is now GitHub's list, which `gh api` gave as exactly the three commits.
  - It matches the first-parent history.
  - If the list is ever different, that is a stop.
- **B3 – resolved.**
  - The status/ bullet is gone.
  - The changed lines are named: :294 plus one helper.
  - What is left is a stale remnant in J2 (N9).
- **N1 to N8 – resolved, as draft 2's "Plan review" says.** I checked each against items 8 to 11, Risks, the stop rule and Facts.
  - N8: S-023's plan record is on item/P-005, not on main. Your brief again points to it on main, where it does not exist.

**Your five checks**
1. **Every short entry completed.** Not met; see B4 and B5.
2. **The owner's choice carried.** Met.
3. **The Definer's rulings keep the frozen meaning.** Met.
   - Item 12 follows S-022 AC9 (S-022:67): line 3 at each first-parent commit, and no :120 event until the read holds it.
4. **Layering is safe, and the Build gate's run is named.** Met.
   - S-023's ledger reads only S-023/cases paths and `readLocked`. Its probe runs in a separate child process.
   - S-020 is not touched.
   - Draft 2 sends every import of S-020's d3-lib, s020-lib.mjs included, to one copy.
5. **No meaning, screen, word or colour changes.** Met.

**Blocking findings**

- **B4. The ledger cannot recognise a main-line commit.** Route: Definer.
  - Item 10 rests on "main-line" records: the adding commit of a card, question or handover, and for :120 "the first-parent commits that changed the file".
  - A case's `commits` hold no first-parent marker. Side-branch commits also list a file as `added`.
  - Two faults this spec fixes are exactly that kind:
    - item 6 (S018-D2-session-batch1: e63ebbdc, 790ebc0e and b2ea4818, all side-branch);
    - item 12 (all 11 of experiment-checks-and-x's commits are side-branch, Facts :277).
  - A ledger that only looks for some commit naming the file `added` would have passed both. So the guard against "a list made from a count" misses the very class of fault it was written for.
  - Item 10 must say how the ledger decides first-parent. For example, `git rev-list --first-parent <main>` in the repository, with what happens when the history is shallow. Or the case could carry a marker the ledger checks. Then it must apply that to every "main-line" rule.
- **B5. Item 12's audit checked only row :120. The same case is short in the same way on other rows.** Route: Definer.
  - S-020:602 dates :116 by "the main-line commit adding specs/<id>.md". Item 12 fixes that row through 763f2a6f, and Risks says so.
  - The same case also pins two other rows by "the main-line commit adding":
    - :151, experiments/EXP-007-widget-refresh.md, count 1;
    - :148, library/facts/F-git-dates-settable-01.md, count 1;
    - S018-J1-experiment-checks-and-x.json:937-963.
  - Yet the case holds no first-parent commit at all. By the reading draft 2 applies to :116, those two rows are short too.
  - The audit in item 12 swept every `read` case for spec line 3 only.
  - Draft 3 must do one of two things:
    - (a) Find each of the two files' adding first-parent commit (it may be one of 763f2a6f, bc3aa8b0 and 1fbd30b1, whose 6, 8 and 48 files are known today) and complete the case. Then extend the sweep to every pinned "main-line commit" row in the `read` cases, with the ledger keeping that rule (see B4).
    - (b) Show, from a frozen line, why J1 rows other than :116 and :120 may be dated from the commit objects the read hands over, whatever line they are on.
  - Either way, say now whether the three merges added to `commits` list those two files. If they do, :148 and :151 move, and that becomes a build-round stop unless Risks names it as expected.

**Non-blocking findings**
- **N9. J2 still describes status files at moments.** Route: Definer. J2 still says "the adding commits and status-file history item 8 names", and keeps the awkward case "a status file never changed after it began waiting". After B3, moments hold no status file. Remove both.
- **N10. Item 12's merges bring in many unrelated file entries.** Route: Check author. The three merges add 62 `files` entries to a `read` case, many of them paths the case's excerpt does not hold. The before-and-after event report (Risks) should name every event these produce, not only those on specs/S-009.md.
- **N11. A minor inconsistency in item 10.** Route: Check author. Item 10 allows a newly created `altered` field for item 12, yet item 12 says it needs none. This is harmless; the ledger may simply never see one.

**Limits:** I had Read, Grep and Glob only. I could not check any git or GitHub fact (shas, times, file lists, first-parent positions), and ran no test.

**Files read**
- /home/user/Service-Desk/docs/briefs/P-005-S-024-critic-2.md
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-024.md (draft 2)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-022.md:67
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-020.md:602 (by search)
- /tmp/claude-0/s/314175813734/scratchpad/wt-critic/tests/acceptance/S-018/cases/j1/S018-J1-experiment-checks-and-x.json (:1-5, :98-125, :791-973 in part)
- From round 1, still relied on: /home/user/Service-Desk/questions/P-005-s024-short-cases.md, /home/user/Service-Desk/reviews/S-023/_critic-checks.md, /tmp/claude-0/s/314175813734/scratchpad/wt-critic/specs/S-023.md, and tests/acceptance/S-023/{s023-supersede.mjs, s023-ledger.test.mjs, run.cjs, s023-hooks.mjs, README.md}, S-020/{d3-lib.mjs, s020-hooks.mjs, s020-lib.mjs} in the same checkout.
- /home/user/Service-Desk/reviews/S-023/plan.md is not on main.
