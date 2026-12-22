Verdict: PASS

*The Critic's plan review of S-016, round 2 (draft 2, b25c9ea3), recorded verbatim by the Orchestrator (session_01QBwHGMumkGccqsZYqqubbL), 30 November 2026. A fresh Critic, read-only, briefed without the writer's brief or return. Tokens: 136,604 (the harness's count; the Critic estimated about 150,000). Round 1's passing verdict moved, unchanged, to reviews/S-016/_plan-review-round1.md. Below the rule, the return as given.*

---

*The Critic's plan review of S-016, round 2 (draft 2, b25c9ea3 on build/definer/S-016-d2, item P-005). I am a fresh Critic and read-only. Rounds were reset by stop-7. Route plan-pass: the criteria gate (the owner's scenario card). I can't give an exact token count. My estimate is about 150,000.*

**In plain words.** The second draft of the timeline spec fixes all seven small points from the last check. Nothing blocks it going forward, and nothing here is irreversible. The three rulings of yours that the last check could not read are now on main, and the spec quotes them correctly. I found six smaller things to tidy before the spec is frozen:
- The main one: the spec now says every decision of yours shows the design's "Your ruling is recorded" card. For a gate ruling, the design draws a different card: "A gate passed: proceed", "held", "recycled" or "killed". The spec should limit that line to decisions, stop answers and question answers. My round-1 note asked for the card to be named, so that check helped cause this.
- The registration of the waiting-time experiment E1 now carries the new "who decided" rule. Its heading still says the old spec uses "the same rule", which is no longer true.
- One new open question (17) does not say what each choice changes. Another (21) does not say that the design's own example of "Done at your request" is the very kind of answer it asks about.
- The rest are wording slips in citations and in the list of changes.

The check that the records hold everything the screens need still can't pass. It waits on your answers to open questions 12 to 18 and on a trial of the desk's read key. That holds up closing Design, not this review.

## Findings

**(1) Round 1's N1 to N7, checked one by one**
- **N1: fixed.**
  - "Who decided" (b) at :75 handles the Chief of Staff's own-lane answers. It quotes S-042:67 exactly ("neither the owner's answer nor a decision on the owner's behalf") and sends the choice to open question 21.
  - The revision sentence at :79 now names (b) and open question 21.
  - Facts :337 matches S-042 draft 4 line for line:
    - :3 status frozen
    - AC2 :33, AC3 :34 (every refusal applies to both marks), AC6 :37
    - out of scope :43 (gate refusal dropped; own-lane answers keep `Proxy:`)
    - open question 1 :67
  - Join-up "Needed changes" :260 says frozen at draft 4.
  - I could not check the commit id f04aec9 (no shell). The checked-out file is draft 4, status frozen.
- **N2: fixed.**
  - (b) :75 says "on that repository's main branch's first-parent line", and both commits compared are main-line commits as AC40 :165 defines them.
  - AC40's test (:176) and J1's test (:229) both say "in a form the test names", placed on the first-parent line.
- **N3: fixed**, but see finding A below. (b) :75 names "Done at your request" (cards/README.md:166, :336, checked) for By proxy and "Your ruling is recorded" (:165, :335, checked). It also says the first is drawn for no record while (a) applies.
- **N4: fixed.** Open question 16 (:428) says the interim count is answer (iii)'s, and that (i) or (ii) would extend "Who decided" to merges.
- **N5: fixed.**
  - Question 15 (:427) names Needs you's Answered rows (AC22, AC58), the card map's "A question for you" (:162, checked) and WaitTime.
  - Questions 17 and 18 quote plan line 70. I checked the quote against docs/projects/P-005.md:70 on the worktree.
- **N6: fixed.** Facts :335 cites asks_merge.py:212-213 for question answers (checked: `rc.PROXY_RE` at :212, its message at :213). One slip remains; see finding D.
- **N7: closed, and now verified by me.** All three rulings are on Service-Desk main:
  - decisions/P-005/stop-7.md:1-2: "Decision: criteria-wrong" and the owner's verbatim "criteria-wrong (Recommended)". Its lines :10-13 are what the spec says they are.
  - decisions/questions/P-005-s015-proxy-shown.md:7: the question as put, matching the spec's quote at :408. Its :9 holds "Yours (Recommended)".
  - decisions/questions/P-005-e2-result-scope.md:7: "Ledger entry (Recommended)".

**(2) The lines of "What changed in draft 2", checked against the text**
- Lines :49-51, :53-56 and :58-63: the text says what each line claims.
- Spot-checks beyond the change list showed no undeclared change of meaning: AC3, AC40's rule bullets, J1's gate and decision line, AC46's table and the Known limits. I cannot diff against draft 1 (71b23940): its worktree is gone and I have no shell.
- Two slips: see finding C.

