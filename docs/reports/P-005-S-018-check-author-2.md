# The Check author's return on S-018's locked checks, part 2, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. Brief: docs/briefs/P-005-S-018-check-author.md, part 2. Commit e9917535 on build/check-author/S-018-d2 (local). The return follows unchanged.*

## Part 2 of S-018's locked checks (the timeline, D2; M7): done, committed, not pushed or merged

Every criterion and join in part 2 now has a locked check: AC9 to AC17, AC47 to AC56, and J3, J7, J13, J14, J15 and J17.

- **Where it is:** one commit, e9917535, on build/check-author/S-018-d2 in /home/user/wt-check-S018-d2. It is authored as `check-author <check-author@agents.invalid>`, with the brief's trailers (`Agent-Session: session_01QBwHGLvA3CDc4eWNRUY8GQ/check-author-S018-2`, `Spec: S-018`, `Outcome:`).
- **What fails now:** without the build, `node --test tests/acceptance/S-018/` fails only with "does not exist yet" messages. No check crashes.
- **Not checkable yet:**
  - One test is skipped: J17's "a batch record present" and "present but unreadable". The spec forbids assuming a batch's field names before the batch lands.
  - AC17 (widths, contrast, control size, font) is checked only by the review rubric, because it needs a browser.
- **Part 1's files:** I changed none. That includes `s018-lib.mjs` and the shared README.

## changed (by file)
All under /home/user/wt-check-S018-d2:
- `tests/acceptance/S-018/d2-README.md`
  - Extends part 1's adapter contract without changing it. It adds one case kind, `view`, plus two optional fields on a read case's `projects[]` entries: `read_at` (last good and failed read) and `runs_active` (the runs GitHub reports at work).
  - Also holds the criterion and join → check table, the case list, where it departs from part 1's form, and open points D2-1 to D2-11.
- `tests/acceptance/S-018/d2-lib.mjs`: shared helpers for the d2 files. These include `view()` with a form check of the result, `readOf()` (part 1's `read` kind), `deskWords`, Chicago-time helpers and address builders.
- Ten test files, all in `tests/acceptance/S-018/`:
  - `d2-j3-screens.test.mjs` (J3, AC9, AC47 rows, AC51)
  - `d2-ac47-numbers.test.mjs`
  - `d2-j7-outside-check.test.mjs`
  - `d2-j13-addresses.test.mjs` (also AC10, AC48)
  - `d2-j14-last-look.test.mjs` (AC50)
  - `d2-j15-at-work.test.mjs` (AC49)
  - `d2-j17-not-recorded.test.mjs` (AC55, AC52)
  - `d2-ac9-14-16-54-home.test.mjs`
  - `d2-ac12-13-53-56-words.test.mjs`
  - `d2-ac11-paging.test.mjs`
- `tests/acceptance/S-018/cases/d2/`: six case files copied from real records, each naming its sources. Personal e-mail addresses are redacted to `redacted@invalid` everywhere, including commit signature payloads.
  - `S018-D2-history`: the last 60 commits on Service-Desk main at ffbefc49.
  - `S018-D2-four-projects`: each project's main head commit.
  - `S018-D2-milestones`: commit c67094e4 (`Spec: S-014`), specs/S-014.md, and the owner's commit 1e177576.
  - `S018-D2-waiting`: Personal-Org-Operating-Model's questions/Q-035-approve-s042.md.
  - `S018-D2-at-work`: an open Chief of Staff session and three real runs with their status altered.
  - `S018-D2-J3-times`: event records built from reviews/89/reviewer.md and commit cb5c81dc.
- `checks/S-018/review-rubric-d2.md`: rubric lines D2-1 to D2-19, one for each part 2 criterion.

## why
The brief's Part 2. Each check cites its spec line. Each join test holds `join-test: S-018/J<n>`. The joins run real records on both sides: part 1's cases/j1 and cases/j16 files, read unchanged, plus cases/d2.

## verified
- **The suite:** `node --test tests/acceptance/S-018/` gives `# tests 185 # pass 17 # fail 166 # skipped 2`.
  - 163 failures are `does not exist yet: the S-018 adapter tests/desk/S-018/adapter.mjs is not there yet`.
  - 3 are part 1's AC46 message (E2's result file is not in this checkout).
  - Nothing else fails.
- **The joins check:** `python3 governance/checks/v3_checks.py joins --root .` no longer lists J3, J7, J13, J14, J15 or J17. It lists only part 3's J4, J5, J6, J9, J10 and J12 (`FAIL: 6 violation(s)`).
- **The surface guard:** `python3 governance/checks/surface_guard.py diff --range 0d468c5c..HEAD --branch build/check-author/S-018-d2` gives `OK: 1 commit(s) … checked`.
- **The fakes:** I wrote a fake adapter in scratch (…/scratchpad/d2/fakes/adapter.mjs, not committed). Unbroken, it passes all 101 runnable d2 tests (1 skipped). Each deliberate break fails the check it targets (full output in …/scratchpad/d2/fake-runs.txt):
  - `row-writer`: `not ok 72 - J3: on a project's page each event's row draws only its record's fields…`, plus all 23 J3 cases built on part 1's records.
  - `order`: J3 rows 72 to 96, and `not ok 1 - AC11…`.
  - `numbers-by-input-order`: `not ok 34/35/36 - AC47: the same records always give the same numbers…`
  - `no-stopped-banner`: `not ok 98 - J7 stopped: every page shows "Stopped since <time>…"`
  - `notfound-silent`: `not ok 51/52/53 - J13 awkward…`
  - `count-waiting`: `not ok 59 - J14: an event whose time is "not recorded" is never counted as new`
  - `no-runs`: `not ok 60 - J15: each run GitHub reports as queued, in progress or waiting…`
  - `plain-title-example`: `not ok 66 - J17, AC55 (plain titles and outcomes, T11)…`
  - `nothing-on-failed`: `not ok 39 - AC14 … "Checking <project>…"`, `not ok 41 - AC16…`
  - `orchestrator-name`: `not ok 6 - AC53: no place calls a role … by another name…`
  - `search`: `not ok 9 - AC56: … none has a search control`
  - `all-at-once`: `not ok 1 - AC11: opening a project with 60 events does not draw them all at once`

