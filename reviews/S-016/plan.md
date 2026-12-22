*The Critic's plan review of S-016, round 5 (draft 5, f08cf402), recorded verbatim by the Orchestrator (session_01QBwHGMfdSfBcgWxEqp5vaC), 1 December 2026. A fresh Critic, read-only, briefed without the writer's brief or return. S-016's third failed round (rounds 1 and 2 passed, rounds 3, 4 and 5 failed): the plan stop rule fires (governance/checks/orchestrator.py:545-546), Triage traces the cause and the owner gets a stop card. Round 4's verdict moved, unchanged, to reviews/S-016/_plan-review-round4.md. Below the rule, the return as given.*

---

*The Critic's plan review of S-016, round 5 (draft 5, f08cf402 on orch/P-005-S016-d5, item P-005). I am a fresh Critic and read-only. Rounds 1 and 2 passed, and rounds 3 and 4 failed. If this round is recorded as a FAIL, it is the spec's third failed round, the stop rule fires, and the work goes to the owner as a stop card. Route: the Definer for finding N, through the stop card.*

**In plain words.** This review fails on one point. The frozen design shows three kinds of step on the timeline that the spec never creates:
- the Critic passing a project's brief as ready;
- the Critic passing the locked tests;
- the Critic failing the locked tests.

The scheduler's log already holds lines for each of them, and the design's own examples come from those lines. Instead, the draft puts one of those records, this project's own readiness check, into question 22 and asks you about it. Until you answered, it would show nothing. So question 22 asks you something the design already settled. This is the same kind of fault as the last two failed rounds. The last four reviews, mine included, missed it, and part of it came from a fix I suggested last round. All six of last round's points are fixed. Question 23 is accurate and can be answered as written. Question 22 needs these records taken out before it goes to you. The check that the records hold what the screens need is unchanged. Nothing here is irreversible.

Verdict: FAIL

## Findings

**Round 4's findings H to M, against draft 5**
- **H: fixed.**
  - J1 (iii) now matches a registration by its exact id, read from line 1 in either heading form, with the file named `<id>.md` or `<id>-<slug>.md`.
  - I checked every first line in experiments/ on both lines. EXP-001 to EXP-008 use the template form; P-005-E1 and P-005-E2 use the `# Experiment <id> —` form. No id is an item id.
  - reviews/P-005/ is now never an experiment's check. Its gate views are events by (vi).
  - The test has the item-folder case, the slug case and the prefix-only case.
- **I: fixed.**
  - S-009's FAILs are at :7, :132 and :249; S-014's are at :9, :88 and :306.
  - No dispatch-log line names S-009, S-014, S-015 or S-016. The log has only 2026-10 and 2026-11.
  - S-015's rounds 1 and 3 and S-016's round 3 are FAIL, so there are nine rounds, each under Q23 only.
  - reviews/P-005-E2/ is named in Q22, and every file in it is a `_` file. The S-014 example is gone.
- **J: fixed, including my D-050 suggestion.**
  - The fallback I proposed in round 3 ("plan.md at the commit the line follows") is removed. A `_` file joins the Records only where the numbering is confirmed.
  - The fold now goes by plan.md's last commit time. S-012's fold holds: the commit at 23:26:21, the line at 23:30:14Z (:504).
- **K: fixed in substance.** See O.
  - P-001-graduation.md:5's `Case ruled on:` line matches decisions/README.md:64.
  - The P-003 view's line 1 names the question.
- **L: fixed.** E1:26 cites S-016 AC40. E1:30 points to the new list of untimed waits at :33. No line moved, and E1:3 still says nothing has been run.
- **M: fixed.**
  - The session lines hold only start, helper and end fields.
  - The 65th file in sessions/chief-of-staff/ is today's session, started after the draft, with the same fields.
  - The merge line and "Who acted"'s closing line (:282, :287) agree.

**"What changed in draft 5" (:114-128), line by line.** Each line matches the text, with two exceptions:
- :123 says "each fact the question states was checked". Q22's premise that "nothing settles the rest" is false for the files in finding N.
- :128's citation of E1 line 5 overstates (finding Q).

---

**N (BLOCKING; route: the Definer; D-050 flag): J1 makes no event for three card-map rows the frozen design draws from dispatch-log outcome lines, and Q22 puts their records to the owner.**

The three rows:
- "The brief passes its readiness check" (docs/design/cards/README.md:114, :266) is drawn from "The scheduler's log line and the Critic's return", with the real example The timeline (P-005). On main, that is dispatch-log/2026-11.jsonl:442: `"record":"reviews/P-005/_critic-dor.md"`, `"verdict":"PASS"`.
- "The tests pass their review" (:124, :279: "dispatch-log/2026-11.jsonl, 11 November") is :260, `reviews/S-007/_critic-checks.md` PASS.
- "The tests fail their review" (:125, :280: "9 November") is :213, :217 and :221, `reviews/S-005/_critic-checks.md` FAIL.

What J1 reads:
- J1 (iv) reads only outcome lines whose `record` is `reviews/<spec id>/plan.md`.
- No J1 rule reads the readiness outcome lines (2026-10.jsonl:84, :116, :162, :168; 2026-11.jsonl:118, :123, :124, :129, :436, :442) or the checks outcome lines.
- J1's test has no case for either.

What draft 5 does with the records:
- It places reviews/P-005/_critic-dor.md under Q22(e) (:499), even though it cites :114 in the same sentence.
- Q22(e) also holds three more files a card-map row names:
  - reviews/S-009/_critic-checks.md and reviews/S-014/_critic-checks.md. These are the Critic's returns on locked checks, the source of "The tests pass their review" (:124), and they hold PASS rounds.
  - reviews/S-001/_reviewer-build.md, a named source of "The pieces fit together" (:275).
