# P-005: the Builder's return on M7's second piece, the reader finished (brief docs/briefs/P-005-S-020-builder-reader-2.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ). The Builder ran 2026-12-07 from 00:58 UTC for about 23 minutes, on build/builder/S-020-reader-2 from item/P-005 62549637, tip 2eda3bab (pushed as a backup). Its return follows unchanged.*

## What this means for you
All five items in the brief are built and committed, with one held back. The rule that turns a spec's own list of plan-review rounds into events is coded, but it does not create events yet. One locked test hands the reader a spec without the review files that its round list points to. If I turned the rule on, that test would see 14 extra events, and it passed before this piece. That test's case file needs a decision from the Check author. Everything else is in. Phases now keep fixed numbers in every project: Discovery 1, Design 2, Build 3, Launch 4. Events that belong to no milestone come after them as 5, 6 and so on. Spec drafts and freezes, library entries and experiment registrations now show as events. So do review rounds that a recorder only mentions in a line of another file, each marked as reconstructed. Nothing here is irreversible, and nothing was pushed or merged.

Branch `build/builder/S-020-reader-2` in /tmp/claude-0/s/879961061283/scratchpad/wt-builder2. Tip is **2eda3bab**, five commits on 62549637. Every commit is authored and committed by `builder <builder@agents.invalid>`. Each message ends with the trailers `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020` and `Outcome:`. No model names.
Lines added: code in src/lib is +420 −90, with the same again in the src/public/lib copies, and build.mjs +1 −1. Tests are +221 in a new file.

## 1. Changed (by file)
- **src/lib/eventnumbers.js** (7c82283e), brief item 4:
  - Each phase keeps its fixed number: `PHASES.indexOf(phase)+1`.
  - Unplaced events are numbered `5, 6 …` by `byTime`.
  - An event with `rolls_into` is placed by its host's record, so it is numbered inside the host's row. This was added so a rolled-up commit or cold reading is not numbered outside its host.
- **src/lib/sessionevents.js** (71a58cdb), brief item 5: the J16 `doing` field reads `not recorded` when the string is blank.
- **src/lib/recordevents.js** (2c7a5cf3), brief items 1 and 5:
  - `dayOf` now takes the UTC day of the instant.
  - New `tableRuleXEvents`, which makes `other` events for:
    - :116 "A spec is drafted";
    - :120 "A spec is frozen";
    - :148 "A fact is filed in the library", with `rolls_into` null;
    - :151 "An experiment is registered", for registrations told by the (iii) id test.
  - Each of those events takes `who`, `writer`, times and session from the commit, as the commit line gives them. `source` is `<path>@<commit>`, `links` are the file and the commit, and state is `unknown`.
  - Main-line commits are the first-parent line where the read reaches main, else the read's `commits`.
  - `frozenBy` picks the freezing commit like this:
    - if `frozen_at` names a sha, that commit;
    - if `frozen_at` is a day, the last main-line change on or before that day;
    - otherwise, only when exactly one commit ever changed the spec;
    - else no event (AC1).
  - Header comment updated.
- **src/lib/eventreader.js** (2c7a5cf3): `rollCommitsIntoRowX`, so "the commit's own event rolls into it". When one commit makes several (x) events, it rolls into the first, in path order.
- **src/lib/reviewrounds.js** (6e0b4f5a), brief items 2 and 3:
  - The critic.md logic is moved unchanged into `criticCheck`. `decisions/questions/<name>-critic[-<n>].md` now goes through the same title tests, with `<name>` as its folder name.
  - It now calls `summaryRoundEvents`.
- **src/lib/summaryrounds.js** (new, 6e0b4f5a), brief item 2:
  - The round-clause parser (:570).
  - The four shapes: S1 `## Plan review` lines, S2 per-spec PR lines, S3 `Earlier rounds … were`, S4 `How it was answered:` with cold read(s).
  - `keptRounds` matching by path (:576). A matched line joins the Records of the kept round's event.
  - An unmatched round becomes a reconstructed event:
    - title from rows :117, :118, :131, :132;
    - `who` from (xviii);
    - writer and time from the adding commit;
    - piece from the spec's `design_id`;
    - `supported_by` is `<path>:<line>@<sha>`.
  - S4 makes one rolled-up :122 per line, its state from the latest told round, rolled into the answer record.
  - `S1_UNMATCHED_EVENTS = false` holds S1's unmatched rounds back (see Undone).
