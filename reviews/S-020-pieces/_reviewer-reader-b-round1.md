*The Reviewer's round 1 return on M7's second piece, the reader finished (build/builder/S-020-reader-2, tip 2eda3bab), verbatim. Dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 7 December 2026.*

Verdict: FAIL
Outcome: Four of the five items hold, but on any real main branch item 1's new events credit the agents' spec, library and experiment work to the owner's GitHub login, which the spec forbids.

On a real repository nearly every commit on the main line is a GitHub merge, made under the owner's login. Item 1 takes `who` for its spec drafted, spec frozen, library and experiment events straight from that merge's author, so these events would show the owner as the one who acted. The spec says a merge commit's author is a GitHub field and is never `who`. The locked case can't catch this because its test data holds no main line. Everything else passed when I re-ran it: no locked test that passed before fails now, the two target cases now pass, the desk suite is green, the copies match and the surface guard is OK.

## Findings

1. **BLOCKING: item 1's events take `who` from a GitHub merge commit's author, and the merge itself is not rolled into them.**
   - **The code.** `src/lib/recordevents.js` `tableRuleXEvents` sets `who: i.name` and `writer: i.agent ? … : NR` from whatever commit `mainCommits()` returns. When the read reaches the tip of main, `mainCommits()` returns the first-parent line.
   - **That reading of "main line" is correct.** specs/S-020.md:510 defines a main-line commit as "the first commit on the main branch's first-parent line…".
   - **But those commits are merges.** On the copies under /home/user, the first-parent line is mostly merges by the owner's login (`shumpmaster`) with no trailer:

     | Repository | First-parent commits | Merges | Authored by `shumpmaster` |
     |---|---|---|---|
     | Model-Lab | 129 | 125 | 128 |
     | Personal-Org-Operating-Model | 68 | 67 | 68 |
     | portfolio | 14 | 13 | 13 |
     | Service-Desk | 1067 | 497 | 427 |

     Service-Desk's own spec freezes are examples: S-009's freeze is 1fbd30b1 and S-014's is 83102914, both merges by `shumpmaster`.
   - **What the spec says.** specs/S-020.md:684 ("Who acted") lists "a merge commit's author" among GitHub's who fields: they "name the account GitHub acted through, not who did the work", and are "never `who` where a record names an agent". The merge line there gives `who` from `Merged-By:`, or from an agent author with an `Agent-Session:` trailer, and otherwise `not recorded`. Table rule (x) at :581 says the fields are "that commit's, as J1's commit line gives them". For a merge commit, J1's line is the merge line, which is how the reader's own events.js:196-232 already sends merge commits.
   - **My probe.** I gave readTimeline a small read (run inline, no files written): a definer commit with a trailer adds specs/S-001.md, and an owner merge with no trailer is the tip of main. The output was:
     - `other A spec is drafted specs/S-001.md@ccc… who= shumpmaster writer= not recorded`
     - the same commit's own event: `merge … who= not recorded writer= GitHub rolls_into= null`

     So the reader gives two different `who` values for one commit, and the (x) event names the owner for the definer's work. That is E2's disagreement 2, which :684 was revised to stop.
   - **The roll-up is also missed.** :581 says "the commit's own event rolls into it", but `rollCommitsIntoRowX` (src/lib/eventreader.js) only rolls events of kind `commit`, so the merge event stays a separate row.
   - **Why the tests don't catch it.** The locked case S018-J1-experiment-checks-and-x passes only because its `main` (ffbefc49) is not among its commits. `mainLine` is then empty and the code falls back to `commits`, which are the definer's own non-merge commits (23256968, 76c6e0f1). No desk test covers a merge on the main line.
   - **What fixes it.** Take `who`, `writer` and session the way the merge line does when the main-line commit is a merge, and roll the merge event in as well. If the Orchestrator reads :581 literally instead, this becomes a question for the Definer; either way it must not merge as is.

