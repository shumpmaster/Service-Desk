*The Reviewer's round 2 return on M7's second piece (build/builder/S-020-reader-2, tip 671bfa5f), verbatim. Dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 7 December 2026.*

Verdict: PASS
Outcome: Round 2 fixes the blocking finding: spec, library and experiment events that reach main through the owner's merge no longer name the owner as who acted, and the merge now folds into them. Library facts with no heading now read "not recorded". Every re-run is clean.

What this means for you: Nothing failed or was skipped in my checks, and I found nothing that should stop this piece. The one blocking problem from round 1 is fixed. Before, when an agent's spec, library fact or experiment reached the main branch through a merge made under your GitHub login, the timeline would have shown you as the person who did it. Now it shows who the merge's own records name, or "not recorded" when they name no one. The merge also no longer shows as a second line. Library facts with no heading of their own are now titled "not recorded" instead of borrowing the card's name. Two non-blocking points are left. First, the same borrowing still happens for two of this desk's research memos, which have no heading of their own. Second, the Builder's list of titles it kept has two small citation slips. Nothing here is irreversible: this is an unmerged branch.

## Findings

1. **Non-blocking: round 1's blocking finding 1 is fixed. I checked it by running `readTimeline` inline (no files written) at 2eda3bab and at 671bfa5f.**
   - **Setup.** A definer commit with an `Agent-Session:` trailer adds the file. An owner (`shumpmaster`) merge commit with two parents is main's tip.
   - **Owner merge with no trailer, specs/S-040.md:**
     - At 2eda3bab: `other "A spec is drafted" who=shumpmaster writer=not recorded`, and the merge event has `rolls_into=null`. This reproduces round 1.
     - At 671bfa5f: `who=not recorded writer=GitHub`, the same as the merge event, and the merge event's `rolls_into` is the (x) event's id.
   - **Same merge with a pull-request record (`merge_commit_sha`, `merged_at` 11:00:05Z).** The (x) event's `occurred_at` is 11:00:05Z and `recorded_at` is 11:00:00Z, the same as the merge event.
   - **`Merged-By: orchestrator`.** The (x) event's `who` is `orchestrator` and its `writer` is `the Orchestrator`. With `Merged-By: chief-of-staff` it is `chief-of-staff` / `agent chief-of-staff`. At 2eda3bab, `Merged-By:` gave `who=shumpmaster`.
   - **An agent's own merge commit with a trailer and no `Merged-By:`.** `who=orchestrator`, `reconstructed=true`, and `supported_by` is the merge commit's URL. This matches specs/S-020.md:690 ("marked 'reconstructed' (AC2)") and the events.js merge branch at :214-240.
   - **Library fact and registration.** A library fact (:148) and a registration `experiments/EXP-009-y.md` with heading `# Experiment registration — EXP-009` (:151) behave the same way.
   - **Spec added already frozen.** Both the :116 and :120 events are made, and the merge rolls into the first, :116, as eventreader.js's comment says.
   - **Main-line reading.** `mainLine` is first-parent (src/lib/eventbase.js:168-174), so the merge is correctly the commit "on the main line" (:510), not the definer's side commit.

2. **Non-blocking: the title fix holds.**
   - src/lib/recordevents.js:371 is now `title: firstHeading(files[path]) || NR`.
   - In my probe, a library fact with no `# ` line gives title `not recorded`, where 2eda3bab gave "A fact is filed in the library". A spec keeps its heading ("Spec S-040 — x").
   - This meets AC1 (:425) and J1's `title` "the record's own subject or title" (:552).

3. **Non-blocking: `git diff 2eda3bab 671bfa5f` changes only what the return says.**
   - Five files, +99 −16.
   - **src/lib/eventreader.js** `rollCommitsIntoRowX`: the filter now takes `commit` or `merge`, and the comment changed.
   - **src/lib/recordevents.js**:
     - the new `mergePulls` and `actedBy(c)`;
     - `push` now spreads `actedBy(c)`;
     - the title fallback is now `NR`;
     - the comments on the research-title lines at :681-682 changed (comments only, no code).
   - **The two src/public/lib copies.**
   - **tests/desk/s020-reader-piece-b.test.mjs:** two tests, desk tests 1615 and 1616, both passing.
   - I found nothing unlisted.

