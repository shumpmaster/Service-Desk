# Brief: Builder, join-test markers for the joins already built (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKhdwRfXMZn4KWkxwf), 21 December 2026, under the owner's answer "Merge at M7 (Recommended)" (questions/P-005-route-to-main.md group 4, #579; ledger L-0101 (4) and L-0105 on item/P-005 / orch/P-005-route).*

**Where.** /tmp/claude-0/s/249873984055/scratchpad/wt-joins, on build/builder/S-020-join-markers from item/P-005 at 3e1d743d. Touch only tests/desk/**.

**The work.** v3_checks joins reports a join with no test under tests/ containing `join-test: <spec>/J<n>`. On item/P-005 against main it reports these (run `python3 governance/checks/v3_checks.py joins --root .` or `bash governance/checks/check_all.sh . origin/main` and read the joins lines to confirm the list): S-020 J1, J2, J3, J7 (twice), J8, J9, J10, J12, J14 to J17; S-021 J1 to J3; S-022 J1 and J2; S-026 J1. Of these, the later milestones' joins are NOT yours and get no marker: S-020 J8, J9, J10, J12, M8's J7 and S-026 J1 (L-0105). For every other one, read the join in its spec (git show origin/item/P-005:specs/S-0xx.md at the line the check names) and find the desk test that already exercises that join end to end (many S-020 joins are already tested under `join-test: S-018/J<n>` markers that S-020 keeps). Where an existing test truly exercises the join as written, add the marker comment to it (one line, `// join-test: S-020/J<n>` beside the test). Where none does, write a small test that does, in a new file tests/desk/s020-joins.test.mjs, exercising the join through the real code, not a stub of it. Never add a marker to a test that does not exercise the join; say per join which test carries it and why it exercises the join. If a join cannot be tested at M7 because it is not built, say so and add no marker.

**Identity.** `git -c user.name=builder -c user.email=builder@agents.invalid commit`; a plain subject; ONE trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKhdwRfXMZn4KWkxwf/builder-joins`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push -u origin build/builder/S-020-join-markers`.

**Run.** `npm --prefix src ci` once; `npm --prefix src test` before and after; the joins check before and after (list what it still reports). Stop only processes you start, by id.

Return the six-part contract.
