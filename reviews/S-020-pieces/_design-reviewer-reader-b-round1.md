*The Design reviewer's round 1 return on M7's second piece, the reader finished (build/builder/S-020-reader-2, tip 2eda3bab), verbatim. Dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 7 December 2026.*

Verdict: PASS
Outcome: This piece changes only the timeline reader's code and its byte-identical page copies, and no screen loads that code, so nothing the owner sees renders differently; the words it produces come from the spec and the card map, and its numbering follows the owner's "After the phases" ruling.

Plain English: This piece finishes the code that turns project records into timeline events. No screen uses it yet, so nothing on the desk looks different today. All of its new event names come word for word from the frozen plan and the design's card map. The numbering matches the owner's ruling: Discovery is always 1, Design 2, Build 3 and Launch 4, and events that belong to no milestone come after them as 5, 6 and so on. Review rounds that a record only mentions in passing are marked "reconstructed", and none is ever called "a third time". One thing needs settling before a timeline screen shows titles. A library fact file has no title of its own: 209 of Service-Desk's 210 have none. For those files the reader puts the card name "A fact is filed in the library" in the title instead of "not recorded". This is the same kind of fallback the first piece's review flagged. One of the plan's rules is also built but switched off. It would turn a spec's own list of plan-review rounds into events, and it waits on a decision about a locked test case.

Findings

