# The Definer's return: S-017 draft 2, from round 1's R to Z

*Recorded by the Orchestrator (session_01QBwHGJTEVEMPRRr7Q4zaEP), 1 December 2026, word for word as returned. Brief: docs/briefs/P-005-S-017-definer-2.md (1ec5275d). The commit, d84edee3 on build/definer/S-017-d2 (from origin/item/P-005 at 084f8ff1), merged into orch/P-005-S017-d2 at 331100aa. Reported: 356,357 tokens, 92 tool uses, 1,123,701 ms. Checked by the Chief of Staff: the readiness join on dispatch-log/2026-11.jsonl:123 to :126 (each card's `trigger` is `outcome:` plus its FAIL line's `session`, so :123 joins :125 and :124 joins :126, as the return's table says).*

---

**S-017 draft 2 is committed and answers round 1's findings R to Z. Nothing was pushed or merged.**

Branch `build/definer/S-017-d2`, worktree /home/user/wt-definer-S017-d2, from origin/item/P-005 at 084f8ff1. Commit **d84edee3c2c3b7fb517dac0e961098e3622849e5**, author `definer <definer@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGJTEVEMPRRr7Q4zaEP/definer-S017-2`, `Spec: S-017` and `Outcome:`. It has no model names and no co-author lines.

Main has moved since draft 1: origin/main is now 5c01bb4f, not 6bcce6e4. It adds reviews/490/, triage/P-005-S-016-round3.md and round5.md, and dispatch-log/2026-12.jsonl, which holds one `anomaly` line and no outcome line. I re-checked every changed line against 5c01bb4f.

## 1. Changed (by file)
- **/home/user/wt-definer-S017-d2/specs/S-017.md**
  - New section "What changed from draft 1" (:40), one line per change, each saying whether a criterion's meaning changed.
  - Plan review (:66) now reads "Round 1 FAIL (R, S, T); draft 2 answers R to Z."
  - J1's sources (:207):
    - the `_`-file sentence, (iii), (iv), (vii), (viii) and its parts (a) and (b), and the stop kind;
    - a new opening for (ix);
    - updated "Main" lists in (ix)(a), (c) and (e);
    - a new (ix)(h).
  - Rule (R) and the counts (:209).
  - Table lines :115, :117, :118, :123, :125, :126, :131, :132, :138, :139, :140, :174 and :187.
  - J1's test (:333).
  - Facts: :445 restated, :446 and :447 added.
  - The note under the owner's answer 20 (:530).
  - The What-changed-from-S-016 lines :21 to :23 and :34 to :36, so they stay true of this draft.
  - Open questions 22, 23 and 24 (:543 to :545) and the file list (:549 on).
  - New list "Review rounds J1 (ix)(h) places" (:558).
- **/home/user/wt-definer-S017-d2/experiments/P-005-E2.md** line 3 only (finding Z).

## 2. Why
Round 1's findings R to Z (reviews/S-017/plan.md in the worktree) and the brief's items 1 to 6.

## 3. Verified
- `bash governance/checks/check_all.sh . origin/item/P-005` gave "OK: all governance checks passed."
- `python3 governance/checks/surface_guard.py diff --range origin/item/P-005..build/definer/S-017-d2 --branch build/definer/S-017-d2` gave "OK: 1 commit(s) ... checked".
- A recount of the table against the card map on main: 98 lines, 66 sourced, 8 open question 24, 24 not drawn (16 and 8). Every family and kind matches its row, and every "not drawn" line quotes its "Record missing" cell exactly. No failures.
- The readiness join script, matching on `trigger` = `outcome:` + the FAIL line's `session`, gave:

  | FAIL line | Card line |
  |---|---|
  | 2026-10.jsonl:84 | :85 |
  | 2026-10.jsonl:116 | :118 |
  | 2026-10.jsonl:162 | none |
  | 2026-11.jsonl:118 | :119 |
  | 2026-11.jsonl:123 | :125 |
  | 2026-11.jsonl:124 | :126 |
  | 2026-11.jsonl:436 | :437 |

- I sorted every file in draft 1's question 22 groups (a) and (b) on 5c01bb4f with a script that applies J1 (ix)(h)'s rule word for word. Results for the 336 files:
  - :117: 5
  - :131: 26
  - :132: 15
  - question 23: 46
  - question 24: 128 (88 name no spec, 14 have an unreadable verdict, 26 do not say what they review)
  - staying in question 22: 116
- Applied to every other `_` file in a directory no other J1 rule reads, the rule matched none, so groups (c) to (f) are untouched.

## 4. Undone
- No push, merge or other branch touched, as briefed.
- No Critic round.

## 5. Needed outside my surface
- Round 2 by a fresh Critic.
- The Chief of Staff's recommendations on questions 22 to 24.

## 6. Open questions
1. **:118 has no new events.** The brief listed :118 among the rows the passing rounds get. No round from the old groups (a) and (b) has an outcome line, and :118's record names the log. So the failed spec rounds go to question 23 and none draws :118. Failed build rounds draw :132 from the verdict.
2. **Heading words.** (ix)(h) tells what a round reviews by named words in its heading, or by its file name when it has none. That relies on the heading as the record's statement of its subject, as the brief allows. `who` is shown as `not recorded`, never taken from the heading.
3. **Unclear rounds sent to question 24, not 22.** Files with no heading named `_review-…` or `_critic-round…` (26) went to question 24 because their own words do not say what they review. This is a judgement the Critic may question.
4. **S-014's round 3 is credited to S-013.** Its round heading names specs/S-013.md, as finding U reads it. But the file's line 1 says rounds 1 to 3 ran "as S-013" for the spec now numbered S-014, so the owner or the Critic may prefer question 24 for it.
5. **Model 3.9 is now on main** (6be4297b, cb03ee60: the owner's own answers marked apart). That may put "Who decided" (b) in force. It is outside this brief and I left it unchanged.
6. **Ledger count.** docs/LEDGER.md on main holds 52 `type: ruling` and 6 `type: delegation` entries. The card map's :187 cell says 53; I quote the design unchanged.

## R to Z
- **R:** Every round is now placed by its own heading or name, never its directory (opening of (ix) and (ix)(h) at :207). The rows are :117, :131 and :132 (table :231, :245, :246). Question 23's "no round under both" is now true and the overlap of 23 with 24 is stated (:544); What-changed line :35 is corrected. Question 22 is recounted with its groups and the rows each was checked against (:543).
- **S:** Rule (R) is revised (:209) and names :119's exception, the owner's 20(b). :126 is sent to question 24 (:240, :545, (viii)(b) at :207). The FAIL with no card (2026-10.jsonl:162) follows reading 2: it sits in the Records of Triage's and the stop card's events, joined by fields ((viii)(a) at :207; :229, :252, :253).
- **T:** The card join is by `trigger` ((viii)(a) at :207; :229). The test adds 2026-10.jsonl:116 and 2026-11.jsonl:123 and :124 as cases (:333).
- **U:** The three statements are corrected: (iv) at :207, (ix)(a) and :117 at :231. The failed S-014 rounds stay in question 23 with the true reason, :544 items 8 and 9: S-013's only outcome line is a PASS for P-005, and no FAIL line names reviews/S-013/plan.md.
- **V:** triage round 3 and round 5 are now on main: (ix)(e) at :207 and :252.
- **W:** :174 and :187 are drawn as :167 is, by ledger `type` (:288, :301).
- **X:** :140 names `route`; any route other than `triage-return` marks the budget stop card (orchestrator.py:472-475). See :254, the stop kind at :207, and fact :447.
- **Y:** No. specs/S-009.md:183 and specs/S-014.md:183 are inside spec files, and the join-up form puts the section in the checker's review (docs/design/JOIN_UP_REVIEW.md:4-7). See :237.
- **Z:** experiments/P-005-E2.md:3 now says it ran on 2026-11-30, run 2 of 2, and names its result file.

## Counts (brief item 4)
- **Table:** 98 rows. 66 sourced; 8 sent to question 24; 24 not drawn (16 because their cell names no record, 8 because the design says their records hold no such event). Draft 1 had 65, 7 and 26.
- **Question 22:** 354 files in 70 directories at 5c01bb4f:

  | Group | Files |
  |---|---|
  | (a) Design reviewer's rounds and pictures | 93 |
  | (b) security reviews and other reviews of no spec's plan or build | 23 |
  | (c) | 59 |
  | (d) | 4 |
  | (e) now includes reviews/490/'s two earlier rounds | 170 |
  | (f) | 5 |

- **Question 23:** 57 rounds (56 spec rounds, 1 tests round).
- **Question 24:** 8 rows plus 128 review rounds.
- **New events from (ix)(h):** 46.

Commit: d84edee3c2c3b7fb517dac0e961098e3622849e5
