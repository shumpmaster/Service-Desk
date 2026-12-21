# P-005: the Builder's round 2 return on M7's second piece, verbatim

*Recorded by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ). The Builder was sent back with the Reviewer's round 1 FAIL (reviews/S-020-pieces/_reviewer-reader-b-round1.md) on 7 December 2026; new tip 671bfa5f on build/builder/S-020-reader-2 (pushed as a backup). Its return follows unchanged.*

## What this means for you
Round 2 of piece B is done, and nothing failed or was skipped. Many changes reach the main branch through a GitHub merge made under your login. The spec drafted and frozen, library and experiment events no longer name you as the person who acted on those. They now show who the merge's own records name, which is often "not recorded". The merge itself folds into that event instead of showing as a separate line. An event whose file has no heading of its own now reads "not recorded" rather than borrowing the card's name. The piece-A fallback titles you asked about were already gone. Spec-based summary rounds stay off, and the freezing-commit rule is unchanged, as you directed. Nothing is pushed or merged, and nothing here is irreversible.

The new tip is **671bfa5f** on `build/builder/S-020-reader-2`, worktree /tmp/claude-0/s/879961061283/scratchpad/wt-builder2. It is one commit on top of 2eda3bab, six commits on 62549637 in total.

## 1. Changed (by file)
- **src/lib/recordevents.js**, in `tableRuleXEvents`:
  - **New `actedBy(c)`:**
    - A plain commit keeps the commit-line values.
    - A merge (two parents, or a pull request's `merge_commit_sha`) takes its values exactly as events.js:214-240 does:
      - `Merged-By:` → that role, with `writerOfRole`.
      - Otherwise an agent author with `Agent-Session:` → the agent, marked reconstructed and supported by the commit URL.
      - Otherwise `who` is `not recorded` and `writer` is `GitHub`.
    - Times follow the merge line: `occurred_at` is the pull request's `merged_at` or else the author date, and `recorded_at` is the committer date. Session comes from the trailer.
  - **Title:** `title` is now `firstHeading(file) || NR`, no longer the row's name, which already sits in `kind_name`.
  - **Research titles:** the fallbacks to row names now cite the table, :144 at specs/S-020.md:630 and :145 at :631, and source checks cite :146 at :632 and :147 at :633.
- **src/lib/eventreader.js:** `rollCommitsIntoRowX` now rolls both `commit` and `merge` events into the (x) event (:581).
- **src/public/lib/** copies are byte-identical.
- **tests/desk/s020-reader-piece-b.test.mjs:** two new tests.
  - An owner merge with no trailer at the tip of main, over a definer's commit that adds a spec:
    - there is exactly one (x) event;
    - its source is the merge;
    - its `who` is not `shumpmaster` (it is `not recorded`, `writer` `GitHub`), the same as the merge event;
    - the merge event's `rolls_into` is the (x) event.
  - A merge with `Merged-By: orchestrator`:
    - `who` is `orchestrator` and `writer` is `the Orchestrator`;
    - a library file with no heading gets the title `not recorded`.

## 2. Why
- **Reviewer finding 1 (blocking):** "Who acted" (specs/S-020.md:684) and :581's "the commit's own event rolls into it".
- **Design reviewer finding 6:** AC1 (:425) and J1 `title` (:552).
- **Coordinator's points 2 and 3.**

## 3. Verified
- **Locked suite before**, at 2eda3bab, `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/`: `# tests 512 # pass 178 # fail 255 # skipped 79`.
- **Locked suite after**, at 671bfa5f: `# tests 512 # pass 178 # fail 255 # cancelled 0 # skipped 79`.
- **Comparing passing test names** with `comm`: none passed before and fails now, and there are no new passes. `J1 S018-J1-experiment-checks-and-x` and `J1 S018-J1-summary-rounds` still pass.
- **Desk suite**, `npm --prefix src test`: `# tests 1651 # pass 1651 # fail 0`.
- **Build**, `npm --prefix src run build`: `build: PASS (3 connected projects; 48 page modules in step)`.
- **Copies:** `cmp` reports eventreader.js and recordevents.js identical. The other four changed files were not touched in this round and were identical at 2eda3bab.
- **Surface guard**, `python3 governance/checks/surface_guard.py diff --range 62549637..build/builder/S-020-reader-2 --branch build/builder/S-020-reader-2`: `OK: 6 commit(s) in 62549637..build/builder/S-020-reader-2 checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`git status`:** clean.
- **Commit 671bfa5f:** author and committer are both `builder <builder@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020` and `Outcome:`. No model names.
- **Line counts from 62549637 to 671bfa5f:** src/lib +443 −63, tests +260. This round alone: src/lib +30 −8, tests +39.

## 4. Undone
- **The fallback titles from piece A's finding 5** (`${l.role} at work`, `Review of pull request #…`, `… plan review`, `'A source check'`) are no longer in src/lib. They were removed in a46777e6, piece A's round-1 fix. Here is how each remaining title in recordevents.js stands:
  - **Kept**, because the table names that title for the row:
    - "A step stalls" (:136, specs/S-020.md:622);
    - the dispatch-log rows' titles (:114/:115, :118/:119, :124/:125, :128);
    - research "A research question is filed" and "A research memo comes back", used only when the file has no heading (:144 at :630, :145 at :631);
    - "A source check passes" and "A source check fails" (:146 at :632, :147 at :633).
  - **Kept as the record's own word:** `usage-limit`, which is the log line's own text that the card map names for row :142 (:628; J1 (viii)(d)).
  - **Changed** because it was made up: the (x) events' fallback to the row's name is now `not recorded`.
  - No locked test that passed before fails.
- **Heading taken "as of the event's own commit":** the read contract hands in each file only as main has it (tests/acceptance/S-018/README.md:31), so no other version is available to read. The title is the heading from main's copy. That copy is the file as it stood at the event's commit exactly when that commit is the file's last change. This is noted in a code comment, and there is no other code path.
- **Left as you directed:** S1 is still off (`S1_UNMATCHED_EVENTS = false`), and the freezing-commit rule is unchanged.

## 5. Needed outside my surface
- **Check author: S018-J1-project-rounds.** The case hands in specs/S-023 without the reviews/S-023/ rounds that its plan-review lines name. Either add those files or change the count in its expect entry 4. S1 can't be turned on until then.
- **Check author: the gap check in d2-ac47-numbers.test.mjs:161-162** ("1, 2, 3 … without gaps" at the project level). With the fixed phase numbers the owner ruled, a project that has no events in some phase leaves a gap. For example, with no Discovery events the top level reads 2, 3, 5. The `view` kind has to draw all four phase rows, or the check has to change. My earlier return gave :157-158 for this check; the right lines are :161-162. It also gave src/lib as +420 −90 for round 1; the right figure is +420 −62.

## 6. Open questions
1. **Source of a reconstructed summary round.** It is a GitHub link to the line, with `<path>:<n>@<sha>` in `supported_by`. The Reviewer accepted this. It is unchanged.
2. **specs/S-015.md:36 on item/P-005**, "Round 2 (reviews/S-015/plan.md): PASS". By (xi), plan.md's heading gives round 1, so round 2 is unmatched and missing from :577's class. The Definer should settle this before S1 is turned on.
3. **The freezing commit (:120).**
   - **Unsure cases:** when the commit can't be told, the reader still makes no event, as the Reviewer advised.
   - **Model-Lab specs/S-001.md (Reviewer finding 5):** line 3's `frozen_at: f4298cdf…` names a commit on a side branch, not on the first-parent line, and that commit's copy of the spec still says `status: draft`. The freeze reached main through merge 1fd75e1. `frozenBy` matches the sha only against first-parent commits, so it makes no "frozen" event, although the census (ML-F39) lists :120 for S-001. Should a `frozen_at` sha that is off the main line map to the main-line merge that brought it in?
   - **The day rule:** it could also pick a later edit made the same day. It compares UTC days against a day written in an unknown zone.
4. **For the Definer:** does :581's "as J1's commit line gives them" give way to "Who acted" (:684) when the main-line commit is a merge? I built it that way, as the coordinator and the Reviewer read it.
5. **Rolled-up events placed by their host's milestone.** The Reviewer found this within AC47. Only one level of `rolls_into` is followed.

Files:
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/recordevents.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/eventreader.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/tests/desk/s020-reader-piece-b.test.mjs
- TAP output: /tmp/claude-0/s/879961061283/scratchpad/before2.tap, /tmp/claude-0/s/879961061283/scratchpad/after2.tap, /tmp/claude-0/s/879961061283/scratchpad/desk2.tap
