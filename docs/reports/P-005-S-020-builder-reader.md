# P-005: the Builder's return on M7's first piece, the timeline's reader (brief docs/briefs/P-005-S-020-builder-reader.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ). The Builder ran 2026-12-06, from 23:06 UTC for about 26 minutes, on build/builder/S-020-reader from item/P-005 164d19ba, tip 630c9f10 (pushed as a backup). Its return follows unchanged.*

## Builder return: P-005, S-020, brief P-005-S-020-builder-reader (the adapter's `read` kind)

The `read` kind is mostly done. Two J1 cases still fail: table rule (x) and the recorders' summary rounds ((xx)(e)). The locked suite went from 88 to 176 passing tests, and no test that passed before fails now.

- **Branch:** `build/builder/S-020-reader` in the worktree /tmp/claude-0/s/879961061283/scratchpad/wt-builder.
- **Tip commit:** `630c9f102df624ac54cce2296ba609b5f5deda81`. It is the second of two commits on 164d19ba; the first is dd3898fb.
- **Not pushed or merged.**
- **Lines added since 164d19ba:**
  - code: 1,477 added and 6 deleted (src/lib and src/tools)
  - tests: 111 added and 4 deleted (tests/desk)
  - generated copies in src/public/lib: 1,473

### 1. What changed, by file
- **src/lib/eventbase.js (new):** the shared helpers.
  - It builds each event in the full J1 form.
  - It reads commit trailers, roles and sessions.
  - Writer and time come from the commit that added the record. An agent's commit gives "recorded at" only; the owner's commit gives "occurred at".
  - It indexes commits: the main line, the commit that added a file, and the latest change.
  - It also builds `path[:line]@<main sha>` sources and reads spec headers.
  - A spec's piece of work is now its `design_id` in any project's form (for example `orchestrator-rules-v3`), not only `P-nnn`.
- **src/lib/recordevents.js (new):** each project's own records.
  - Queue cards and their rulings (gate, decision, stop), and rulings with no card.
  - Answer records, told by their names ((xii), (xvi), (xix)).
  - The "Who decided" rule, (a) to (d), including proxy and ledger rulings.
  - The dispatch log: (iv), (viii)(a) to (d), and the AC8 running and stalled steps (2 hours).
  - Verdict files: (i) pull requests, (ii) plan.md, (vi) gate views.
  - Research (xv). A source check now gives one event per round, and `who` is not recorded when the project keeps no log.
- **src/lib/reviewrounds.js (new):**
  - The rule (xi) rounds parser, with the census's verdict spellings (S01, S02, S04 to S07, S15, and S08 to S10 in headings), a recorder's copy above the first round, and files listed newest first.
  - (xiii): a Critic's check told by the six tests on its title. Cold readings roll into the event of their folder's question or card. A readiness check makes one event per round where the project keeps no log and no cards. A problem pre-mortem is one event.
  - (ix)(a), (b), (c), (d), (e), (g) and (h).
  - (xiv): rounds kept under each project's own names, joint files split by spec heading, byte-identical files read once, every earlier round of Model-Lab's plan.md, and Triage returns.
  - Roles follow rule (xviii)'s rosters, which the spec lists itself because a read does not include them. Personal-Org-Operating-Model has no Critic.
