*The Reviewer's round 2 return on M7's first piece, the timeline's reader (build/builder/S-020-reader, tip a46777e6), verbatim. A fresh Reviewer, dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 7 December 2026.*

Verdict: FAIL
Outcome: Most of round 2's fixes match the spec, but the new uptake rule picks the wrong commit on Service-Desk's real main line: it takes the 3.10 sync 9c50e328 instead of d4b8f1bd, which the test README names. Each later model sync will move the uptake again and turn earlier By-proxy answers into Yours. The Builder's return also says a ledger time is now read when it is not.

Checklist note: docs/archive/OPERATING_MODEL_v2.5.1.md §12 is not in Service-Desk. Earlier reviews say the same (reviews/541/reviewer.md:6, reviews/S-020-pieces/_reviewer-reader-round1.md). I reviewed against AGENTS.md §1 and §4, the CLAUDE.md landing steps, the brief and specs/S-020.md. This piece is a build branch and has no pull request body yet, so the "What this means for you" opening check does not apply. It is not a finding.

Constraint note: I hold no write tools and may not change files. So I did not create the wt-r2base worktree, which would write into Service-Desk's .git. For the base pass set I used round 1's recorded run at 164d19ba (/tmp/claude-0/s/879961061283/scratchpad/before.tap, `# tests 512 # pass 88 # fail 345 # skipped 79`). Everything on the tip I ran fresh. The Builder's worktree is still clean at a46777e6 (`git status --short` is empty before and after).

## Findings

**1. BLOCKING. "Who decided" (b): the uptake rule gives the wrong commit on today's records, and it will keep moving.**
- The spec, specs/S-020.md:415: "The commit that put the mark in force is the one named by its repository's own record of taking up the model version that carries the mark."
- tests/acceptance/S-018/README.md:144 (open point 12): "a docs/LEDGER.md entry naming model S-042 … together with governance/OPERATING_MODEL_VERSION reading 3.9.0 or later, both added by one commit … In Service-Desk that is L-0062 with the version file, both added by d4b8f1bd (#490)."
- The code, src/lib/recordevents.js:98-111, takes the *last* main-line commit that changed the version file (`let last = -1; … if (last < 0 || !touches(idx.mainLine[last], 'docs/LEDGER.md')) return null; return last;`).
- Real history, Service-Desk origin/main. `git log --first-parent origin/main -- governance/OPERATING_MODEL_VERSION` gives 9c50e328 (2026-12-05, 3.10.0) and then d4b8f1bd (2026-11-30, 3.9.0).
- `git diff --stat 9c50e328^1 9c50e328 -- docs/LEDGER.md governance/OPERATING_MODEL_VERSION` shows both files changed. The ledger lines it added (L-0077, L-0078) do not name S-042. Main's version reads 3.10.0. So on today's main the reader takes 9c50e328 as the uptake, not d4b8f1bd.
- Probe: the locked case S018-J1-who-decided-b-after, plus one commit, 9c50e328 as main's next first-parent commit changing both files, with the version file set to "3.10.0".
  - Real case: `questions/P-005-copying-job.md | who chief-of-staff | obo owner`
  - Probe: `questions/P-005-copying-job.md | who owner | obo null`
  - So a `Proxy:` record committed after the 3.9 uptake turns from By proxy into Yours. That breaks (b) and AC40's wait count (:418).
- What today's main shows: no visible change yet. The latest `Proxy:` line-2 record on main is decisions/P-005/stop-8.md, at d4b8f1bd itself, and all 22 decision records added between d4b8f1bd and 9c50e328 carry `Recorded:`.
- Why it still blocks:
  - The reader names a different uptake commit than the locked README does.
  - Every later routine sync that touches the ledger moves the uptake forward and turns every `Proxy:` record before it into Yours, after the fact.
  - A sync that does not touch the ledger turns (b) off entirely. The Builder's open question 1 covers only this last case, and misses that the 3.10 sync has already moved the uptake.
- The approximation is avoidable within what a read holds. Only one ledger entry names S-042: L-0062, `date: 2026-12-01`. d4b8f1bd was committed 2026-12-01T03:11:41Z. "The main-line commit changing both files on (or first after) the date of the entry naming S-042" gives d4b8f1bd. That is the same date technique `ledgerAdder` already uses.
- The locked who-decided cases cannot catch this: their main line ends before 9c50e328 and their version file reads "3.9.0".
- Needs neither the owner nor a spec change. It is a Builder fix. The Check author could add a case holding 9c50e328 to pin it.

