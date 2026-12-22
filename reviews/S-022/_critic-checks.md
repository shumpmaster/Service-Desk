Verdict: PASS
Outcome: The Check author's changes to the locked checks are exactly S-022's items 1 to 7. Each changed check fails the broken builds named in the brief and passes a build true to S-022. The six new cases hold real log lines, and their read times give the states they claim.

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y), 7 December 2026: a fresh Critic's check of the Check author's changes for S-022 (build/check-author/S-022 at ced6d482), verbatim below.*

**What I checked, and how**
I have no shell, so I could not run `git diff` and could not run the tests. For the frozen locked files I used /tmp/claude-0/s/954784658202/scratchpad/wt-item, which is on branch orch/P-005-S022-freeze, not checked out at c52aaf25 itself. Its line numbers match the spec's citations (d2-ac47 :136-139 and :159-161, d2-j3 :73-83, the case entries at :1173-1177, :2379-2381 and :2373-2375). I checked the case lines against /home/user/Service-Desk/dispatch-log/2026-10.jsonl and 2026-11.jsonl, and the stop-1 notes against decisions/Q-019/stop-1-notes.md.

- **Item 1** (S018-J1-project-rounds.json:1176). Only `"source_has": "round3-verbatim"` is added. `count` 1, the fields and the why are unchanged. s018-lib.mjs:171 matches on the source or the id, as the spec says.
- **Item 2** (who-decided-b-after.json:2380, -b-no-uptake.json:2374). Only `"kind": "decision"` is added to each match. In the three files, the count of `"kind": "decision"` and `source_has` lines is exactly one higher than at base.
- **Item 3** (d2-ac47-numbers.test.mjs:137-145).
  - It accepts an event row whose number has one part, 5 or more, at parent `''`.
  - It fails such a row if any phase, milestone or sprint row follows it, or any event row whose number has a dot. So a build that puts a milestone after the project-level rows fails.
  - An event row with one part below 5 still fails, because no open row has number `''`.
  - The rolled-up loop (:146-153) is unchanged and now runs for parent `''` too, as AC3 says.
- **Item 4** (:164-181), for parent `''` only:
  - Each phase row must carry its place in PHASES plus one. A build that numbers phases by order fails wherever a drawn phase is not in its fixed place.
  - Numbers 1 to 4 may have gaps but no repeats.
  - Numbers 5 and up must run 5, 6 … with no gap or repeat. A build that leaves a gap among 5 and up fails.
  - Every other parent keeps the 1, 2, 3 … rule, and the order check at :181 stands.
- **Item 5** (d2-j3-screens.test.mjs:73-75). `last` is reset once, at the first event row whose number has one part. Nothing else in the loop changes.
- **Item 6** (d2-README.md:211). One sentence is added, as listed.
- **Item 7**, the six cases. The form matches S018-AC8-step-running (case, kind, now, about, sources, projects, expect, altered). Each dispatch log starts at the real line 1 and ends at the line stated.
  - **step-restarted** and **step-restarted-stalled**:
    - The log ends at 2026-11.jsonl:88, Q-019's researcher dispatched at 19:43:07Z. The ending line :89 (21:51:24Z) is absent.
    - The later record is decisions/Q-019/stop-1-notes.md. Its text matches the real file byte for byte, and its adding commit fb89d0a7 is at 21:47:04Z, 2 h 04 min after the dispatch.
    - Read at 23:30 (1 h 43 min after that record), the step should be `running`. A build that never restarts the clock, or keeps the stall from ending, shows `stalled` and fails.
    - Read at 00:00 (2 h 13 min after the record), it should be `stalled`. A build that ends the stall for good after a later record fails.
  - **checks-running** and **checks-stalled**:
    - The log ends at :263, the checks step at 07:14:54Z. The ending line :264 is absent.
    - The commit af657f31 is at 07:15:59Z, so the states hold whether or not that commit restarts the clock: 09:05 is under 2 hours either way, and 09:30 is over.
    - A build that never lets a checks step stall fails checks-stalled. A build that makes no `check` event fails both.
  - **checks-ended**. The log ends at :264. It expects one `check` event at 07:20:21Z for P-003, and exactly one `check` event from the log for P-003. No other checks line for P-003 comes before :268 in the real log.
  - **ended-session-time**:
    - :119 is dispatched at 01:28:40Z. Its outcome :120 carries session time 01:25:01Z, and :121 is an anomaly line. The read is at 04:00.
    - It expects `count: 0`. A build that ties a result to its step only by exact time leaves :119 open, shows it `stalled`, and fails.
    - Round 3's finding 7 is settled. Under S-020 J1 (viii) (S-020:554), a source-checker outcome line makes no event of its own. The anomaly line makes no event. Every earlier Q-006 step in the log is ended. So no event can carry :119's time by accident.
