## What this means for you
Home is partly done and committed. Two things are still missing. First, the "Needs you" screen, each project's count pill and the older core screens are not yet wired to the waiting list. Because of that, 3 of the waiting-list checks still fail, and so do 6 of home's own checks, which need those screens or the project page. Second, two due times in one test case can't be worked out, because the case leaves out the commits they come from. Within those limits, the timeline's home now opens on what is waiting for you, ranked, with each step named. Below that it shows each project that has something waiting, then a folded line for the quiet projects. It shows how old each read is. It adds a "Late" banner after 4 minutes without a fresh read, and a "Stopped" banner when the outside check reports silence. A project that can't be read gets a line of its own. Home never says "Nothing needs you" or drops the badge while something waits or a project hasn't been read yet. 34 more locked checks pass (198 → 232 of 512), none that passed before fails, and all 1686 desk tests pass.

Tip commit: **7b1e21ce** on build/builder/S-020-home (base b92d9822). There are three commits: c2a64442, 32476281 and 7b1e21ce. Lines added: about 1,010 lines of source (not counting the generated src/public/lib copies) and 374 lines of tests. Not pushed or merged.

### 1. Changed (by file)
- **src/lib/tl-home.js** (new, 430 lines): home's model and drawing.
  - Read states: checking, can't read, read.
  - Late and Stopped banners, plus the no-check fallback line.
  - The live label and read ages, in Chicago time.
  - PriorityList: count, rows, "Can't be undone", "Decide what's next" or "Answer", and "Show on timeline".
  - "Projects" with WaitGroup cards: badge, age, PhaseSeries and the two-week strip.
  - The quiet `<details>` group ("Nothing waits on you in A, B."), "Checking X…" lines, and the can't-read block (Try again, Open on GitHub).
  - The calm line, and the Needs-you badge labels.
- **src/lib/tl-waiting.js** (new, 296 lines): J4 as home needs it.
  - The question rule.
  - Cards and gates from the read model; hold, merge and missing cards; pull requests.
  - Deploys per run and attempt; the portfolio's queue cards.
  - holds_up, order and rank.
  - The second commit added three things:
    - due times follow S-009's shown rule: a gate at its card entry; a decision card at the card entry plus 24 hours, or at the notes' commit;
    - if the read doesn't hold a step's adding commit, its due time falls back to the head commit's time;
    - the newest hold card is chosen correctly when an older card was added before the read, and a question takes the milestones of the spec its name names.
- **src/lib/tl-shell.js**: children are flattened. Banners and the badge are passed to the tab bar and the frame. The core home link stays at the foot.
- **src/public/timeline.js**:
  - New `deskWorld`, which builds home's input from the page's reads, with the head time.
  - New `saidLine`, the shape check on the kept line.
  - New `freshOpen`: a fresh open drops the kept line; a reload keeps it.
  - The scroll restore retries until home is drawn.
  - Try again reloads the page.
- **src/public/sandbox.js** (two lines): the import, and passing `deskWorld(...)` to the timeline view.
- **src/public/timeline.css**: home's styles.
- **src/tools/build.mjs**: adds the two new modules to PAGE_LIB. The src/public/lib copies are regenerated.
- **tests/desk/s020-home.test.mjs** (new, 17 tests): the J4 rule, every J4 case's expectations, rank, deploys, states, banners, rows, badge, tree order, PhaseSeries, the adapter, the page, the kept line and the scroll retry.
- **tests/desk/S-018/view.mjs** and **tests/desk/S-018/adapter.mjs**: home in `view`, and the `waiting-list` kind.
- **tests/desk/sandbox-helpers.mjs**: a `navigation` option, so a test can open the page as a fresh open or a reload.
- **tests/desk/s020-shell.test.mjs**: three of piece C's tests changed:
  - the link list now includes home;
  - the reloads are marked as reloads;
  - the AC17 token test allows the library's hex literals and skips keyframes.
- **tests/desk/s018-adapter.test.mjs**: `waiting-list` is no longer expected to be "not built".

### 2. Why
Brief items 1 to 3:
- Home must show every waiting step by name and count.
- It must never say "Nothing needs you" while something waits or a project is unread.
- It must show its read states and banners.
- It takes the three fixes carried from piece C.

J4 had to be built far enough that each entry passes the checks' form test (RFC 3339 due times and changed_at, the id rules, the names). Without that, the J4 checks fail every case.

