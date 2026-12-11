# P-005: the Definer's return on S-022 draft 1, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The Definer ran on build/definer/S-022 from 07a461ff, 7 December 2026, 03:43 to 03:48 UTC, commit dd0b4a70; drafts 2 to 4 are in the same session's later returns, -d2 to -d4. Its return follows unchanged.*

## What this means for you
The follow-on plan is drafted and ready for the Critic. It puts your three answers into the plan's words. Phases keep their fixed numbers 1 to 4. Only phases that have events are drawn, so gaps are allowed. Events with no milestone come after the phases, numbered from 5. Any later record restarts the two-hour stall clock, and the automatic checks can stall too. It names the exact test lines the Check author changes and the four new stall cases. It also writes in the six clarifications, none of which changes S-020's meaning. You should know one consequence before freezing. Four old steps on the desk's main branch never got an ending record: Q-006, Q-013 and Q-028's research steps, and P-005's definer-freeze dispatch of 6 December. Under your "restart" answer, each will show "stalled" until a record ends it, because that is what their records say. Nothing is pushed or merged.

## Status
Done. specs/S-022.md, draft 1, committed on build/definer/S-022 at dd0b4a700e2c8bf6578885c34c540340dd5a21de, as `definer <definer@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S022`, `Spec: S-022` and `Outcome: …`. No co-author line. Not pushed, not merged.

## What was done
The spec is /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-022.md, in S-021's form. Its header reads `lineage: [S-020]`, supersedes nothing, `milestones: M7`, `status: draft`.
- **AC1 to AC3, numbering.** Only phases with events are drawn. Each keeps its fixed number, Discovery 1 to Launch 4, so a gap among 1 to 4 is allowed. Events with no milestone, or whose milestone has no phase, come at project level after the phases, numbered 5, 6 and on in time order with no gap. That holds even with no phase drawn. Phases not reached stay in Ahead.
- **AC4 and AC5, the stall.** The clock restarts at each later record that does not end the step. "Ending record" is defined as the outcome line whose `session` is `<item>:<route>:<time>`. I settled that a `checks` step with no outcome line is an event: row :128, `kind` `check`, `running` then `stalled`. Once its outcome line exists, that line's event is the step's.
- **AC6 to AC12, the clarifications.**
  - A research file's title is its first `# ` line, else `not recorded`.
  - A trailer `<id>/<role>-<brief>` names session `<id>`.
  - S-015's round 2 matches by `, round <k>` in any heading, brackets included.
  - The freezing commit is told by line 3 at each main-line commit that changed the spec. Until the read holds that, it is `not recorded` and no event is drawn.
  - A merge commit's `who` comes from the merge line.
  - The uptake commit is the one whose ledger holds the entry while its first parent's does not.
  - A repository born on the version gets (a) until it holds an uptake record.
  - A ledger entry that cannot be tied to its commit has `not recorded` writer and time.
- **AC13** lists the three build readings that do not fit S-020 only as "not changed".
- **"What changes in the locked checks"** lists every change:
  - S018-J1-project-rounds.json:1173-1177 gains `"source_has": "round3-verbatim"`. The same case gains S-023's kept rounds 1, 2 and 4 to 15 and reviews/7/_plan-review-s009-round1-verbatim.md, each with its adding commit, which I looked up and named.
  - who-decided-b-after.json:2379-2381 and -b-no-uptake.json:2373-2375 gain `"kind": "decision"`.
  - d2-ac47-numbers.test.mjs:136-139 and :159-161 change as AC1 and AC2 require.
  - d2-README.md:211 gains one sentence.
  - Four new cases go in cases/ac8/: S022-AC8-step-restarted, -step-restarted-stalled, -checks-running and -checks-stalled. The existing loop at s018-ac1-8-event-record.test.mjs:275 runs them with no change to that file.
- The spec also has J1 and J2 join sheets, Areas touched, Facts, Risks, the owner's rulings verbatim, and the brief: the Check author first, then the Builder.

## Checks
- I checked every cited line against item/P-005 07a461ff: the case files, the test lines, S-020's rows, the dispatch-log lines, recordevents.js:557-558, plan.md:83 and S-015.md:36. I took the kept-file adding commits from Personal-Org-Operating-Model at ee16621.
- I scanned all cases. No locked expectation is changed by AC4 or AC5. The only stall expectation is in cases/ac8, and the `kind: check` expectations in cases/j2 and j1 are in cases with no dispatch log.
- I ran no tests, since this is a spec.

## Open points
- **Risk for the Critic and Check author:** DQ 6's build fix numbers a rolled-up event by its own record. That could put it outside its host's parent, which the unchanged d2-ac47-numbers.test.mjs:145 fails. The spec marks this as a stop, not settled.
- The answer record decisions/questions/P-005-s020-followon.md is not yet on main. The spec cites the question at 723a6e9b and quotes the owner's words as given in the session.
- The four steps with no ending record (in the summary above) will read `stalled` under AC4. This is stated under Facts and Risks.

## Next
The Critic's plan review of specs/S-022.md, then the freeze gate and the owner's scenario card. After the freeze, the Check author makes the listed changes. The Builder's fixes go alongside.
