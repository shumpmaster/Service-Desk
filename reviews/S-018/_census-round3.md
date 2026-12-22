Verdict: FAIL
Outcome: Failed because the census still counts a review file with only one verdict line as a single round, even when its own round headings, label lines or recorder's note show several rounds, and its new spec-review form misses a Model-Lab check of a spec change; an S-018 written from it would drop failed rounds and one spec review.

*For the Orchestrator to record verbatim at reviews/S-018/census.md (round 2 kept as _census-round2.md). Brief: docs/briefs/P-005-S-018-census-critic-3.md, Round 3. Reviewed: specs/S-018-census.md, revision 3, in /home/user/wt-orch-S018. This review counts no plan round against S-018.*

*Recorded by the Orchestrator (session_01QBwHGKkV6dkCqU6DEjHngF), 2 December 2026, word for word as returned by a fresh Critic: the census's third review (round 1 at _census-round1.md, round 2 at _census-round2.md). Reviewed: 6648061a. Reported: 157,386 tokens, 39 tool uses, 217,572 ms. Checked by the Chief of Staff: Model-Lab reviews/S-001/_critic-checks.md has one verdict line (:1 FAIL) and `## Round 1` to `## Round 5` at :5, :79, :159, :213, :303; Service-Desk reviews/52/reviewer.md has "Round 1 … FAIL" :5, "Round 2 … FAIL" :7, "Round 3 … PASS" :9; Model-Lab reviews/Q-018-recode-4/critic.md:2 names "Model-Lab #93 for E-RT4 … and specs/S-002.md as changed by brief 311".*

For the owner, in plain words: this third version fixes most of what the second review found. It no longer counts the copied verdict at the top of a review file as an extra round in the 52 files the last review named. It adds Model-Lab's later reviews of its spec S-002 to the spec-review rows. It names the new ways of writing a verdict, and its count of "Reviewed:" lines matches mine exactly (177 files). Two problems remain, and both would make the timeline wrong. First, the census defines a round by its heading, but in four kinds of file it still counts rounds by verdict lines. A file that holds five rounds of a check, three of them failed, but writes only one verdict line at the top is counted as one round. The timeline would leave out those failures, including the failures that led to a stop. Second, the new rule for "a check of a spec" only catches files whose "Reviewed:" line starts with the spec's name. So one Model-Lab check that passed a change to S-002, and one that failed a check covering another change to it, are left out of the spec-review rows. One smaller point needs tidying. Nothing here is irreversible.

How this check was run: I could use only Read, Grep and Glob. I ran no git command and not the census's self-check. I re-took counts with my own searches, not the census's patterns. There is no .git/shallow file in Service-Desk, which fits the census's statement that the clone was deepened, but I could not confirm the 6aa6ef9e merge base. I did not place every file of the 6,454 one by one. I re-took the review, verdict and `Reviewed:` counts below, the Model-Lab floor items, and the rounds of the forms named in DA.

## New findings

**DA (blocking). Rounds held in files with one verdict line are still counted from verdict lines, not by the round structure the census itself defines.**
- Census text affected:
  - specs/S-018-census.md:80 (the round rule).
  - The rounds table: :87 SD-F19, :118 ML-F19, :121 ML-F22, :130 PO-F08.
  - :284-285 (SD-F19), :912-913 (ML-F19), :939-940 (ML-F22), :1179-1180 (PO-F08).
