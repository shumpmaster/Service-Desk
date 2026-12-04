## Check author, S-018 part 1, brief 1i: another project's pull requests in the T11 check

**1. What was done.** Part 1 now has a case for another project's records that carry the T11 form: Personal-Org-Operating-Model's pull requests #65 and #66, each expecting "not recorded".
- Commit **8c1acca8** on build/check-author/S-018 (/home/user/wt-check-S018).
- Author `check-author <check-author@agents.invalid>`.
- Trailer: `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1i`, `Spec: S-018`, `Outcome:`.
- Nothing was pushed or merged. I touched no d2-/d3- file and opened nothing in docs/handover/**.

**2. Fixes by file** (paths under /home/user/wt-check-S018/tests/acceptance/S-018/).
- **C2-AN for part 1** (the owner's ruling P-005-s018-checks-stop-2.md):
  - New real case: cases/j1/S018-J1-other-project-forms.json.
    - It holds PO #65 and #66, read from GitHub on 3 December 2026 with `GET /repos/shumpmaster/Personal-Org-Operating-Model/pulls/<n>`, plus each PR's commits; the case's `sources` name them.
    - Both were created on 30 November 2026, and each body has its own `## Purpose` section; the generator asserts that.
    - Each PR's event expects `plain_title` and `outcome` "not recorded". The form counts only on records made after the desk took it, which is Service-Desk's L-0062.
  - AC1's test (s018-ac1-8-event-record.test.mjs:108) needed no change: it already requires "not recorded" for records outside Service-Desk.
- **README:**
  - Open point 17 names the case and the ruling.
  - The test table now says J1 has 44 cases, and a new line lists the 1h and 1i cases.
- **C1-Y:** the stale C1-S question is removed from open point 17. That question is settled: a sha of 7 or more characters, matched by prefix in both parts.
- **C1-X:** open point 17 now says the test holds a pull request's outcome only to one sentence of its "What this means for you" paragraph. Each case pins the exact sentence; #497's is pinned in S018-J1-merge-none.
- **C1-W:** kept as it was, since it already matches part 2's rule. Part 1 reads only `review` events, in the event's own project, and finds the earliest adding commit in that project's commits (s018-ac1-8-event-record.test.mjs:93-103).

**3. Results.**
- **The break the brief asked for:** giving PO #66 its title (`po-pr-title`) fails AC1 and J1 S018-J1-other-project-forms.
- **Other T11 breaks still fail:** pr-nr, pr-title-old (it now also fails the new case), verdict-nr and t11-ignored.
- **Oracle, unbroken:** 108 pass, 0 fail, 1 skipped (109 tests).
- **Real worktree:** 109 tests: 17 pass, 91 fail, 1 skipped. All 91 failures are "does not exist yet" (88 for the adapter, 3 for the E2 result).
- **Joins check:** the same 12 joins are missing.
- **Privacy:** the new case holds only agent and noreply e-mail addresses, and no case holds a personal address.

**4. Open questions for the Chief of Staff.**
- C1-U is unchanged: does an agent commit with no `Outcome:` line have its subject as its plain title? Here it reads "not recorded".
- C1-X: should a test hold "the first sentence after anything that failed or was skipped" itself, rather than leaving it to each case?
- Still open from earlier rounds: open points 4, 5, 6, 11 and 15.

**5. Not done.**
- I did not open part 2's files. Part 2's matching fix for #65 and #66 is its own Check author's work.

**6. Files.**
- /home/user/wt-check-S018/tests/acceptance/S-018/cases/j1/S018-J1-other-project-forms.json
- /home/user/wt-check-S018/tests/acceptance/S-018/README.md
- Scratch only, never committed: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/gen/cases_part1i.py and /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakes/oracle-adapter.mjs (new break `po-pr-title`).
