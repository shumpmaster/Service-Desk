## Builder, piece 15 (the sweep), round 2: return

Branch `build/builder/S-020-sweep`, worktree /tmp/claude-0/s/370755368728/scratchpad/wt-sweep. Round 2 is one commit, **ec20780a**, on top of 88cc13f4. It is pushed: the remote head is ec20780a506e9fc92eca6226dde99dbfaf1d6332. The commit is by `builder <builder@agents.invalid>` (author and committer). It ends with one trailer paragraph (Outcome, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-15b`, `Spec: S-020`), with no co-author lines and no model names.

The two blocking findings now have tests, and both tests fail when their fix is reverted. Items 3 to 7 are done, and no locked runner result changed.

### What changed, and why
1. **N-2's test (blocking).** New test in tests/desk/s020-sweep.test.mjs, "N-2: the list's time is the time its cycle began…". It runs the real scheduler on the fakeClock, and each poll answers 4 s after it is asked. It checks four things:
   - `pageReads().at` is the cycle's start, at its poll, and at least 4 s before the read's `ok` time;
   - the page's `listAt` equals that time;
   - `markSeen` writes a look earlier than an event made while the cycle ran;
   - `bellModel` then still counts that event as new.

   The clock moves in 250 ms steps so the cycle's promises settle near its start.
2. **The Now row's test (blocking).** New model test: with the list read 2 h before the desk read, the Now row says "Read 2 h ago", never "Read 1 min ago". With no list time, it uses the desk's own read.
3. **Leaving the page for a core screen (L-0070).**
   - timeline.js has a new `leftTimeline()`. It calls `world.left(wanted)` for the page last shown and then forgets it.
   - sandbox.js calls it in the core-screen branch, beside `leftPlace` and `forgetSaid`.
   - Two tests: one on the timeline (left once, and wanted again when shown again), and one through the sandbox page (`loadSandbox`), which wraps `desk.wantPage` and `desk.leavePage`. Going to `#/` leaves the page once, Waiting leaves nothing more, and opening the page again wants it again.
4. **"No estimate yet" on a reached milestone's Ahead row.** It is back on the row (tl-ahead.js, `msRow`), in both lib copies, as the card already has it. The sweep-ahead test now asserts that every row, the reached M2 and M3 included, carries "No estimate yet" beside "Reached".
5. **Piece 10 round 11, before and after 4 minutes.** New test beside :264. At 2 and 3.9 minutes: "Checking", no banner, and never "Can't read since". At 5 minutes: still "Checking", and AC14a's banner "Late: no read has worked in the 5 minutes since the desk opened." is on the page.
6. **Map focus as a behaviour test.** The source-read test at s020-sweep-ahead.test.mjs:107 is replaced by a fake-DOM test that drives the page through timeline.js. After a cut, and after "Show everything", focus is on `details.tl-mfd > summary`.
   - tests/desk/fake-dom.mjs now understands the `>` child combinator, which tl-map's own query uses.
   - The focus checks compare elements by identity, because a failing deep compare of fake elements ran out of memory.
7. **Design follow-ups.**
   - **Sessions sheet words (tl-page.js `sessionsNone`).** The sheet now says why none is listed. On the real Service-Desk records it renders: "74 AI sessions' lines are read, but none of them records which project it worked on, so none is listed here. The list's commits name 184 AI sessions; the newest of their commits is by the scheduler, 6:31 pm." There are variants for one session, for lines that name other projects, and for no lines at all.
   - **At work now (:658).** It now reads "The last: a commit by the scheduler, 6:31 pm", so the scheduler is not called a session. The tests are updated and extended.
   - **Gaps (timeline.css).** `.tl-blnot { margin-top: 8px }` is added. `.tl-ah-p + .tl-ah-p { margin-top: 8px }` sets 8 px between lines and keeps the 6 px gap under the heading.
   - The two raw colours are left as they are.

### What I verified
- **Revert checks**, each run on the real files and then restored; `git status` was clean afterwards:

  | Revert | New test |
  |---|---|
  | `st.pageAsOf = st.lastSuccessAt` | fails |
  | `agoWords(at, …)` | fails ("Read 1 min ago") |
  | sandbox's `timeline.leftTimeline()` removed | sandbox test fails |
  | tl-map's fallback to the filter button removed (public/lib copy, the one timeline.js loads) | map focus test fails |

- **`npm --prefix src test`:** 1964 tests, 1963 pass, 0 fail, 1 skipped. The skipped one is s020-first-open; run alone with the clones it passes (1/1).
- **Build:** "build: PASS (3 connected projects; 58 page modules in step)". `cmp` shows every file in src/public/lib identical to its src/lib copy.
- **surface_guard** on 0786129a..HEAD: "OK: 6 commit(s) … checked", exit 0.
- **Locked runners** at 88cc13f4 and at ec20780a, run in detached worktrees with `S018_CLONES` set, a TMPDIR per run emptied after it finished, and S-025 in its own job. The pass, fail and skip counts are identical on both sides:

  | Runner | Pass / fail / skip |
  |---|---|
  | S-020 | 330 / 109 / 79 |
  | S-023 | 344 / 101 / 80 |
  | S-024 | 353 / 100 / 80 |
  | S-025 | 395 / 101 / 80 |

  No test changed result and none was added or lost. No test failing on both sides has a different message once stack frames are set aside; the only differences in those blocks were stack frames, which vary from run to run.
- **Chromium** (real style.css, sandbox.css and timeline.css on `html.sb.tl-page`), 360 and 414 px, light and dark, base against head:
  - The bell's "What waits on you is in Needs you" line has a 10 px gap above it at base and 8 px at head, measured from `.tl-blrows`.
  - In the no-plan Ahead card, the gap between its two `.tl-ah-p` lines is now 8 px.
  - No page errors and no sideways scroll on any shot.
  - Shots are in /tmp/claude-0/s/370755368728/scratchpad/sweep2/look/ (blnot-head.png, ahead-cmp.png, and the base-*/head-* folders).

### What is undone
- **Home's phase before the first whole read: left as the brief says, for you to take to the owner.** Home keeps the status-file phase until the page's list is read whole, so before the owner opens the page, home can say Discovery where the page says Build.
- Nothing else from the brief is undone.

### Needed outside my lane
None.

### Open questions
1. The sandbox test wraps `desk.wantPage` and `desk.leavePage` on the desk object `startSandbox` returns. If the Reviewer would rather see the effect on the reads themselves (no `active` part in later polls), that needs the fake server to report its rate room. The scheduler-level test at s020-sweep.test.mjs already covers that effect for `world.left`.
2. Should the fake-DOM child-combinator support in fake-dom.mjs, which is shared by other tests, get a test of its own? Every existing desk test still passes with it.

### Files
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/src/public/timeline.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/src/public/sandbox.js
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/src/public/timeline.css
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/src/lib/tl-page.js (and src/public/lib/tl-page.js)
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/src/lib/tl-ahead.js (and src/public/lib/tl-ahead.js)
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/tests/desk/s020-sweep.test.mjs
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/tests/desk/s020-sweep-ahead.test.mjs
- /tmp/claude-0/s/370755368728/scratchpad/wt-sweep/tests/desk/fake-dom.mjs
- Run records: /tmp/claude-0/s/370755368728/scratchpad/sweep2/ (base-*.tap, head-*.tap, cmp.py, msgcmp.py, run.sh, look/)

I stopped only processes I started, and removed my run worktrees and the backup files from the revert checks. Nothing here came from memory, which held no notes.
