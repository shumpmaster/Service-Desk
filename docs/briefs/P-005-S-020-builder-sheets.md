# Brief: the Builder builds the sheets, the reader, the checks list, the session views, the key and Words (S-020, M7, the sizing order's piece 12)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 18 December 2026, under the owner's answer to the piece 10 stop card, "Short spec, then finish (Recommended)": pieces 11 to 15 go ahead where they do not depend on the page's reads.*

surface owner: builder   specs: S-020, with S-022, S-023 and S-024 (all frozen)   budget: one session
Worktree: /tmp/claude-0/s/314175813734/scratchpad/wt-builder12, on `build/builder/S-020-sheets` from build/builder/S-020-page at 225de94f (piece 10 as it stood after its third round; it waits on S-025, a short spec for the page's reads). `npm --prefix src ci` is done.
The repository copies: /home/user/Service-Desk, /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio, at full history. Run every locked check with `S018_CLONES=/home/user`, and set `TMPDIR` to a folder of your own under /tmp/claude-0/s/314175813734/scratchpad, emptied after each run (a locked test leaves 250 MB clones in TMPDIR).
Commit with `git -c user.name=builder -c user.email=builder@agents.invalid commit`; subject a plain title; trailer paragraph `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12`, `Spec: S-020`, `Outcome: <one plain sentence>`. No model names, no co-author lines. Do not push or merge. Commit as you go.

In scope: src/lib/** and their byte-identical copies in src/public/lib/ and src/tools/build.mjs's list; src/public/timeline.js and src/public/timeline.css; tests/desk/** (your tests in tests/desk/ itself; the adapter tests/desk/S-018/adapter.mjs and view.mjs). Out of scope: **the page's reads** (src/lib/github.js, src/lib/api.js, src/lib/scheduler.js's read and budget logic, and how timeline.js's pageForm, openBranches and deskWorld read: S-025 will settle them; do not change them); no core screen changes; no tests/acceptance/**, checks/**, specs/**, governance/**, docs/design/**, src/notify/**, src/functions/**, src/config/**, src/package.json.

## Where things stand (at 225de94f)
- `node --test tests/acceptance/S-024/` (the Build gate's run), `tests/acceptance/S-023/` and `tests/acceptance/S-020/`; `npm --prefix src test`: 1775 of 1775 with S018_CLONES. Run them yourself first and keep the outputs for the compare by test name.

## This piece
1. **An event's sheet and the record reader (AC13):** KindSheet (DecodedCard for a full kind, AC57) with its Records part, one row per record, plain title first and file in grey; RecordReader inside the desk (opening paragraph first, then sections; Open on GitHub at the foot, at the version read); the links its records give; the checks list (CheckList); the session tag (SessionLink: Claude or Run, as AC13 says). The reader opens a file the desk has already read, or a file read of the kind S-020:553 already allows; add no new kind of read.
2. **The session views (AC51):** a session's start and handover as items in the list at their times (SessionItem, SessionName), the handover card with its parts, Read the handover and Open in Claude; SessionList opened from the start. Placement stays as built (AC51; the AC49 question is with S-025).
3. **The key and the Words sheet (AC53):** PlainTitle everywhere the desk names something; the card map's glossary words (docs/design/cards/README.md:45-69) and no other names for the roles; each thing that waits has one kind and one name everywhere (T14, J4's `kind` and `name`); the Words sheet (Glossary) from the ? and the key.
As the frozen design (docs/design/mockups/timeline-v56-craft.html, library 72) draws them; add nothing.

## Rules
Three changes per shared file outside src/lib/tl-*.js; tests in tests/desk/ itself, including at least one that drives the DOM path for each sheet (open, Escape, close mark, scrim); never edit tests/acceptance/**, checks/**, specs/** or governance/**; a locked check that contradicts the spec, or the spec the code, stops that part and is reported with file and line; every word 4.5:1 or better in both themes, tokens only; if the piece is too large, commit a coherent part and say what is left. No `due_at` is ever a guess.

## Done means
The three locked runs compared by test name with 225de94f (no test that passed fails); `npm --prefix src test`; `npm --prefix src run build`; `cmp` of each copied file; `python3 governance/checks/surface_guard.py diff --range 225de94f..build/builder/S-020-sheets --branch build/builder/S-020-sheets`. Return in plain English first ("What this means for you"), then what changed, why, what you verified, what is undone, what you need outside your lane, and open questions.
