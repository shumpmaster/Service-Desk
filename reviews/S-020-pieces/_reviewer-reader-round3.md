*The Reviewer's round 3 return (a focused confirmation) on M7's first piece, the timeline's reader (build/builder/S-020-reader, tip 7e74dabd), verbatim. A fresh Reviewer, dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 7 December 2026; its return was read from its transcript after a container restart.*

Verdict: PASS
Outcome: On Service-Desk's real main line the reader now names d4b8f1bd as the uptake, and it keeps that answer at 9c50e328 and at today's origin/main; findings 4 and 8 are fixed as :409 and AC1 ask, the diff changes only what the return says, and no locked test that passed before has been lost.

Checklist note: docs/archive/OPERATING_MODEL_v2.5.1.md §12 is not in Service-Desk (`ls docs/archive/` gives "No such file or directory"), the same as rounds 1 and 2. I reviewed against specs/S-020.md, tests/acceptance/S-018/README.md, the CLAUDE.md landing steps and the round 2 FAIL. This is a build branch with no pull request body yet, so the "What this means for you" opening check does not apply, and it is not a finding. I changed no files and created no worktree. All probes ran inline with `node --input-type=module -e` and kept their output in memory. The Builder's worktree is at 7e74dabd, and `git status --short` is empty before and after my runs.

## Findings

**1. Blocking finding 1 from round 2 (the uptake) is fixed.**
- The diff (a46777e6..7e74dabd, src/lib/recordevents.js `uptakeIndex`) makes three changes:
  - It finds the first ledger entry naming S-042 that has a `date:`.
  - It takes the first main-line commit that changed both docs/LEDGER.md and governance/OPERATING_MODEL_VERSION with `dayOf(committerDate) >= date`.
  - It still requires main's version file to read 3.9.0 or later.
- How I probed real history: I built the reader's own input shape from `git -C /home/user/Service-Desk log --first-parent --diff-merges=first-parent --name-status` (commit dates in UTC `Z` form, as GitHub's REST API gives them, README:46). LEDGER and VERSION come from each ref. I added one probe decision record `Decision: probe / Proxy: probe` in every main-line commit, with a non-owner author. The uptake is then the last commit whose probe reads Yours.
- Results:
  - `origin/main` (96f2246c, 1,067 main-line commits, version 3.10.0): `last Yours: 958 d4b8f1bd 2026-12-01T03:11:41Z  first By proxy: 959 5c01bb4f … sample proxy chief-of-staff/owner`, and `Yours after first proxy: 0`.
  - `9c50e328` (3.10.0, a later sync that changed both files): the same, d4b8f1bd.
  - `d4b8f1bd` (3.9.0): d4b8f1bd is the uptake.
  - `d4b8f1bd^1` (3.7.3): no proxy at all, so (a) applies.
- Today's main also includes later commits that change only the version file or both files, and the uptake stays at d4b8f1bd. The new desk tests (tests/desk/s020-reader-round3.test.mjs) cover both a both-files sync and a version-only sync.
- Never before the entry's date:
  - The comparison is `>= date` on the day.
  - With L-0062's date moved to 2026-12-06 (no both-files commit on or after that day), the probe reads every record as Yours, so the uptake is null and no earlier commit is taken.
  - With S-042 renamed out of the ledger, it is also null, so (a) applies.
  - A main line that ends before the date gives null as well, by the `findIndex` guard.

**2. Not blocking: the day is taken from the date string, not from the UTC instant.**
- `dayOf` is `t.slice(0, 10)`. On the input the README contract fixes (GitHub `Z` dates) that is the UTC day, so the answer is right.
- Probe with git's own offset dates (`%cI`, e.g. `2026-11-30T21:11:41-06:00` for d4b8f1bd): `last Yours: 981 9c50e328`. So on any input carrying an offset, the reader skips d4b8f1bd and names the 3.10 sync, which is round 2's bug again.
- Fix: `new Date(t).toISOString().slice(0, 10)`.
- The Builder's open question 1 ("compares the commit's committer day in UTC") is accurate only for `Z` input.
- A related edge: an entry dated in a timezone ahead of UTC can carry a day later than its commit's UTC day. That commit is then skipped, and a later sync or null is taken. No real record is affected today.

**3. Not blocking: a main line that starts after the uptake gives the wrong commit, not null.**
- Probe: commits held only from 5c01bb4f onward (d4b8f1bd not held). Result: `last Yours: 22 9c50e328`.
- Under :415 ("until the desk can read such a record … (a) applies"), the answer should be (a), not a later sync.
- Real impact: none on the full-history reads tested here, and the locked who-decided-b-after case's main line begins at d4b8f1bd, so it reads correctly.
- It matters only if the live read holds a partial main line. That read is not part of this piece.
- A related edge: an earlier dated entry that mentions S-042 but is not the uptake (`find` takes the first in file order) could pull the uptake back to an earlier sync. Only L-0062 names S-042 on main today.

