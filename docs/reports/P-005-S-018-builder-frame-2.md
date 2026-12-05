# P-005: the Builder's return on fixing pieces 1 and 3 (brief docs/briefs/P-005-S-018-builder-frame-2.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH). The Builder ran 4 December 2026 from 23:26 UTC, on a model different from the Check author's and the Reviewer's; tips a311606b (frame) and 1988e329 (GitHub's kinds), both local. Its return follows unchanged.*

---

All eight in-scope fixes are done on the two local branches, and nothing is pushed or merged. The locked checks pass in the same numbers as the reviewers saw: no case gained or lost. Tips:
- build/builder/S-018-frame: a311606baa438c14edfdf4e371abb2fdd3ce5618
- build/builder/S-018-github-kinds: 1988e3292e6dd7f9cddbd9714e0f92cfc484e19d. It was rebased onto the new frame tip. The old frame commit is 2e609222 and the old kinds commit was bf26613c. The kinds branch holds two commits above the frame tip: a102352d, the rebased reader, and 1988e329, the fixes.

**1. Changed**
- Piece 1, src/lib/states.js and its identical copy in src/public/lib/states.js:
  - `STATE_PARTS` has done and passed keeping `status-ok-mark` with tag `text-2` and no `tagBg`.
  - It adds `running` and `queued` with mark `surface` and `markGlyph` `text-2`.
  - tests/desk/s018-states.test.mjs has a new test for both.
- Piece 3, src/lib/events.js and its identical copy in src/public/lib/events.js. tests/desk/s018-events.test.mjs has 5 new tests and one old assertion updated.

**2. Why**
- These are the two reviewers' blocking findings and the non-blocking ones the brief named.

**3. Verified**
Each tip was checked as follows:

| Check | Frame a311606b | Kinds 1988e329 |
|---|---|---|
| `node --test tests/acceptance/S-018/` | 398 tests, 29 pass, 367 fail, 2 skipped | 398 tests, 76 pass, 320 fail, 2 skipped |
| `npm --prefix src test` | 1593 of 1593 pass | 1612 of 1612 pass |
| `npm --prefix src run build` | PASS, 40 page modules | PASS, 41 page modules |
| `surface_guard.py diff --range origin/item/P-005..build/builder/S-018-frame` | OK, 2 commits | not applicable |
| `surface_guard.py diff --range build/builder/S-018-frame..build/builder/S-018-github-kinds` | not applicable | OK, 2 commits |

- The 2 skips are J17 and J8's copy test, as before.
- J2 at the kinds tip: the colours check, the coverage check and all 18 run and commit-status value cases pass. Only S018-J2-model-step fails, because it needs the dispatch log, a later piece.
- J1 at the kinds tip: the same 17 cases pass as at the reviewed tip. The two J1-rows checks and the case-set check also pass. I did not re-list them one by one.
- I checked that `cmp` shows each lib file and its public copy byte-identical.
- The adapter's frame is unchanged.

**4. Item by item**
- Piece 1, design reviewer 1: done and passed now keep the disc and take a `text-2` tag with no background.
- Piece 1, design reviewer 2: running and queued now get the grey hourglass, `text-2` on `surface`.
- Piece 3, reviewer 1: a merge commit with an agent's `Agent-Session:` trailer and no `Merged-By:` line now has `writer` set to that agent ("the Orchestrator" for the Orchestrator). A new test checks the shape of S018-J1-merge-agent-commit and a builder variant.
- Piece 3, reviewer 2 and design reviewers 1 and 2: an open, draft or closed-unmerged pull request is now `other`, with GitHub's `state` value as its word. A merged pull request stays "Merged".
- Piece 3, reviewer 3: a closed branch is now `other` with GitHub's word, "closed".
- Piece 3, reviewer 4: a commit's `who` no longer falls back to `author.login`. With no git author name it is "not recorded".
- Piece 3, reviewer 5: a gone run now takes `who` from the commit its status names, with `reconstructed` true and that commit added to its support. `writer` is "GitHub", or "not recorded" if no commit gives an agent.
- Piece 3, design reviewer 3: a deployment with no description and a gone run now show "not recorded" as their title. The made-up "Deployment to ..." and "Workflow run ..." titles are gone.
- Left as they are, as the brief said: reviewer 6 (the uptake date in the code), reviewer 7 (the outcome sentence) and reviewer 8 (`waits_on_owner`). All three are later pieces.

**5. Undone**
- The three left items above.
- The kinds branch commit `bf26613c` and the frame commit `2e609222` are superseded by the rebase. Their old hashes are still in the earlier return and reviews.

**6. Needed outside my surface**
- Nothing.

**7. Open questions**
- A draft pull request shows the same word, "open", as a plain open one. GitHub's REST `state` is "open" for both, and `draft` is a separate flag. Giving a draft its own word would need a ruling, so I invented none.
- Branches with an open or draft pull request still read `running` with "Running". The brief only named closed branches. This also needs the owner's ruling on pull-request states.