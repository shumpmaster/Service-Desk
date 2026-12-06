# S-018 pieces 1 and 3 (before the Build gate): the Reviewer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. A fresh Reviewer, read-only, on a model different from the Builder's, 14:33 to 14:46 UTC, on build/builder/S-018-frame (2e609222) and build/builder/S-018-github-kinds (bf26613c). Taken from its hand-back after a worker restart; it follows unchanged. Piece 1: PASS. Piece 3: FAIL. Its finding 9 is mistaken: both commits carry the frame brief's label because one brief covered both pieces (git log, %(trailers)).*

---

## Piece 1: `build/builder/S-018-frame` (2e609222, range origin/item/P-005..2e609222)

Verdict: PASS
Outcome: The adapter frame, J2's closed set of states and their library colours, and the build list do what this piece covers: the J2 colour check passes, every colour is a token name that exists in docs/design/library/tokens.json, the copy is byte-identical, and the J2 value cases fail only with "not built" because `read` belongs to piece 3.

Findings:
1. Non-blocking, src/lib/states.js:28-33. `STATE_PARTS` gives `done` the tag `status-ok-tag` on `status-ok-tag-bg`. StatusMark's README says "done or under way a plain grey word in `text-2`". tokens.json allows `status-ok-tag` only for "a passed or On plan tag". Nothing uses `STATE_PARTS` yet, so nothing is drawn wrong today. It needs fixing before a screen uses it.
2. Non-blocking, src/lib/states.js:41-51. The words "Queued", "Running", "Stalled", "Cancelled", "Unknown" and "Other" are J2's state names with a capital letter. None of them is a StatusMark tag, and the library has no "Queued", "Stalled" or "Cancelled". The spec only gives tags as examples ("such as", AC5), so this is not clearly an invented frozen word. It is for the Design reviewer to confirm.
3. Non-blocking, about the locked check rather than the code. At this tip the locked test "AC38: the desk's code for kind read runs with no network" passes even though `read` answers "not built" here. It only means something from piece 3 on.

## Piece 3: `build/builder/S-018-github-kinds` (bf26613c, range 2e609222..bf26613c)

Verdict: FAIL
Outcome: Every GitHub-kind expectation in the locked cases holds, but two things go against the spec where no locked case checks: an agent's own merge commit is labelled as written by GitHub (against AC3 and the spec's "record writer"), and pull requests get the made-up words "Closed" and "Draft" with states that J2 does not give.