**4. Round 2's finding 4 (writer from an agent-id author with no trailer) is fixed per :409.**
- `agentAuthor` now returns `'orchestrator'` only for name `orchestrator` and email `orchestrator@agents.invalid`, and null otherwise (src/lib/eventbase.js:116-125).
- Its only caller is `writtenBy` (eventbase.js:138, `i.agent || agentAuthor(c)`). A trailer still gives `agent <role>`.
- The changed test (tests/desk/s020-reader-round2.test.mjs:60-61) now gives `builder` with no trailer as `not recorded`, and with an `Agent-Session:` trailer as `agent builder`. No assertion was weakened beyond the one the finding asked for.
- The lane-on-build-branch part of :409 was not touched this round.

**5. Round 2's finding 8 (session start with no `doing`) is fixed for the title, per AC1 (:425).**
- sessionevents.js:123 now reads `typeof start.doing === 'string' && start.doing.trim() ? start.doing : NR`. The new test covers a start with no `doing`.
- Not blocking, and not in round 2's finding: the J16 session object's own `doing` field (sessionevents.js:100) still passes a blank string `''` through unchanged. A missing field gives `not recorded`.

**6. The diff touches only what the return says.**
- `git diff --stat a46777e6..7e74dabd` lists 8 files. They hold `uptakeIndex` (`dayOf` moved up unchanged), `agentAuthor` and its doc comment, one session title line, their src/public/lib copies, one changed test line plus one added test line in round2.test, and the new round3.test (4 tests).
- Commit 7e74dabd: author and committer are both `builder <builder@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-3`, `Spec: S-020` and `Outcome:`. No model names (grep for claude, opus, gpt and co-authored finds nothing).
- Return item 4, which corrects round 2's L-0001 claim, agrees with round 2's finding 2.

**7. Re-runs on the tip (7e74dabd).**
- `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/` gives `# tests 512 # pass 176 # fail 257 # cancelled 0 # skipped 79`.
- Pass-name comparison with `comm`:
  - Passed in before.tap (164d19ba, 88 pass) but not now: none.
  - Passed in after.tap (round 1, 176 pass) but not now: none.
  - Newly passing: none.
- `npm --prefix src test`: `# tests 1636 # pass 1636 # fail 0 # skipped 0`.
- `npm --prefix src run build`: `build: PASS (3 connected projects; 47 page modules in step)`, exit 0. I did not run `npm ci`.
- `cmp src/lib/X.js src/public/lib/X.js` is identical for eventbase, eventnumbers, eventreader, events, recordevents, reviewrounds and sessionevents.
- From /home/user/Service-Desk, `python3 governance/checks/surface_guard.py diff --range 164d19ba..build/builder/S-020-reader --branch build/builder/S-020-reader` gives `OK: 4 commit(s) in 164d19ba..build/builder/S-020-reader checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0. The branch ref is 7e74dabd.
- Paths changed since base are only src/lib (7), src/public/lib (7), src/tools (1) and tests/desk (4).
- I did not re-check the Builder's claim that the round 3 tests fail on round 2's code, because that would need a checkout. Round 2's own probe showed the old behaviour.

## Open questions
1. For the Builder: take the day of the instant (`new Date(t).toISOString().slice(0,10)`) rather than of the string, so that input with offset dates cannot bring back 9c50e328 (finding 2). Correct open question 1 in the return to match.
2. For the Check author: should a read whose main line does not reach back to the uptake give (a) rather than the first later sync (finding 3)? Should a locked case hold 9c50e328, plus a version-only sync, on the main line to pin the uptake? Should "the entry naming S-042" be the entry that takes up 3.9, not the first that mentions S-042?
3. For the Builder (minor, AC1): should J16's `doing` field read `not recorded` for a blank string, as the title now does (sessionevents.js:100)?
4. For the owner (process, carried from round 2): the reviewer instructions cite docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112, which Service-Desk does not hold. Should they point at AGENTS.md?

Files:
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/recordevents.js (`uptakeIndex`, `dayOf`)
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/eventbase.js (`agentAuthor`)
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder/src/lib/sessionevents.js (:100, :123)
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder/tests/desk/s020-reader-round3.test.mjs
- /home/user/Service-Desk/docs/reports/P-005-S-020-builder-reader-3.md
- /home/user/Service-Desk/reviews/S-020-pieces/_reviewer-reader-round2.md
- /tmp/claude-0/s/879961061283/scratchpad/before.tap
- /tmp/claude-0/s/879961061283/scratchpad/after.tap
