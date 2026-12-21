# Brief: the Builder takes S-023 and S-022 into the built pieces (M7, piece 9's follow-on round)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 11 December 2026, under the owner's rulings "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md), "Approve and freeze (Recommended)" for S-022 and S-023 (decisions/questions/P-005-s022-freeze.md, -s023-freeze.md), and the start prompt "Send the Builder S-023's changes with S-022's builder items, each round reviewed before it joins item/P-005".*

surface owner: builder   specs: S-020, S-022, S-023 (all frozen; S-022 and S-023 extend S-020)   budget: one session
Worktree: /tmp/claude-0/s/314175813734/scratchpad/wt-builder, on `build/builder/S-020-due` from item/P-005 at a6b0fbf4 (the reader, pieces 8 and 9, S-022's and S-023's locked checks). `npm --prefix src ci` is done.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit`; subject a plain title; trailer paragraph `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-S020-due`, `Spec: S-023` (or `Spec: S-022` for a commit that serves only S-022), `Outcome: <one plain sentence>`. No model names, no co-author lines. Do not push or merge. Commit as you go.

In scope: src/lib/** and their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list; src/public/timeline.js and src/public/timeline.css; src/lib/api.js and src/lib/github.js only for the reads S-023 J1 names (as pieces A and B extended them); tests/desk/** (your tests in tests/desk/ itself; the adapter tests/desk/S-018/adapter.mjs and view.mjs). Out of scope: no core screen changes, no tests/acceptance/**, checks/**, specs/**, governance/**, docs/design/**, src/notify/**, src/functions/**, src/config/**, src/package.json.

## Where things stand (measured by the Chief of Staff at a6b0fbf4)
- `node --test tests/acceptance/S-023/` (the run the Build gate reads from S-023's freeze): 525 tests, 223 pass, 222 fail, 80 skipped.
- `node --test tests/acceptance/S-020/`: 518 tests, 215 pass.
- `npm --prefix src test`: 1698 of 1698 pass.
Run them yourself first from the worktree's root and keep the outputs for the compare.

## This round
1. **S-023, every due time from a record (AC1, AC2, AC3; tests/acceptance/S-023/README.md):**
   - J4's `due_at` by kind as AC1 says: a gate card from the main-line commit that adds its card to queue/; a question from the main-line commit that brings its file to main (the owner's "When first listed (Recommended)"); a decision card from when its rule first shows it; a deploy from its deployment's first `waiting` status; a missing card by AC2, from the status file's history (`file_history`) and its earlier version (`files_at`).
   - Of several hold cards, the newest is told only once every one's adding commit is read; the older ones are then not entries.
   - An unread record keeps the project's being-read state, "Checking <project>…" (AC3), never "not recorded", never a neighbouring time. This replaces piece 9's interim "not recorded" for a field no record holds yet.
   - Read the new case fields `file_history`, `files_at`, the view's `opened_at` and per-project `kept` (S-023 README) in the adapter.
   - Read the deployments and their statuses the page needs for the deploy rule (piece 9 left `pending_deployments` unread: take it now).
2. **S-023 AC14a:** the first-open Late banner with the owner's words exactly, as specs/S-023.md AC14a says, AC14's component, colour and place.
3. **S-022's builder items (specs/S-022.md AC1 to AC12, AC14):** fixed phase numbers with only phases that have events drawn, unplaced events from 5 (AC1-AC3a); the stall clock that restarts at each later record, checks steps included (AC4, AC5); the reader's corrections AC6 to AC12; and AC14's dark selected tab in src/public/timeline.css (`.tl-tab[aria-current="page"]` dark: library `accent-text` #6cb4ff on `fill-selected` #3a3a3c; light unchanged). Name in your return the check run at dispatch-log 2026-12.jsonl:77, which will read `stalled` (S-022:172).
4. **The Design reviewer's follow-up 1 from piece 9** (reviews/S-020-pieces/_design-home-round3.md on main): on a project that first can't be shown and then can't be read, the can't-read block uses the kept read's time (`keptAt`) when set, so the row and the block agree.

## Known short cases (do not work around)
Some locked J4 cases list entries whose due record their read does not hold: hold cards ci-hold-36132341d06c, -5c01bb4f4ce3, -821406df0efa and questions/P-003-baseline-proof.md, in several S-018 J4 cases and in S-023's own copies (reviews/S-023/_critic-checks.md finding 1). A build that follows AC1 and AC3 cannot pass those; they are with the Definer, the Check author and the owner. Never guess a time to pass them. List every test that stays red for this reason, with the case and entry.

## Rules
Three changes per shared file outside src/lib/tl-*.js; tests in tests/desk/ itself; never edit tests/acceptance/**, checks/**, specs/** or governance/**; a locked check that contradicts the spec, or the spec the code, stops that part and is reported with file and line; the design is frozen (v56, library 72) but for AC14a's words and S-022 AC14; no core screen changes; if the round is too large, commit a coherent part and say what is left.

## Done means
The summary lines of: both locked runs before and after, with a compare by test name (no test that passed before fails now); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range a6b0fbf4..build/builder/S-020-due --branch build/builder/S-020-due`; `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the tip commit and the lines of code and tests added; starting `## What this means for you`.