**2. The Builder's return reports a result the code does not give. It must be corrected before it is recorded; the code itself is defensible.**
- docs/reports/P-005-S-020-builder-reader-2.md, item 3: "In the locked case, L-0001 now gets 74d2e974 at 2026-09-24T14:59:13Z."
- My probe on S018-J1-ledger-rulings at a46777e6 gives `{"who":"owner","writer":"not recorded","recorded_at":"not recorded","source":"docs/LEDGER.md:5@ee166218…"}`. All 138 rulings read `recorded_at not recorded`.
- The reason: the case's main (ee166218) is not among its two commits, so `commitIndex(p).mainLine.length` is 0, and `ledgerAdder` (recordevents.js:330-344) requires a main-line commit.
- That outcome is the right one: 74d2e974 is not on POOM's first-parent line. L-0001's main-line adder is cce4767f (the owner's merge of #1, 2026-09-24T17:07:34Z), which the case does not hold. So `not recorded` is correct, and round 1's suggestion that 74d2e974 counts was itself wrong. The report's claim is not.

**3. The ledger approximation (item 3): faithful but conservative. It changes no meaning, and gives no wrong answer on real history.**
- The spec, :579, as cited: a ruling's writer and time come from "the main-line commit that added the entry", shown "recorded at".
- Probe against Personal-Org-Operating-Model's full first-parent history (truth = the first-parent commit whose diff adds `## L-nnnn`):
  - `rulings 139 heuristic(1) found 15 right 15 wrong 0 not recorded 124`.
  - Path (2) adds nothing on a full read, because docs/LEDGER.md's adding commit 74d2e974 is not on the first-parent line.
  - In 68 of the true adding commits, the UTC day differs from the entry's `date:`. In only 19 does the message name the id.
- So about 89% of rulings read `not recorded` although git holds the answer. That is the honest AC1 answer for a read with no patches (README:46). Raising coverage means changing the read contract (carry docs/LEDGER.md's patch, or its contents per commit), which is the Check author's or spec author's call, not the owner's.
- `delegate:orchestrator` now reads `the Orchestrator` (L-0004: `who the Orchestrator`), which matches :419 ("`orchestrator`, the Orchestrator") and (xviii) :563. Other delegates go through `rosterRole`, so for POOM anything else is `not recorded`, as :563 says.

**4. The writer from an `<id>@agents.invalid` author with no trailer (eventbase.js:117-121, :134). Not blocking; it reads wider than :409.**
- :409: "`the Orchestrator` for a file or commit the Orchestrator writes; `agent <role>` for a file or commit that carries an agent session's `Agent-Session:` trailer or lies in that agent's write lane on its build branch … and `not recorded` for anything else".
- For `orchestrator`, the identity is how the Orchestrator writes (AGENTS.md §1 identity rule), so `the Orchestrator` is supported.
- For any other agent id with no trailer, :409 gives `agent <role>` only inside that agent's lane on its build branch. Elsewhere it is "anything else", `not recorded`, so this is a widening.
- Real impact today is nil. Across all four repositories' history, only three such commits exist: Service-Desk c2ce4dcc and 99cae82c (`definer`, merges) and portfolio f0f9db6 (`chief-of-staff`, a merge). None is the earliest adding commit of a record the reader reads.
- Fix: narrow it to `orchestrator`, or get the Check author's ruling.

**5. Item 2, writer defaults: fixed.**
- The four `'the Orchestrator'` fallbacks are gone (diff at recordevents.js:206, :477, :497, :518).
- The probe gives reviews/63/reviewer.md `writer not recorded` (owner commit e4ca1d0f). reviews/447, 469 and 490, and the P-003 gate view, read `the Orchestrator` from orchestrator commits.
- The session start and handover writer is still the constant `agent chief-of-staff` (sessionevents.js:125, :143). The spec's table at :554 fixes exactly that, so it is not a finding.

**6. Item 4: done at the read level.**
- (a) AC51 (:448): d2-j3-screens.test.mjs:140-141 now pass. Round 1's `placed by its commits, so marked reconstructed … false !== true` is gone. The test now fails at the view call ("view result out of the form d2-README.md fixes: address undefined …"), which is outside this piece.
- (b) (xx)(f): on Personal-Org-Operating-Model's main, the `ownerWordsEvents` pattern (recordevents.js:286) matches 32 files under reviews/ (the spec's 31 plus _owner-answer-q033). Byte-identical copies count as one record.
- (c) Sprints, D2-17: S018-D2-sprint gives 17 sprint-level numbers (`1.1.1.1` …). `planSprints` reads ` · sprints: PR #n` generically; "PR #465" appears only in a comment.
- (d) The headers are updated.

**7. Item 5, AC8 (:432): built as the Chief of Staff's item 5 reads it.**
- Later records now include files whose path names the piece, at their adding commit's time. `NOT_AGENTS = {'checks','owner'}` (recordevents.js:31).
- The roles in Service-Desk's dispatch log on main are all agents except `checks` (9 lines).
- A step whose only later record falls within 2 hours makes no event at all, however long the silence afterwards. That follows the brief's reading, but the spec's "no later record … for more than 2 hours" can also be read as time since the latest record. See open question 3.

**8. Items 6, 7 and the Design reviewer's finding 5.**
- Item 6: OWNER_LOGIN comes from `config.ownerLogin` (eventbase.js:111). src/public/lib/config.js exists and matches src/lib/config.js.
- Item 7: the rosters (eventbase.js:247-272) match (xviii) at :563. Triage is in Service-Desk's roster by (ix)(e) "Triage / Triage (critic.md:3)". Any project not named gives `not recorded`.
- Non-blocking leftovers of (xviii) for a newly connected project:
  - `who` for a session start or handover is the constant chief-of-staff in any project (sessionevents.js:20, :125, :143). (xviii) says "none read" outside Service-Desk and Model-Lab. No other repository holds session lines today.
  - A pull request verdict file's `who` is the file-name id in any project (recordevents.js:477).
- Finding 5: the five invented strings are gone, and a source check is titled by its verdict ("A source check passes" or "fails", :146-147).
- One small AC1 slip remains: a session start with no `doing` gets title `''` rather than `not recorded` (sessionevents.js:123). Not blocking.

**9. Re-runs (from /tmp/claude-0/s/879961061283/scratchpad/wt-builder at a46777e6).**
- `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/` gives `# tests 512 # pass 176 # fail 257 # cancelled 0 # skipped 79`.
- Pass-name comparison with `comm`:
  - Passed at base (164d19ba, before.tap) but not now: none.
  - Passed at round 1 (after.tap) but not now: none.
  - Newly passing against round 1: none. Round 2 adds no locked pass.
- `npm --prefix src test`: `# tests 1632 # pass 1632 # fail 0 # skipped 0`.
- `npm --prefix src run build` (check mode): `build: PASS (3 connected projects; 47 page modules in step)`, exit 0. I did not run `npm ci`, because it would rewrite node_modules in the Builder's worktree.
- `cmp src/lib/$f.js src/public/lib/$f.js` is identical for eventbase, eventnumbers, eventreader, events, recordevents, reviewrounds and sessionevents.

**10. Surface, identity and scope.**
- From /home/user/Service-Desk, `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader` gives `OK: 3 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.
- `git diff --name-only 164d19ba build/builder/S-020-reader` touches only src/lib/, src/public/lib/, src/tools/build.mjs and tests/desk/.
- a46777e6's author and committer are both `builder <builder@agents.invalid>`, with the Agent-Session, Spec and Outcome trailers. There are no model names in the message or the diff.
- tests/desk/s020-reader.test.mjs changes only its sample project name, from owner/Desk to owner/Service-Desk, so the sample has a roster. No assertion is weakened.

**11. The undone list.**
- These parts are complete and honest: rule (x), (xx)(e), the view parts of AC51 and AC47, and (xiii) for answer records.
- It is not complete on the uptake. It does not say that the uptake already resolves to 9c50e328 on today's main.
- It is not honest on the ledger: it claims L-0001's time is read (finding 2).

## Open questions
1. For the Builder: rebuild the uptake as the main-line commit changing both files on (or first after) the `date:` of the ledger entry naming S-042, and correct the L-0001 claim in the return.
2. For the Check author: should the read carry docs/LEDGER.md's per-commit patch, so a ruling's adding commit can be read? Without it, 124 of 139 real rulings read `not recorded`. Should a locked case hold 9c50e328 on the main line to pin the uptake? Should a non-orchestrator `<id>@agents.invalid` author with no trailer count as that agent under :409?
3. For the Check author, then the owner only if the spec is unclear: under AC8, when a dispatch has a later record within 2 hours and then silence for days, should it stall (more than 2 hours since the latest record) or not (the brief's reading)?
4. For the owner (process): the reviewer instructions still cite docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112, which Service-Desk does not hold. Should they point at AGENTS.md?

Files: /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/recordevents.js (:98-111 uptake, :330-344 ledgerAdder), /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/eventbase.js (:117-134), /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/sessionevents.js, /home/user/Service-Desk/docs/reports/P-005-S-020-builder-reader-2.md, /tmp/claude-0/s/879961061283/scratchpad/before.tap. I ran the probes inline with `node --input-type=module -e`, so I wrote no files.