4. **Non-blocking: the "kept" titles are named by the lines they cite, as row names, with two citation slips. One kept fallback is the same kind of problem as Design finding 6.**
   - **Exact row names at the cited lines:**
     - "A step stalls" (:622);
     - "The brief passes its readiness check" (:600);
     - "The spec fails its review" and "… a third time" (:604, :605);
     - "The tests pass their review" and "The tests fail their review" (:610, :611);
     - "The automatic checks on the builder's work" (:614);
     - "A research question is filed" and "A research memo comes back" (:630, :631);
     - "A source check passes" and "A source check fails" (:632, :633);
     - `usage-limit`, the log text that :628 names.
   - **Slip 1.** The return cites ":114/:115", but no title in recordevents.js is :115's. Row :115 is a `decision` (:601).
   - **Slip 2.** The code also emits "The tests fail their review a third time" (recordevents.js:526, row :126 at :612), and the return does not list it. The string is :612's row name, so this is an omission, not a defect.
   - **The research fallback.** recordevents.js:709 still does `firstHeading(text) || titles[part]` for research questions and memos. That is the pattern this round removed from (x) for AC1 (:425) and J1 :552, which call `title` the record's own title. The cited lines name the row, not a title for a file that has none.
   - **It is live on real data.** Service-Desk origin/main research/Q-014-memo.md and Q-015-memo.md have no `# ` line. Inline, Q-014-memo gives `title "A research memo comes back"`.
   - **Why it is not blocking.** This code was not changed in this round, nothing renders `title` yet (Design round 1, finding 6), and `research` has `kind_name` null, so the row name has nowhere else to go. Before a screen shows `title`, the Definer or the Design reviewer should rule on it (open question 1).

5. **Non-blocking: every re-run is clean. Scratch worktrees are removed and I did not touch the Builder's worktree (still at 671bfa5f, clean).**
   - **Locked suite**, `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/`:
     - at 62549637: `tests 512, pass 176, fail 257, skipped 79`;
     - at 671bfa5f: `tests 512, pass 178, fail 255, skipped 79`.
   - **Passing-name compare** with `comm` (skips excluded): no test lost. Two gained: `J1 S018-J1-experiment-checks-and-x` and `J1 S018-J1-summary-rounds`.
   - **Desk suite.** `npm --prefix src ci`: exit 0. `npm --prefix src test`: `tests 1651, pass 1651, fail 0`.
   - **Build.** `npm --prefix src run build`: `build: PASS (3 connected projects; 48 page modules in step)`. The worktree was clean after it.
   - **Copies.** `cmp` finds all six changed src/lib files identical to src/public/lib: eventnumbers, eventreader, recordevents, reviewrounds, sessionevents, summaryrounds.
   - **Surface guard.** `surface_guard.py diff --range 62549637..build/builder/S-020-reader-2 --branch build/builder/S-020-reader-2`: `OK: 6 commit(s) … checked (0 merge(s) skipped, 0 exempt, 0 human)`, exit 0.
   - **Identity and trailers of 671bfa5f.**
     - Author and committer are both `builder <builder@agents.invalid>`.
     - `git interpret-trailers --parse` gives `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020` and `Outcome: …`.
     - There are no model names or co-author lines in the message or the diff.
     - The subject starts with plain words.
     - All six branch commits carry the same identity and session form, which item/P-005 already uses.

## Open questions

1. **For the Definer or Design reviewer: research titles.** Should a research question or memo with no heading be titled `not recorded` under AC1/J1 :552, as (x) events now are? Or does the row's name stand as its title because `research` has no `kind_name`? This affects Service-Desk Q-014-memo and Q-015-memo (finding 4). The same question applies, more weakly, to the dispatch-log rows, whose log lines have no title at all.
2. **Two session readers.** The (x) events read the session through eventbase.js `sessionOf`, which cuts the id at `/`. The commit and merge events read it through events.js's own `sessionOf` at :83, which keeps the whole value. For a commit whose trailer is `session_…/builder-…` (this branch's own form), the (x) event and the commit event it absorbs would show different session ids. This predates round 2 and my probe used bare ids, so I did not test it. Does the Definer want one form?
3. **Process notes.**
   - My system instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 under L-0112. Neither the file nor L-0112 exists in /home/user/Service-Desk, which is on model 3.10.0, so I followed AGENTS.md and .claude/agents/reviewer.md. I can't say whether that matters.
   - There was no pull request body to check for the "What this means for you" opening. The Builder's return does open with it.
   - reviewer.md lists "the builder's summary of its own work" under Must not see. I read docs/reports/P-005-S-020-builder-reader-piece-b-2.md only because this brief asked for the diff and the "kept" titles to be compared against it, and only after my own probes.
4. **Still open from the Builder's return.**
   - Its question 3: Model-Lab specs/S-001.md's `frozen_at` names a commit off the first-parent line, so no "frozen" event is made.
   - Its question 4: whether :581's "as J1's commit line gives them" gives way to :684 for a merge. I read it the way the Builder built it, but the Definer has not confirmed it.

Relevant paths:
- /home/user/Service-Desk/src/lib/recordevents.js at 671bfa5f (:345-376 actedBy and push; :707-709 the research fallback)
- /home/user/Service-Desk/src/lib/eventreader.js at 671bfa5f (rollCommitsIntoRowX)
- /home/user/Service-Desk/src/lib/events.js at 671bfa5f (:214-240 merge line; :83 sessionOf)
- specs/S-020.md on origin/item/P-005 (:425, :552, :581, :600-633, :684-694)
