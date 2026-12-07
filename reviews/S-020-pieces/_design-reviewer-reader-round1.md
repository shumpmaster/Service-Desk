*The Design reviewer's round 1 return on M7's first piece, the timeline's reader (build/builder/S-020-reader, tip 630c9f10, on item/P-005 164d19ba), verbatim. Dispatched by the Chief of Staff, session_01QBwHGNEWNnDQPk2bek2tcZ, 6 December 2026. The worktree edits its finding 6 saw were the Builder's round 2, started after the Reviewer's round 1.*

Verdict: PASS
Outcome: The reader's changes under src/public/** are only byte-identical copies of new and changed src/lib modules, and no page module loads them, so nothing on any screen renders differently; the pack's "No visible change" path applies.

Plain English: This piece adds the code that turns records into timeline events. No screen uses that code yet. Its files in src/public/lib are exact copies of src/lib, the build passes, and no screen, component, colour, layout, style or on-screen word changed. Most event titles the reader produces are taken word for word from S-020 and the card map (docs/design/cards/README.md). Four fallback titles and one fallback kind name are not. They have no source in the spec, the design or the locked tests. They are not on screen today, so they don't block this PASS, but they should be settled before a timeline screen shows `title` (finding 5).

Findings

1. No visible change (pack, "No visible change"). Not blocking. The evidence is the committed tip 630c9f10 against 164d19ba.
   - `git diff --name-only 164d19ba..630c9f10 -- src/public | grep -v '^src/public/lib/'` printed nothing: no page shell, CSS, HTML, app.js, sandbox.js, sw.js, manifest or _headers changed. `git diff --quiet 164d19ba..HEAD -- src/public/sw.js src/public/index.html src/public/*.css src/public/app.js src/public/sandbox.js` returned "shell files unchanged".
   - Nothing on the page imports the reader. Searching src/public for an import of events, eventreader, eventbase, eventnumbers, recordevents, reviewrounds or sessionevents finds only the reader's own modules importing each other (src/public/lib/eventreader.js:9-13, recordevents.js:24-25, eventnumbers.js:24, sessionevents.js:16, reviewrounds.js:28). The only dynamic import is app.js:157, which imports ./sandbox.js.
   - At the base, `git grep -nE "from ['\"]\./(lib/)?events\.js['\"]" 164d19ba -- src/public` also finds nothing. So the one changed existing module, src/lib/events.js:164-165 and :358 (event `id`, `project` and `follows` keyed by `slug`, the owner/name form, instead of `repo`), reaches no screen.
   - sw.js lists no lib/ files (`grep -n "lib/" src/public/sw.js` found nothing).
   - No screenshots were taken, because no screen can render differently. Part A items 3 to 25 and part B items 26 to 35 have nothing to judge.

