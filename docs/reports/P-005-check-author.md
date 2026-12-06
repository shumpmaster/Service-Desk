I've revised the S-019 checks for all five of the critic's findings. Nothing is committed: this folder is not a git repository, so the changes are only in the working tree.

## 1. What I changed
All edits are in `tests/acceptance/S-019/`.
- **Finding 1 (the suite had no clean pass condition):**
  - `s019-supersede.mjs` now has a `KNOWN_RED` list of the standing S-018 tests that may be red. Each entry names the test and the only failure it may have.
  - `s019-node-test.mjs` runs those tests unchanged. An allowed failure shows as TODO ("known red, not the build's: …") and doesn't fail the run; any other failure still does.
  - The list has 20 tests: 19 AC40 tests that need clones, plus AC61's census at `:27`. The README said 18 AC40 tests; the run shows 19 (`d3-ac40b`'s pr473-agent-merge case was missed).
  - A missing clone is allowed only while `S018_CLONES` is not set. A run that sets it is claiming the clones are there, so a missing clone fails.
  - For AC61, the census's own finding and its missing repositories are allowed, since the spec expects it to fail (`specs/S-019.md:62`). A crashed census or a missing command still fails.
  - A new ledger test holds the list: real standing test lines only, each loop's entries exactly its clone-needing cases, and the README count matching.
- **A defect I found while checking:** `run.cjs` stopped loading files after the first one that threw while loading. Every later S-019 test file was dropped without notice. Each file now loads on its own; one that throws becomes a failing `loads: <file>` test, and the rest still run.
- **Finding 2 (the AC40 check depended on a local path):** `s019-ac40-new-kinds.test.mjs` no longer defaults to `/home/user`. With `S018_CLONES` unset its three tests show as TODO ("not run"). With it set but the clone missing they fail "does not exist here". Before the adapter exists they still fail "does not exist yet" first.
- **Finding 3 (AC62's expected steps came from the build):** `cases/ac62/S019-AC62-five.json` now lists the fifth project's six expected steps by hand, each with its reason from the records: P-005-stop-6, P-004-dor-fail-1, the two P-005-s012 questions, ci-hold-36132341d06c and pr:473. It also lists what must not be sent. The test checks what is sent against that list. The build's own waiting list is kept only as a cross-check that must agree with it. The notice words and the clear-log check also use the hand list now.
- **Finding 4 (AC63's scope):** the README has a new section, "What AC63's checks do not see". AC63's code is unchanged; it already follows literal `import(...)` and `require(...)`.
- **Finding 5:** no change, as the critic said.
- **README:** a new "Which tests may be red" section, the AC62 case description, and open points S19-12 to S19-14.

## 2. Why
Each change follows the critic's finding of the same number. With these, a red run means either the build or an unlisted failure. Real breakage in `d3-ac40` and `d3-ac40b` can no longer hide among the known failures, and a new failure can't pass as an old one.

## 3. What I verified
- **Full suite** (`node --test --test-reporter=tap tests/acceptance/S-019/`, no `S018_CLONES`): 489 tests ran, up from 349 before the runner fix. Exactly the 19 AC40 tests show as TODO, and all 7 ledger tests pass.
  - AC61 still fails here, correctly: this folder has no `specs/S-018.md`, which is not an allowed failure.
  - The two J11 files show as `loads:` failures because this folder lacks `experiments/P-005-E1.md`. Before the runner fix, that same gap silently dropped every S-019 file after J11.
- **With `S018_CLONES` pointing at an empty directory:** 0 TODO; the AC40 tests fail.
- **AC62, in a scratch copy with a stub adapter:**
  - A stub whose waiting list drops the hold card is caught twice: by the hand list and by the cross-check. The old check would have passed it.
  - A correct stub passes the read-path test. The other test fails only on the stub's line format, an older check; nothing from the new code fires.
- **AC40, same scratch copy with the adapter present:** the three tests show TODO "not run: S018_CLONES is not set".
- **Ledger mutations:** removing one case from the list, or changing the README count to 19, each fails the new ledger test.
- The scratch copy is deleted; nothing outside my lane was written.

## 4. What is undone
- No commit was made, because this is not a git repository. The changes need committing to `build/check-author/P-005` as `check-author <check-author@agents.invalid>` with the `Agent-Session` and `Spec: S-019` trailers.
- I have not run the suite in a full checkout with the three clones in place.
- AC63's code is unchanged; only the README describes its gaps.

## 5. What is needed outside my lane
- Whoever runs the Build gate's suite must set `S018_CLONES` to a directory holding full clones of Service-Desk, Personal-Org-Operating-Model and Model-Lab (S19-12). Without it the run can be green while every AC40 test is TODO, and AC40 is not checked for the build.
- AC61's census still reads `/home/user`. That is S-018's locked test, which I left as it is.

## 6. Open questions
1. Is `S018_CLONES` provided to the gate (S19-12)? Should a run without it be refused outright, instead of showing TODO?
2. Should AC63's static check also scan src/notify's own files, and treat an import it cannot follow as a failure? That is for the spec to rule (S19-13).
3. Round 1's K2-A said AC62's expected steps should not be copied; this round asked for a hand list. I kept both: the hand list decides, and the build's list must agree with it (S19-14). Please confirm that settles it.