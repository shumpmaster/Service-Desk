# Brief: the Check author writes S-018's locked checks, the join tests among them, from the frozen spec

*Written by the Chief of Staff for the Orchestrator's dispatch (session_01QBwHGLvA3CDc4eWNRUY8GQ), 3 December 2026. The owner's start prompt for this session: "S-018 is frozen: brief the Check author to write its locked checks, the join tests included, from the frozen spec before any building; have them reviewed; then bring me what M6's build needs." Sent in three parts: part 1 alone first; parts 2 and 3 after it, side by side, each to a fresh Check author.*

spec: specs/S-018.md (frozen at c9357591; on item/P-005 at ec329466)   surface owner: check-author   ruling: decisions/questions/P-005-s018-freeze.md (on main: /home/user/Service-Desk/decisions/questions/P-005-s018-freeze.md)

## Where and how you work (every part)
- **Worktree**: /home/user/wt-check-S018 (part 1), a sparse checkout of item/P-005 with src/, docs/handover/, docs/reports/ and tests/desk/ left out. Parts 2 and 3 get their own worktrees, named in their dispatch. Work only there; never open the Service-Desk main checkout's src/, docs/handover/, docs/reports/ or tests/desk/, nor any builder's return or work, anywhere (your charter's "Must not see"; governance/PACKS.toml [roles.check-author]).
- **Write lane**: tests/acceptance/** and checks/** only. Put S-018's checks in tests/acceptance/S-018/ and any rubric in checks/S-018/. You may add the runner files tests/acceptance/package.json and run-all.cjs (part 1 only).
- **Commit** on your branch only, never push, never merge, with
  `GIT_COMMITTER_NAME=Claude GIT_COMMITTER_EMAIL=noreply@anthropic.com git -c user.name=check-author -c user.email=check-author@agents.invalid commit`,
  subject in plain words first and ids after, and a trailer paragraph holding exactly
  `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-<part>` (`-1`, `-2` or `-3`), `Spec: S-018` and `Outcome: <one plain sentence>`. No model names anywhere.
- **Reading**: the frozen spec whole, for your part's criteria and joins and every rule they cite (the "Words used throughout", "Who decided", J1's general rules and the census where your part draws on them). You may read the design records the spec cites (docs/design/** in your worktree, or on main at /home/user/Service-Desk/docs/design/, since the spec says they are not yet all on item/P-005), the census (specs/_S-018-census.md), experiments/P-005-E1.md and -E2.md, the library, docs/playbooks/, and the four projects' own records at /home/user/Service-Desk (except the paths above), /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model and /home/user/portfolio. Those are records, not work products.
- **Precedent**: the desk's earlier locked checks, on main at /home/user/Service-Desk/tests/acceptance/ (S-009, rewritten under S-014: an adapter the Builder supplies, cases as JSON, `node --test`, stdlib only, a README that maps each check to its spec line and lists open points). Follow that form unless S-018 says otherwise; say where you depart and why.

## What to write (every part)
1. **One check for every criterion of your part**, each citing the spec line it holds. Where a criterion can be run on code, a test (`*.test.mjs`, Node 22, stdlib only). Where it is a judgement of a screen against the frozen design (the library component its criterion names), a numbered line in checks/S-018/review-rubric.md, for the Design reviewer and the Reviewer, saying what is looked at and what fails it. A criterion may need both.
2. **One real-on-real join test for every join of your part**, holding the text `join-test: S-018/J<n>` (the governance join check, `python3 governance/checks/v3_checks.py joins --root .`, looks for exactly that). Real-on-real means real records on each side: cases copied from the four projects' actual files and GitHub's actual objects, each case naming its source (repository, path or object id, and the commit you copied it at), never invented records standing in for real ones. Where a join's other side does not exist yet (the Builder's code), the test runs the Builder's adapter on those real cases and fails with a plain message until it exists.
3. **Every check must fail on a deliberately broken version.** For each test file, write in scratch (outside the repository, under /tmp/claude-0/) at least one fake of the adapter that breaks the very thing the check holds, run the check on it, and report that it fails. Commit no fake.
4. **Every check must run now** without the build: `node --test tests/acceptance/S-018/` exits non-zero only with your "does not exist yet" messages, never a crash or a syntax error.
5. **The README** (tests/acceptance/S-018/README.md): written for the Builder and the Reviewer; it maps every criterion and join of your part to its check file and line, states the adapter contract your part uses, how to run, and your open points.
6. **Contradictions or gaps in the spec**: never resolve them by choice. Write each as an open point in the README, with the spec lines, and say what your check does meanwhile. A gap that makes a criterion impossible to check goes in your return's open questions as well.

## Part 1 (first, alone): the runner, the adapter contract, the event record and M6
- Criteria: AC1 to AC8 (The event record, D1; M6, M7), AC46 and AC61 (The records can carry the timeline, D1; M6).
- Joins: J1, J2, J8, J11, J16.
- **The adapter contract**: J1 gives the event record's exact form and what the reader is handed. Define, in the README, the one adapter the Builder must supply for every part's checks (its path inside the spec's Areas touched, its functions and their inputs and outputs, each tied to a join sheet's line), written so parts 2 and 3 can extend it without changing yours. Where the spec does not fix an entry point, say so as an open point and choose the narrowest form the join sheets allow.
- **AC61**: the spec carries its own check script (under "The census, form by form", the block headed "The S-018 census check (AC61)"). Lock it as a test that runs that script as written, against the four repositories at their main branches and item/P-005; do not rewrite its logic.
- **AC46**: its check reads E2's result file (docs/handover/experiments/P-005-E2-result.md, which you must not open) at check time, by the rows and rulings the criterion's table gives; write it from the spec alone.
- **J11**: both registrations' `spec:` lines (experiments/P-005-E1.md, -E2.md).
- Commit as you go; your last commit leaves `node --test tests/acceptance/S-018/` and the joins check's lines for J1, J2, J8, J11 and J16 as point 4 says.

## Part 2 (after part 1): the timeline (D2; M7)
- Criteria: AC9 to AC17 and AC47 to AC56.
- Joins: J3, J7, J13, J14, J15, J17.
- Extend part 1's adapter contract, never change it; a change it needs is an open point. Name your files with a `d2-` prefix, and your rubric lines in checks/S-018/review-rubric-d2.md.

## Part 3 (after part 1): what needs the owner, the widget, limits and after graduation (D3; M8, and all deliverables)
- Criteria: AC18 to AC26 and AC57 to AC60 (What needs the owner), AC37 (the widget's copy), AC38 (Limits), AC39 to AC45 (After graduation).
- Joins: J4, J5, J6, J9, J10, J12.
- Extend part 1's adapter contract, never change it; a change it needs is an open point. Name your files with a `d3-` prefix, and your rubric lines in checks/S-018/review-rubric-d3.md.

## Must not
Read any work product (above); edit anything outside tests/acceptance/** and checks/**, the spec above all (report instead); build anything the Builder builds; push; merge.

## Return (the six-part contract)
changed (by file) · why · verified (the command and its output: `node --test tests/acceptance/S-018/`, `python3 governance/checks/v3_checks.py joins --root .`, and each fake's run with its failing line) · undone · needed outside your surface · open questions. Add a table: every criterion and join of your part → its check file:line, or rubric line.
