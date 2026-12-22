*The Reviewer's round 1 return on M7's first piece, the timeline's reader (build/builder/S-020-reader, tip 630c9f10, on item/P-005 164d19ba), verbatim. Dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 6 December 2026. Brief: docs/briefs/P-005-S-020-builder-reader.md; the Builder's return: docs/reports/P-005-S-020-builder-reader.md.*

Verdict: FAIL
Outcome: The suite numbers hold and nothing that passed before now fails, but the reader gets three of J1's attribution rules wrong in ways the locked cases do not catch: who decided, who wrote a record, and when a ledger ruling was recorded. It also leaves read rules unbuilt that its report does not list.

Checklist note: docs/archive/OPERATING_MODEL_v2.5.1.md does not exist in Service-Desk (`ls docs/archive/` gives "No such file or directory"), and earlier reviews already noted this (reviews/541/reviewer.md:6, reviews/536/reviewer.md:10). I reviewed against AGENTS.md §1 and §4, the CLAUDE.md landing steps, the brief and specs/S-020.md. This piece has no pull request body yet: it is a build branch that will join item/P-005. So the "What this means for you" opening check does not apply yet, and it is not a finding.

## Findings

**1. BLOCKING. "Who decided" (b): the reader finds the wrong uptake commit.**
- The rule (specs/S-020.md:415) and the test README's named form (tests/acceptance/S-018/README.md:144, open point 12) both say the uptake is one commit: the one that adds a ledger entry naming S-042 together with a version file reading 3.9.0 or later.
- The code does something looser. At src/lib/recordevents.js:83-94 (`uptakeIndex`) it checks that today's ledger text mentions S-042 anywhere and the version reads at least 3.9. It then takes the *first* main-line commit that touches both docs/LEDGER.md and governance/OPERATING_MODEL_VERSION.
- Every earlier model sync touched both files too: 4f307d0c (3.7.3), f88e3066 and c1c9a564 (`git show --stat` shows docs/LEDGER.md in each).
- The cases pass only because their held main line starts at d4b8f1bd (my probe of commitIndex prints `mainLine: d4b8f1bd 5c01bb4f …` for all five who-decided cases).
- Probe (/tmp/claude-0/s/879961061283/scratchpad/probe-uptake.mjs): I added one older main-line commit that changes both files as d4b8f1bd's parent. Result:
  - real: `decision/decisions/P-005/stop-8.md | who owner | on_behalf_of null`
  - probe: `decision/decisions/P-005/stop-8.md | who chief-of-staff | on_behalf_of owner`
- stop-8 sits at the uptake commit, and the README's table (:115) says it shows Yours. So any read holding more of the main line names an agent as the decider of the owner's own answers. That breaks the owner's "Yours (Recommended)" ruling.

**2. BLOCKING. A record the owner committed is shown as the Orchestrator's (AC1, AC3, "the record writer" at :409).**
- The spec says the writer is "`not recorded` for anything else, a commit the owner makes included".
- src/lib/recordevents.js:341 (verdict file (i)) writes `writer: owner ? NR : (w.writer === NR && added ? 'the Orchestrator' : w.writer)`. The same fallback is at :363 for (ii), :382 for (vi) and :174 for open cards. It turns every writer that is not recorded into "the Orchestrator".
- Real data, case S018-J1-review-pr: reviews/63/reviewer.md was added by e4ca1d0f (`author=shumpmaster <…> committer=GitHub | Create reviewer.md`), and the reader gives `writer=the Orchestrator`. The case does not check `writer`, so it passes anyway.
- The fallback exists so that a commit by `orchestrator` with no trailer (01d7654d) reads correctly. The fix is to decide by the author name (orchestrator gives the Orchestrator, the owner gives not recorded) rather than filling in a default.

