After the fake was made consistent, `short-project-ok` still fails 8 d2 tests, and all 8 are check faults: each takes a project name from the case file (`shumpmaster/Service-Desk`) instead of from what the desk returns. None is a fake fault left over. The checks are not changed and nothing was committed (HEAD stays 173328f2).

**Fake changes (scratch only):** when BREAK is `short-project-ok` or `short-project-nr`, the fake now shortens every project to its repository name. This covers `projects`, `next_reads`, `events` handed in, and the projects of J4's oracle entries (`SHP`). With every project internally short, the events, pages, addresses, sheets, the bell, `waiting` and J4's `waiting-list` output all carry the short name. An address `#/p/<repo>` is resolved by repository name.

**Re-runs on the d2 suite:**
- `short-project-ok`: 8 fail (it failed 16 before the J4-oracle fix and 10 in your summary).
- `short-project-nr`: 9 fail. These are the same 8 plus the T11 test (j17:80), so the T11 check catches a short-name desk that shows "not recorded" everywhere.
- With the earlier, partly short fake, the T11 test alone passed under `short-project-ok` on part 1's a637c34e cases.

**Each remaining failure (all check faults):**
1. **Test 48, AC16** (d2-ac9-14-16-54-home.test.mjs:115-117). It takes `bad` from J4's `project`, which is short, then sets `read_at` where the case's `p.project === bad`. With the full name in the case, no project gets the failed read, so `as_of` is null.
2. **Test 62, J13** (d2-j13-addresses.test.mjs:136-138). It builds `#/p/<case project>/s/about/<case project>` and the milestone sheets from `levels.projects[0].project`. A short-name desk does not find "shumpmaster/Service-Desk", and the test also expects `project: lp` in full.
3. **Test 63, J13 awkward** (d2-j13-addresses.test.mjs:154 onward). `project = data.projects[0].project` is used to build the question sheet's address.
4. **Test 68, J14** (d2-j14-last-look.test.mjs:89-91). The test reads `bell.counts[p]` with `p` taken from the case file's `c.events[0].project`, not from the desk's own key, so the count reads back undefined.
5. **Test 75, J15 awkward** (d2-j15-at-work.test.mjs:106). It filters J4 with `e.project === p.project` against the case's full name, so it finds no deploy entry.
6. **Test 77, J17 no-plan test** (d2-j17-not-recorded.test.mjs:164 onward). It builds addresses, and checks the `project name` it compares, from `four.projects`' full names. This is the spot part 1's Critic flagged as "context" under C1-V.
7. **Test 78, J17 plans test** (d2-j17-not-recorded.test.mjs:219 onward). `project = levels.projects[0].project` is used for the milestone, sprint and page addresses.
8. **Test 111, J3 awkward** (d2-j3-screens.test.mjs:108). It builds `projectAddress(data.projects[0].project)`.

**Fix, when you rule:** the class fix is the same in all eight. Take the project from the reader's own events (`readOf(data)[0].project`, or J4's `project`), or compare by repository name, as d2-README D2-2 already says the checks should ("build every address from the events the reader gives"). It also needs the Chief of Staff's ruling on whether the contract fixes `project` as `<owner>/<repo>`; if it does, these are not faults.

The fake is `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/fakes/adapter2.mjs`. The run logs are `sp-short-project-ok.txt` and `sp-short-project-nr.txt` in `/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/d2/`.
