# S-018 pieces 1 and 3 (before the Build gate), round 2: the Reviewer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. A fresh Reviewer, read-only, 23:39 to 23:55 UTC, on a311606b (frame) and 1988e329 (GitHub's kinds). Its return follows unchanged. Piece 1: PASS. Piece 3: FAIL. Both branches were pushed as backups after it ran, with the owner's leave, so its note that neither is on the remote no longer holds.*

---

## Piece 1: `build/builder/S-018-frame` (tip a311606b, range origin/item/P-005..a311606b)

Verdict: PASS
Outcome: Round 1's design failure is fixed (done and passed now take a plain grey word under the green disc, and running and queued take the grey hourglass), every colour is a real library token, the copy is byte-identical, and the J2 colour and coverage checks pass.

Findings:
1. Fixed, Design round 1 piece 1 item 1 (blocking). src/lib/states.js:35-36 now gives done and passed `{ mark: 'status-ok-mark', tag: 'text-2' }` with no tag background. This matches StatusMark's README: "done or under way a plain grey word in `text-2`". A unit test pins it (tests/desk/s018-states.test.mjs:68-78).
2. Fixed, Design round 1 piece 1 item 2. src/lib/states.js:31-32 gives queued and running `mark: 'surface', markGlyph: 'text-2'`, the README's "grey hourglass in `text-2` on `surface`". Every token used exists in docs/design/library/tokens.json (checked by script: surface, text-2, status-ok/-mark, status-wait/-mark/-tag/-tag-bg, status-bad/-mark/-tag/-tag-bg). The file holds no hex, rgb or hsl value.
3. Non-blocking, src/lib/states.js:31. StatusMark gives the hourglass for "work under way that waits on no one (checks running)". Whether `queued` counts as under way is the Design reviewer's call. AC5 lists "under way" and "queued" separately.
4. Rightly left, Reviewer round 1 finding 2 and Design item 4. The words "Queued", "Running", "Stalled", "Cancelled", "Unknown" (states.js:46-56) are J2's state names. GitHub's raw word for `other` is what J2 and the locked test require. The Design reviewer passed the first point; the second is the owner's question.
5. Non-blocking, commit identity. 2e609222 and a311606b are authored by `builder <builder@agents.invalid>` with Agent-Session, Spec: S-018 and Outcome trailers. Their committer, however, is `Claude <noreply@anthropic.com>`. AGENTS.md §1 says "Never put model names in commits". The same committer appears on about 330 agent commits already on item/P-005, so this is an environment-wide matter, not this piece's (open question 2).

## Piece 3: `build/builder/S-018-github-kinds` (tip 1988e329, range a311606b..1988e329)

Verdict: FAIL
Outcome: Round 1's blocking findings are fixed for pull requests and merges, but a branch whose pull request is open or a draft is still given the made-up state `running` with the word "Running", while its pull request reads `other` "open". That goes against AC5 and the brief's rule that a branch's own state shows `other` with GitHub's word.

Findings:
1. BLOCKING, src/lib/events.js:281 and :300 (AC5; J2 line 419; Reviewer round 1 finding 3, only half fixed).
   - `const st = pr ? (pr.merged_at ? 'done' : pr.state === 'closed' ? 'other' : 'running') : 'unknown'` (:281). :300 does the same for a branch seen only through its pull request.
   - A closed branch now reads `other` "closed". An open or draft one still reads `running` "Running", a mapping J2 does not give, while its own pull request reads `other` "open" (:254). One fact reads two ways.
   - To reproduce, run `node /tmp/claude-0/s/010136313693/scratchpad/r2tools/pr-states.mjs`. It is written against a worktree of 1988e329 at /tmp/claude-0/s/010136313693/scratchpad/r2-kinds, which I have since removed, so re-add one there first. Output: `pull request/2 | other | "open"` and `branch/build/builder/t2 | running | "Running"`; `pull request/3 | other | "open"` and `branch/build/builder/t3 | running | "Running"`.
   - No locked case and no unit test covers an open pull request's branch. tests/desk/s018-events.test.mjs:164 checks only the closed one.
   - Smallest fix: an open branch takes `other` with GitHub's word, as :284 and :303 already do for a closed one.