**3. Ledger rulings get the wrong writer and lose their time (J1 :579).**
- The spec says a ruling's writer and time come from the main-line commit that added the entry, shown "recorded at".
- src/lib/recordevents.js:254 uses `idx.lastChange('docs/LEDGER.md')` for every entry. :267 uses the entry's `date:` and :281 then drops it.
- Probe on S018-J1-ledger-rulings: all 138 entries get `recorded_at not recorded`, although the read holds L-0001's adding commit 74d2e974 (2026-09-24T14:59:13Z). Every writer comes from 2881f7ec, the latest ledger change.
- Under AC1, a field that a record the read holds gives is shown "not recorded". These 138 events are also untimed when they are numbered.
- Smaller point: `who` for `delegate:orchestrator` is the raw `orchestrator`. "Who decided" (d) at :418 says "`orchestrator`, the Orchestrator". The case accepts the role form.

**4. Read rules left unbuilt that the report does not name (brief: "say exactly what is left").**
- (a) AC51 and J16 (:448, :720): a session start placed by its own commits must be `reconstructed: true` with those commits in `supported_by`. src/lib/sessionevents.js:99 leaves this to the screens ("AC51's placement … is the screens'"). Yet the locked check asserts it on the read output before any view call (tests/acceptance/S-018/d2-j3-screens.test.mjs:140). That test fails with `session start/session_01QBwHGJtoNqbcm5CHZ4r84S: placed by its commits, so marked reconstructed (AC2, AC51) false !== true`. It is a read failure missing from the claims.
- (b) J1 (xx)(f) and "Who decided" (:413, :579): the 31 files holding the owner's words in Personal-Org-Operating-Model's review folders (PO-F04 to PO-F07) and `_owner-answer-q033.md` are decision events. Nothing reads them (grep finds no handling), and no case's expectations check them.
- (c) Sprints: src/lib/eventnumbers.js:14 says "no record on the four main branches ties an event to a sprint yet (d2-README D2-17)". But D2-17 (tests/acceptance/S-018/d2-README.md:211) says S018-D2-sprint does hold one (M4's sprint, PR #465). The sprint level is unbuilt.
- (d) The header of src/lib/recordevents.js:16-17 still says (v), (ix), (xi) and others are "not yet read". reviewrounds.js now reads them, so the comment is stale.
- Commit 630c9f10's `Outcome:` says only rule (x) and the stated summary rounds are left. That claims too much.

**5. AC8 stall, non-blocking (to confirm against the spec's author).**
- src/lib/recordevents.js:323-333 drops a dispatch with no ending line as soon as *any* later log line names the same item, however late that line comes. AC8 (:432) speaks of "no later record … for more than 2 hours".
- So a step that went more than 2 hours with nothing, and was then superseded, never shows as stalled.
- Only log lines count as "later records". A later commit or file for the piece of work does not.
- The `checks` role, which is not an agent, can also become `stalled`.
- Both AC8 cases pass.

**6. Purity and scope: holds.**
- There is no fetch, clock, process, fs, random or global access in the six new modules (grep for `fetch(|Date.now|new Date(|process.|require(|from 'node:|localStorage|Math.random|globalThis|window.` finds nothing). Imports are only ./eventbase, ./states, ./events, ./reviewrounds and similar. `now` comes in with the input.
- `git diff --name-only 164d19ba 630c9f10` touches nothing under src/notify, src/functions, src/config, governance, specs, tests/acceptance, checks, experiments or src/package.json.
- `cmp` of all seven src/lib and src/public/lib pairs (eventbase, eventnumbers, eventreader, events, recordevents, reviewrounds, sessionevents): each is identical.
- Hard-coded data: no case ids, shas or session ids appear in the code. The constants are `OWNER_LOGIN = 'shumpmaster'` (src/lib/eventbase.js:109, :111; src/lib/config.js:4 already holds `ownerLogin`, so it should be read from there), `NO_CRITIC = ['Personal-Org-Operating-Model']` (src/lib/reviewrounds.js:362), and the version floor 3.9 and S-042 in uptakeIndex.

**7. (ix)(h) is right on real data.**
- I ran readReviewRounds over Service-Desk's reviews/ at 4362287f (/tmp/claude-0/s/879961061283/scratchpad/probe-ixh.mjs).
- The (ix)(h) events come out as: spec passes 34, build passes 71, build fails 41, spec fails 52. That matches specs/S-020.md:1071-1077 exactly (5+3+26, 29+42, 16+25, 46+6).
- The multi-part files also match: M3D/_stage-2-review-r2 gives 3 events, _stage-4-review-r2 gives 2, _stage-4-review-r3 gives 2 (parts D and E).

**8. Re-run of the locked suite: the Builder's numbers are confirmed.**
- Command, from each tree: `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/`
- Base (detached worktree at 164d19ba): `# tests 512 # pass 88 # fail 345 # skipped 79`
- Branch (630c9f10): `# tests 512 # pass 176 # fail 257 # skipped 79`
- I compared the sorted ok/not-ok name sets with `comm`. Passed before but not after: none. Newly passing: 88. They are AC1, AC3, AC4, AC5, AC6, AC8 (×3), AC22, AC47 for 46 cases plus stability and newest-commit, J16 (×7), J2 model-step, and 26 J1 cases.
- Read-level tests still failing: J1 experiment-checks-and-x, J1 summary-rounds (reported), and AC51 (not reported, finding 4a). The AC47 whole-list and phase-order tests fail on the view form, as reported.
- I removed the base worktree afterwards (`git worktree list` shows no wt-base).

**9. Desk suite and build.**
- `npm --prefix src test`: `# tests 1622 # pass 1622 # fail 0`
- `npm --prefix src run build`: `build: PASS (3 connected projects; 47 page modules in step)`, exit 0.
- I did not run `npm ci`: it would rewrite node_modules in the Builder's worktree, which I may not edit. The worktree is still clean at 630c9f10 (`git status --short` is empty).

**10. Surface guard.**
- `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader` gives `OK: 2 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.
- Both commits have author and committer `builder <builder@agents.invalid>`, with `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader`, `Spec: S-020` and `Outcome:` trailers.
- There are no model names in the commit messages or the new files.
- The deviation the Builder reports (committer = builder rather than the brief's environment identity) matches AGENTS.md §1's identity rule. Not blocking.

**11. The Builder's three open questions.**
- **Events with no phase or milestone, numbered at the project's level (eventnumbers.js:16-17, :107-123): a real spec gap, for the owner.** AC47 (:444) does not say where such an event is counted, as D2-17 already says for an event outside any sprint. The Builder's reading is reversible, but a lone "3" next to phase "2" looks like a phase number to the owner.
- **Rosters as constants (reviewrounds.js:359-368): partly consistent.** The constants match the rosters (xviii) lists (:554), and no case hands in roster files. But for any project not named, `rosterRole` falls back to 'critic' or 'reviewer`, and (ix)(a), (ix)(b), (ix)(c) and (v) hard-code 'critic' or 'reviewer' for every project. That carries Service-Desk's roster to a newly connected project (AC62), which (xviii) forbids ("`not recorded` where the project names none"). This needs a build fix (unknown project gives not recorded), or a ruling from the spec's author on whether J1's reads may carry .claude/agents/ and SURFACES.md. It is not the owner's call.
- **(ix)(h) shared parts make no event (reviewrounds.js:435-441): consistent.** On main's records, the reading reproduces the spec's generated places section exactly (finding 7). No question to the owner is needed.

## Open questions
1. Should the uptake rule bind to the ledger entry's adding commit (the commit whose diff adds the entry naming S-042, with the version at 3.9 or later), as open point 12 says? Or does the Check author want a locked case with a longer main line to pin it? The current cases cannot tell the two readings apart.
2. AC8: should a dispatch with no ending, followed by another record for the piece more than 2 hours later, show as having stalled? Do non-log records (commits, verdict files) count as "later records"?
3. Should the reviewer instructions stop citing docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112, which Service-Desk does not hold?

Files: /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/recordevents.js, /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/reviewrounds.js, /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/sessionevents.js, /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/eventnumbers.js, /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/eventbase.js. Probes: /tmp/claude-0/s/879961061283/scratchpad/probe-uptake.mjs, /tmp/claude-0/s/879961061283/scratchpad/probe-writer.mjs, /tmp/claude-0/s/879961061283/scratchpad/probe-ixh.mjs. Suite outputs: /tmp/claude-0/s/879961061283/scratchpad/before.tap, /tmp/claude-0/s/879961061283/scratchpad/after.tap.
