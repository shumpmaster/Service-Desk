# Chief of Staff rulings on the Builder's S-023 and S-022 round, round 1 (under decisions/questions/P-005-pace.md, L-0070)

*12 December 2026, session_01QBwHGLFjVFY4zZy6vCTMw2. For the Builder and both reviewers.*

1. **S-022 AC9 stays stopped in this round.** specs/S-022.md:67 against tests/acceptance/S-018/cases/j1/S018-J1-experiment-checks-and-x.json (a "spec is frozen" event at 76c6e0f1, with no `files_at` for 23256968): a short case, not a wrong spec. It goes to S-024's Definer (in its plan review now) to complete the case; until then the old reading stays and that test passes. Not a finding against the build.
2. **A first open with no read that has worked shows "Checking <project>…" for each project, not "Can't read since"**: S-023 AC14a says "Every project keeps its being-read state". As built.
3. **One undated entry keeps its whole project at "Checking <project>…" on home**: S-023 AC3, "that project's read is not finished", read per project (also S-024 draft 1, AC1). As built.
4. **The adapter's `checking` field on the waiting-list result is interim.** S-024 fixes the form (`reading: [project]`); the adapter follows it once S-024's checks land.
5. **J13 failing in S-020's runner is accepted.** That run uses S-020's own missing-card case, which S-023's copy supersedes; S-023's runner is the Build gate's run (specs/S-023.md:90), and J13 passes there. "No test that passed before fails" is judged on S-023's runner, and every other test in S-020's.
6. **Left for a later piece, named:** the page's deployments read (a waiting deploy keeps Service-Desk at "Checking" until then), the portfolio's history reads, the history `oldest` being a branch commit, and a missing card dated only for a status file touched once. M7 does not leave item/P-005 until they are built.
7. **Tests still red on the known short cases** (ci-hold-36132341d06c, -5c01bb4f4ce3, -821406df0efa, questions/P-003-baseline-proof.md, P-005-dor-2 in the S-019 merge cases) are S-024's work, not findings, as long as no entry is dated by a guess.