2. **Non-blocking: holding S1 back is a correct stop and it was reported.**
   - The locked case S018-J1-project-rounds hands in specs/S-023-six-phases.md but only reviews/S-023/_plan-review-s023-round3-verbatim.md from that folder. Its fourth expect entry (index 3) wants `piece: six-phases-v2`, `count: 1`. Personal-Org-Operating-Model ee16621 holds rounds 1 to 16 under reviews/S-023/, and the spec's `## Plan review` section starts at :483 with "Round 1 (2026-10-10): FAIL".
   - Strictly, this is not the spec contradicting the case. (xx)(e) matches "a review file in the same project (on its main branch…)" (specs/S-020.md:576), so by the spec those rounds do match. The case's partial read just can't show it to a reader that only sees the read. The Builder's wording, "match nothing in that read", is accurate. Either way the Check author has to complete the case's files or change the count, and the Builder routed it there in its Undone and Needed-outside sections.
   - What is lost meanwhile is small: on full reads the Builder counts 84 S1 rounds told and 83 matched (I did not re-run that census). Matched S1 lines still join their kept round's Records.

3. **Non-blocking: items 2, 3 and 5 match the spec.**
   - **Item 2 (summary rounds).** The S1 to S4 shapes, the round clause and the path match follow specs/S-020.md:570-576. Unmatched rounds are `reconstructed` and carry `supported_by` `<path>:<n>@<sha>`, `writer` and time from the adding commit. S4 makes one rolled-up :122 event per line with the latest told round's state, as :576 says.
   - **Item 3, (xiii) for answer records.** I ran `checkTitle` and `criticCheckKind` over the real files: all 13 Service-Desk `decisions/questions/*-critic[-n].md` files on origin/main and Model-Lab's one return kind `null`, so no event. That matches the census (SD-F13, ML-F06).
   - **Item 5.** `dayOf` now goes through `ms()` and takes the UTC day. A blank `doing` (sessionevents.js:100) now reads `not recorded`.

4. **Non-blocking: item 4 follows the ruling.** `PHASES.indexOf(phase)+1` gives the fixed phase numbers, and unplaced events get `PHASES.length+i+1` by `byTime`. That matches decisions/questions/P-005-ac47-unplaced-events.md, "After the phases (Recommended)". The desk test in tests/desk/s020-reader-piece-b.test.mjs checks Design at 2.1.1, Build at 3.1.1, and early and late unplaced events at 5 and 6. Locked AC47 tests 57-59 still pass.

5. **Non-blocking: the freezing commit (:120) is missed in more cases than open question 3 says.**
   - Model-Lab's specs/S-001.md line 3 says `frozen_at: f4298cdf…`. That commit is on a side branch, not the first-parent line, and its own copy of the spec still says `status: draft`. The real freeze reached main in merge 1fd75e1.
   - `frozenBy` matches the sha only against first-parent commits, so it finds nothing and makes no event, although the census (ML-F39) lists :120 for S-001. Making no event is AC1-safe, but the return doesn't mention this case.
   - The day rule (`frozen_at: 2026-11-13`, take the last change on or before that day) picks the right commit for Service-Desk's S-009 (1fbd30b1) and S-014 (83102914). It could pick a later same-day edit, and it compares UTC days with a day written in an unknown zone.

6. **Non-blocking: small inaccuracies in the return.**
   - The gap check it cites as d2-ac47-numbers.test.mjs:157-158 is actually at :161-162.
   - It says src/lib changed by "+420 −90"; `git diff --numstat` gives +420 −62.

