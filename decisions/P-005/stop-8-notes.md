# Chief of Staff's notes — P-005 stop-8 (the stop rule on spec S-016)

**Recommendation: `re-specify`.** A new spec replaces S-016, goes back to the Definer, and the plan rounds reset; it counts one strike, the record that the spec writer's work was at fault (docs/design/cards/README.md:57: "These records show no other consequence"). The new spec's brief asks, by name, for a row-by-row pass of the design's card map before anything else. A stop card is never answered by proxy.

## In plain words
The timeline spec failed its review a third time, so the work stops and the choice of how to restart is yours. All three failures were the same mistake: the design you approved shows a step on the timeline, the spec left it out, and then asked you about it instead of following the design. Your earlier answers stand; the design and the records are sound. The spec sorts the review files folder by folder and never checks the design's list of steps one by one, so each review finds one more missing step, and one more is already known. I recommend a fresh spec counted against the spec writer, briefed to start with that full check. A fresh spec with no strike is a fair alternative; a single re-check, or closing or narrowing the project, has no support in the records. Nothing here is irreversible.

## Your choices
- **re-specify (recommended).** Brings: a new spec, briefed to give every step in the design's card map its rule, with a test that fails when a step has none; rounds reset. Asks of you: nothing more now. Costs: one strike against the spec writer, a label with no other effect in these records. Can be undone: yes; the strike is a record, not a lock.
- **criteria-wrong.** The same new spec and reset, with no strike. Fair if you hold that the briefs and reviews share the fault (see below). Against it: no criterion, design screen or ruling of yours is wrong, and the earlier stop cards that took this word did so because the fault lay in the records; this time it does not.
- **confirm.** One focused re-check of draft 5 as it stands. It would fail: the gap is in the text as written, and a failure there stops the work again.
- **re-scope** or **drop.** Closes the timeline item. Nothing in the records shows its milestones wrongly scoped.

How sure: fairly. What would change it: if you count the reviewers' and my briefs' part as equal to the spec writer's, `criteria-wrong` fits as well.

## Why the work stopped
- S-016's plan review round 5 failed on 1 December 2026 (reviews/S-016/plan.md on item/P-005's review line, orch/P-005-S016-d5, 9705d8ba): one blocking finding, N, and three non-blocking ones, O to Q. Rounds 1 and 2 passed; rounds 3 and 4 failed (_plan-review-round3.md, _plan-review-round4.md).
- The stop rule counts failed rounds (governance/checks/orchestrator.py:545-546; ROUTING.toml's third-fail route); this is the third since stop-7 reset them. The rounds were run by hand, so status/P-005.toml shows none and the machine raises no card; this one is filed by hand, as stop-7 was.
- N: the frozen design draws "The brief passes its readiness check", "The tests pass their review" and "The tests fail their review" from the scheduler's log lines (cards/README.md:114, :124, :125; dispatch-log/2026-11.jsonl:442, :260, :213-:221). The spec reads none of them, and its open question 22 put this project's own readiness return to you.

## Triage's root cause (triage/P-005-S-016-round5.md)
- Rounds 3, 4 and 5 failed on one class (A, H, N): an event the design draws is dropped, and an owner question asks what the design settles.
- The spec's review source is built from the records side, folder by folder, with a catch-all question for "the rest"; it never starts from the card map's rows. Each round finds the next missing row, and the next is already known: "The automatic checks on the builder's work" (cards/README.md:128, :283; the `checks` outcome lines, dispatch-log/2026-11.jsonl:264, :270, :282, :298). I checked both lines named.
- The fix: a table in the spec with one line per card-map row that names a record, giving the rule that makes its event; a test that fails when a row lacks one; question 22 holding only files no row names, checked row by row by the Critic.

## Who else contributed (disclosed)
- Earlier reviews: rounds 1 to 4 missed the gap, and round 4's suggested fix for H led to the readiness return being put to you (D-050 flags in rounds 4 and 5 and in Triage, part 3).
- Round 3's Triage named only two design rows, and said the one open class was the milestone plan reviews.
- My own brief for draft 5 (docs/briefs/P-005-S-016-definer-5.md, item 1) routed the findings one by one and asked the spec writer to check "every folder under reviews/", the folder-first frame Triage names. Triage could not see the briefs.

## The two open questions
- Question 22 waits for the new spec: it changes with N's fix.
- Question 23 (what a failed review round with no log line shows) is sound in substance, but its facts moved when round 5 was recorded (ten rounds, not nine), and the checks rounds may join it. I will put it to you once the new spec restates it, so you are asked once.

## Something to weigh
This is P-005's fifth stop card (stop-4 to stop-8) on the same milestones; stop-7's cause lay in the records and was fixed by model 3.9. This one's cause lies in how the spec is checked against the design, which the next brief addresses directly.
