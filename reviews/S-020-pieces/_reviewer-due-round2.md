Verdict: PASS
Outcome: Round 2 fixes the three blocking findings and finding 6, and the locked runs lose no test against either earlier commit; I disagree with one of your two readings, but it does not block.

## What I ran
All runs were in /tmp/claude-0/s/314175813734/scratchpad/wt-review at 1375dfa8, with `S018_CLONES=/home/user`. Outputs are in /tmp/claude-0/s/314175813734/scratchpad/rev1/ (r2-*.tap, r2-unit.txt).

- **S-023's run (the Build gate's), `node --test tests/acceptance/S-023/`:** 525 tests, 247 pass, 198 fail, 80 skipped.
  - Against a6b0fbf4: 0 regressions, 24 newly passing.
  - Against 256d1c5f: identical.
- **S-020's run, `node --test tests/acceptance/S-020/`:** 518 tests, 234 pass, 205 fail, 79 skipped.
  - Against a6b0fbf4: 20 newly passing and 1 regression, J13, the one round 1's ruling 5 accepts.
  - Against 256d1c5f: identical.
- **`npm --prefix src test`:** 1724 of 1724 pass, exit 0.
- **`npm --prefix src run build`:** "build: PASS (3 connected projects; 53 page modules in step)".
- **`cmp`:** every src/lib file that has a src/public/lib copy is byte-identical to it.
- **Surface guard, `surface_guard.py diff --range a6b0fbf4..1375dfa8 --branch build/builder/S-020-due`:** "OK: 3 commit(s) … checked", exit 0.
- **The commit:** by `builder <builder@agents.invalid>`, with the Agent-Session, Spec and Outcome trailers. `git status` is clean.
- **Design reviewer:** I agree that asking again is not needed. 256d1c5f..1375dfa8 touches no file in src/public/ outside lib/, and does not touch tl-home.js.

## The four findings, rechecked
- **Finding 1, fixed.** In src/lib/tl-waiting.js:376-391, `deployDue` now needs `head_sha` and takes only a deployment whose statuses name the run. My probe /tmp/claude-0/s/314175813734/scratchpad/rev1/dep.mjs now gives `needs` in both cases. S-023's deploy case still dates both deploys, at 21:18:47Z and 15:12:33Z, and both of its `waiting` statuses carry the run's URL.
- **Finding 2, fixed for notes that have not changed since they reached main.**
  - src/lib/model.js:343-347 asks for the notes' history.
  - src/lib/github.js:22 accepts the path. The new pattern allows no `.` or `/` inside a part of the path, so it cannot point outside `decisions/`.
  - My probe notes.mjs now lists `decisions/P-001/stop-3-notes.md` in the optional reads, and the path test returns true.
  - Notes that changed after reaching main stay undated. See the first open question.
- **Finding 3, fixed.** model.js:441 asks for every hold card's history, in either model, unless it is already held or already asked for. My probe hold.mjs now shows `queue/ci-hold-0123456789ab.md` among the optional reads for both v3 and v2.
- **Finding 6, fixed.** In recordevents.js:118-123, a root commit (no parents) whose ledger holds the entry, at version 3.9.0 or later, is now the uptake. The new desk test also covers a root at 3.8.0, which is not.

## Your two readings, checked
- **"A deployment whose statuses name no run is never the run's own": it holds.** Nothing else in the read ties a deployment to a run attempt. If the statuses name no run, the entry needs its records, which is safe: it can only leave a project at "Checking", never give a wrong time.
- **"The earlier version of the notes is not a read S-020:553 allows": it does not hold.** S-023 J1 (specs/S-023.md:95) says the reads it needs include "a status file's history and an earlier version of a file, which are file-history and file reads of the kinds :553 allows". So the read is allowed. It is just not built on the page, the same as the status file's earlier version, which round 1's ruling 6 named as left for a later piece. The build does the safe thing (the entry stays undated and the project stays at "Checking"), so this does not block.

## Not blocking
- **A run with two deployments.** In tl-waiting.js:381, `cands.find(ofRun)` dates from the first deployment whose statuses name the run, even when an earlier deployment of the same commit has statuses not yet read. My probe /tmp/claude-0/s/314175813734/scratchpad/rev1/dep2.mjs shows it: deployment 4 at 10:30 has unread statuses, deployment 5 at 10:40 names run 111, and the result is due 10:40:02Z. If one run attempt deploys to two environments, its first review request could be the earlier one.
  - The time does come from the run's own record, not another run's.
  - No case or criterion covers two deployments per attempt.
  - The safer form would be to need any earlier deployment whose statuses are unread before dating.

## Open questions
- **Notes that changed after reaching main:** since S-023:95 already allows the read, should this be named as left for a later piece (like the status file's earlier version in round 1's ruling 6) rather than sent to S-024's Definer as a spec stop?
- **A run attempt with two deployments:** is it a real case for any project (Service-Desk deploys to one environment per run)? If it is, the point above should go to S-024.
