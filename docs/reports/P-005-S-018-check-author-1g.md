## Check author, S-018 part 1, brief 1g: plain titles and outcomes (T11)

**1. What was done.** Part 1's AC1 test no longer requires "not recorded" for `plain_title` and `outcome` in every case. A correct build can now pass both AC1 and part 2's checks.
- Commit **c2a401d2** on build/check-author/S-018 (/home/user/wt-check-S018).
- Author `check-author <check-author@agents.invalid>`.
- Trailer: `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1g`, `Spec: S-018`, `Outcome:`.
- Nothing was pushed or merged. I touched no d2-/d3- file and opened nothing in docs/handover/**.

**2. The change.**
- **The test** is now at tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs:78. It was :37; the helpers above it moved it down.
  - A commit event whose commit carries both an `Agent-Session:` trailer and an `Outcome:` line must have:
    - `plain_title`: the message's first line, the subject as written.
    - `outcome`: the sentence on the `Outcome:` line.
  - Every other event must have "not recorded" in both fields.
  - The test also fails if no case yields a commit event holding this record.
- **One point beyond the brief's wording, for the Critic to judge.** AGENTS.md §4 defines two other forms, and the test does not forbid them:
  - A pull request: its title as the plain title, and a sentence of its body as the outcome.
  - A verdict file: its `Outcome:` line after the `Verdict:` line as the outcome.
  - The test does not require these either. A value that matches neither record still fails as a guess.
  - I did this so that a correct build reading those forms is not failed again, which is the kind of conflict this brief fixes.
- **Cases:** 20 cases now expect these values on their commit events.

  | Commit | Cases |
  |---|---|
  | 790ebc0e | S018-J1-check |
  | 5b65a23c | S018-J1-not-kept, S018-J1-not-kept-unnamed, the 12 J2 run cases, S018-J2-status-success |
  | ff5b590d | S018-J1-who-decided-b, -b-after, -b-no-uptake |
  | aeb4cfef, e99ccb10 | S018-J1-who-decided-b-empty-after |

- **README:**
  - Open point 17 is new and states the reading:
    - A commit with both an `Agent-Session:` trailer and an `Outcome:` line counts as the T11 record.
    - It counts from the commit that carries them, whatever its date.
    - An agent commit without an `Outcome:` line holds no T11 record.
  - Open point 9 now points to open point 17.
  - The test line numbers in the criterion table and open points 13 and 16 are updated; they had shifted.
- **Nothing else changed.** No other test was edited.

**3. Results.**
- **The two fakes the brief asked for** (scratch fakeroot2):
  - A build that leaves `plain_title` and `outcome` "not recorded" on these commits passes the old test and fails the new one.
  - A correct build (the oracle) fails the old test, e.g. `commit/3: plain_title "P-005: the Chief of Staff's session end line", outcome "The session is closed on record."`, and passes the new one.
- **Other breaks**, run in fakeroot:
  - Fail as they should: a commit given its subject but no outcome; a guessed title on every event; T11 values copied onto check events.
  - Passes as it should: a pull request's title as its plain title.
- **Oracle, unbroken:** 107 pass, 0 fail, 1 skipped.
- **Real worktree:** 108 tests: 17 pass, 90 fail, 1 skipped. All 90 failures are "does not exist yet" (87 for the adapter, 3 for the E2 result).
- **Joins check:** the same 12 joins are missing as before.
- **Privacy:** no personal e-mail address is in the cases.

**4. Open questions for the Chief of Staff.**
- Is the reading in open point 17 the right one, especially "from when": every commit carrying the form, including ones before d4b8f1bd?
- Should AC1 require, rather than just allow, the pull-request and verdict-file forms from AGENTS.md §4? That depends on what part 2 expects for those two kinds.

**5. Not done.**
- I did not compare against part 2's tests; I did not open them.
- I re-ran the full break set only for the new T11 breaks, the plain oracle and guess-title.

**6. Files.**
- In /home/user/wt-check-S018/tests/acceptance/S-018/: s018-ac1-8-event-record.test.mjs and README.md.
- In /home/user/wt-check-S018/tests/acceptance/S-018/cases/: the 20 case files listed in section 2.
- Scratch only, never committed: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakes/oracle-adapter.mjs, which has the new breaks t11-ignored, t11-no-outcome, t11-on-checks and pr-title.