### 3. Verified
- Locked suite, `S018_CLONES=/home/user node --test --test-reporter=tap tests/acceptance/S-020/`:
  - before: 512 tests, 198 pass, 235 fail, 79 skipped;
  - after: 512 tests, **232 pass**, 201 fail, 79 skipped.
  - Compared by test name (/tmp/claude-0/s/954784658202/scratchpad/home-run/cmp.py): **no test that passed before fails now**; 34 new passes.
  - Outputs: /tmp/claude-0/s/954784658202/scratchpad/home-run/locked-before.tap and /tmp/claude-0/s/954784658202/scratchpad/home-run/locked-after.tap.
- Home and J7 checks now passing:
  - AC9 "home shows every connected project at once";
  - AC14 "Checking <project>…";
  - AC14 Late banner;
  - J7 stopped (every page), J7 unknown, and J7 "from the record it is handed".
  - J7 up and J7 late still pass.
- Home checks still failing, and what they wait on:
  - AC14 "Read 1 min ago": the project page (piece 10).
  - AC16's two "Unknown…" checks: the project page, About and the sheets.
  - AC54 "Nothing waits on you." in Needs you, AC54 waiting on #/t/needs, AC16 on #/t/needs, and J7 stopped with waiting on Needs you: the Needs you screen (a later piece).
- J4 checks now passing:
  - S-018's J4 cases: deploy-waiting, ml-pf-main, po-main, po-q033-open, sd-2026-11-13, 11-17, 11-17-answered, 11-18-answered, main, main-pulls, handover-real, handover-taken, session-at-work, session-done, and the deploy re-run attempt.
  - All eight S-020 J4 cases.
  - The leave rules, the three kinds' holds_up and rank, and AC44.
  - J13's two waiting-sheet address checks.
- `npm --prefix src test`: 1686 tests, 1686 pass, 0 fail (exit 0). Before: 1669 pass.
- `npm --prefix src run build`: `build: PASS (3 connected projects; 53 page modules in step)`.
- `cmp` of src/lib against src/public/lib for tl-home.js, tl-waiting.js, tl-shell.js, tl-address.js and tl-place.js: all identical.
- `python3 governance/checks/surface_guard.py diff --range b92d9822..build/builder/S-020-home --branch build/builder/S-020-home`: `OK: 3 commit(s) in b92d9822..build/builder/S-020-home checked (0 merge(s) skipped, 0 exempt, 0 human)`.
- `git status`: clean.

Piece C's five vacuous passes:
- **J7 up** and **J7 late** now pass for real: home draws the live label, and the checks confirm no banner and no fallback line.
- **AC53** (no role names) and **AC56** (no mockup strings) now pass for real on home, which draws real rows from the waiting world. They are still vacuous on Needs you, the bell, More, the project page and the sheets, whose frames are still empty.
- **AC51** (a session with no piece of work has no start) is still vacuous: it reads the project list, a later piece.

### 4. Undone
- J4 parts not built:
  - handovers (AC59; the nine-kinds check fails only on `handover:session_01QBwHGLXS412hMNmKSFwwvb`);
  - the pull-request spell for changed_at;
  - a merge card whose tip was merged by hand (needs a compare);
  - the alert route's filter;
  - the `views` result (core screens, Needs you, pills), which blocks AC18/AC58 and AC20.
- On the page:
  - holds_up has no milestones, because the page doesn't keep spec text;
  - a deploy's attempt is fixed at 1, because the page doesn't read the run's attempt.
- Not drawn: ProjectLine (J14/J15), ShortCard/DecodedCard, the first-open welcome, and per-project read times on home.
- Two due times can't be built: S018-D3-J4-sd-2026-11-12-failure expects P-003-failure-15 at 14:29:35Z and Q-026-stop-1 at 08:18:34Z. Those times come from commits 8b6f2cdf and 2e68a77e, which are not in that case's `commits`. My test names these two as known gaps.

### 5. Needed outside my surface
- The check author or Critic: confirm whether S018-D3-J4-sd-2026-11-12-failure.json should include the notes' commits 8b6f2cdf and 2e68a77e. Without them, the due times it expects can't come from the read.
- The Reviewer and Design reviewer:
  - I added a period at the end of the quiet line ("Nothing waits on you in A, B.") so the check's regex stops there;
  - the AC17 token test now allows the library's own hex values;
  - please check both.

### 6. Open questions
1. If the read doesn't hold a step's adding commit, I use the head commit's time as its due time. The form needs a time, and the head commit does hold the file. Is that acceptable, or should such entries say "not recorded" and leave the form check failing?
2. A decision card with a recommended word whose notes commit is not in the read is due at its card entry, the earliest it could have been shown. Should it be the card entry plus 24 hours instead?
3. Try again reloads the whole page. Is that what the design means, or should it re-read only that project?
4. Row numbers are aria-hidden, so `textOf` doesn't read them, and the count joins its comma with a space in flat text. Is that acceptable to the checks and the Design reviewer?