1. No visible change (pack, "No visible change"). Non-blocking.
   - Evidence is the committed tip 2eda3bab against 62549637. `git diff --name-only 62549637..2eda3bab -- src/public | grep -v '^src/public/lib/'` printed nothing, so no shell, CSS, HTML, app.js, sw.js or manifest file changed.
   - No page or server module imports the changed modules. A search of the whole tree for importers of eventreader, summaryrounds, recordevents, reviewrounds, eventnumbers or sessionevents finds only the modules themselves, src/tools/build.mjs and tests/desk/*. The page's only dynamic import is still src/public/app.js:157, which loads ./sandbox.js.
   - No screenshots were taken, because no screen can render differently. Part A items 3 to 25 and part B have nothing to judge.

2. The copies are byte-identical and the build passes. Non-blocking.
   - `git rev-parse 2eda3bab:src/lib/$f.js` and `2eda3bab:src/public/lib/$f.js` give the same blob for eventnumbers, eventreader, recordevents, reviewrounds, sessionevents and summaryrounds.
   - build.mjs:27 adds summaryrounds.js to PAGE_LIB.
   - These checks ran in a clean scratch worktree of 2eda3bab, since removed. `npm --prefix src run build` printed `build: PASS (3 connected projects; 48 page modules in step)`.
   - `node --test tests/desk/s020-reader*.test.mjs` gave 36 tests, 36 pass.
   - The locked suite, `S018_CLONES=/home/user node --test tests/acceptance/S-020/`, gave 512 tests: 178 pass, 255 fail, 79 skipped. That matches the Builder's figures. AC47's number-form tests 11 to 50 all pass, including S018-J1-summary-rounds and S018-J1-experiment-checks-and-x.
   - The builder's worktree was clean throughout (`git status --porcelain` printed nothing).

3. Numbering matches the owner's ruling (decisions/questions/P-005-ac47-unplaced-events.md, "After the phases (Recommended)"). Non-blocking.
   - At src/lib/eventnumbers.js:125-133, a phase's number is `PHASES.indexOf(phase) + 1`, so it stays fixed whether or not earlier phases hold events.
   - Unplaced events are numbered `PHASES.length + i + 1` in `byTime` order, so they start at 5, after the phases.
   - The ruling's "How it is carried out" line also covers an event whose milestone has no phase, and :116 counts those as unplaced too.
   - Desk tests check this: Design 2.1.1, Build 3.1.1, with early and late unplaced events at 5 and 6.
   - My own sample read gave the same: unplaced events numbered 5 to 11 after the phases.

4. Every new title is sourced. Non-blocking.
   - Table rule (x) kind names (src/lib/recordevents.js:229-241): "A spec is drafted", "A spec is frozen", "A fact is filed in the library" and "An experiment is registered". Each is verbatim in specs/S-020.md rows :602, :606, :634 and :637, and in docs/design/cards/README.md.
   - Reconstructed summary-round titles (src/lib/summaryrounds.js:539-542 and :595): "The spec passes/fails its review", "The build passes/fails independent review" and "The Critic reads a card cold". These are exactly the titles specs/S-020.md:576 names for rows :117, :118, :131, :132 and :122.
   - Per :576, these titles never say "a third time".
   - The Critic checks filed among answer records (src/lib/reviewrounds.js:287, :301) reuse the existing sourced titles.
   - `grep -rlF` found every one of these strings in docs/design/cards/README.md and specs/S-020.md.

5. "Reconstructed" and "not recorded" are handled as the spec says. Non-blocking.
   - Every summary-round event sets `reconstructed: true`, with `supported_by` set to its summary line (summaryrounds.js:597, :611; AC2).
   - `writer` and time come from the summary file's adding commit, and piece comes from the spec's `design_id`, else NR. For a cold reading, piece comes from its answer record (:576).
   - A blank session `doing` now reads `not recorded` (src/lib/sessionevents.js:100; AC1).
   - The (x) events' `writer` is NR for a commit with no agent trailer. That is the same as the commit line (src/lib/events.js:207).

6. Fallback title on table rule (x) events. Non-blocking now, because nothing renders. Under checklist item 19 and AC1 it becomes a design finding once a screen shows `title`.
   - src/lib/recordevents.js:215 uses `title: firstHeading(files[path]) || kindName`.
   - J1 (specs/S-020.md:552) defines title as "the record's own subject or title". AC1 (:425) says the desk "never fills it with a guess, a default".
   - Library facts in this project are front matter with no `# ` heading: 209 of 210 files under /home/user/Service-Desk/library, for example library/facts/F-webpush-09.md. So nearly every :148 event's title would be the card name.
   - A sample read confirmed it: two library facts gave `title: "A fact is filed in the library"`, the same as their kind_name.
   - This is the same class as piece A's finding 5 (reviews/S-020-pieces/_design-reviewer-reader-round1.md), which is still open.
   - A smaller point on the same line: the title is read from the file at the read's tip, while the event's `source` is the file at the drafting or freezing commit. A spec whose heading changed after drafting would show its present heading on its "drafted" event.

7. The rule for S1 summary rounds is coded but switched off. Non-blocking for design. For the Reviewer and Check author.
   - src/lib/summaryrounds.js:537 sets `S1_UNMATCHED_EVENTS = false`. So an unmatched round from a spec's `## Plan review` section makes no event, although :576 and the owner's ruling on open question 26 (ii) say it should be a reconstructed event.
   - The Builder reports one such round on the main branches. The owner was told 25 reconstructed events would show, so at most one of them is missing today.
   - This is not a design call. I note it because it changes what the owner would see.

8. Problems already there before this change: none new in the scope touched. Piece A's finding 5 fallbacks (src/lib/recordevents.js `${l.role} at work`, `Review of pull request #…`, `… plan review`, `'A source check'`) still stand. No CSS changed, so the `--soft` contrast follow-up is unaffected.

Open questions
- For the Reviewer and Definer: should the :148 library events, and other (x) events with no heading, have their title read "not recorded", or show the card's name? This is J1 :552 and AC1 :425 against recordevents.js:215. I am not picking either option. Settle it together with piece A's finding 5 before a timeline screen shows `title`.
- For the Definer, before the timeline screen is built: a commit that rolls into an unplaced (x) event is itself unplaced, so it gets its own top-level number beside its host. In a sample read, a library commit got 5 and the fact it rolls into got 6. The ruling does not cover how a rolled-up line's number reads inside a host numbered after it. Should J3 show that number, or hide it on rolled-up lines? This is about what the screen draws, not the reader.
- For the Check author: the case S018-J1-project-rounds keeps S1 switched off (finding 7).