- Line :80 says a round is told by "a heading naming a round, … confirmation …", and that a verdict line above the first round heading repeating the latest round is a recorder's copy. The table gives these four forms one round per verdict line and 0 copies. Against the files:
  - **Model-Lab reviews/S-001/_critic-checks.md (ML-F22): five rounds counted as one.**
    - `## Round 1` to `## Round 5` at :5, :79, :159, :213, :303.
    - Its own header at :3 says "rounds 1 and 2 were FAIL, round 3 PASS and round 4 FAIL"; :1 FAIL is the copy of round 5.
    - Three failed reviews of the locked checks (rows :125, :126, the case decisions/questions/P-001-checks-stop.md rules on) would be dropped.
    - Across ML-F22's three files there are 10 `## Round <k>` headings: 5, plus 2 in _critic-settled.md (:5, :86) and 3 in _reviewer-build.md (:5, :88, :154). The entry's "13 round headings" counts sub-headings such as `### 1. Round-1 findings`.
  - **ML-F19: 11 files counted as 11 rounds.** My count of round headings in them is about 30. Examples:
    - reviews/P-001-ac2-research-test/critic.md: :5, :62, :108.
    - reviews/P-001-k1-briefs/critic.md and P-001-work-brief/critic.md: 5 each.
    - The entry itself says the earlier rounds' verdicts are "in prose only". These are rounds with a verdict given in prose, not missing rounds, and line 1 is a copy.
  - **SD-F19: five files hold more than one round.**
    - reviews/37/reviewer.md: `Round 1 at 8640a0c: FAIL.` :5, round 2 :11; :1 is a copy.
    - reviews/52/reviewer.md: rounds at :5, `Round 2 at 3c97ddc: FAIL.` :7, `Round 3 … PASS.` :9; :1 is a copy.
    - reviews/429/reviewer.md: `## Round 1` / `Round 1 verdict: FAIL` :5-6 below round 2's :1.
    - reviews/220/reviewer.md and reviews/220/design-reviewer.md: `## Round 1` :5 and `## Confirmation (round 2)` (:107 and :126). Round 1 has no verdict in any spelling, so :1 is a copy of round 2.
  - **PO-F08: five files hold more than one round, and the table is inconsistent with itself.**
    - Personal-Org-Operating-Model reviews/21/reviewer.md (:5 FAIL, :9 PASS) and 24/reviewer.md (`## Round 1 (a6b4f40): Verdict FAIL` :77).
    - reviews/26/reviewer.md (`## Round 1: FAIL at f7044c7` :12) and 27/reviewer.md (table row :14).
    - reviews/5/reviewer.md, whose `Reviewed:` line :3 holds "Round 1 at bf078f7: FAIL … Round 2 at 5434f46: PASS".
    - The table says "rounds by round headings 1" yet still gives 65 rounds from 65 lines.
- Open for S-018 item 17 (:1651) names some of these files. But the Rounds lines, the table and the 125-copy total (:80, :1652) count them as one round and no copy.
- What goes wrong: an S-018 reading rounds from the census would draw one PASS for PR #52 and drop its FAIL rounds. It would draw one FAIL for S-001's locked checks instead of five rounds with four FAILs.
- Fix:
  - Count rounds by the :80 rule in SD-F19, ML-F19, ML-F22 and PO-F08, each round with its verdict's spelling, or "prose" or "none" where it has none.
  - Count line 1 as a copy where a round heading follows it.
  - Correct the table, the Rounds lines, the copy total and item 17/18. List the files in item 20 where a round has no verdict in any spelling (reviews/220/ round 1).

**DB (blocking). ML-F45's telling rule misses checks whose `Reviewed:` line names a changed spec after another subject (CB not fully fixed).**
- Census text affected: :1117 and the self-check :1801 (`has ^Reviewed: specs/`); ML-F20 :921-924; rows :1493-1495.
- Model-Lab reviews/Q-018-recode-4/critic.md: `Verdict: PASS` :1, `Reviewed: Model-Lab #93 for E-RT4 …, and specs/S-002.md as changed by brief 311 (commit 9eb6077), brief 312` :2. Round 2's CB named this file explicitly.
- reviews/Q-018-recode-3/critic.md: `Verdict: FAIL` :1, `Reviewed: research/Q-018-memo-4.md … and S-002's step 6 list as changed by brief 309 (commit 19dcd2e)` :2.
- Both stay in ML-F20, under rows :122, :144, :151-:155 and :165, not :117 to :119. ML-F20's own "What it says it reviewed" line (:923) counts "spec 7" without placing any of them.
- So a check that passed S-002 as changed by brief 311 is dropped from "The spec passes its review". The census also does not say why recode-3's FAIL is or is not a spec review.
- Fix:
  - Tell ML-F45 by a `Reviewed:` line naming `specs/S-<nnn>.md` anywhere in it, or name these two files in ML-F45 (or under :117 to :119 from ML-F20) with their verdicts.
  - Name their verbatim returns (reviews/Q-018-recode-3/_critic-verbatim.md, -recode-4/_critic-verbatim.md, ML-F23) the same way.
  - Say in Open for S-018 item 16 that these checks judge a spec change together with a research memo or a pull request.

