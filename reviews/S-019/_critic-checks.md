Verdict: FAIL

I read the runner, the skip table, the ledger, the AC62, AC63 and AC40 checks, J5's chain, the rubric line and the README. I did not read the J4, J6, J11, J13, AC57, d2-copy or `s019-d3-ac45-notes` tests, the case JSON bodies, or `d3-lib.mjs` and `d2-lib.mjs`. I judge nothing about those. I could not run anything, so my findings come from reading the code.

## Findings

**1. The locked suite fails for reasons the build cannot fix, so a red run proves nothing.**
- `README.md:14` says S-018's standing checks "fail here for S-018's own reasons" in 19 tests:
  - 18 are `d3-ac40` and `d3-ac40b` cases that need full clones under `S018_CLONES`.
  - One is the AC61 census, which reads "the records as they stand today".
- `run.cjs:25-26` imports all of them with no skip or expectation. S-019 supersedes none of them, so a correct build cannot make the suite green.
- AC61 will also fail by design once the build lands its first merge card or portfolio queue card. `specs/S-019.md:62` says so: "will fail AC61's check, as expected".
- So the suite has no clean pass condition. Real breakage in `d3-ac40` and `d3-ac40b` is hidden among known failures. Those two files are the standing checks on the wait count that the new kinds must not disturb.
- `README.md:14` also says every failure except these is "does not exist yet". Nothing in the ledger or the runner holds the 19 to that exact list. A 20th failure of the same kind would not be seen as new.
- Fix: say which tests may be red, and hold that set in the ledger. Or run the clone-dependent cases from fixtures. Or have the census check S-019's expected failure.

**2. The new AC40 check depends on a machine-local path.**
- `s019-ac40-new-kinds.test.mjs:24` defaults to `process.env.S018_CLONES || '/home/user'`. `:39-40` throws "does not exist here" when the clone is absent.
- That is not the `NotYet` form. A checkout without the clone gets a hard failure, and the test is not marked as waiting on the build.
- The check is the only one for AC40's three-kind rule. It cannot tell a missing clone from a build that breaks the rule.

**3. The AC62 expected steps come from the build's own code.**
- `s019-ac62-fifth-project.test.mjs:72-80` computes the fifth project's expected steps by calling the build's adapter (`waitingOf`).
- If `waiting-list` drops a kind or a project, the expected list drops it too, and `:107` still passes.
- Partial mitigation: `:122` insists on a question, a decision card and a pull request in what is sent, so a total loss is caught.
- A hand-listed expected set from the case file would be sounder.

**4. AC63 covers a narrower scope than a reader would expect.**
- `s019-ac63-shared-code.test.mjs:38-58` follows only relative imports that land under `src/lib/`. `src/notify/**`'s own files are not scanned for `node:fs` or similar. The probe at `s019-ac63-probe.mjs:47` also records only callers in that closure.
- This matches the spec wording, "every src/lib/ file src/notify/** imports" (`specs/S-019.md:742`).
- A forbidden import written as a dynamic `import(x)`, or a JSON import, is not seen by `SPEC_RE` at `:30`. The dynamic probe only sees code paths the chosen runs reach.
- This is a non-blocking gap. Say it plainly in the README.

**5. The skip table is held by line numbers.**
- `s019-supersede.mjs:36-58` and `s019-node-test.mjs:11-21` skip a test by the line of its `test(` call. `s019-ledger.test.mjs:138-146` checks that each named line is a real `test(` line, which guards against drift.
- If `callLine()` finds no frame in the S-018 file, it returns null and the test runs unchanged (`s019-node-test.mjs:25`). That fails safe.
- No finding here. I noted it so the Check author does not treat it as an open risk.

## What holds up
- The skip table and the ledger agree with `specs/S-019.md:717-744`. The ledger checks the copies against S-018 line by line (`s019-ledger.test.mjs:44-97`). It checks every cited line is covered (`:99-118`) and every supersession has a cause (`:122-136`).
- `d3-ac41-unseen-count` is excluded whole (`run.cjs:22`), and the ledger checks it (`:149-150`).
- AC62 gives the job's key all the read responses and the workflow's token a 404 (`s019-ac62-fifth-project.test.mjs:47-55`). A build that reads any project with the workflow token therefore fails. The key's-reach case is at `:136-151`.
- J5's chain tests the filter cases, a hold card, a merge card, the fallback after a record sealed under another key, one notice per step, and the clear log (`s019-j5-alerts.test.mjs:150-260`). A record "whose signature does not match" is made with another key, not by editing characters.
- `checks/S-019/review-rubric-d3.md` D3-R12 drops only "and AC41's" and keeps the rest of the line.

## Open questions
1. Which exact tests may be red in the final build run, and where is that held? (Finding 1)
2. Is `S018_CLONES` provided to whoever runs the gate? If not, AC40's new check and the 18 standing ones cannot pass. (Findings 1 and 2)
3. Should `src/notify/**`'s own files be scanned by AC63's static test? This needs the spec's ruling, not the Check author's.