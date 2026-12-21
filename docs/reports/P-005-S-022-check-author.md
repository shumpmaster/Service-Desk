## What this means for you

Nothing failed and nothing was skipped. I did not run the locked tests against the build, because a Check author does not run work products. I made every change the frozen spec lists for the timeline's locked tests, and nothing else. Three expectations now point at the one event each was meant for. The numbering test and the oldest-first test now accept fixed phase numbers and a run of project-level rows starting at 5. One README note now says where unplaced and folded-in events are counted. Six new real-record cases check the stall clock and the automatic checks. Round 3's open point is confirmed: the case where a step ended under a different session time cannot fail by mistake, so its match stays exactly as the spec words it. One small fact in the spec is slightly off: a third file also contains the narrowing string. It changes no result. All of this is committed on the Check author's branch, not pushed or merged, and can be reverted.

**Tip commit:** `ced6d482a3f2e4db36ed0911adc00476e477cbb9` on `build/check-author/S-022` (worktree /tmp/claude-0/s/954784658202/scratchpad/wt-check). Committed as `check-author <check-author@agents.invalid>`, with trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/check-author-S022`, `Spec: S-022`, `Outcome: …`. Not pushed, not merged.

### 1. Changed, item by item (file:line on the tip)
All paths are under /tmp/claude-0/s/954784658202/scratchpad/wt-check/tests/acceptance/S-018/.
- **Item 1:** cases/j1/S018-J1-project-rounds.json:1176. Entry 4's `match` gains `"source_has": "round3-verbatim",`. Its count of 1, its fields and its why are unchanged.
- **Item 2:**
  - cases/j1/S018-J1-who-decided-b-after.json:2380: `"kind": "decision",` added before `source_path`.
  - cases/j1/S018-J1-who-decided-b-no-uptake.json:2374: the same addition.
- **Item 3:** d2-ac47-numbers.test.mjs:137-144.
  - An event row numbered with one part, 5 or more, is accepted at project level (parent `''`).
  - If any phase, milestone or sprint row, or any event row with two or more parts, follows it, that is an error.
  - :141-147, now :146-152, are unchanged.
- **Item 4:** d2-ac47-numbers.test.mjs:166-181. For parent `''`:
  - each phase row's number must equal its place in `PHASES` plus one;
  - the numbers 1 to 4 must each appear at most once, so gaps are allowed there;
  - the children numbered 5 or more must run 5, 6 … with no gap.

  Every other parent still has to run 1, 2, 3 … with no gap. :162's order check (now :181) and the phase-order test still apply as written.
- **Item 5:** d2-j3-screens.test.mjs:73 and :75. A new run (`last = -Infinity`) starts at the first event row whose number has one part. The line count is unchanged, so line :109, which S-020 cites, does not move.
- **Item 6:** d2-README.md:211 (D2-17). One sentence appended at the end of the line.
- **Item 7:** six new cases in cases/ac8/. Each holds real records copied from /home/user/Service-Desk. Each has its main commit's GitHub object from `gh api`, read on 2026-12-07, with `stats` and `patch` removed and personal e-mails changed to `redacted@invalid`, as the existing cases have them. Each carries `altered` (a frozen main and a chosen read time).
  - **S022-AC8-step-restarted.json:** main fb89d0a7, whose log ends at 2026-11.jsonl:88 (Q-019's researcher step, 19:43:07Z, no ending record). The same commit adds decisions/Q-019/stop-1-notes.md at 21:47:04Z, more than 2 hours after the dispatch. Read at 23:30Z, it should show `running`.
  - **S022-AC8-step-restarted-stalled.json:** the same records, read at 2026-11-04T00:00Z. It should show `stalled`.
  - **S022-AC8-checks-running.json:** main af657f31, whose log ends at :263 (P-003's checks step, 07:14:54Z). Read at 09:05Z, it should show `running` with `kind` `check`.
  - **S022-AC8-checks-stalled.json:** the same records, read at 09:30Z. That is more than 2 hours after both the dispatch and the commit, so it should show `stalled` with `kind` `check`.
  - **S022-AC8-checks-ended.json:** main de2c641d (:263 and :264), two expectations:
    - one `check` event at :264's time (07:20:21Z);
    - exactly one `check` event from the log for P-003.

    So :263 makes no event of its own. I used `kind` rather than a count of 0 at :263's time on purpose. :264's session names 07:14:54Z, the step's own time, so the one event could carry that time, and a time-based count of 0 could then fail wrongly, as in finding 7.
  - **S022-AC8-ended-session-time.json:** main 33c3cd43 (2026-10.jsonl up to :121), read at 04:00Z. The match is exactly the one the spec gives: `source_path` dispatch-log/2026-10.jsonl, `time` 2026-10-04T01:28:40Z, `piece` Q-006, `count: 0`.

**Finding 7, confirmed: the case cannot fail wrongly, so the match is not changed.**
- Under S-020 J1 (viii), the Source checker's outcome line :120 makes no event of its own. It only gives `who` to the research event of research/Q-006-source-check.md. The case does not hold that file, and its `source_path` would differ anyway.
- :120's own times are 01:30:54Z (`time`) and 01:25:01Z (session). Neither is 01:28:40Z.
- The anomaly line :121 names 01:28:40Z only inside its error text, and it is no row's record.
- Every earlier Q-006 step in that log has its ending record.

So within the criteria, the only event that could carry this path, piece and time is :119's own step event, which is exactly what `count: 0` forbids. The case's `why` says this.

### 2. Why
These are S-022 "What changes in the locked checks" items 1 to 7 (specs/S-022.md:90-109). They follow AC1 to AC5 and the owner's rulings "Only phases with events", "After the phases", "Where it is shown", "Item, role and route" and "Restart, checks too".

### 3. Verified
- **JSON:** all six new cases and the three edited j1 cases parse with `json.load`.
- **Syntax:** `node --check` is OK on d2-ac47-numbers.test.mjs, d2-j3-screens.test.mjs and s018-ac1-8-event-record.test.mjs.
- **Case form:** `loadCases('ac8')` lists all 8 cases, each `read`. Each new case has the same top-level, project and commit keys as S018-AC8-step-running. Every `sources` path is in `files`. Every `match` key is one `matches` knows. A check script confirmed the existing case's log equals `git show 47620865:…`.
- **S-020 ledger test:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/s020-ledger.test.mjs` gives 9 pass, 0 fail. This test checks the S-018 line citations and spans.
- **Logic, on a mock view only:** I ran items 3 to 5 against a stub d2-lib.mjs in /tmp/claude-0/s/954784658202/scratchpad/s022/mock/, not against the build.
  - The new tests pass an S-020-true list: Design 2, events 5 and 6, and an event 7 folded in.
  - The old tests fail that same list.
  - The new tests catch each broken variant: a gap at 7, Design numbered 1, a milestone after the project-level rows, and an event numbered 4.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range c52aaf25..HEAD --branch build/check-author/S-022` gives "OK: 1 commit(s) … checked".

### 4. Undone
- No test was run against the build, as the brief says.
- S-022's risk note says the Check author runs d2-j3 with item 5 once the view returns its proper form. That is still to do.

### 5. Needed outside my surface
None.

### 6. Open questions
- **A spec fact is slightly off (not a stop; the change is made as listed).** S-022:92 says only reviews/S-022/… and reviews/S-023/…round3-verbatim.md contain "round3-verbatim". In S018-J1-project-rounds.json, reviews/S-035/_triage-round3-verbatim.md also does. Entry 4 also filters on `kind: review` and `piece: six-phases-v2`, so its point still holds, but the Facts line could be corrected in a later revision.
- **The restarted cases use a file as the later record.** No real log has a non-ending log line more than 2 hours after an unended step. The only real later records of that kind are files, as AC4 allows ("a file whose path names it, at its adding commit's time"). Both cases' read times give the same answer whether or not a reader also counts the commit's own time, which is the same moment.