2. The copies are byte-identical (CLAUDE.md, the build's J7). Not blocking.
   - With the tree clean, `cmp src/lib/$f.js src/public/lib/$f.js` printed "identical" for eventbase, eventnumbers, eventreader, events, recordevents, reviewrounds and sessionevents.
   - Checked again in the object store at 630c9f10: `git rev-parse 630c9f10:src/lib/$f.js` and `630c9f10:src/public/lib/$f.js` give the same blob for all seven. For example, eventbase is a7d63ddc…, recordevents e6cace36… and events 0f812220….
   - src/tools/build.mjs:24-28 only adds eventbase.js, eventnumbers.js, eventreader.js, recordevents.js, reviewrounds.js and sessionevents.js to PAGE_LIB.

3. The build passes. Not blocking.
   - `npm --prefix src run build` from the worktree prints `build: PASS (3 connected projects; 47 page modules in step)` with exit 0. `git status --porcelain` was empty before and after. The build ran in check mode, without --write.
   - `node --test tests/desk/s020-reader.test.mjs`: tests 9, pass 9, fail 0.

4. Most user-visible words come from the spec or the design. Not blocking.
   - These title literals appear verbatim in specs/S-020.md (mainly the table at :554 onward, plus :432 AC8, :560 rule (xv) and :630-631) and in docs/design/cards/README.md (:78, :82, :112, :144): "The spec fails its review (a third time)", "The spec passes its review", "The brief passes/fails its readiness check", "The tests pass/fail their review (a third time)", "The automatic checks on the builder's work", "A step stalls", "The Critic's view of a gate case", "A research question is filed", "A research memo comes back", "A source check passes/fails", "Triage traces why it failed three times", "The build passes/fails independent review", "The pieces fit together", "The launch review", "The Critic reads a card cold", "The right problem, and its risks", "usage-limit" and "By proxy".
   - State words come from the existing states.js `stateWord`, which this change does not alter. "not recorded" is the `NR` constant, as AC1 (specs/S-020.md:425) requires.

5. Four fallback titles and one fallback kind name have no source. Not blocking now, because nothing renders. This is open for the Reviewer and Definer before any screen shows `title`.
   - S-020 says the title is "the record's own subject or title" (specs/S-020.md:552, J1's event shape). Until the batch 1 plain titles exist, it is "the record's own subject or title … which a record holds" (:453). AC1 (:425) says "the desk never fills it with a guess, a default".
   - None of these strings is in specs/S-020.md, specs/S-018.md, docs/design/ or tests/acceptance. `git grep -nF` at 164d19ba found no match for any of them.
   - src/lib/recordevents.js:369 uses `` `Review of pull request #${m[1]}` `` when a verdict file has no heading.
   - src/lib/recordevents.js:389 uses `` `${m[1]} plan review` `` when a spec's plan.md has no heading.
   - src/lib/recordevents.js:452 and :476 use `'A source check'` when a single-round source check has no heading. Rule (xv) (:560) names only "A source check passes" or "A source check fails" for this row, so this title also drops the verdict the row turns on.
   - src/lib/recordevents.js:345 uses `` `${l.role} at work` `` as a running step's title. AC8 (:432) names a card only for the stalled step ("A step stalls").
   - src/lib/recordevents.js:344 uses `` `${l.role} step` `` as kind_name. :552 defines kind_name as "<record's own name, for other>".
   - Under checklist item 19 and AC1, these would become a design finding once a screen shows them. Someone should decide before then whether they stay as fallbacks or the field reads "not recorded". I am not picking either option.

6. The worktree was being edited during this review. Not blocking, but evidence is limited. I changed nothing.
   - Partway through the review, `git status --porcelain` showed ` M src/lib/eventbase.js` and ` M src/lib/recordevents.js`, uncommitted. They were modified at 23:49:26 and 23:50:17 UTC. The edits are deliberate code (an `import config from './config.js'`, OWNER_LOGIN read from configuration, a new `agentAuthor`), not test artefacts. Someone else is working in that worktree.
   - A full run of `node --test --test-concurrency=8 tests/desk/` did not finish within the 590-second limit (exit 124, 1313 ok). It also reported `not ok 1248` (J7 build: "public/lib/eventbase.js is stale or missing … recordevents.js is stale or missing") and `not ok 1249` (J7 copies byte-identical). Both are caused by those uncommitted edits, not by commit 630c9f10. Finding 2's object-store check shows the committed copies are identical.
   - The whole desk suite therefore still needs a run on a clean checkout of 630c9f10. Output is in /tmp/claude-0/s/879961061283/scratchpad/desk-tests.txt.
   - Whatever is later committed from those edits is outside this verdict. It needs its own cmp and build check.

7. Problems already there before this change: none new in the scope touched. The known `--soft` contrast follow-up (pack, "What part A judges") is unaffected, because no CSS changed.

Open questions
- For the Reviewer and Definer: should the fallbacks in finding 5 stay, or read "not recorded"? This is J1 :552 and AC1 :425 against the strings at src/lib/recordevents.js:344, :345, :369, :389, :452.
- For the Orchestrator: who is editing /tmp/claude-0/s/879961061283/scratchpad/wt-builder now? This verdict covers only the committed tip 630c9f10.