2. Fixed, Reviewer round 1 finding 1 (blocking). events.js:224-227: an agent's own merge commit with no `Merged-By:` line now has writer `writerOfRole(agent)`. S018-J1-merge-agent-commit gives merge 6be4297b `who=orchestrator | writer=the Orchestrator | rec=true`. A merge with `Merged-By:` takes that line's agent (:222-223). With neither, `who` is "not recorded" and the writer is GitHub. I checked this with a made-up merge whose `merged_by` is "orchestrator": `merged_by` is never read.
3. Fixed, Reviewer round 1 finding 2 and Design piece 3 items 1 and 2 (blocking). events.js:254: an unmerged pull request is `other` with GitHub's `state` ("open" or "closed"; a draft reads "open"). A merged one is `done` "Merged", J2's word. A grep finds no "Awaiting", "Draft" or "Closed" left in events.js or states.js.
4. Fixed, Reviewer round 1 finding 4. events.js:139 takes only the git author name, never `author.login`. A commit with an empty author name now gives `who` "not recorded".
5. Fixed, Reviewer round 1 finding 5 and Design item 3, apart from finding 6.
   - A gone run's `who` is now the agent of the commit its status sits on, marked reconstructed (:417-422). S018-J1-not-kept gives `check/47012751568 | who=chief-of-staff | writer=GitHub | rec=true | no longer kept`.
   - Titles are no longer made up: a gone run's title is "not recorded" (:420), and a deploy's is its description or "not recorded" (:376).