- **src/lib/sessionevents.js (new):** J16. One session object per sessions/chief-of-staff/*.jsonl, plus session start and handover events. A handover is joined to its session by its line 3, or by an item named in its path. The batch 1 fields are `not recorded`.
- **src/lib/eventnumbers.js (new):** AC47 numbering. Phases follow the model's order; milestones and events are counted inside each level, with no gaps, and the numbers are stable. Session start and handover get no number.
- **src/lib/eventreader.js (new):** `readTimeline(input)` gathers the GitHub kinds, record events, review rounds and sessions, numbers them, and returns `{ events, sessions }`. It is pure: it fetches nothing and reads no clock.
- **src/lib/events.js:** `project` and `id` now use the full `owner/repo`, which is how the checks match them.
- **src/tools/build.mjs:** six modules added to PAGE_LIB, and the copies in src/public/lib were regenerated.
- **tests/desk/S-018/adapter.mjs:** the `read` case now returns `readTimeline(caseData)`.
- **tests/desk/s020-reader.test.mjs (new):** 9 tests covering verdict spellings, rounds and the latest round, the (xiii) title tests, (ix)(a), (c) and (d), and (h), the handover join, the stall time and AC47 stability.

### 2. Why
The brief's four items:
1. Service-Desk's own records, "Who decided" and the stall (AC8).
2. The other projects' record forms and the round rules.
3. Sessions and handovers (J16).
4. Order and numbering (AC47).

### 3. Verified (commands and output)
- **Locked suite:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/`

  | Run | Tests | Pass | Fail | Skipped |
  |---|---|---|---|---|
  | Before (164d19ba) | 512 | 88 | 345 | 79 |
  | After (630c9f10) | 512 | 176 | 257 | 79 |

  A compare script over the test names found no test that passed before and fails now.

- **`read` cases now passing:**
  - AC1 to AC8, AC8 running and stalled, J2 model-step, and J16 (all cases).
  - AC47's per-case and stability tests.
  - J1: gate-card, stop, decision-dor-fail, ruling-no-card, ruling-names, ml-gate-question, every who-decided-b case, gate-view, gate-view-graduation, log-lines, two-card-lines, review-pr, review-spec, research-no-request, ledger-rulings, session, cold-readings, other-review-dirs, spec-review-files, project-rounds and verdict-shapes.
  - My case checker over every j1/j16/ac8/j2 `read` case: 67 pass, 2 fail.
- **`read` tests still failing, and why:**
  - **J1 experiment-checks-and-x:** table rule (x) is not built. That means the main-line commits adding experiments/ and library/ files, and the spec "drafted" and "frozen" commits, as `other` events.
  - **J1 summary-rounds:** (xx)(e) is not built. That means reconstructing rounds stated in recorders' summary lines and matching them against kept rounds.
  - **Two AC47 tests** (whole-list numbering and phase order): these read the view as well as the list.
  - The rest of the failures are the J3, J4, J6, J13, J15, J17 and AC57 view and screen tests, which are outside this brief.
- **`npm --prefix src test`:** 1622 tests, 1622 pass, 0 fail, 0 skipped.
- **`npm --prefix src ci`:** added 40 packages. It reported 5 high-severity vulnerabilities, which this branch did not cause and which I did not change.
- **`npm --prefix src run build`:** `build: PASS (3 connected projects; 47 page modules in step)`.
- **`cmp src/lib/X src/public/lib/X`:** the same for eventbase.js, eventnumbers.js, eventreader.js, recordevents.js, sessionevents.js, reviewrounds.js and events.js.
- **surface_guard:** `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader` gave `OK: 2 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`git status --short`:** clean.

### 4. Undone
- **J1 table rule (x):** `other` events from main-line commits (experiments/, library/, spec drafted and frozen).
- **J1 (xx)(e):** summary rounds stated in recorders' lines, reconstructed, with their support line, and matched against kept rounds.
- **(xiii) for answer records:** Critic's checks filed among answer records (`decisions/questions/<name>-critic[-n].md`) are not passed through the title tests. Today they make no event, which is right for SD-F13 and ML-F06 by the census, but it is not done by the rule.
- **AC47 :60 and :61:** need the view.

### 5. Needed outside my surface
- **Committer identity (a deviation):** the brief's form, with the committer set to the Claude noreply identity, was refused twice by this environment's permission check. Both commits were made as `git -c user.name=builder -c user.email=builder@agents.invalid commit`, so author and committer are both `builder <builder@agents.invalid>`. The trailers are as briefed: Agent-Session, Spec and Outcome. If the committer must be different, the orchestrator has to re-commit or amend.
- **No change is needed in governance, specs or checks.**

### 6. Open questions
1. **Events with no phase or milestone (AC47):** an event whose record names no milestone gets a 1-part number at the project's level, interleaved with the phases by start time. AC47 does not say where such an event is counted.
2. **Rosters (rule (xviii)):** the roles come from the rosters the spec lists, kept as constants in reviewrounds.js, because a read does not include .claude/agents/ or governance/SURFACES.md. A roster change in one of those projects would need a code change.
3. **(ix)(h) parts:** where two verdict lines share a part with no heading of their own, the file makes no event (open question 24's). Please confirm that reading.

Scratch tools, outside the branch:
- /tmp/claude-0/s/879961061283/scratchpad/tools/chk.mjs (runs every `read` case)
- /tmp/claude-0/s/879961061283/scratchpad/before.txt (locked suite, baseline)
- /tmp/claude-0/s/879961061283/scratchpad/after.txt (locked suite, final)
- /tmp/claude-0/s/879961061283/scratchpad/desk.txt (desk suite)