## What I re-ran
- **Locked suite, before (62549637):** `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/` gave `# tests 512 # pass 176 # fail 257 # skipped 79`.
- **Locked suite, after (2eda3bab):** `# tests 512 # pass 178 # fail 255 # cancelled 0 # skipped 79`.
- **Compare of passing test names** (`comm`): nothing that passed before fails now. The two new passes are `J1 S018-J1-experiment-checks-and-x` and `J1 S018-J1-summary-rounds`.
- **Desk suite:** `npm --prefix src ci` then `npm --prefix src test` gave `# tests 1649 # pass 1649 # fail 0`. `npm --prefix src run build` gave `build: PASS (3 connected projects; 48 page modules in step)`.
- **Copies:** `cmp` shows eventnumbers, eventreader, recordevents, reviewrounds, sessionevents and summaryrounds identical to their src/public/lib copies, and no other src/lib file differs from its copy.
- **Surface guard:** `surface_guard.py diff --range 62549637..build/builder/S-020-reader-2 --branch build/builder/S-020-reader-2` gave `OK: 5 commit(s) … checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- **Out-of-scope paths:** no change under tests/acceptance, checks, specs or governance.
- **Commit identity:** all five commits are author and committer `builder <builder@agents.invalid>`. Each has the trailers `Agent-Session: session_01QBwHGNEWNnDQPk2bek2tcZ/builder-S020-reader-2`, `Spec: S-020` and `Outcome:`, and a plain-title subject. No model names or co-author lines in the messages or the diff.
- **Builder's worktree:** /tmp/claude-0/s/879961061283/scratchpad/wt-builder2 is clean at 2eda3bab. I removed my scratch worktrees rv-before and rv-after and their output.

## The Builder's four open questions
1. **Source of a reconstructed summary round** (a GitHub blob URL to the line, with `path:n@sha` in `supported_by`): acceptable. The event sheet's `source` field allows "<GitHub URL, or path@sha>" (specs/S-020.md:552), (xx)(e) doesn't fix the field, and the choice keeps who-decided-b-after and -no-uptake passing. Not blocking.
2. **S-015's "Round 2 (reviews/S-015/plan.md): PASS" with no kept round** (item/P-005 3a2f80d7): the facts hold. plan.md's only qualifying heading is "## Round 1, finding by finding" (:9), and its "round 2" sits inside a bracket on line 83, which rule (xi) doesn't read. So the round is unmatched, and the spec's class at :577 doesn't list it. Not blocking while S1 is off; the Definer should settle it before S1 is turned on.
3. **Telling the freezing commit:** keep today's behaviour of making no event when unsure. Using "the last change to the file" would be a guess, and it is wrong wherever a frozen spec is edited again (Service-Desk revises frozen specs under superseding entries). Add the Model-Lab sha case from finding 5 to the question. Not blocking.
4. **Rolled-up events placed by their host's milestone:** within AC47 and the ruling. The locked check d2-ac47-numbers.test.mjs:145 requires a rolled-up event to be numbered inside its host's row. J3 (:707) draws a rolled-up line in its host's row. The ruling is about top-level events whose record names no milestone. Edge: only one level of `rolls_into` is followed. Not blocking.

**The gap risk the Builder names (d2-ac47-numbers.test.mjs:161-162, cited as :157-158):** it is real. The ruling fixes phase numbers "in every project". So in a project with no Discovery events the top level reads 2, 3, 5…, which fails the locked "1, 2, 3 … without gaps" check, unless the view draws all four phase rows or the check is changed. That check was written before the ruling. Tests 60-61 already fail because the `view` kind isn't built, so nothing regresses now. The Check author or the Orchestrator must settle it before the view lands.

## Open questions
1. My instructions point to a reviewer checklist in docs/archive/OPERATING_MODEL_v2.5.1.md §12 under ledger entry L-0112. Neither exists here: there is no docs/archive/, no L-0112 in docs/LEDGER.md, and governance/OPERATING_MODEL_VERSION says 3.10.0. I reviewed against AGENTS.md §1 and §4 and the brief instead.
2. There is no pull request yet, so I could not check for an opening "What this means for you" paragraph. The Builder's return does open with that heading and a plain paragraph; the eventual pull request body should be checked when it is opened.
3. For the Definer: does table rule (x)'s "as J1's commit line gives them" (:581) give way to "Who acted" (:684) when the main-line commit is a merge? I read it that way (finding 1).
4. For the Check author: fix S018-J1-project-rounds' S-023 read (finding 2), and decide the top-level gap check against the fixed phase numbers.