Findings:
1. Blocking, src/lib/events.js:220-233 (AC3; spec line 128, "record writer"; J1 line 403). A merge with no `Merged-By:` line whose merge commit carries an `Agent-Session:` trailer keeps `writer` "GitHub". The spec says a commit carrying an agent's trailer is written by that agent (`the Orchestrator` for the Orchestrator). AC3 says an agent's own record is "never in GitHub's ... style". The event's `source` is that same commit, and the commit loop skips merge commits, so no other event shows the right writer. To reproduce, run `node tests/desk/S-018/adapter.mjs tests/acceptance/S-018/cases/j1/S018-J1-merge-agent-commit.json <out>`. Merge 6be4297b gives `who: orchestrator, reconstructed: true, writer: GitHub`. The locked case passes only because it does not check `writer`.
2. Blocking, src/lib/events.js:253-256 (AC5; J2 line 419). A closed, unmerged pull request becomes `cancelled` with the word "Closed", and a draft becomes `running` with the word "Draft". J2 gives no pull-request mapping, and AC5 says "A record whose state is outside J2's mapping shows `other` with the record's own word". Neither word is in J2's list of the desk's words, the StatusMark README, any library component README or the spec (grep found 0 hits for each). To reproduce, a made-up read of three pull requests (closed / draft / open), run through `readGithubEvents`, gives `cancelled "Closed"`, `running "Draft"`, `queued "Awaiting merge"`. The AC5 locked test only checks that a word is present, so it passes anyway.
3. Non-blocking, src/lib/events.js:286 and :305. Passing `stateWord(st, 'Closed')` has no effect, because `stateWord` keeps the record's own word only for `other`. A closed branch reads "Cancelled". An open, non-draft pull request's branch reads `running` while the pull request itself reads `queued`.
4. Non-blocking, src/lib/events.js:139. A commit's `who` falls back to `c.author.login`, the GitHub account GitHub matched to the author, when the git author name is empty. Through :147 that fallback can also decide the agent. No case uses it (every commit in the cases has a git author name), and it is not one of `user`/`actor`/`merged_by`. Still, the spec says a commit's `who` is its author, so the fallback should be "not recorded".
5. Non-blocking, src/lib/events.js:411-424 (AC7; J1 line 413). The event for a gone run has `who` and `writer` "not recorded" and the made-up title "Workflow run <id>". AC7 says such an event is never shown as "not recorded". The commit status that names the run sits on a known commit, and by J1 line 401 that commit could give `who`, marked reconstructed. Only commit statuses are treated as records naming a gone object; a pull request's checks summary is not read, and the dispatch log belongs to a later piece.
6. Non-blocking, src/lib/events.js:27 and :33-36. The date the project took up the "Titles, outcomes and purposes" form (Service-Desk, 2026-12-01T02:20:43Z) is written into the code rather than read from the uptake record (ledger L-0062 plus the version file). When another project takes up the form, its records will be missed. It should share the uptake reading that "Who decided" (b) will need (README open point 12).
7. Non-blocking, src/lib/events.js:64-76. A pull request's outcome skips any sentence containing "fail…" or "skipp…", even one that only mentions failures. The locked test accepts any sentence of the paragraph (README open point 17, C1-X), so it cannot catch this.
8. Non-blocking, src/lib/events.js:188, :332, :349, :370. `waits_on_owner` is always false, even where `ownerRequired` would make the state `waiting on you`. The adapter never passes `ownerRequired`, and a run counts as a deploy only if its workflow path or name contains "deploy".
9. Non-blocking, commit trailer. bf26613c carries `Agent-Session: session_01QBwHGLTvWy.../builder-S018-frame-1` (the same value as 2e609222), so the frame brief's label appears on the github-kinds commit. Service-Desk's CLAUDE.md asks only for `<session id>`, so this is not a form violation, but it misnames the brief if a separate helper did the work.

Which J1 and J2 cases pass at bf26613c: J1 S018-J1-awkward-more, -branch, -check, -commit, -deploy-approved, -deploy-no-approval, -merge-agent-commit, -merge-chief-of-staff, -merge-none, -merge-orchestrator, -not-kept, -not-kept-unnamed, -offset-unknown, -other-project-forms, -pull-agent, -pull-owner-head and -rerun (17 of 44), plus the case-set check and both J1-rows checks. J2: all 18 run and commit-status value cases, the coverage check and the colours check. Only S018-J2-model-step fails (it needs the dispatch log, a later piece).

A scratch script fed only the GitHub-kind expectations (branch, commit, pull request, check, merge, deploy) of every locked case in cases/j1, j2, j16 and ac8 to the locked `expectErrors`: "cases with GitHub-kind expectations: 39, all held: 39". Every remaining failure is "not built" or for a later piece: AC1's T11 check fails only on "no case yields a review event whose record holds T11's" (its commit and pull-request part produces no errors), AC3 on "no gate or decision event", AC4 on the missing kinds review/gate/decision/research/stop/session items, AC5-unknown on the gate view, AC6 on the verdict-file event, AC8 on "no case yields an event that waits on the owner", and J16 on the session lines. AC1 (source and form), AC2 (both), AC3 (writers and the owner's commit), AC5 (closed set), AC6 (offset; author time) and AC7 all pass, and AC7 does so for real: its non-vacuity assertion passes. S018-J1-awkward-more's "file outside the forms gives no event" passes only because no file reader exists yet; it should be judged again when that reader lands.

## Six-part contract

