## Outcome
Every blocking finding from both round 1 reviews is fixed, and the branch is pushed. The tip is **28d99334** on build/builder/S-020-home, which adds three commits on top of 7b1e21ce:
- df180409: the reload helper fix
- b8565727: the home and J4 fixes
- 28d99334: the gate due time

Home now behaves like this:
- It keeps a project's waiting steps when that project's read fails, and marks them "as last read".
- A project that read but could not be drawn says "Can't show this project". It never counts as quiet, never makes home calm, and never sets "nothing waiting".
- "Can't read since" uses the time the reads began to fail.
- The Late banner also shows when nothing has been read since the desk opened.

Every J4 field now comes from a record in the read, or reads "not recorded".

The cost: under ruling 3, 22 locked J4 tests that passed in round 1 fail again, nearly all on fields that are now "not recorded". Most fail the checks' "RFC 3339" form test; four fail on an expected value (Open questions 1 and 2). None of them passed at b92d9822, so there are still no regressions.

**Locked suite, whole tree** (`S018_CLONES=/home/user node --test tests/acceptance/`):

| Run | Tests | Pass | Fail | Skipped |
|---|---|---|---|---|
| b92d9822 (the Reviewer's base run) | 700 | 303 | 395 | 2 |
| Round 1 head | 700 | 338 | 354 | 8 |
| Now | 700 | 322 | 376 | 2 |

- Compared by test name with the base: **no test that passed at b92d9822 fails now**, and 12 tests now pass that did not.
- "S-009 line 23 locked check" passes again.

**Other checks:**
- Desk suite (`npm --prefix src test`): 1695 tests, 1695 pass, 0 fail.
- Build (`npm --prefix src run build`): "build: PASS (3 connected projects; 53 page modules in step)".
- `cmp` of all 53 src/public/lib copies against src/lib: all identical.
- surface_guard on b92d9822..build/builder/S-020-home: "OK: 6 commit(s) … checked".
- `git status`: clean.

Lines added since b92d9822: 1,181 lines of code (not counting the generated copies) and 543 lines of tests.

## Changes per finding

**Reviewer 1 (S-009 baseline; your ruling 1).**
- tests/desk/sandbox-helpers.mjs is restored byte for byte. Its sha256 is 7da656ac…, which matches the record.
- The reload fake moved to a new file, tests/desk/opened-helpers.mjs (`loadOpened`).
- The tests that fake a fresh open or a reload in s020-home and s020-shell now use it.

**Reviewer 2 and 8 (draw failure, swallowed throws; rulings 2 and 8).**
- `deskWorld` marks a built entry with an error or no model as `cantShow`. `homeModel` gives it the state `error`: it counts with the can't-read projects, so it is never quiet and never makes home calm.
- Home draws a block for it: "Can't show this project", then "What waits on you there: Unknown while the desk can't show it.", with Try again and Open on GitHub.
- Home's sentence says "<name> can't be shown right now, so it may hold more."
- `projectWaiting` no longer catches a `buildModel` throw.
- The new `waitingRead` returns the list plus `cantShow`. `waitingList` throws when any project can't be shown.
- view.mjs uses `waitingRead`, marks those projects, and has no catch-all.

**Reviewer 3 (no guessed fields; ruling 3).**
- Removed: the head-commit time and read-moment fallbacks, the 1970 sentinel, the "S-nnn" guess from a question's name, the raise-time fallback for notes, and changed_at copied from due_at.
- A file's commit history in the read now records which commit added it (git's `added` status).

Each due time now comes from:

| Step | Due time | When the read lacks it |
|---|---|---|
| Question | Its file's pull request `created_at`: the pull request named in the adding commit, if the read holds it | not recorded |
| Gate | The commit holding its gate case, per AC40 (commit 28d99334) | not recorded |
| Decision card | Its card entry plus 24 hours; or, when the notes have a word, the notes' adding commit, but only if no later commit touched the notes | not recorded |
| Hold, merge and portfolio cards | The commit holding the card file | not recorded |
| Missing card | The status file's adding commit, only if no later commit touched it | not recorded |

Other fields:
- **changed_at:** the newest commit touching the entry's own files (and a decision card's notes), and never earlier than due_at. It is "not recorded" when the read has no history for one of those files.
- **Pull request changed_at:** from its `ready_for_review` and `convert_to_draft` events.
- **Pull request holds_up:** from the `Spec:` trailer in its body or its commits.
- **Portfolio card name:** "not recorded" when the file name is not in S-009's form.
- **Hold cards:** if the read lacks any hold card's adding commit, no newest is chosen. The model's own rule then flags each hold card.
- **Page entries:** they now get the tree, and they read milestones from the spec records the page has parsed. The page passes each deploy's attempt from its run list.

