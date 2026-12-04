## Check author, S-018 part 1, brief 1h: C1-R and C1-T under the owner's T11 ruling

**1. What was done.** AC1's check now requires all three T11 forms the owner ruled; before, it only allowed the pull-request and verdict-file forms. A build that leaves a recorded plain title or outcome out, or makes one up, now fails it.
- Commit **a637c34e** on build/check-author/S-018 (/home/user/wt-check-S018).
- Author `check-author <check-author@agents.invalid>`.
- Trailer: `Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-1h`, `Spec: S-018`, `Outcome:`.
- Nothing was pushed or merged. I touched no d2-/d3- file and opened nothing in docs/handover/**.

**2. Each fix by file:line** (paths under /home/user/wt-check-S018/tests/acceptance/S-018/).
- **C1-R, the test.** s018-ac1-8-event-record.test.mjs:37-106 holds the reading, and the test is at :108.

  | Record | Required |
  |---|---|
  | A commit whose last paragraph carries both `Agent-Session:` and `Outcome:` | `plain_title` its subject, `outcome` its `Outcome:` sentence |
  | A pull request whose body has its own `## Purpose` section | `plain_title` its title, `outcome` one sentence of its "What this means for you" paragraph; each case pins the exact sentence |
  | A verdict file whose line after `Verdict:` is `Outcome: …` | `outcome` that sentence, `plain_title` "not recorded" |
  | Anything else | both "not recorded" |

  - **From when** (the Chief of Staff's settling): a record counts only if it was made at or after 2026-12-01T02:20:43Z in Service-Desk. That is when ledger entry L-0062 was written (commit 6fa6c955, in pull request #490), which d4b8f1bd later brought to main.
    - "Made" means a commit's committer time, a pull request's `created_at`, or a verdict file's adding-commit time.
    - No other project has taken the form, so the test expects "not recorded" for records there.
  - A commit is found by a sha of 7 or more characters in the event's `source` or `id`.
  - The test also fails if no case yields an event of each of the three forms.
- **Why the moment is L-0062's writing, not d4b8f1bd.** reviews/490/reviewer.md was added by ff94249b at 02:31 UTC. That is before d4b8f1bd merged at 03:11, but after L-0062 was written. Reading "after the desk took it" as after d4b8f1bd would leave the verdict file the brief asks for as "not recorded". The Critic should judge this reading.
- **C1-R, the cases:**
  - cases/j1/S018-J1-merge-none.json: #497's pull request event expects its title word for word and the outcome "The merge brings this session's records of the timeline spec's last two reviews, the freeze question with your three answers word for word, how the spec was frozen, and the handoff with the next session's start prompt."
  - cases/j1/S018-J1-review-pr.json:
    - Gains reviews/490/reviewer.md copied from Service-Desk's main, with its adding commit ff94249b.
    - Its review event expects state passed, `plain_title` "not recorded", and `outcome` line 2's sentence.
    - ff94249b's commit event expects its subject and its `Outcome:` sentence. It carries the form and was made after L-0062 was written.
  - Pull requests without `## Purpose` expect both fields "not recorded":
    - #407 in S018-J1-merge-chief-of-staff.json
    - #483 in S018-J1-merge-orchestrator.json and S018-J1-pull-agent.json
    - #44 in S018-J1-pull-owner-head.json
  - README open point 17 is rewritten to state the ruling, the settlings and every case. The test table's line numbers are updated.
- **C1-T:** the `Outcome:` and `Agent-Session:` lines are now read from the commit message's last paragraph only (`lastParagraph` and `t11OfCommit`, s018-ac1-8-event-record.test.mjs:55-68).

**3. Results.**
- **Fakes the brief asked for** (oracle in scratch fakeroot):
  - Correct build (unbroken oracle): 107 pass, 0 fail, 1 skipped.
  - "not recorded" for #497 (`pr-nr`): fails AC1 and J1 merge-none.
  - Pull-request title on #44, #407 and #483, which have no `## Purpose` (`pr-title-old`): fails AC1, the four PR cases and AC2.
  - The skipped-failure sentence ("One check fails on this pull request, …") given as #497's outcome (`pr-failure-sentence`): fails J1 merge-none.
- **Further fakes:**
  - Verdict outcome left "not recorded" (`verdict-nr`): fails AC1 and review-pr.
  - The verdict file given a plain title (`verdict-title`): fails AC1 and review-pr.
  - The 1g T11 breaks still fail: t11-ignored, t11-no-outcome, t11-on-checks and guess-title.
- **C1-T fake** (scratch fakeroot2): 790ebc0e's `Outcome:` line is moved out of the last paragraph, and the build gives "not recorded". The 1g test fails it; the 1h test passes it.
- **Real worktree:** 108 tests: 17 pass, 90 fail, 1 skipped. All 90 failures are "does not exist yet" (87 for the adapter, 3 for the E2 result).
- **Joins check:** the same 12 joins are missing.
- **Privacy:** no personal e-mail address is in the cases.

**4. Open questions for the Chief of Staff.**
- Is L-0062's writing time (6fa6c955, 02:20:43Z) the right "took it" moment? It is the only moment under which reviews/490's outcome counts.
- C1-S: should J1's commit `id` carry the full sha? Part 1 matches by prefix; part 2 needs the full sha.
- C1-U: does an agent commit with no `Outcome:` line have its subject as its plain title? Here it reads "not recorded".
- Part 2's J17 `outcomes()` must give the same values, including #497's and reviews/490's, or no build can pass both parts.
- Still open from earlier rounds: open points 4, 5, 6, 11 and 15.

**5. Not done.**
- I did not touch or open part 2's tests.
- The generic test holds a pull request's outcome to one sentence of its paragraph. Which sentence follows "anything that failed or was skipped" is pinned only by each case's expectation.

**6. Files.**
- In /home/user/wt-check-S018/tests/acceptance/S-018/: s018-ac1-8-event-record.test.mjs and README.md.
- In /home/user/wt-check-S018/tests/acceptance/S-018/cases/j1/: S018-J1-merge-none.json, S018-J1-review-pr.json, S018-J1-merge-chief-of-staff.json, S018-J1-merge-orchestrator.json, S018-J1-pull-agent.json, S018-J1-pull-owner-head.json.
- Scratch only, never committed: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/gen/cases_part1h.py and /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/fakes/oracle-adapter.mjs (new breaks pr-nr, pr-title-old, pr-failure-sentence, verdict-nr, verdict-title).
