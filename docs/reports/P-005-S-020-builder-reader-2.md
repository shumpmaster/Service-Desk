# P-005: the Builder's round 2 return on M7's first piece, the timeline's reader (brief docs/briefs/P-005-S-020-builder-reader.md and the Chief of Staff's round 2 items), verbatim

*Recorded by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ). The Builder ran round 2 on 6 and 7 December 2026, about 15 minutes, on build/builder/S-020-reader, tip a46777e6 (pushed as a backup), against the Reviewer's round 1 (reviews/S-020-pieces/_reviewer-reader-round1.md) and the Design reviewer's finding 5 (_design-reviewer-reader-round1.md). Its return follows unchanged.*

## Builder return, round 2: P-005, S-020, the event reader

Every finding you sent is fixed except item 8 (rule (x) and (xx)(e)), which I did not get to. Two of the fixes are as close to the spec as a read allows: a read carries no commit diffs, so the uptake commit (1) and each ledger entry's adding commit (3) are worked out rather than read directly. Both are explained below. The locked suite still passes 176 of 512, with no test lost against the baseline or round 1.

- **Branch:** `build/builder/S-020-reader`, in the worktree /tmp/claude-0/s/879961061283/scratchpad/wt-builder.
- **Tip commit:** `a46777e62327d655ad4b6fbf8d39e8fe9220aa1e`. This round is that one commit; its parent is round 1's 630c9f10.
- **Identity:** author and committer are both `builder <builder@agents.invalid>`. Trailers: `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020`, `Outcome:`.
- **Not pushed or merged.**
- **Lines added this round (excluding src/public/lib copies):**
  - code: 304 added, 84 deleted (src/lib)
  - tests: 189 added, 2 deleted (tests/desk)
- **Lines added since 164d19ba:** code 1,697 added and 6 deleted; tests 298 added and 4 deleted.

### What I did for each finding, and the test that shows it
1. **"Who decided" (b), specs/S-020.md:415 (README:144).** A read holds each commit's changed paths but not its diff (tests/acceptance/S-018/README.md:46). So it cannot show which commit's diff added the S-042 entry.
   - The reader now takes, as the uptake, the last main-line commit that changed governance/OPERATING_MODEL_VERSION. That is the only commit at which the version is known, and it is accepted only when:
     - the version reads 3.9.0 or later,
     - the same commit also changed docs/LEDGER.md,
     - main's ledger holds an entry naming S-042.
   - An earlier model sync that touched both files is never taken. If the last version change did not touch the ledger, rule (a) applies.
   - The Reviewer's probe /tmp/claude-0/s/879961061283/scratchpad/probe-uptake.mjs now gives stop-8 as `who owner`, `on_behalf_of null` in both the real and the probe read.
   - Desk test: tests/desk/s020-reader-round2.test.mjs, "Who decided (b) … an older main-line commit touching the ledger and the version file is not the uptake". It also checks that a `Proxy:` record committed after the real uptake shows By proxy.
2. **The record writer, :409.** `writtenBy` in eventbase.js now decides by the commit's author:
   - an `Agent-Session:` trailer, or an agent-id author (`<id>@agents.invalid`), gives `the Orchestrator` for orchestrator and `agent <id>` otherwise;
   - the owner's commit, or any other commit, gives `not recorded`.
   - All four 'the Orchestrator' defaults are removed, for (i), (ii), (vi) and open cards.
   - Dispatch-log lines keep `the Orchestrator`, because the Orchestrator writes the log (:409).
   - probe-writer.mjs now gives reviews/63/reviewer.md as `writer=not recorded`.
   - Desk test: "The record writer … an owner-committed verdict file is `not recorded`".
3. **Ledger rulings, :579 and :419.** Writer and time now come from the entry's adding commit, shown "recorded at". The source is `docs/LEDGER.md:<line>@<that sha>`. Without diffs, the adding commit is taken to be:
   - (1) the one main-line ledger commit dated on the entry's `date:` whose message names the entry's id; else
   - (2) the commit that added the ledger file, when the entry is dated on or before that commit's day and no other main-line commit changed the ledger by then; else
   - none, giving `not recorded` (AC1). It is never the ledger's latest change.
   - `delegate:orchestrator` now gives `the Orchestrator`. Other roles go through the roster.
   - Desk test: "J1 (xx)(f) … a ledger ruling's writer and time are its adding commit's". In the locked case, L-0001 now gets 74d2e974 at 2026-09-24T14:59:13Z.
4. **Rules left unbuilt (finding 4):**
   - **(a) AC51/J16, :448:** a session start whose own trailer commits touch a piece of work is now `reconstructed: true`, with those commits' URLs in `supported_by` and that item as its piece. The session lines and handovers do not count as a piece of work. The locked check's read assertions (d2-j3-screens.test.mjs:140-141) now pass. The test still fails, but at :142, the whole-list view, which is outside my lane ("view result out of the form … address undefined"). Desk test: "AC51, AC2 …".
   - **(b) (xx)(f), :579:** new `ownerWordsEvents` in recordevents.js. Where a project has no decisions/ folder, these become decision events, Yours by "Who decided": `_owner-answer-*`, `_owner-answers*`, `_owner-instruction-*`. A byte-identical copy is read once, and a `q<nnn>` file links its question. Desk test: "J1 (xx)(f) … the owner's words in a review folder …".
   - **(c) Sprints, :444 and D2-17:** a plan's milestone line ` · sprints: PR #n` makes a sprint level inside that milestone. Its pull request, the request's commits, its merge and its reviews/<n>/ files are numbered `p.m.s.e`. S018-D2-sprint now gives 1.1.1.1 to 1.1.1.17. The two AC47 whole-list tests still fail on the view. Desk test: "AC47 … a sprint a plan names …".
   - **(d) Stale headers:** updated in recordevents.js, eventnumbers.js and sessionevents.js.
