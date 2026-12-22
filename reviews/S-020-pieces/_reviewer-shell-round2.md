Verdict: PASS
Outcome: The two new commits leave every core address and core screen working as before, cannot throw on a core path even with storage blocked, and break no test that passed in round 1; I found no blocking defect.

*The Reviewer's focused confirmation on M7 piece C's round-2 commits (34672f2c..5fd66a2f, build/builder/S-020-shell), verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 15:10 to 15:16 UTC).*

Scope: I checked only the delta 34672f2c..5fd66a2f (24a6da2e, 5fd66a2f) on build/builder/S-020-shell, in the worktree /tmp/claude-0/s/954784658202/scratchpad/wt-builder3. The tip is 5fd66a2f and `git status` is clean. Round 1's runs are the baseline.

What I ran:

| Check | Round 1 (34672f2c) | Now (5fd66a2f) |
|---|---|---|
| `S018_CLONES=/home/user node --test tests/acceptance/S-020/` | 512 tests: 198 pass, 235 fail, 79 skip | 512 tests: 198 pass, 235 fail, 79 skip |
| S-019 s019-j13-addresses | 15/18 | 15/18 |
| S-018 d2-j13-addresses | 4/15 | 4/15 |
| `npm --prefix src test` | 1663/1663 | 1669/1669 |

- **Name-by-name compare** (/tmp/claude-0/s/954784658202/scratchpad/rvd/cmp.py against the round-1 TAP files):
  - S-020 acceptance, S-019 J13 and S-018 J13: 0 regressions and 0 new passes.
  - Desk suite: 0 regressions. The 6 new passes are the new tests in tests/desk/s020-shell.test.mjs.
  - New TAP files: /tmp/claude-0/s/954784658202/scratchpad/rvd-s020.tap, rvd-s019j13.tap, rvd-s018j13.tap and rvd-desk.tap, all in that same scratchpad folder.
- **Build:** `npm --prefix src run build` printed "build: PASS (3 connected projects; 51 page modules in step)".
- **Copies:** `cmp` of src/lib and src/public/lib for tl-address.js, tl-place.js and tl-shell.js found all three identical.
- **Surface guard:** "OK: 5 commit(s) in 07a461ff..build/builder/S-020-shell checked", exit 0.
- **Commit identity:** both new commits have author and committer `builder <builder@agents.invalid>`, with Agent-Session, Spec: S-020 and Outcome trailers. There are no model names and no co-author lines.
- **Files changed:** src/lib, src/public (sandbox.js, timeline.js, timeline.css) and tests/desk (S-018/view.mjs, s020-shell.test.mjs). No existing core-screen test was edited.

Findings

1. Non-blocking (confirms): no core address changes its route.
   - I re-ran round 1's 36-address `parseRoute` compare: /tmp/claude-0/s/954784658202/scratchpad/rv-scripts/routes.mjs, base rv-base vs the new src/public/sandbox.js.
   - As in round 1, only `#/t` and `#/t/` differ: they now open the timeline.
   - The delta to sandbox.js only renames calls. It also adds `createTimeline(store)` at :5436, and `timeline.forgetSaid()` at :5534 on the core-draw path.

2. Non-blocking (confirms): the new timeline calls cannot throw on a core path, including when storage is unavailable.
   - `createTimeline` (timeline.js), `forgetSaid`, `saveSaid`, `keepPlace` and `restorePlace` each guard their store access with try/catch. src/lib/store.js also guards every read and write itself.
   - `forgetSaid` does nothing when no line is held.
   - Script: /tmp/claude-0/s/954784658202/scratchpad/rvd/storage.mjs.
     - Four kinds of storage: localStorage that throws on every call; no localStorage; a stored line with an object `code`; and unparseable JSON under `desk-tl-said-v1`.
     - Three starting addresses: `#/`, `#/t/p/notconnected` and `#/t/`.
     - Each run then walks `#/`, `#/waiting`, `#/p/Service-Desk`, `#/since` and `#/values`, then `#/t/`.
   - Every core address kept its hash and drew no `.tl`. There were no exceptions and no unhandled rejections.
   - Round 1's finding 8 is fixed: after a core screen, `#/t/` shows 0 not-found lines.
   - The line now survives a reload and is cleared once a core screen is drawn. Successive reloads drew 1, 1, 0, 0 lines, and the stored key was cleared after `#/`.

3. Non-blocking: a stored line with a non-string `code` stops the timeline from drawing (timeline pages only).
   - `createTimeline` checks only `v.line.words` before trusting the stored line. `shellTree` then puts `code` into a span, and `domOf` (timeline.js:26-36) throws on an object with no `attrs`.
   - Repro: /tmp/claude-0/s/954784658202/scratchpad/rvd/tamper2.mjs stores `{address:'#/t/', line:{words:'x', code:{evil:1}}}` and opens `#/t/`.
   - The page shows "Can't show the desk: Cannot convert undefined or null to object…" until the owner opens a core screen. Core screens are unaffected (`#/` drew normally).
   - Only the page itself writes this key, so this needs corrupted storage. It should be checked when the line's shape is next touched.

4. Non-blocking, carried as a risk: the new `html.tl-page body` padding rule reaches a core page only if a core draw fails partway.
   - The `tl-page` class is added only in the timeline branch (sandbox.js:5524) and removed on every core draw at :5607. The rule therefore cannot reach a core screen that draws normally, and the storage.mjs walk confirmed this.
   - Two cases where the class stays on longer:
     - The Waiting redirect returns at :5539 before :5607. This lasts only one draw, because the redirected draw then removes the class.
     - `renderHome` at :5603 is not wrapped in try/catch, so if it throws the class stays on. The core error screen would then get the timeline's body padding and lose `html.sb body`'s bottom room, because timeline.css loads later with equal specificity.
   - The same pattern already existed in round 1 for the background rule. I reasoned this from the code and did not reproduce it.

5. Non-blocking, for the Design reviewer or Orchestrator: the kept line stays tied to the address it was shown on.
   - After an unconnected project sends the owner to `#/t/`, the line "Can't find notconnected: it is not a project the desk reads" comes back on every reload or bare open of `#/t/`, however much later, until the owner opens another place or a core screen.
   - It comes back even if that project has since been connected, because `view` keeps the saved line whenever the address matches.
   - This reads AC48 together with AC10. Someone with the authority to decide should confirm that reading.

6. Non-blocking (confirms): round 1's finding 2 edge case is fixed.
   - `#/t/p/Service-Desk/Extra` now opens the project with a line naming the unread part, instead of home (tl-address.js resolvePlace, `joinRepo:false`). The new desk test covers this and passes.

7. Process disclosure.
   - My wait command used a glob over the session's task output folder, and it printed part of another agent's transcript (a28307e15b4b37953).
   - The visible part was the Builder's dispatch prompt and a tool list; the output was cut off. I did not see the Builder's summary of its own work, and none of the findings above depend on that output.

Open questions
- For the Orchestrator or Design reviewer: is the reading in finding 5 the intended AC48/AC10 behaviour? That is, should the not-found line come back on home across reloads, with no time limit, until the owner moves on?