**Changed:** nothing. I made no edits to the repository. I added two scratch worktrees (rev-frame, rev-kinds) and removed them afterwards. Scratch files: /tmp/claude-0/s/010136313693/scratchpad/tools/ghkinds.mjs, /tmp/claude-0/s/010136313693/scratchpad/tools/pr-states.mjs, and the outputs /tmp/claude-0/s/010136313693/scratchpad/frame-acc.txt, /tmp/claude-0/s/010136313693/scratchpad/kinds-acc.txt, /tmp/claude-0/s/010136313693/scratchpad/rev-frame-unit.txt, /tmp/claude-0/s/010136313693/scratchpad/rev-kinds-unit.txt, /tmp/claude-0/s/010136313693/scratchpad/rev-frame-build.txt, /tmp/claude-0/s/010136313693/scratchpad/rev-kinds-build.txt.

**Why:** a stage-5 piece review of S-018 pieces 1 and 3, as briefed.

**Verified** (Node v22.23.5):
- `node --test tests/acceptance/S-018/`
  - At 2e609222: tests 398, pass 29, fail 367, skipped 2. The J2 colours check (#396) and the J2 coverage check (#376) pass. All 19 J2 value cases fail with "not built" because `read` is piece 3.
  - At bf26613c: tests 398, pass 76, fail 320, skipped 2. Both skips are J17 (#107) and J8's copy test (#398), as the READMEs predict.
- `npm --prefix src test`: 2e609222 gives tests 1592, pass 1592, fail 0; bf26613c gives tests 1607, pass 1607, fail 0. The script globs tests/desk/*.test.mjs, so the s018 tests are included.
- `npm --prefix src run build`: 2e609222 gives "build: PASS (3 connected projects; 40 page modules in step)"; bf26613c gives "... 41 page modules in step".
- `cmp src/lib/X src/public/lib/X`: states.js is identical at both tips, and events.js is identical at bf26613c.
- `python3 governance/checks/surface_guard.py diff --range origin/item/P-005..2e609222 --branch build/builder/S-018-frame` gives "OK: 1 commit(s) ... checked", exit 0. `... --range 2e609222..bf26613c --branch build/builder/S-018-github-kinds` gives "OK: 1 commit(s) ... checked", exit 0.
- Grep of events.js, states.js and adapter.mjs: no fetch, http, `process.env` or clock reads. The adapter reads only `process.argv` and the case file.
- `who` and GitHub's who fields: `.user`, `actor`, `triggering_actor`, `merged_by` and the status creator are never read for `who`. The only `.user` reads are the run approvals (:318-319), which J1 line 404 requires for a deploy, and the `c.author.login` fallback of finding 4.
- Colours: there are no hex, rgb or hsl literals. All 13 token names used are present in tokens.json (checked by script).
- Commits: both are by `builder <builder@agents.invalid>` with Agent-Session, Spec: S-018 and Outcome trailers.

**Undone:**
- No join-up review section: this is a review of two pieces, not the end-of-Build review.
- No screens exist yet, so rubric lines R1-R9 were not judged.
- I did not check through the GitHub API whether these branches have a PR.

**Needed outside my surface:**
- The builder: fix piece 3's findings 1 and 2.
- The check author, under a superseding brief: S018-J1-merge-agent-commit could check `writer`, and AC5's test could hold pull-request words to J2 and the library. Both gaps let piece 3's blocking findings pass.

**Open questions:**
- (a) What state should an open pull request have: `queued` "Awaiting merge", or `waiting on you` where J4 lists the pull request as waiting on the owner? This belongs to the waiting-list piece but affects this piece's output.
- (b) My launch instructions point to docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112. Neither exists: there is no docs/archive/, no L-0112 in docs/LEDGER.md, and governance/OPERATING_MODEL_VERSION reads 3.9.0. I followed .claude/agents/reviewer.md and AGENTS.md instead. There is also no PR body to judge for the "What this means for you" opening: both branches are local only, with no remote branch. That check is still owed when the PR is opened.
- (c) Is bf26613c's `.../builder-S018-frame-1` session label intended (finding 9)?