**DC (non-blocking). ML-F20's counts disagree with themselves.**
- File: specs/S-018-census.md:921 and :923.
- Line :921 says "a `Reviewed:` line in 6 (Q-018, Q-018-extract-widened, Q-018-recode to -recode-5 …)". That list is 7 files, and :923 says "7 of 14". I count 7.
- Fix: say 7 at :921, and give per file whether the line names a spec (all 7 name S-002, in different words).

## Round 2's findings
- CA: partly fixed. The line-1 copies in SD-F20 (52 files, 148 lines = 96 rounds + 52 copies, which I re-took) and in SD-F21's eight files are now named. The same class remains in SD-F19, ML-F19, ML-F22 and PO-F08 (DA).
- CB: partly fixed. ML-F45 (10 files, 12 rounds, 8 FAIL) is under :117 to :119. Q-018-recode-4 and -recode-3 are still outside (DB).
- CC: fixed. Spellings S20 to S23 are in the table, and critic-1 and P-003-standard-lines are in "One file, several things reviewed".
- CD: fixed. ML-F20 names reviews/E-001/reviewer.md under :152 to :155.
- CE: fixed in its counts. My `^Reviewed:` count is 54 Service-Desk records, 20 Model-Lab and 36 Personal-Org-Operating-Model, plus 64 test fixtures and 3 READMEs, which makes 177 and matches every form's figure. The row placement of two files is DB.
- CF: fixed. :1744-:1745 exclude `^Verdict \(` and require `Verdict on this file:`.

## Six-part contract
- **Changed:** nothing. I am read-only.
- **Why:** brief /home/user/Service-Desk/docs/briefs/P-005-S-018-census-critic-3.md (Round 3), reviewing /home/user/wt-orch-S018/specs/S-018-census.md revision 3, against /home/user/wt-orch-S018/reviews/S-018/census.md (round 2) and _census-round1.md.
- **Verified (Grep, Glob and Read, with results):**
  - Service-Desk `^Verdict:` in reviews/**/{reviewer,owner,design-reviewer}.md:
    - 321 lines in 225 files.
    - The 52 files with several lines hold 148 lines.
    - Their round, confirmation and return headings match the census's split: 46 files with round headings, 5 with a return heading, 1 (reviews/300/) with a rule line.
  - `^Reviewed:` in all three record repositories: 119, 21 and 37 files, which make the 177.
  - Model-Lab `^Reviewed:` in critic.md (17 files) and the ML-F23 listing (24 `_critic*verbatim.md`, minus 3 in ML-F24, leaves 21).
  - Floor:
    - 13 stop questions.
    - 6 `Milestone: Design-6` files.
    - 18 intake requests (no Q-008 or Q-018).
  - Model-Lab round headings in critic.md: 164 in 59 files. Round sentences: 20 critic.md files.
  - Reads:
    - Service-Desk reviews/220/reviewer.md, 429/reviewer.md, the PASS and FAIL lines of 37/ and 52/.
    - Model-Lab reviews/S-001/_critic-checks.md:1-4, Q-018-recode-3 and -4/critic.md.
    - Personal-Org-Operating-Model reviews/21/, 24/, 26/, 27/ and 5/reviewer.md (lines found by search).
- **Undone:**
  - I did not run the self-check or any git command (no shell), so "every file placed once" rests on the census's table and my spot counts.
  - I could not confirm the 6aa6ef9e merge base beyond the missing .git/shallow.
  - I did not re-take every row of "Row by row" or every Personal-Org and portfolio form count.
  - I read no docs/reports/ or -notes.md file.
- **Needed outside my surface:**
  - The Orchestrator records this text verbatim at reviews/S-018/census.md, keeping round 2 as _census-round2.md.
  - The census goes back to the Definer; no plan round counts against S-018.
  - The Orchestrator should run the self-check with git.
- **Open questions:**
  1. DA: where a round's verdict is given only in the recorder's prose (ML-F19, ML-F22, PO-F08), should the census record that verdict as "prose", leaving S-018 to rule whether it is read? This is for Open for S-018, not for the census to decide.
  2. DB: does a check that judges a research memo and a spec change together (Q-018-recode-3, -4) belong under the spec-review rows? The census should give the facts for either reading.