- **src/public/lib/** copies of all six files are byte-identical. **src/tools/build.mjs** adds `summaryrounds.js` to `PAGE_LIB`.
- **tests/desk/s020-reader-piece-b.test.mjs** (new, 2eda3bab, 13 tests):
  - fixed phases with an early unplaced event (Design stays 2, Build 3, unplaced 5 and 6);
  - an event whose milestone has no phase;
  - rolled-up placement;
  - the uptake with an offset committer time (checked: it fails on the old `slice`);
  - blank `doing`;
  - three (x) tests;
  - (xiii) among answer records;
  - round clauses;
  - S1 lines;
  - S2 and S3, including a matched kept round's Records;
  - S4.

## 2. Why
- Brief items 1 to 5.
- specs/S-020.md:581, the (x) rule, and the table rows :602, :606, :634, :637.
- :558 (xiii), :562 (xvii), :570–:576 (xx)(e).
- The owner's ruling "After the phases (Recommended)", in decisions/questions/P-005-ac47-unplaced-events.md.
- Round 3 review findings 2 and 5.

## 3. Verified
- **Locked suite before**, `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/` at 62549637: `# tests 512 # pass 176 # fail 257 # skipped 79`.
- **Locked suite after**, at 2eda3bab: `# tests 512 # pass 178 # fail 255 # cancelled 0 # skipped 79`.
- **Comparing names of passing tests** (`comm -23 before after`): no test that passed before fails now.
- **Read cases that now pass:**
  - `J1 S018-J1-experiment-checks-and-x`
  - `J1 S018-J1-summary-rounds`
- **Read cases still failing:** no J1 case fails now. Each remaining failure asks for a kind that isn't built yet:
  - mostly the `view` kind, including AC47 tests 60 and 61, and J3 on the experiment and summary cases;
  - the part-3 kinds, such as J12/AC43, J6B, J9, AC22, AC61, AC63 and AC53.
- **Desk suite**, `npm --prefix src test`: `# tests 1649 # pass 1649 # fail 0`. It was 1636 before, plus 13 new.
- **Build**, `npm --prefix src run build`: `build: PASS (3 connected projects; 48 page modules in step)`. `npm --prefix src ci` ran first.
- **Copies**: `cmp` of eventnumbers, eventreader, recordevents, reviewrounds, sessionevents and summaryrounds `.js` in src/lib against src/public/lib reports all identical.
- **Surface guard**, `python3 governance/checks/surface_guard.py diff --range 62549637..build/builder/S-020-reader-2 --branch build/builder/S-020-reader-2`: `OK: 5 commit(s) in 62549637..build/builder/S-020-reader-2 checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **`git status`**: clean.
- **(xiii) on the real records**: the 13 Service-Desk answer-record checks (origin/main; SD-F13 counted 11) and Model-Lab's 1 (ML-F06), read as answer records, make 0 events. All are test (4) or (6).
- **Summary rounds on the real records** (SD 5e79492d and 3a2f80d7, ML 32f1010, PO ee16621, portfolio 7ca0159):
  - Personal-Org-Operating-Model: 15 unmatched events, from reviews/20:4–6 (12) and reviews/1:7 (3), as the spec's class says.
  - Service-Desk: 8 cold-read events from answer records, as the class says.
  - S1 tells 84 rounds and matches 83.

## 4. Undone
- **S1's unmatched rounds make no event** (`S1_UNMATCHED_EVENTS = false`, src/lib/summaryrounds.js). Turning it on fails the previously passing locked case tests/acceptance/S-018/cases/j1/S018-J1-project-rounds.json, expect entry 4 (`piece: six-phases-v2`, `count: 1`): 15 events instead of 1.
  - The case hands in specs/S-023-six-phases.md, for its `design_id`.
  - It does not include reviews/S-023/_plan-review-s023-round{1..16}-verbatim.md, which Personal-Org-Operating-Model's ee16621 holds and which the spec's `## Plan review` lines match.
  - By (xx)(e), those 14 told rounds match nothing in that read. I stopped that part, per the brief's rule.
  - S1's matched lines still join their kept round's Records.
- **Only rows :116, :120, :148 and :151 of table rule (x) are drawn.** The other (x) rows are not in this brief: :99, :101, :121, :152–:155, :167, :174 and :187.

## 5. Needed outside my surface
- **Check author:**
  - decide S018-J1-project-rounds: add the reviews/S-023/ kept rounds, or change entry 4's count;
  - then the Orchestrator can turn S1 on by flipping one constant.
- **Check author:** a view test that would show a numbering gap. d2-ac47-numbers.test.mjs:157–158 needs each level counted 1, 2, 3 without gaps. With fixed phase numbers, a project that lacks a phase (for example no Discovery events) shows phases 2 and 3 with no 1, unless the view draws all four phase rows. The `view` kind will have to draw every phase row or meet that check another way.

## 6. Open questions
1. **Source of a reconstructed summary round.** It is the line's GitHub address, `https://github.com/<repo>/blob/<main>/<path>#L<n>`, and `<path>:<n>@<sha>` is kept in `supported_by`. With a `<path>@<sha>` source, the locked cases S018-J1-who-decided-b-after and -no-uptake fail. They expect exactly one event whose source is decisions/questions/P-005-copying-job.md, and that file's `How it was answered:` line holds cold reads. The spec does not fix this field. The Reviewer should judge whether this reading is acceptable.
2. **One unmatched S1 round the spec's class does not list.** specs/S-015.md:36 on item/P-005 3a2f80d7 says "Round 2 (reviews/S-015/plan.md): PASS". By (xi), plan.md's only round heading is "## Round 1, finding by finding", so the path match gives round 1 and round 2 matches nothing. The class in specs/S-020.md:577 lists no such unmatched round. Is plan.md's round 2 meant to match? This only matters once S1 is turned on.
3. **How the freezing commit is told for a spec** (:120). A read holds no diffs, so a `frozen_at:` like "the commit that sets this line", on a spec changed more than once, gives no "frozen" event. That is most of Personal-Org-Operating-Model's 41 specs. Should the reader take the last change to the file instead, on the ground that a frozen spec is not edited?
4. **Rolled-up events are now placed by their host's milestone** (eventnumbers.js). Before, they were placed by their own. This is a small widening of item 4. It was needed so the rolled-up commit sits next to its (x) event, and the cold reading next to its answer record (2.1.2 beside 2.1.1 in the summary case). Please confirm.

Files:
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/eventnumbers.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/eventreader.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/recordevents.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/reviewrounds.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/sessionevents.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/lib/summaryrounds.js
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/src/tools/build.mjs
- /tmp/claude-0/s/879961061283/scratchpad/wt-builder2/tests/desk/s020-reader-piece-b.test.mjs
- TAP output: /tmp/claude-0/s/879961061283/scratchpad/before.tap, /tmp/claude-0/s/879961061283/scratchpad/after.tap, /tmp/claude-0/s/879961061283/scratchpad/desk.tap
