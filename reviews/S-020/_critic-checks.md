Verdict: PASS

I read the check files and the spec, and I could not run anything. The "passes now" and "fails before the build" claims in tests/acceptance/S-020/README.md:32-38 are unrun, and I judged them from the code. Each of the three requirements in specs/S-020.md:794-799 is enforced by a check that would fail on a broken build.

**Item 1: the three copies (specs/S-020.md:794). Sound.**
- `COPIES` is exactly Service-Desk, Personal-Org-Operating-Model and Model-Lab (s020-supersede.mjs:137). The portfolio is excluded.
- `copyFaults` and `requireCopies` (:143-166) fail on each of these cases:
  - `S018_CLONES` unset. There is no default, unlike S-018's `|| '/home/user'` at d3-ac40-wait-count.test.mjs:16.
  - A copy that is absent, not a git repository, shallow, or without origin/main.
  - Each failure message names the variable and each missing copy by name.
- s020-node-test.mjs:34-36 wraps each listed standing test so `requireCopies()` runs first. The test can't turn to TODO, skip or pass on a missing copy. `KNOWN_RED` holds only the census test, and the ledger asserts no copy-reading test appears in it (s020-ledger.test.mjs:177-182).
- The 19-test list is checked against the files:
  - The count of 19 is asserted (5 + 3 in d3-ac40, 7 + 4 in d3-ac40b).
  - The loop entries must equal the cases that read a clone (ledger :214-219), and each name pattern must match the real test name (:222).
  - Every clone a case reads must be one of the three (:224-225).
  - The one test left out, d3-ac40b :244, reads only the two `git init` sample cases. The ledger names it explicitly (:207).
  - A grep of tests/acceptance shows only the two S-018 AC40 files read `S018_CLONES`. No unguarded reader is left.
- s020-ac40-new-kinds.test.mjs wraps each test in `requireCopies()` (:34) and calls it again in the scratch repository (:46).
- The ledger test at :235-278 builds directories and proves each failure mode. It also proves the message names only the missing copy.

**Item 2: AC61's expected finding (specs/S-020.md:795-798). Sound.**
- `AC61_ALLOWED` (s020-supersede.mjs:205-208) is the two whole-line patterns of spec :796-797. Both are anchored.
- The allowance test (s020-ac61-census.test.mjs:31-76) has lines it must allow and a list of near-misses it must reject. The near-misses include origin/item/P-005, a line naming groups, another path, a nested path, whitespace, and other script output.
- The census test fails on an error exit, on empty output, on a missing copy, and on any non-allowed line (:83-92).
- S-018's :27 can be reported TODO only when its message starts `the census check found:\n`, every line matches, and fewer than 60 lines show (`tolerated`, :221-230). A missing repository (S-018's :33) or a script that fails to finish (:38) stays a failure.
- Note for the Builder: the script itself prints only `<project> <rev> <path>: no group` lines or the pass line (spec :1373-1378), so the patterns match its real output form.

**Item 3: AC63 planted violations (specs/S-020.md:799). Sound.**
- The fixture sits under cases/ac63-planted/, never src/. The stubs are `process.env` (reads-env.mjs:3), `fs.readFileSync` (reads-file.mjs:6) and `fetch` (calls-fetch.mjs:4).
- The first test (ac63 test :140-160) requires the probe to report each stub by file, with a regex on what it did and a positive line number. It also fails on any report outside the closure.
- The second test (:162-166) requires the static check to report exactly `lib/reads-file.mjs imports node:fs`.
- The probe frame logic (s020-ac63-probe.mjs:34-48) and its patches of `process.env`, `fs` and `fetch` fit those three plants. The `fetch` stub swallows the refusal, so only the probe can show it.
- The real-code run requires all nine waiting kinds to appear, so it can't pass vacuously (:120).

**Non-blocking findings**
1. The planted fixture covers a plain top-level call in each stub. It doesn't cover a variable read at load time, a destructured read, or an aliased `fetch`. The probe's design would catch the first two. This is a gap in the proof, not in the check. It is not required by spec :799.
2. The `PF … queue/[^/]+: no group` pattern allows any file in the portfolio's queue/ (README S20-4, spec :797). That is as the spec words it, and the gate prints every allowed line.
3. s020-ac61-census.test.mjs:27 accepts any `census check: \d+ lines`. S-018's :27 requires exactly 185. A census that grows would fail the S-018 test but pass S-020's, a mismatch in strictness and not a hole.
4. The `copyFaults` guard (s020-supersede.mjs:143-159) doesn't check for origin/item/P-005 on Service-Desk, or that the copies hold the commits the cases name. AC61's script (`check=True`) and the cases' own "does not exist here" errors cover both.

**Open questions**
- I didn't check whether the census's group table places a Service-Desk or Model-Lab merge card as "no group", as spec :795 assumes. If a group does place one, the allowance is merely unused, which is safe.
- Do the files item/P-005 adds for S-020 (reviews, decisions, tests) all match a census group? The groups I grepped (SD-N01 `^(src|tests)/`, SD-N08 `^checks/S-\d{3}/`, SD-F22, SD-F56) cover the obvious ones. The Orchestrator's first run will show any other line as an AC61 failure.