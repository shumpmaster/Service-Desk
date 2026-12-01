# The Definer's return: S-016 draft 5

*Recorded by the Orchestrator (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026, word for word as returned. Brief: docs/briefs/P-005-S-016-definer-5.md (981d6384). The commit, 60bb2f77 on build/definer/S-016-d5 (from orch/P-005-S016-d5 at 569a86c2), merged into orch/P-005-S016-d5 at f08cf402. Tokens: 223,482; 64 tool uses; about 11 minutes.*

---

Draft 5 of the timeline spec is written and committed on its own local branch. It is not pushed or merged. The project's governance checks show one failure, and it is not mine: the generated digest is out of date, and it fails the same way without my change. Draft 5 fixes the blocking problem from the fourth review. The desk was reading this project's own folder as an experiment's check, because the folder's name is the start of the experiment files' names. It would then have dropped the Critic's views of your gate cases. It now matches an experiment only by its exact id. Draft 5 also corrects the two questions you have not yet seen. One wrongly said six older failed reviews were already handled. Those six now sit under the second question, so no review can be answered two different ways. While checking the records I found about a dozen review files that the first question's list missed, and added them. Nothing here is a new choice made for you, and nothing is irreversible. If the next review fails, the stop rule fires and the work comes back to you.

## Six-part contract

**Changed (by file)**
- /home/user/wt-definer-S016-d5/specs/S-016.md: draft 4 → draft 5, commit 60bb2f77 on `build/definer/S-016-d5`, branched from `orch/P-005-S016-d5` (569a86c2).
  - New "## What changed in draft 5" (:112-128).
  - Round 4 entry under "## Plan review" (:135).
  - J1's review source: (iii), (iv) and (vi) (:275).
  - Merge line (:282) and "Who acted"'s closing line (:287).
  - J1's test (:297), J11 (:307), Known limits on the registrations (:417), the experiments line (:457).
  - Owner's rulings on 14 (:483) and on 20 (:489).
  - Open questions 22 (:499) and 23 (:500).
- /home/user/wt-definer-S016-d5/experiments/P-005-E1.md: lines 26, 30 and 33 only. No line moved.

**Why:** plan review round 4 (reviews/S-016/plan.md, FAIL: H blocking, I to M not), following the brief docs/briefs/P-005-S-016-definer-5.md.

**Verified**
- `python3 governance/checks/surface_guard.py diff --range orch/P-005-S016-d5..build/definer/S-016-d5 --branch build/definer/S-016-d5` gives `OK: 1 commit(s) ... checked`.
- `governance/checks/check_all.sh .` passes everything except the digest check. That check fails identically with my change stashed, so it was already failing.
- Commit identity: `definer <definer@agents.invalid>`, committer Claude, trailers `Agent-Session: session_01QBwHGMfdSfBcgWxEqp5vaC/definer-S016-d5` and `Spec: S-016`.
- No model names and no co-author line. CLAUDE.md forbids AI co-author lines, and that overrides the attribution reminder.
- Facts checked against the records:
  - Registration headings (all 10 files).
  - Every review folder under reviews/ on origin/main and on the branch, under both the old and the new (iii) test, by script.
  - Dispatch log: no line names S-009, S-014, S-015 or S-016. Every outcome line naming a plan.md was listed.
  - Several-round verdict lines: S-009 FAILs at 7, 132 and 249, PASSes at 394 and 551; S-014 FAILs at 9, 88 and 306, PASSes at 152 and 248.
  - S-015's round 1 is also a FAIL.
  - Commit times of plan.md for S-010 to S-013 are each before their last outcome line. S-012: 15ee289a at 23:26:21 against line :504 at 23:30:14.
  - Session-line fields across all files: only `start`, `helper` and `end` lines, and no field names a merge. There are 64 files on main.
  - decisions/README.md:53-69 (`Case ruled on:` at :64); P-001-graduation.md line 5; P-003's view line 1.
  - queue/ has no launch card for P-001 or P-003.

**Review folders that change class under the new (iii) test**
- Only reviews/P-005/, which is on item/P-005 only. Draft 4 read it as an experiment's check, so no event. Now its `_design-gate-1-critic.md` and `_design-gate-2-critic.md` are events by (vi), and `_critic-dor.md` and `_control/` fall under (vii) and open question 22(e).
- No other folder changes:
  - EXP-007 and EXP-008 are experiment checks under both tests.
  - P-005-E2 falls under (vii) until its registration reaches main, and is an experiment's check after that, under both tests.

**Undone:** nothing in scope. The digest regeneration is outside my lane.

**Needed outside my surface:** the Orchestrator regenerates the digest (`digest.py build`). The Chief of Staff puts questions 22 and 23 in the plain form, as round 4's open question 3 asks.

**Open questions**
1. Open question 22 now also lists, as facts, review files its draft 4 list missed:
   - reviews/S-001/reviewer.md and reviews/S-009/reviewer.md: verdict files in a spec's folder that are not plan.md, so no rule places them.
   - reviews/reviews/40/owner.md, which looks misplaced.
   - reviews/dor-fail-2-round3/_void.md, reviews/S-009/baseline/, and a cold reading's other files.
   - reviews/P-005/_critic-dor.md.

   The design's "The brief passes its readiness check" may already draw `_critic-dor.md` from "the Critic's return". I placed it under question 22 (no event meanwhile) rather than decide. The Critic or the Chief of Staff should judge whether it belongs with (v) and (vi) as design-settled.
2. Under the new numbering test, as the records stand, no event from (iv) offers a `_` round file. Every spec with outcome lines has none on main or on item/P-005. The owner's "its `_` file in its Records" therefore applies only once such files and lines coexist.

## Round 4 findings H to M
- **H:** (iii) now matches a registration's exact id, read from its first line and confirmed by its file name. An item's own folder is never an experiment's check, and its gate views are (vi)'s. Ruling 20 says the same. Test cases are added for a slugged registration in each heading form, an item's folder beside `<item>-E<n>` registrations, and a name that only starts a registration's file name. Where: :275 (iii), :489, :297.
- **I:**
  - (iv)'s example naming S-014's file is removed. (iv) now names the nine failed rounds with no line, and says question 23 governs every one, including those inside several-round files (:275).
  - Q22(e) holds only the passing rounds of the several-round files, with correct line numbers. It notes that S-014 rounds 1 to 3 ran as S-013, and that line :512 is P-005's S-013. It names reviews/P-005-E2/ as held by (vii) only until its registration reaches main, and adds the missed files above (:499).
  - Q23 lists the nine rounds and says no round is under both questions (:500).
- **J:** in (iv) at :275:
  - The outcome line is always `source` and in Records.
  - A round file joins Records only when the numbering is confirmed: `_` rounds 1 to n with none missing, n+1 lines ordered by `time`, verdicts matching. Otherwise Records hold the line only.
  - The plan.md-history fallback is removed (AC13).
  - The two events are folded into one only if plan.md is unchanged since the last line, and the folded event is (iv)'s. A later hand-run FAIL is (ii)'s own event.

  Q23(iii)'s "reads them unchanged" is corrected for the append-only log (:500). Test cases are added (:297).
- **K:** (vi)'s `rolls_into` is the ruling the view served, found in a fixed order: the gate event holding the case; else a graduation record's `Case ruled on:` line; else the same-named gate question's decision event; else null. P-001's view rolls into P-001-graduation.md's event, and P-003's into questions/P-003-launch-gate.md's decision event. Where: :275 (vi), with test cases at :297.
- **L:** E1 line 33 gains a list of untimed waits, each entry with `project`, `kind`, `id`, `end_record` and `reason`, counted per kind and reason, and out of the medians. Line 30 now says its questions go there, and line 26 cites S-016 AC40. The output form changed only by that list. J11 and its test (:307), Known limits (:417), the experiments line (:457) and ruling 14 (:483) say so.
- **M:** the merge line now says no session-line field names a merge today, and `doing`'s free text is never read. So `who` is the merge commit's author only where that commit has an `Agent-Session:` trailer, and `not recorded` otherwise (:282). The closing line agrees (:287), and a test case is added (:297).