**(3) The two registrations**
- experiments/P-005-E1.md:3 and P-005-E2.md:3 both read `spec: specs/S-016.md`. Nothing else on either line differs from the form the spec describes.
- E1:28 states "Who decided" as AC40 :174 does: the proxy's exactly when the rule shows the ending record By proxy, the owner's otherwise. Its other citations name S-016 AC40, J4 and AC59.
- The question, pass mark and output form are unchanged: E1:7-8, :30-37; E2:7-8, :18-24.
- One stale line: see finding B.

**(4) Model S-042 citations:** correct, as listed under N1. The spec also agrees with what S-042 draft 4 leaves alone:
- S-042 :43 leaves "the desk's own reading of who acted" to this spec.
- S-042 :43 does not refuse `Proxy:` at gates. Rule (c) rests on GateOpen/README.md:10 (checked), not on S-042.

---

**A (non-blocking; route: the Definer; fix before freeze; D-050 flag): a gate's ruling would draw the wrong card.**
- "Who decided" defines a decision record to include "a gate's ruling" (:73). (c) shows every gate ruling Yours (:76). Draft 2's new sentence in (b) then says "a record shown Yours draws 'Your ruling is recorded' (:165, :335)". (a) :74 already tied Yours to that card.
- The card map draws a gate's outcome with its own cards, from the same decision file:
  - "A gate passed: proceed" (:108)
  - "A gate held" (:109)
  - "A gate recycled" (:110)
  - "A project killed at a gate" (:111)
- "Your ruling is recorded" is the card for other rulings. Its real example is decisions/P-005/stop-5.md (:335).
- Read literally, a locked check could assert "Your ruling is recorded" on a gate ruling, against AC57's "as the card map draws it".
- Fix: limit the card sentence in (a) and (b) to decision-card, stop-card and question answers. Say that a gate's ruling draws its own gate card (:108-111) and carries the Yours mark.
- I rate it non-blocking because (c) and AC57 point a careful reader to the gate cards.
- D-050: round 1's N3 asked the spec to name the card, and round 1 read (a)'s "Your ruling is recorded" as right ("This is 'Your ruling is recorded'"). So this finding implicates the Critic's own earlier check.

**B (non-blocking; route: the Definer): E1's rule heading is now false.**
- experiments/P-005-E1.md:13 reads "Rule (fixed before the run; S-015 AC40 uses the same rule)".
- Since draft 2, E1:28 counts the proxy by S-016's "Who decided". S-015's AC40 counted a `Proxy:` line as the proxy's (the B1 fault), so it no longer uses the same rule.
- J11 (:239) cites E1's "Rule" section, lines 13-28, as AC40's.
- Re-point :13 to S-016 AC40. E1 has not run (E1:3), so this is still before its run. E1:26's "S-015 AC40" is for pull-request spells, which are carried word for word, so it is harmless.
- The change line :62 and Known limits :349 should then name line 13 too.

**C (non-blocking; route: the Definer): two lines of the change list say more than the text.**
- :52 says "the S-042 line" (:79) states that S-042 "no longer refuses it at the gates". :79 does not say that; Facts :337 does.
- :57 says "Join-up review, records row: S-042 is frozen". The row (:258) does not name S-042; the "Needed changes" paragraph (:260) does.
- Neither changes meaning. Point each line at where the words are.

**D (non-blocking; route: the Definer): a citation is one line off.**
- Facts :335 says profile approvals start "from :20" of governance/checks/record_checks.py.
- Line 20 is still the card rule. The profile approval (model S-025) is :21-23, where line 2 may be "empty or the Proxy: line".
- Cite :16-23, with the profile approval at :21-23.

**E (non-blocking; route: the Definer; carried text, not a draft-2 change as far as I can tell): which commit (b)'s `who` comes from.**
- (b) :75 gives `who` as "the agent that made the record's commit". It does not say whether that is the record's adding commit or its main-line commit (AC40).
- They differ when an answer lands through the asks-merge workflow: the main-line commit is then a `Merged-By: orchestrator` merge.
- :77 takes the writer from "its adding commit". Say "its adding commit's author" in (b) too.
- This only matters once (b) applies.