- Q22 says that besides (iii) to (vi) "nothing settles the rest". That is not true for these files.

Answer to the Chief of Staff's question: yes, the design settles it.
- The readiness check is one event, from the log line, with the Critic's return as its record.
- Q22's interim (no event) drops the design's own real example. Its choice (ii), an event from the file, would draw a second event the design does not draw.

Why it is blocking: it is the same class as round 3's A and round 4's H. An event the frozen design draws, with its own real example, is dropped, and the owner is asked what the design settles.

Fix:
- Add a J1 review source that reads critic outcome lines whose record is a readiness return (`reviews/<item>/_critic-dor.md`) or a checks return (`reviews/<spec>/_critic-checks.md`). Each becomes the card-map row's event from the line, with the return in its Records where it is on main.
- Read rows 114 and 115 together. A failed readiness check is drawn as the `dor-fail` card, which J1's decision kind already holds, with the return in its Records.
- Say whether a checks round with no line is drawn from its return (the passing row's source) or is Q23's class.
- Take these files out of Q22, check every other Q22 file against every card-map row's source, and add the cases to J1's test.

D-050: my round-4 fix for H ("exclude a folder named for an item id") led to draft 5's "its other files fall under (vii)", which put _critic-dor.md under Q22. The J1 gap itself was in every draft, and rounds 1 to 4 missed it.

**O (non-blocking; route: the Definer; before freeze): J1 (vi)'s third step cannot be checked from main.**
- The step applies "where the gate was put as an owner question that held its own case".
- A question file is deleted once it is answered (AGENTS.md §5). decisions/questions/P-003-launch-gate.md:5 reads "removed here", and only prose (its :7, the view's :1) says the case was inside the question.
- Fix: make the step a name match on the answer record `decisions/questions/<item>-<gate>-gate[-<n>].md`, and word the test's case the same way.

**P (non-blocking; route: the Definer, with a note to the Chief of Staff; before Q22 goes to the owner): Q22 choice (iii) names a class it does not offer.**
- Its pull-request half gives no event as the records stand, and the question says so itself.
- Fix: state (iii) as what it offers, which is the set-aside passing spec rounds shown as events.
- Q22 is still too dense for plain words. It shrinks once N is fixed.
- Q23's facts are true, it names only what it offers, and no round falls under both questions.

**Q (non-blocking; route: the Definer): :128 says E1's line 5 requires pre-run additions "of any addition".**
- Line 5 speaks only of what the template asks for.
- The change still comes before the run and is sound. Cite E1:3 and :5 for what they actually say.

## Join-up row 5 (records)
- **State:** unchanged from round 4. It blocks closing Design until the read key's trial runs (Commit statuses and Deployments read added, then deployments, approvals, pull-request timelines and a status's creator tried) and M6 is accepted under AC46. It does not decide this review.
- **Places for the owner's rulings:** every AC46 row is filled.
  - Rows C and F come from earlier rulings.
  - Rows A, B, D, E, G, H and I come from P-005-s016-choices.md.
- **Needed changes to the records** (:328) lists the record changes for 15 and 19, the key-trial items and S-042's mark.
- If Q23 is answered (iii), its log back-fill joins "Needed changes to the records".
- N adds no records row. The readiness and checks outcome lines are already on main.

## Open questions
1. For the Orchestrator (carried from rounds 1 to 4): is this the plan review that closes Design (docs/design/JOIN_UP_REVIEW.md:5-6)? If it is, row 5 also fails it until the key trial runs and M6 is accepted.
2. For the Orchestrator: if this FAIL is recorded, it is the third failed round since stop-7 (governance/checks/orchestrator.py:545-546), so the stop rule fires. N's fix is a design reading, not a new owner choice.
3. For the Chief of Staff: put Q22 to the owner only after N and P are fixed, and in Triage's plain form (triage/P-005-S-016-round3.md, part 2). Q23 can go as written, in that form.

## Files read
- /home/user/Service-Desk/AGENTS.md; /home/user/Service-Desk/.claude/agents/critic.md
- /home/user/wt-orch-S016/specs/S-016.md (:1-160, :175-177, :201, :272-331, :489-510); reviews/S-016/plan.md; experiments/P-005-E1.md; experiments/ (first lines); reviews/P-005/ (listed) and _critic-dor.md:1-12; reviews/S-01*/ (listed, verdict lines)
- /home/user/wt-records/decisions/questions/P-005-s016-choices.md
- /home/user/Service-Desk/docs/design/cards/README.md:100-129, :252-281; docs/design/library/components/RolledUp/README.md
- /home/user/Service-Desk/dispatch-log/2026-10.jsonl and 2026-11.jsonl (critic outcome lines; S-009, S-013 to S-016 searched)
- /home/user/Service-Desk/reviews/ (listed by pattern); S-009 and S-014 _plan-rounds-1-5.md and _critic-checks.md (headings and verdicts); P-003/_launch-gate-1-critic.md:1-4
- /home/user/Service-Desk/decisions/questions/P-001-graduation.md:1-8, P-003-launch-gate.md:1-10; decisions/README.md:50-70; governance/checks/orchestrator.py:538-549
- /home/user/Service-Desk/sessions/chief-of-staff/ (listed; two files read)

Not read: docs/briefs/, docs/reports/ and every -notes.md file (outside my pack); triage/P-005-S-016-round3.md (round 4's citations sufficed).