## undone
- J17's "present" and "unreadable" test (open point D2-1). It is to be written when a batch's records land.
- AC53's comparison against J4's own `kind` and `name` (D2-7). J4 is part 3's join; part 2 only compares the names drawn across places.
- J15's "a run waiting for the owner's deploy review is also a J4 `deploy` entry" (part 3's J4).
- Covered only by the rubric: AC17, AC50's bell-sheet layout, and AC52's summary line taken from a status file.

## needed outside my surface
- Nothing. I did not touch the shared files (`s018-lib.mjs`, README.md); everything shared is in d2- files.
- The Builder must give the adapter the `view` kind that d2-README.md fixes.

## open questions
Spec gaps, also listed in d2-README as D2-1 to D2-11:
1. **D2-1:** J17 and AC55 ask for test records with each new operating-model record "present" and "present but unreadable". The same line forbids assuming those records' field names until they are in force. So half of each test is impossible to write now.
2. **D2-8:** AC53 conflicts with AC55. AC55 has the desk show a record's own subject as its title. Real subjects say "plan review", "Definer" and "orchestrator", which AC53 forbids. The checks read AC53 as binding only the desk's own words.
3. **D2-10:** J1 gives a session start event a `project`, but AC51 keeps a session out of every project's list unless its commits touch that project's piece of work. The J3 check therefore allows session items to be absent.
4. **D2-2, D2-5, D2-6, D2-9:**
   - J13's `<repo>` is not defined; the checks use J1's `project` value, percent-encoded. No id is defined for the about and sessions sheets.
   - J14's roll-up count is read one way (a new rolled-up event counts its step once).
   - AC16 leaves "Can't read since <time>" ambiguous; the check accepts the last good read or the failed one.
   - AC11 gives no page size; the check holds only that 60 events are not all drawn on opening.
5. **D2-3, D2-4:**
   - No outside check exists, so the J7 object carries a real time (the alert route's last run) but is otherwise J7's own form.
   - No run was at work when read, so three real runs were given at-work statuses and marked `altered`.

## Criterion / join → check

| Criterion or join | Check (file:line) or rubric line |
|---|---|
| AC9 | d2-ac9-14-16-54-home.test.mjs:22; d2-j3-screens.test.mjs:97, :102; D2-1 |
| AC10 | d2-j13-addresses.test.mjs:63; D2-2 |
| AC11 | d2-ac11-paging.test.mjs:21, :33; D2-3 |
| AC12 | d2-ac12-13-53-56-words.test.mjs:13; D2-4 |
| AC13 | d2-ac12-13-53-56-words.test.mjs:27, :43; d2-j17-not-recorded.test.mjs:52; D2-5 |
| AC14 | d2-ac9-14-16-54-home.test.mjs:27, :35, :47; D2-6 |
| AC15 | d2-j7-outside-check.test.mjs:23, :40, :53, :62; D2-7 |
| AC16 | d2-ac9-14-16-54-home.test.mjs:60; d2-j15-at-work.test.mjs:69; D2-8 |
| AC17 | rubric D2-9 only |
| AC47 | d2-ac47-numbers.test.mjs:17, :31, :50, :70; d2-j3-screens.test.mjs:97; D2-10 |
| AC48 | d2-j13-addresses.test.mjs:38, :63, :72, :78, :89; D2-11 |
| AC49 | d2-j15-at-work.test.mjs:17, :35, :53; D2-12 |
| AC50 | d2-j14-last-look.test.mjs:33, :54, :65, :77; D2-13 |
| AC51 | d2-j3-screens.test.mjs:130; d2-j17-not-recorded.test.mjs:41; D2-14 |
| AC52 | d2-j17-not-recorded.test.mjs:31; d2-ac9-14-16-54-home.test.mjs:60; D2-15 |
| AC53 | d2-ac12-13-53-56-words.test.mjs:63, :76, :92; D2-16 |
| AC54 | d2-ac9-14-16-54-home.test.mjs:35, :77, :88; D2-17 |
| AC55 | d2-j17-not-recorded.test.mjs:16, :31, :41, :52, :63, :68 (skipped); D2-18 |
| AC56 | d2-ac12-13-53-56-words.test.mjs:124; D2-19 |
| J3 | d2-j3-screens.test.mjs:97, :102, :105 |
| J7 | d2-j7-outside-check.test.mjs:23, :40, :53, :62 |
| J13 | d2-j13-addresses.test.mjs:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98 |
| J14 | d2-j14-last-look.test.mjs:33, :54, :65, :77, :86 |
| J15 | d2-j15-at-work.test.mjs:17, :35, :44, :53, :69, :78 |
| J17 | d2-j17-not-recorded.test.mjs:16, :31, :41, :52, :63, :68 (skipped) |