**Reviewer 4 (deploys; ruling 4).**
- A run is listed only when `pending_deployments` names an environment for it and the read gives the run's attempt.
- Its due time is the deployment for that commit and environment, made after the run started; otherwise "not recorded".
- S018-D3-J4-deploy-no-reviewer now passes.

**Reviewer 5 and Design 2 (ruling 5).** "Can't read since" uses the scheduler's `failure.since`, for both the projects and the portfolio. A failing read is flagged (`failing`), so the state no longer depends on comparing timestamps.

**Reviewer 6 (ruling 6).** There is no badge while what waits is unknown. The tab's screen-reader label reads "Needs you, not known yet".

**Reviewer 7 (ruling 7).** `deskStatus` measures from the desk's `openedAt` when no project has been read. The banner then reads "Late: no read has worked in the <n> minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet." These are new words, for the Design reviewer to check.

**Design 1.** `deskWorld` keeps each project's entries from its last good read, per desk, and uses them when the read fails or the draw fails. The rows carry "As last read, at …", and the badge keeps its count.

**Design 3 (PhaseSeries bar).** `.tl-ps .bar` now resets style.css's `.bar` (no background, `height: auto`, `min-width: 0`).

**Design 4.**
- (a) The tab badge is the ink disc: `--ink-dot` with `--ink-button-text` and a 2px `--surface` ring, placed top 3 / right 9, and right 17 on the current tab.
- (b) The strip's wait label follows v56's rule: centred only when it clears both axis words, otherwise ending 30 before now. A strip that carries a wait now has `role=img` and the label "From <date> to now; waiting X since <time>".
- (c) The axis words are 600 11px in text-2.

**Design 5.**
- `.tl-wait` uses text-2.
- `.tl-ktag` uses text-2-on-field.
- The whole head row of the can't-read block is now one link, at least 44px high.

**Design 6.** The quiet line has no period.

**Tests.** tests/desk/s020-home.test.mjs now has 26 tests. They include each item above and the case expectations the read cannot meet, which must each read exactly "not recorded".

## Open questions
1. **A locked check conflicts with the no-period ruling.**
   - s020-d2-ac9-14-16-54-home.test.mjs:53 (and the S-019 copy) reads the quiet line with `/Nothing waits on you in ([^\n.]*)/` after `flat()` has collapsed newlines.
   - Without a period, the capture runs on into the "Checking portfolio…" line that v56 draws under it.
   - So "AC14: … shows Checking <project>…" passed in round 1 and fails now. It did not pass at b92d9822, so it is not a regression.
   - I followed the design ruling and did not change the drawing order to suit the check. The check needs a fix; this is for the Check author or Critic.
2. **Cases whose expected values are not in their own read.** These now read "not recorded":
   - S018-D3-J4-sd-2026-11-12-failure: notes commits 8b6f2cdf and 2e68a77e are not in its commits.
   - sd-2026-11-13: M4 for question:P-003-S-009-pre-freeze, which no record of the question names.
   - S020-J4-sd-missing-card: status:P-004's 2a09981a. The status file is modified there, not added, so the read cannot show that commit first showed it waiting.
   - The checks' form test (tests/acceptance/S-020/d3-lib.mjs:117-118, "RFC 3339") cannot accept "not recorded", which AC1 requires. That is why the J4 tests fail.
   - Should the cases carry the missing commits, pull requests and deployments, or should the form test accept "not recorded"?
3. **Fields left "not recorded" on the live page** (by ruling 3, nothing extra is fetched in this piece):
   - questions' due time and changed_at, because the page reads no pull request for the adding commit;
   - gates' due time, because it reads no gate-case history;
   - deploys' due time and changed_at, because it reads no deployments;
   - missing cards' due time, and the due time of a single hold card or merge card when the page has no history for it;
   - the changed_at of any entry whose file the page has no history for;
   - pull requests' changed_at, because it reads no pull-request events;
   - holds_up from spec milestones only where the page has parsed spec records, which happens in the MD sandbox's reads.
4. A deploy whose attempt the read does not give: on the page its id reads `deploy:<id>/not recorded`, so the step stays visible. On the J1 read path such a run is not listed. Is that acceptable?
5. New words for the Design reviewer: the Late banner with no read since the desk opened; the "Can't show this project" block and its sentence; the "Needs you, not known yet" label.
6. Shared-file budget: src/public/timeline.js has now had three changes in this piece (the limit), so a round 3 change there would need your approval.
