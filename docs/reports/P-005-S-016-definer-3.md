# The Definer's return: S-016 draft 3

*Recorded by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 1 December 2026, word for word as returned. Brief: docs/briefs/P-005-S-016-definer-3.md (977d357b). The commit, e30b841e on build/definer/S-016-d3 (from item/P-005 at d49f6e62), is local, not yet merged into item/P-005.*

---

S-016 draft 3 is committed on build/definer/S-016-d3 as e30b841e (author `definer <definer@agents.invalid>`, committer Claude). It has the trailers `Agent-Session: session_01QBwHGMumkGccqsZYqqubbL/definer-S016-d3` and `Spec: S-016`. The branch starts from origin/item/P-005 at d49f6e62, in the worktree /home/user/wt-definer-S016-d3. Nothing was pushed or merged, and no other branch was touched.

All ten answers mapped exactly onto the spec's choices. Writing in answer 20 turned up one gap it doesn't cover. I added that as open question 22, with no recommendation.

## Six-part contract

**1. Changed (by file)**
- /home/user/wt-definer-S016-d3/specs/S-016.md (draft 2 to draft 3):
  - The owner's answers are written into "Who decided", AC40, AC46's rows A, B, D, E, G, H and I, J1, J4, J11, the join-up review's records row and its "Needed changes to the records", Known limits, and the experiments line under the stop rule.
  - Open questions 12 to 21 moved to "Owner's rulings", each with the owner's words and its choice. Their numbers are kept in "What changed in draft 3".
  - New open question 22.
  - New section "## What changed in draft 3" (one line per change, each saying whether a criterion's meaning changed).
  - Round 2 added under "## Plan review".
- /home/user/wt-definer-S016-d3/experiments/P-005-E1.md line 13 now reads "Rule (fixed before the run; S-016 AC40 uses the same rule)". Nothing else on the line changed.

**2. Why**
- The brief docs/briefs/P-005-S-016-definer-3.md.
- The owner's answer in decisions/questions/P-005-s016-choices.md: "All as recommended (Recommended)".
- The Critic's round-2 notes A to F in reviews/S-016/plan.md.

**3. Verified**
- `python3 governance/checks/surface_guard.py diff --range d49f6e62..HEAD --branch build/definer/S-016-d3` gave "OK: 1 commit(s) in d49f6e62..HEAD checked (0 merge(s) skipped, 0 exempt, 0 human)".
- `spec_check.py status` gave "OK: every spec has a valid status and every ledger spec reference resolves".
- `spec_check.py frozen --base d49f6e62` gave "OK: no frozen spec changed since the base ref".
- `spec_check.py facts --base d49f6e62` gave OK.
- I checked these against the files on main:
  - the gate cards at cards/README.md:108-111 and "Your ruling is recorded" at :165
  - record_checks.py:16-23
  - decisions/P-005/dor-fail-1.md, which is a `resubmit` under ROUTING.toml [gates.dor-fail]
  - the `_` files in reviews/
  - that questions/P-001-launch-gate-1.md is no longer in questions/
- I did not run the full check_all.sh.

**4. Undone**
- I did not change the draft-2 change line about the registrations (line 62) to name line 13, as finding B suggests: that would misstate what draft 2 did. I appended a note there instead, saying line 13 is re-pointed in draft 3.
- Plan review round 2's open question 1 (whether this review closes Design) is for you and unchanged.

**5. Needed outside my surface**
- The two record changes the owner chose (not mine to make):
  - 15: an answer record under questions/P-001-launch-gate-1.md's own name.
  - 19: P-001's status file corrected by the operating model's route.
- E1's registration does not yet list a question asked only in a session (no question file) as untimed with its reason. Answer 14(i) has AC40 do that, and AC40 now does. E1 needs that line before it runs. It was outside this brief's scope, so it is recorded in Known limits (line 380). It is probably moot for E1's 30-day window.
- Join-up row 5 still needs the read-key trial.

**6. Open questions**
- New question 22 (line 462): the `_` files in reviews/ that are neither an experiment's check nor a failed spec review. Examples are a pull request's earlier rounds (reviews/447/_reviewer-round1-verbatim.md) and a passing spec round set aside (reviews/S-016/_plan-review-round1.md). Answer 20 settles 20(a) with (i) and the failed spec review with (iii), and leaves these out. Until the owner answers, J1 makes no event from them.
- One reading to flag: 12(a)(ii)'s reconstructed `who` cells are recorded as accepted under the answer to 18. That is because question 12's own choice (ii) said they "join AC46's rows D and E, under open question 18's answer" (row G, line 180).

## Per item (draft 3 line numbers)
- **12(a), choice (ii):** J1's pull request (242), check (243) and merge-without-`Merged-By:` (245) lines. Also the "Who acted" closing line (250), the re-run awkward case (253), J1's test (260), AC46 row G (180) and Owner's rulings (443).
- **12(b), choice (i):** J1's deploy line (246), AC46 row G (180) and Owner's rulings (444).
- **13, choice (i):** AC46 row A (174), J4's `holds_up` (263) and Owner's rulings (445).
- **14, choice (i):** AC40's owner question (198) and its test (207), AC46 row H (181), Owner's rulings (446), and Known limits for E1 (380).
- **15, choice (ii):**
  - AC40 (198), J4's id rule (263), AC46 row I (182) and Owner's rulings (447).
  - Listed as a needed change in the join-up review (291), with what reads it (J4, AC40, Needs you's Answered) and what the desk shows until then.
- **16, choice (iii):** J1's merge line (245), AC40 (205), AC46 row G (180) and Owner's rulings (448).
- **17, choice (i):** AC46 row B (175) and Owner's rulings (449), which carries finding F's point on what each choice changes.
- **18, choice (i):** AC46 rows D and E (177, 178) and Owner's rulings (450).
- **19, choice (ii):**
  - Listed as a needed change in the join-up review (291), with AC52 as what reads it and "P-001 closed by re-scope" as what shows until then.
  - Also Known limits (384) and Owner's rulings (451).
- **20, (a) choice (i) and (b) choice (iii):** J1's review source (238) as (iii) and a new (iv), J1's test (260), Owner's rulings (452) and question 22 (462).
- **21, choice (iii) with (i) meanwhile:** "Who decided" (b) (106) and its revision line (110), J1's gate and decision line (247), AC40 (205), and Owner's rulings (453), which carries finding F's point about the design's own example.
- **A:** "Your ruling is recorded" is limited to decision-card, stop-card and question answers, and a gate's ruling draws its own gate card with the Yours mark. Fixed in (a) (105), (b) (106) and J1 (247).
- **B:** E1 line 13 (the registration file). Also J11 (270), Known limits (380), the experiments line (420) and a note on the draft-2 change line (62).
- **C:** the two draft-2 change lines (52, 57) now point at where their words are.
- **D:** the Facts entry cites record_checks.py:16-23, with the decision record at :16-20 and the profile approval at :21-23 (366).
- **E:** (b) now says `who` is "the author of the record's adding commit" (106).
- **F:** written into the rulings for 17 (449) and 21 (453).
- **"What changed in draft 3":** lines 65-93. Plan review round 2 is at line 98.
