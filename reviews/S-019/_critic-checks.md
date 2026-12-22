Verdict: FAIL

I read the checks and the spec but ran nothing, because I have no shell. The claims about counts, line numbers and what goes red or green are read from the files, not seen in a run. A claim about behaviour in a run therefore stays unverified.

## Blocking findings

**1. AC40 can pass without being checked, and nothing makes the gate supply the clones.**
- 22 AC40 tests (the 19 in README.md:21-24, plus S-019's own 3) go to TODO when `S018_CLONES` is not set. See s019-supersede.mjs:128-130 and :161-164, s019-node-test.mjs:32-37, and README.md:28-34.
- `node --test` counts TODO as not failing, so the suite can be green with every AC40 case unrun.
- S-019 changes AC40 by adding three kinds (spec :469 and :742), so this is exactly where a broken build could slip through.
- README.md:34 and open point S19-12 (:118) say the gate must provide the clones. They also say this is "not this lane's to settle". No check or runner step enforces it.
- This is unresolved, not just disclosed. Until the gate is required to set `S018_CLONES`, or the suite fails when it is unset at a gate run, the checks do not guard AC40.

**2. AC61's census can never fail, whatever it finds.**
- s019-supersede.mjs:136 and :150 tolerate any output that starts `the census check found:`. They also tolerate the repositories not being there.
- The spec only expects one specific failure, from the first merge card or portfolio queue card (spec :62). A blanket allowance hides any other census finding, including a real regression the build causes.
- The check also reads `/home/user` (README.md:26). A gate machine without those repositories passes silently.
- The allowance should match only the expected finding, such as the merge-card or queue-card line. As written it tolerates everything.

**3. AC63's run-time probe has no positive control.**
- s019-ac63-shared-code.test.mjs:84-113 passes when the probe log is empty. s019-ac63-probe.mjs patches `process.env`, `fs` and `fetch`, and decides whose read it is from the stack (:24-48).
- Nothing in the suite proves the probe records a violation. A probe that stops recording, for example after a Node stack-format change or a missed load order, would pass every build.
- The ledger tests check the supersession tables only. They do not exercise the probe.
- A planted-violation case is needed: a stub closure file that reads an environment variable, one that reads a file, and one that calls `fetch`. Each must be reported.

## Non-blocking findings

**4. The AC63 static closure can shrink without any failure.**
- s019-ac63-shared-code.test.mjs:38-58 follows only relative specifiers that land under `src/lib/`. The only floor is `files.length > 0` (:62, :88).
- The spec names 17 files today (:455). If `src/notify` moved to an alias import, the closure would shrink and the check would still pass.
- A floor that every file named at :455 is in the closure would stop that.
- README.md:98-103 already discloses the related blind spots: `src/notify`'s own files, computed imports and JSON imports.

**5. The AC45 notes checks are weak, and S-019's copy inherits it.**
- s019-d3-ac45-notes.test.mjs:39: `['wait count', 'ac40']` passes on "ac40" alone, and 'export' or 'revert' pass on any whole-word mention anywhere in the notes.
- The plain-words judgement is D3-R12's, so this is acceptable, but the test alone would pass a notes file that only mentions the words.
- The rubric edit is sound. checks/S-019/review-rubric-d3.md:5 drops "and AC41's", which matches the spec at :730 and :499.

## What held up

- **Supersession ledger (s019-ledger.test.mjs).**
  - It ties every cited line to a superseded or moved test (:102-121).
  - It forbids supersession without cause (:125-139).
  - It checks that each skipped line is a real `test(` and that the replacement file exists (:141-155).
  - It checks that the copies differ from S-018 only in the permitted lines (:75-100).
- **KNOWN_RED.** The count agrees across the list, README.md:20-26 and `KNOWN_RED_COUNT` (20 = 8 + 11 + 1). The ledger recomputes the clone-needing cases from the case files (:172-183).
- **AC62.**
  - The expected steps are a hand list and not read from the build (:22-31, :84-96).
  - The workflow token is handed a 404 for every project, so a build that reads with it fails (:49-60).
  - The check covers the clear-log leak (:146-152), one notice per step, no resend to the four, and the `read: false` path (:156-171).
- **J5.** The clear-log and sealed-record leak check covers every project name, not only the fifth (s019-j5-alerts.test.mjs:242-260).

## Open questions
- Will the Build gate's run set `S018_CLONES`? Finding 1 stays open until that is made a requirement.
- Should AC61's tolerance name the single expected census finding? Finding 2 asks for this.
- I could not run `node --test tests/acceptance/S-019/`. Please run it with the Builder's adapter absent, to confirm that exactly the README.md:14 "does not exist yet" failures appear and the 20 known-red tests show as TODO.