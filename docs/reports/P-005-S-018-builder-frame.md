# P-005: the Builder's return on the pieces before the Build gate (brief docs/briefs/P-005-S-018-builder-frame.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH). The Builder ran 4 December 2026, 14:13 to 14:33 UTC (reported: 234,993 tokens, 55 tool uses, 1,174,666 ms), on a model different from the Check author's and the Reviewer's (D-056), on build/builder/S-018-frame (2e609222) and build/builder/S-018-github-kinds (bf26613c), both local. Its return follows unchanged.*

---

Both pieces are built and committed on local branches, nothing pushed or merged. Piece 3 (the GitHub reader) is partial: no `review` events yet, and `piece` is always "not recorded". All 17 GitHub-kind J1 cases and 18 of the 19 J2 cases pass. The full desk suite and the build pass on both tips.

**Tips**
- `build/builder/S-018-frame` (piece 1) is at `2e6092220c2e0dce2958d427aeee03c567c91b94`, from origin/item/P-005 (0e3c1676).
- `build/builder/S-018-github-kinds` (piece 3) is at `bf26613c94f6203aaf91df67a052e46f40f6201a`, from piece 1's tip. I did not rebase it.
- Both commits are by `builder <builder@agents.invalid>` with the brief's trailers (Agent-Session `.../builder-S018-frame-1`, Spec, Outcome). No model names appear in either message, and I left out the harness's Co-Authored-By lines because CLAUDE.md and your brief forbid AI co-author lines.
- `surface_guard.py diff` reports OK for both ranges (2 commits checked, none exempt).

**1. Changed, by file**

Piece 1 (frame):
- `tests/desk/S-018/adapter.mjs`: takes `<case file> <output file>`, reads only the case, makes no network call, writes `{case, result}` and exits 0.
  - It answers `colours` and returns `{not_built: true, reason: "not built: …"}` for every other kind, including `read` on this branch.
  - It lists the sixteen kinds: read, colours, view, waiting-list, widget-list, alert-run, action-page, notice-open, action-lanes, decoded-card, wait-count, unseen-count, device-log, device-log-link, value-targets, hand-check.
- `src/lib/states.js` (new) and its copy `src/public/lib/states.js`:
  - It holds J2's ten states, each state's colour as a library token name, and the desk's words (for example "Yours · waiting").
  - It also maps GitHub run, commit-status and deployment values to states.
  - The tokens are: `status-ok` for passed and done, `status-wait` for waiting on you, `status-bad` for failed, `text-2` (grey) for the rest. No new colour.
- `src/tools/build.mjs`: `states.js` added to the copy list.
- `tests/desk/s018-states.test.mjs` and `tests/desk/s018-adapter.test.mjs` (new). The first checks the tokens against `docs/design/library/tokens.json`.

Piece 3 (on top of piece 1):
- `src/lib/events.js` (new) and its copy `src/public/lib/events.js`: a pure `readGithubEvents(input, {ownerRequired})`.
  - It reads commits, merges, pull requests, branches, workflow runs (checks), commit statuses, deploys (deploy workflows and deployments) and runs GitHub no longer gives.
  - `who` comes from `Agent-Session` trailers and `Merged-By:` lines, never from `user`, `actor` or `merged_by`.
  - Writers are GitHub, the Orchestrator, `agent <role>` or "not recorded".
  - `offset_known` is false only for `-00:00`.
  - Re-run attempts follow the attempt before.
  - T11's plain title and outcome apply only to Service-Desk records made on or after 2026-12-01T02:20:43Z.
- `tests/desk/S-018/adapter.mjs`: `read` now returns `{events, sessions: []}`.
- `src/tools/build.mjs`: `events.js` added to the copy list.
- `tests/desk/s018-events.test.mjs` (new, 14 tests on made-up objects); `tests/desk/s018-adapter.test.mjs` updated.

**2. Why**
Pieces 1 and 3 of the brief: the adapter the locked checks run through, J2's states and colours, and the reader for GitHub's own kinds. They touch nothing S-019 changes.

