# Brief: the Builder's reading of the desk's code, to size M7 and M8 before the Build gate (S-018)

*Written by the Chief of Staff (session_01QBwHGL5kDnagwPsJbcZjoK), by the owner's answer R, "Read and re-size now (Recommended)" (decisions/questions/P-005-m6-build-needs.md).*

## The task
Read only. Write nothing, commit nothing, run nothing that changes a file. Your return is the only output.

Read the desk's code as it stands on item/P-005 (checkout: /tmp/claude-0/s/983857795497/scratchpad/builder-read, at 0e3c1676), against the frozen spec specs/S-018.md and its locked checks tests/acceptance/S-018/ (README.md, d2-README.md, d3-README.md and their tests). Then size the build of M7 and M8:

1. **Where each criterion lands.** For each acceptance criterion of M7 and M8 (AC1 to AC26, AC37 to AC45, AC47 to AC60, and the joins they name), the files in src/ it changes or adds, and whether existing code already does part of it. Group by milestone (M7, then M8).
2. **The adapter.** What tests/desk/S-018/adapter.mjs needs, per the adapter contract in the three READMEs, and which desk code each case kind calls.
3. **The size.** Lines of code and tests for M7 and for M8, each as a range, with how you reached it (files counted, comparable code measured with a command). Set it beside the spec's estimate: "about 3,500 to 6,000 lines of code and 160 to 260 tests across M7 and M8 ... with a ceiling proposed at twice the upper end" (specs/S-018.md, "Stop rule, rollback, cost").
4. **Stop-rule triggers you can already see.** Any reading of src/ that contradicts J1, J4, J5 or J13; any criterion that needs a path outside the spec's "Areas touched"; any change to src/notify/** or another risk-path file the notification sender runs (governance/risk-paths.toml, R3), which needs the owner's approval; any criterion that cannot be met without changing the frozen design (mockup v56, library 71). Name each with file and line.
5. **Order.** The order you would build M7 in, in pieces small enough for one review each.

## Rules
- Do not read the hidden holdout checks (none exist for S-018) and do not edit tests/acceptance/**.
- Cite every claim about the code as `path:line`, and every count with the command that produced it.
- Return the six-part contract: changed (by file; "nothing") · why · verified (command + output) · undone · needed outside your surface · open questions.