5. **AC8, :432.** An agent step with no ending record now:
   - is `stalled` when no later record for its piece falls within 2 hours of the dispatch and 2 hours have passed;
   - is `running` before that;
   - makes no event when a later record does fall within the 2 hours.
   - "Later records" means later log lines naming the item, and files whose path names it (at their adding commit's time).
   - `checks` and `owner` steps never stall.
   - Both AC8 cases still pass. Desk test: "AC8 … stalled only when no later record …".
6. **Owner login.** `OWNER_LOGIN` now comes from `config.ownerLogin` (src/lib/config.js), and no hard-coded login is left in src/lib. Desk test: "The owner's login is the configuration's".
7. **Rosters, (xviii) :563.** `ROSTERS` and `rosterRole` now live in eventbase.js. A project the spec does not name, and the portfolio, give `not recorded`. Every hard-coded 'critic', 'reviewer' and 'triage' in (ii), (vi), (ix)(a) to (g), (v)/(xiii), (xiv) and research now goes through the roster. Desk test: "J1 (xviii) … a project whose roster the spec does not name gives `not recorded`".
8. **Rule (x) and (xx)(e): not done this round, for lack of time.** S018-J1-experiment-checks-and-x and S018-J1-summary-rounds still fail as in round 1.
9. **Design reviewer finding 5, :425, :552, :560.** These titles and kind names now read `not recorded`:
   - `Review of pull request #…` and `… plan review`;
   - "The Critic's view of a gate case" and the fallback title I had added for owner-words files, in the same spirit;
   - `${role} at work` as a title and `${role} step` as a kind name.

   A source check's title now comes from its verdict ("A source check passes" or "fails"); with no verdict it is `not recorded`. Desk tests: the writer test (verdict file title), the AC8 test (step title) and "J1 (xv) … a source check with one round is titled by its verdict".

### Verified (commands and output)
- **Locked suite:** `S018_CLONES=/home/user node --test tests/acceptance/S-020/`

  | Run | Tests | Pass | Fail | Skipped |
  |---|---|---|---|---|
  | Before (164d19ba) | 512 | 88 | 345 | 79 |
  | Round 1 (630c9f10) | 512 | 176 | 257 | 79 |
  | Now (a46777e6) | 512 | 176 | 257 | 79 |

  Compared by test name, no test that passed at the baseline or in round 1 fails now.
- **Read tests still failing:**
  - J1 experiment-checks-and-x: rule (x).
  - J1 summary-rounds: (xx)(e).
  - AC51 (S018-D2-at-work): the read part passes; it fails at the view call at :142.
  - Two AC47 whole-list tests: they need the view.
- **My case checker over every `read` case:** 67 pass, 2 fail.
- **`npm --prefix src test`:** 1632 tests, 1632 pass, 0 fail, 0 skipped.
- **`npm --prefix src ci`:** added 40 packages; it reports 5 high-severity vulnerabilities, which this branch does not change.
- **`npm --prefix src run build`:** `build: PASS (3 connected projects; 47 page modules in step)`.
- **`cmp` of src/lib against src/public/lib:** identical for eventbase.js, eventnumbers.js, eventreader.js, recordevents.js, sessionevents.js, reviewrounds.js and events.js.
- **surface_guard:** `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader` gave `OK: 3 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`git status --short`:** clean.

### Changed, by file (this round)
- **src/lib/eventbase.js:** owner login from the config; `agentAuthor`; `writtenBy` by author; `ROSTERS` and `rosterRole`.
- **src/lib/recordevents.js:** the uptake rule; `ledgerEntries`, `ledgerAdder` and the ledger rulings; the writer defaults removed; the AC8 stall rule; `ownerWordsEvents`; roles through the roster; the fallback titles; the header.
- **src/lib/reviewrounds.js:** uses the shared roster (its local copy is removed).
- **src/lib/sessionevents.js:** AC51 placement.
- **src/lib/eventnumbers.js:** `planSprints` and the sprint level.
- **src/lib/eventreader.js:** `sprintsOf` (a pull request's commits, merge and reviews) is passed to the numbering.
- **src/public/lib/:** regenerated copies.
- **tests/desk/s020-reader-round2.test.mjs (new):** 10 tests.
- **tests/desk/s020-reader.test.mjs:** its sample project renamed to Service-Desk, because an unnamed project now has no roster.

### Undone
- Rule (x) and (xx)(e).
- The view parts of AC51 and AC47.
- Critic's checks in decisions/questions/ are still not run through (xiii)'s title tests. They give no event, which matches the census.

### Needed outside my surface
- **The view:** AC51 :142 and AC47's whole-list tests.
- **Check author:** a locked case with diffs, or a longer main line, would pin findings 1 and 3. As built, the uptake and each ledger entry's adding commit are worked out from commits without diffs.

### Open questions
1. **Uptake:** is "the last main-line version change, which also changed the ledger" an acceptable stand-in for "the commit whose diff adds the S-042 entry"? If a later model version moves the version file again without touching the ledger, (b) stops applying until the read carries diffs.
2. **Ledger adding commit:** an entry the read cannot tie to a commit has its writer and time `not recorded`. Is that preferred over a date-only time?
3. **Writer by author email:** an agent-id author with no trailer (`builder@agents.invalid`) is read as that agent's record. :409 names only the trailer, or the agent's lane on its build branch.
4. **AC8:** a step whose only later record comes more than 2 hours after the dispatch shows `stalled` (the Reviewer's question 2), and a `checks` step with no ending stays `running` indefinitely.
5. **AC47 numbering of events with no milestone:** left as it was in round 1, as you asked; it is with the owner.