6. Non-blocking, events.js:421. `writer: via.who === NR ? NR : 'GitHub'`: a gone run that no commit names an agent for gets writer "not recorded". The record (the run, and the commit status that names it) is GitHub's object, so the spec's "record writer" is GitHub. The probe gives `check/77 | writer=not recorded | no longer kept`.
7. Non-blocking, events.js:352 with :168. A run with no `display_title` or `name` gets the title "" (empty), not "not recorded" (AC1). GitHub always gives a run's name, so this is theoretical.
8. Non-blocking, events.js:398. A commit status's title is made by joining `context: description`. These are the record's own words, but J1's `title` is "the record's own subject or title". This is for the Design reviewer to weigh.
9. Non-blocking, events.js:279 and :286. A `build/<id>/` branch with no trailer-carrying commit takes `who` from its name alone, with `supported_by` the branch's own tree URL. J1 says "the author of its commits that carry `Agent-Session:` trailers, with the `build/<id>/` of its name".
10. Left for later pieces, as briefed: Reviewer round 1 findings 6 (T11_TAKEN is written into the code, :27), 7 (prOutcome's fail/skip rule, :64-76) and 8 (`waits_on_owner` is always false, :188; a run counts as a deploy only by its name, :330). In S018-J1-deploy-no-approval, the desk-notify run 47013351241 gives a `check` event beside the deployment's `deploy` event.
11. Non-blocking, commit trailers. a102352d carries `.../builder-S018-frame-1` and 1988e329 carries `.../builder-S018-frame-2`, the same label as piece 1's a311606b. Service-Desk's CLAUDE.md asks only for the session id. The committer is `Claude <noreply@anthropic.com>`, as in piece 1, finding 5.

The checklist items you named, for piece 3:
- An agent's merge commit's writer: right (finding 2).
- A pull request's own state: right. A branch's own state: wrong when open (finding 1).
- Made-up titles and words: none left beyond findings 7 and 8.
- `who`: never taken from `user`, `actor`, `triggering_actor`, `merged_by` or `author.login`. A grep of events.js finds `.login` only in the run approvals (:316-317), which J1 line 404 requires for a deploy's approver.
- Colours: events.js holds none. states.js uses only tokens.json names.
- Network and environment: none. events.js and states.js read nothing (no fetch, `process`, `Date.now`, `new Date` or file reads). The adapter reads only `process.argv` and the case file.

## Locked checks and suite (Node v22.23.5)

| Check | a311606b (piece 1) | 1988e329 (piece 3) |
|---|---|---|
| `node --test tests/acceptance/S-018/` | 398 tests: 29 passed, 367 failed, 2 skipped | 398 tests: 76 passed, 320 failed, 2 skipped |
| `npm --prefix src test` | 1593 tests: 1593 passed, 0 failed, 0 skipped | 1612 tests: 1612 passed, 0 failed, 0 skipped |
| `npm --prefix src run build` | "build: PASS (3 connected projects; 40 page modules in step)" | "... 41 page modules in step" |
| `cmp src/lib/<file> src/public/lib/<file>` | states.js identical | states.js and events.js identical |
| surface_guard diff, exit 0 | `--range origin/item/P-005..a311606b --branch build/builder/S-018-frame`: "OK: 2 commit(s) ... checked (0 merge(s) skipped, 0 exempt, 0 human)" | `--range a311606b..1988e329 --branch build/builder/S-018-github-kinds`: "OK: 2 commit(s) ... checked" |

The two skips at both tips are #107 (J17) and #398 (J8), as the READMEs say.

**J1 and J2 cases at a311606b:**
- J1: none of the 44 cases passes (`read` is piece 3). The case-set check (#313) and both J1-rows checks (#358, #359) pass.
- J2: the coverage check (#376) and the colours check (#396) pass. All 19 value cases fail with "not built".

**J1 and J2 cases at 1988e329:**
- J1, 17 of 44 pass: -awkward-more, -branch, -check, -commit, -deploy-approved, -deploy-no-approval, -merge-agent-commit, -merge-chief-of-staff, -merge-none, -merge-orchestrator, -not-kept, -not-kept-unnamed, -offset-unknown, -other-project-forms, -pull-agent, -pull-owner-head and -rerun. The case-set check and both J1-rows checks also pass.
- J2: all 18 run and status value cases (#378-#395), the coverage check and the colours check pass. Only S018-J2-model-step (#377) fails; it needs the dispatch log, a later piece.

**AC1 to AC8 at 1988e329:**
- Passing: AC1 #290 and #292; AC2 #293 and #294; AC3 #295; AC5 #298 (which also failed at a311606b); AC6 #300 and #301; AC7 #303.
- Failing, all on later kinds:
  - #291: "no case yields a review event whose record holds T11's".
  - #296: decision records.
  - #297: "kinds no case drew: review, gate, decision, research, stop, session start, handover".
  - #299: the gate view.
  - #302: the verdict-file event.
  - #304 to #306: AC8.

## Six-part contract

**Changed:** nothing in the repository. I added two scratch worktrees (/tmp/claude-0/s/010136313693/scratchpad/r2-frame and /tmp/claude-0/s/010136313693/scratchpad/r2-kinds) and removed them afterwards.
- Scratch files kept: /tmp/claude-0/s/010136313693/scratchpad/r2tools/pr-states.mjs, /tmp/claude-0/s/010136313693/scratchpad/r2-r2-frame-acc.tap, /tmp/claude-0/s/010136313693/scratchpad/r2-r2-kinds-acc.tap, and the adapter outputs in /tmp/claude-0/s/010136313693/scratchpad/r2out/.

**Why:** round 2 of the stage-5 piece review of S-018 pieces 1 and 3, as briefed.

**Verified:** the commands and outputs in the table above, plus:
- the adapter run on eight J1 cases, summarised per event;
- the probe script for pull-request, branch, merge, empty-author and gone-run outputs;
- greps of events.js, states.js and adapter.mjs for network, environment, colour values and GitHub who fields;
- a token-name check against tokens.json;
- `git ls-remote origin 'refs/heads/build/builder/S-018*'`, which returned nothing: neither branch is on the remote.

**Undone:**
- No PR body to judge: neither branch is pushed, so the "What this means for you" opening check is still owed when a PR opens.
- No join-up review section: this is a piece review, not the end-of-Build review.
- No screen render; the Design reviewer covers that.
- I did not read the Builder's return.

**Needed outside my surface:**
- The builder: fix piece 3 finding 1 (an open branch's state at events.js:281 and :300), and preferably findings 6 and 7.
- The check author, under a superseding brief: a locked case for an open pull request's branch and its pull request, which today nothing checks.

**Open questions:**
1. My launch instructions name docs/archive/OPERATING_MODEL_v2.5.1.md §12 and L-0112. Neither exists in this checkout: there is no docs/archive/, and governance/OPERATING_MODEL_VERSION reads 3.9.0. I followed AGENTS.md and .claude/agents/reviewer.md, as round 1 did.
2. Is the committer `Claude <noreply@anthropic.com>` on agent commits acceptable under AGENTS.md §1's "Never put model names in commits"? It is repository-wide, so this is the owner's or the Orchestrator's call, not a finding against these pieces.
3. A merged pull request reads `done` "Merged". J2 lists "Merged" as a desk word but gives no pull-request mapping. Should this be confirmed as J2's, or read as `other` "closed"? I treated it as J2's.
4. A commit's `who` is its git author name (events.js:139, :207), while J1 types `who` as "<login or role>". In every case the owner's name is "shumpmaster", but a commit made on another client could carry a display name. Should `who` be "not recorded" when the author name is not a known login or role?