- **s018-ac1-8-event-record.test.mjs:275** runs cases/ac8 unchanged.

**Blocking**
None.

**Non-blocking (file:line)**
1. tests/acceptance/S-018/d2-ac47-numbers.test.mjs:175-177. The check on numbers 1 to 4 at parent `''` only looks for repeats. It does not check that those numbers belong to phase rows. A rolled-up line numbered, say, 3 at project level, in a project with no Build row, would pass item 4. The spec's item 4 is worded the same way, so this is not a departure from S-022. Tightening it would mean a spec change.
2. d2-ac47-numbers.test.mjs:171-174. Whether the fixed-number check can catch a build that numbers phases by order depends on the data. S018-D2-levels and S018-D2-sprint must draw some phase outside its fixed place, for example Build alone, or Design without Discovery. If every project there draws Discovery, Design … in order from 1, the two numberings match and that broken build passes. I could not establish which phases those two cases draw. The Check author's return, or the first run once the view returns its form, should say so.
3. cases/ac8/S022-AC8-checks-ended.json:134-152.
   - "Whose `source` is :264" is checked only through the time 07:20:21Z, since `sourcePath` drops `:<line>` (s018-lib.mjs:139-144).
   - "No event whose `source` is :263" is checked only for kind `check`.
   - So a build that makes its one check event from :263, but gives it :264's time, passes. Under the locked matching contract this is as close as the case can get. Noted as a limit.
4. cases/ac8/S022-AC8-checks-running.json:147-151 and S022-AC8-checks-stalled.json:147-151. The match is on time 07:14:54Z, which is also the time of the builder's outcome line :262 for P-003.
   - The case holds only because S-020 J1 (viii) makes no event from a builder outcome line.
   - A build that wrongly makes one would fail here on count 2, not on the stall.
   - Moving `"kind": "check"` from `fields` into `match` would remove that dependency without weakening the check.
5. cases/ac8/S022-AC8-step-restarted.json:123-157 (the same in -stalled). The commit's file list names docs/handoff/2026-11-03-chief-of-staff-p002-4.md and a sessions/chief-of-staff/ file. The case's `files` holds neither, a new pattern next to the status files in the existing ac8 cases. A build that makes handover or session-start events from a commit's file list alone would fail the AC1 source test for a reason unrelated to the stall. That is unlikely under S-020, which reads those files' contents.
6. I could verify the dispatch-log lines and the notes file against real records, but not the GitHub commit objects (fb89d0a7, af657f31, de2c641d, 33c3cd43). Their author times, which the restart and the about lines rely on, are taken on trust.

This check does not implicate any earlier check of mine. It confirms that round 3's non-blocking finding 7 (reviews/S-022/plan.md:28) is settled by case S022-AC8-ended-session-time.

Files: /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/specs/S-022.md, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-018/d2-ac47-numbers.test.mjs, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-018/d2-j3-screens.test.mjs, /tmp/claude-0/s/954784658202/scratchpad/wt-critic3/tests/acceptance/S-018/cases/ac8/ (the six S022-AC8-*.json), /tmp/claude-0/s/954784658202/scratchpad/wt-item/tests/acceptance/S-018/ (the base I compared against).
