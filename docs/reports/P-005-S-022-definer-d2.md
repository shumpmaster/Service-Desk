# P-005: the Definer's return on S-022 draft 2, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The same Definer, resumed, 7 December 2026. Its return follows unchanged.*

## What this means for you
Draft 2 of the follow-on plan answers every point of the Critic's failed review. Two choices now need your answer before the freeze, because the plan's words leave them to a reading and each changes what you see. First, where to number a line folded into another event's row, such as a commit folded into the step it served. Ten such lines in the locked tests come from records that name no milestone. I recommend numbering them where they are shown, inside the row that holds them. The locked numbering test and the current build already do this, but it reverses the plan writer's earlier answer, which you were told would go back to the Builder as a fix. Second, how a finished step is tied to its result in the scheduler's log. For three research steps (Q-006, Q-013 and Q-028), the result names a time a few minutes earlier than the step's own line. I recommend matching by item, role and route, so they read as finished. Under the strict exact-time match they would show "stalled" for good. With that match, only one step shows "stalled" today: the P-005 check run started at 01:21 UTC on 7 December, which never reported back. I also dropped the 15 extra test files, so the first test change is now only the narrowing you approved.

## Status
Done. Draft 2 of specs/S-022.md is committed on build/definer/S-022 at 312693091ec4f4e0d51cb080d6ea7dbc304f6b02, as `definer <definer@agents.invalid>`. The trailers are `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S022`, `Spec: S-022` and `Outcome:`. Draft 1 is dd0b4a70. Nothing is pushed or merged.

## What was done
The file is /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-022.md. Round 1 is recorded in its Plan review section.
- **B1, the oldest-first check.** New locked-check item 5 changes d2-j3-screens.test.mjs:75 so it also starts a new run at the first event row with a one-part number. AC2 now says the project-level rows are one level of the list, read oldest first, with no new heading row or mark.
- **B2, rolled-up events.**
  - **Evidence:** such events do occur. Of 17 rolled-up events in the locked cases, 10 come from a record that names no milestone while their host names one. They are in S018-D2-milestones, cold-readings, experiment-checks-and-x, summary-rounds, who-decided-b-after and -b-no-uptake.
  - **Rule (new AC3):** a rolled-up event is numbered inside its host's parent, which is what :141-147 locks and eventnumbers.js:112-114 does. Its `milestones` field stays its own record's.
  - AC2 now covers only events that are not rolled up. Items 3 and 4 are restated to match.
  - This reverses DQ 6, so it is choice 1 under "For the owner", with option B's changes stated (:145 would have to change).
- **B3.** The 15 added files and the open-ended latitude are dropped. Item 1 is the narrowing alone.
- **B4, the dispatch log.** I re-read it on Service-Desk origin/main at fd1bc131 and corrected the facts.
  - 2026-12.jsonl:61 ends at :62, so it is not an unfinished step.
  - 2026-12.jsonl:77 is a `checks` step (`ready-checks`, 01:21:50Z) with no outcome line.
  - Q-006 (:119, ending at :120), Q-013 (:258, ending at :259) and Q-028 (2026-11.jsonl:456, ending at :457) finished. Each outcome's `session` time is a few minutes before its dispatch time.
  - The spec says in plain words which steps read stalled under each choice. The matching rule is choice 2, recommended: the first outcome after the step with the same item, role and route.
- **N5 to N10**, as written:
  - Item 3 now says no phase, milestone, sprint or phase-level event row follows.
  - The checks step is cited as 2026-11.jsonl:263, with its outcome at :264.
  - S-020 AC9 (:435) and AC11 (:437) are named in the header.
  - AC11 and AC12 now say they restate S-020 and add nothing.
  - Item 4 is restated with AC3's rule.
  - Two cases are added: S022-AC8-checks-ended, and S022-AC8-ended-session-time for choice 2. That makes six new ac8 cases.
- "Open questions" now points to the two choices rather than saying "None".

## Checks
- **d2-j3, not run directly.** In this worktree every `view` returns a result out of d2-README.md's form (48 of 48 tests fail on that alone, a build matter). Instead I checked the reader's numbers over the cases d2-j3 runs. In 7 of the 10 projects that have both phase events and project-level events, the first project-level event is older than the last phase event, so :81 fails without item 5. Within the project-level runs nothing goes back in time, so it passes with item 5. The spec states this as a known limit.
- I scanned all case expectations. None is changed by AC4 or AC5 under either choice.

## Open points
- The owner's two choices (rolled-up numbering, and step-to-outcome matching) must be answered before the freeze.
- When the build lands, the P-005 check run at 2026-12.jsonl:77 will read "stalled", and flip back to "running" for two hours with each new P-005 record.
- The Critic's round 1 verdict needs a place on main to be cited at the freeze.

## Next
Put "For the owner" choices 1 and 2 to the owner. Then send draft 2, with the answers written in, to the Critic for round 2, then to the freeze gate.
