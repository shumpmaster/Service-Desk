# Brief: the Builder builds a project's page, and the page's remaining reads (S-020, M7, the sizing order's piece 10)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 12 December 2026, under the owner's ruling "In pieces, here (Recommended)" (decisions/questions/P-005-m7-build-route.md) and the start prompt "keep building M7's pieces 10 to 15".*

surface owner: builder   specs: S-020, with S-022 and S-023 (all frozen; S-024 is frozen too and its locked checks are being written)   budget: one session
Worktree: /tmp/claude-0/s/314175813734/scratchpad/wt-builder10, on `build/builder/S-020-page` from item/P-005 at 69f0fa21 (the reader; pieces 8 and 9; the S-023 and S-022 round). `npm --prefix src ci` is done.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, at full history. Run every locked check with `S018_CLONES=/home/user`. Read them; never write to them.
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit`; subject a plain title; trailer paragraph `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-S020-page`, `Spec: S-020` (or `Spec: S-023` for a commit that serves only S-023's reads), `Outcome: <one plain sentence>`. No model names, no co-author lines. Do not push or merge. Commit as you go.

In scope: src/lib/** and their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list; src/public/timeline.js and src/public/timeline.css; src/lib/api.js and src/lib/github.js only for the reads S-020:553 and S-023 J1 allow; tests/desk/** (your tests in tests/desk/ itself; the adapter tests/desk/S-018/adapter.mjs and view.mjs). Out of scope: no core screen changes, no tests/acceptance/**, checks/**, specs/**, governance/**, docs/design/**, src/notify/**, src/functions/**, src/config/**, src/package.json.

## Where things stand (at 69f0fa21)
- `node --test tests/acceptance/S-023/` (the Build gate's run until S-024's checks land): 525 tests, 247 pass, 198 fail, 80 skipped. `node --test tests/acceptance/S-020/`: 518, 234 pass. `npm --prefix src test`: 1724 of 1724.
Run them yourself first and keep the outputs for the compare.

## This piece
1. **A project's page (AC11, AC12, AC49, J15; the sizing order's piece 10):** the page's list with its phases and milestones as rows, folded unless opened (TopPills); opening a fold, or scrolling past the earliest event shown, loads earlier events in pages, back to the first record, never all at once on opening; a quiet project's month as one line (ProjectStates); each page's as-of time (AC14); the fixed centre (FixedCentre); which milestones a piece feeds (AC12, LevelRails); At work now (AC49: open Chief of Staff sessions from the session lines, and the pipeline from GitHub's run status, J15) and its sheet (SessionList, the parts AC49 names). S-022 AC1 to AC3's numbering in the drawn rows (the locked AC47 tests at :60, :61 need them). As the frozen design (v56, library 72) draws them; add nothing.
2. **The page's remaining reads (named left in docs/briefs/P-005-S-020-builder-due-rulings-1.md ruling 6 and -rulings-2.md, and the Reviewer's round 2 notes):**
   - the deployments and their statuses, so a waiting deploy is dated on the page rather than keeping the project at "Checking";
   - a file's earlier version (S-023 J1, specs/S-023.md:95, "file-history and file reads of the kinds :553 allows"): for a missing card's status file and for a decision card's notes changed after reaching main;
   - the portfolio's file histories;
   - a missing card's history `oldest` from the main line, not a branch commit;
   - a run attempt with two deployments: never date from a later deployment while an earlier one's statuses are unread (reviews/S-020-pieces/_reviewer-due-round2.md on main, "Not blocking").
   Each within the 30-request call and the read cycle's cap (S-020:553); measure and report the first-open request count for Service-Desk (S-023 Risks).
3. **Carried open, decide nothing:** the Design reviewer's three questions (docs on main: reviews/S-020-pieces/_design-due-round1.md, open questions) stay as built.

## Rules
Three changes per shared file outside src/lib/tl-*.js; tests in tests/desk/ itself; never edit tests/acceptance/**, checks/**, specs/** or governance/**; a locked check that contradicts the spec, or the spec the code, stops that part and is reported with file and line; the design is frozen; no core screen changes; if the piece is too large, commit a coherent part and say what is left. No `due_at` is ever a guess, a neighbouring time or "not recorded" (S-023 AC1).

## Done means
The summary lines of: both locked runs before and after, with a compare by test name (no test that passed before fails now); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range 69f0fa21..build/builder/S-020-page --branch build/builder/S-020-page`; `python3 governance/checks/v3_checks.py scope --base 69f0fa21`; `git status` clean.

Return the six-part contract: changed (by file) · why · verified (command + output) · undone · needed outside your surface · open questions; with the tip commit and the lines of code and tests added; starting `## What this means for you`.