**F (non-blocking; route: the Definer): open questions 17 and 21 are thin in one place each.**
- 17 (:429) gives three choices but not what each changes. Question 13's form (:425) would do: "under (i) and (ii)'s acceptances nothing in the criteria changes; under (iii) the record change is a needed change, listed in the join-up review".
- 21 (:433) cites the card map's sources for "Done at your request", which include decisions/P-005/dor-fail-1-notes.md (:336, checked). It then concludes that "neither settles how the desk is to show it". The design's own real example of "Done at your request" is this exact kind of answer: decisions/P-005/dor-fail-1.md is a `resubmit`, licensed by ROUTING's [gates.dor-fail] (checked).
- So (i) is what the design draws, and (ii) would draw the card map's own example otherwise. Say that under (ii), so the owner sees what that choice departs from.

**Did draft 2 choose anything left to the owner?** No. Open question 21 holds the only new choice. The interim count for merges is now declared to equal 16(iii)'s.

## Join-up row 5 (records)
- **State:** blocking for closing Design, unchanged from round 1. It does not fail this plan review, which follows the reading of rounds 2 and 3 of S-015 and round 1 of S-016 (JOIN_UP_REVIEW.md:3-10).
- **Places for your rulings:** in place. AC46's rows A to I (:141-151) cover E2's result :56 plus the `who` and question fields.
  - Filled: rows C and F.
  - Awaiting: A (question 13), B (17), D and E (18), G (12, and 16 for the merge), H (14), I (15).
  - The row's text (:258) agrees with the table.
- **Key trial:** named in the Fix column, to run once Commit statuses and Deployments read are added (:258, :350). It has not run.
- **"Needed changes to the records"** (:260): names E2's items, P-001's status file, the read key's unread items and S-042's mark (now frozen at draft 4). Done.
- **For row 5 to pass:** your answers on every awaiting row, and the key trial run, with whatever the key cannot read listed as a needed change with its fallback.
- Rows 1 to 4: unchanged, and I have no new finding on them. Open question 21 does not touch row 5: it changes (b), which is not in force.

## Open questions
1. For the Orchestrator (carried from round 1): is this plan review the one that closes Design (JOIN_UP_REVIEW.md:5-6)? If it is, row 5's blocking rating fails it under my charter until the owner's answers land. I followed the earlier rounds in reading it as not closing Design. If that reading is wrong, those rounds and this one are implicated (D-050).
2. For the owner, through the Chief of Staff: questions 12 to 21 can be answered as written, and none carries a recommendation.
   - Each names the design's place:
     - 12: EventWeight :11; AskSheets :8
     - 13: LevelRails, PriorityList, J4's `holds_up`
     - 14: the event's time; WaitTime
     - 15: Needs you's Answered; "A question for you"; WaitTime
     - 16: YoursMark :6; EventWeight :10-11
     - 17: KindRows; AC12; AC55's T29 line
     - 18: AC2's "reconstructed" mark and Records
     - 19: ProjectSummary; the phase pill
     - 20: the card map's spec-review and experiment cards
     - 21: YoursMark :6; "Done at your request"; the readiness card
   - Each says what its answer changes, except 17 (finding F).
   - Each answer's ruling record has its place (AC46's rows, J1, "Who decided").
   - The Chief of Staff adds the recommendations at the scenario card.

## Files read
- /home/user/Service-Desk/AGENTS.md (lines 1-60)
- /home/user/Service-Desk/.claude/agents/critic.md (as given in my charter)
- /home/user/wt-definer-S016-d2/specs/S-016.md (whole, 444 lines)
- /home/user/wt-definer-S016-d2/reviews/S-016/plan.md
- /home/user/wt-definer-S016-d2/experiments/P-005-E1.md and P-005-E2.md
- /home/user/wt-definer-S016-d2/docs/projects/P-005.md:66-73
- /home/user/Personal-Org-Operating-Model/specs/S-042-recorded-apart-from-proxy.md (whole, draft 4)
- /home/user/Service-Desk/decisions/P-005/stop-7.md
- /home/user/Service-Desk/decisions/questions/P-005-s015-proxy-shown.md and P-005-e2-result-scope.md
- /home/user/Service-Desk/decisions/P-005/dor-fail-1.md and /home/user/Service-Desk/decisions/P-001/dor-fail-1.md
- /home/user/Service-Desk/docs/design/cards/README.md:104-120, :138-143, :160-168, :265-271, :333-337
- /home/user/Service-Desk/docs/design/library/components/YoursMark/README.md and GateOpen/README.md
- /home/user/Service-Desk/docs/design/JOIN_UP_REVIEW.md
- /home/user/Service-Desk/governance/checks/record_checks.py:1-26
- /home/user/Service-Desk/governance/checks/asks_merge.py (searched for PROXY)

Not read:
- Draft 1 of S-016 (71b23940). Its worktree no longer exists and I have no shell, so the change list was checked against the text, not by a diff.
- Commit f04aec9 (no shell).
- docs/briefs/ and docs/reports/ (outside my pack).
- Every -notes.md file.