**3. Verified**
- Frame, `node --test tests/acceptance/S-018/`: 398 tests, 29 passed, 367 failed, 2 skipped. The failures are checks of other pieces and fail with "not built".
- Frame, `node --test tests/acceptance/S-018/s018-j2-states.test.mjs`: the colours test and "J2 cases cover every listed value" pass.
- GitHub kinds, `node --test tests/acceptance/S-018/`: 398 tests, 76 passed, 320 failed, 2 skipped.
  - Passing: all 17 GitHub-kind J1 cases (branch, check, commit, deploy-approved, deploy-no-approval, merge-agent-commit, merge-chief-of-staff, merge-none, merge-orchestrator, not-kept, not-kept-unnamed, offset-unknown, pull-agent, pull-owner-head, rerun, plus awkward-more and other-project-forms).
  - Passing: J2 colours and 18 of the 19 J2 cases. The failing one is `S018-J2-model-step`, which is a project's own form.
  - Passing: AC1 (source, never-empty), AC2 (both), AC3 (owner commit and agent writer), AC5 (state in J2's set, `other` keeps the word), AC6 (offset, commit author time), AC7. Also J1's census and form checks, J1-rows and J11.
  - Failing: the other 320 are other pieces. The six AC tests below are included in that count.
- Failing AC tests:
  - AC1 T11: every event passes. It fails only on the non-vacuity line "no case yields a review event whose record holds T11's".
  - AC3 decision records: needs gate and decision events.
  - AC4: needs every kind drawn.
  - AC5 "no state shows unknown": the gate view.
  - AC6 verdict file: needs review events.
  - AC8: waiting on the owner.
- Full desk suite `npm --prefix src test` (it takes about 3 minutes): frame 1592 tests, 1592 passed, 0 failed, 0 skipped. GitHub kinds 1607 tests, 1607 passed, 0 failed, 0 skipped.
- `npm --prefix src ci` ran (the network allows it). `npm --prefix src run sync` then `npm --prefix src run build` gives "build: PASS (3 connected projects; 40 page modules in step)" on the frame tip and 41 on the GitHub-kinds tip. That is three copy-list changes per shared file.

**4. Undone**
- `review` events. GitHub's `reviews` objects are empty on every record, and the verdict files (J1 source (i), with T11's `Outcome:` line) are a project's own form, so I left them out. That is why AC1's T11 non-vacuity line, AC6's verdict-file test and J1-review-pr fail.
- `piece` is always "not recorded". Reconstructing it needs spec files (`Spec:` trailer, then `design_id`) and `milestones` needs more than a pull request's `Milestone:` line. I fill `milestones` from that line on pull requests and merges only.
- `waits_on_owner` is false everywhere (J4 is a later piece). `rolls_into` is null and `number` is null. `sessions` is `[]`.
- J2's "waiting" state is `waiting on you` only when `options.ownerRequired` is true. The default is false, so `queued`.
- Commit state is `done` when the commit is in `commits[]` or in a merged pull request's commits, else `unknown`. I chose that rule myself.
- The fifteen non-`read`, non-`colours` kinds answer "not built".

**5. Needed outside my surface**
- `src/lib/api.js` and `src/lib/github.js` (S-019's) will have to fetch and pass the objects in the `read` case's shape: `commits`, `branches` with `branch_commits`, `pulls` with `pull_commits`, `runs`, `approvals`, `statuses`, `deployments` with `deployment_statuses`, and `not_got`.
- The page does not load `events.js` or `states.js` yet. They are only in the copy list, and `src/public/style.css` has no status tokens, so a later piece has to add them.

**6. Open questions**
- Open pull request: I set `queued` with the word "Awaiting merge"; a draft is `running`/"Draft"; closed unmerged is `cancelled`/"Closed". J2 does not list pull request states, and J4 will decide when one waits on the owner.
- Branch with no branch record: I make a reconstructed branch event from a pull request's `head.ref`, with the pull request as support. Is that wanted for every pull request, given most branches are deleted after merge?
- Run GitHub no longer gives: its event is `unknown`/"Unknown", reconstructed, with the naming statuses as support, writer "not recorded". Reconstructed is my reading of AC2 and the writer is my choice.
- `project` is the repo name ("Service-Desk"), as J1's form says; the checks accept either form.
- T11's "taken" date is a constant in `events.js` (`T11_TAKEN`). When another project takes the form, or the desk can read the ledger itself, it needs a record to read.
- A deploy run whose workflow path contains "deploy" is a `deploy` event, and a deployment covering that run replaces it.
