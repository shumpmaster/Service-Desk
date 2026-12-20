## What this means for you

Round 4 of piece 13 (the bell) is built and pushed on `build/builder/S-020-bell`. The head is 01371841. All seven points of the brief are done. In all four locked suites, the only tests whose result differs between c6462c87 and the head are the same 5 J14 tests, which go from fail to pass. The ledger test now passes at both the base and the head.

There are two things you should know before review:
- **timeline.js now differs from 3fe8bd6c in 5 places, not 4.** Point 6 asks for `lists: false` on the portfolio and `lists: true` on the other projects. Those two spots are 40 lines apart in deskWorld, so they make two separate changes, not one. The bell reads only an explicit `false` as the portfolio, so `lists: true` is there to make it explicit and is not needed for behaviour. If you want to stay at 4, I can drop it.
- **What Mark as seen leaves behind.** It now stores the list's as-of time, for example 18:00 when the list was read at 18:00 and the tap came at 18:05. The project then reads "Nothing since you looked". It does not read "Nothing to compare yet", because a list counts as stale only if it is *strictly* older than the look, which is your wording. Mark as seen is then not offered again until a newer list is read, because a second tap would write nothing.

## 1. What changed (worktree /tmp/claude-0/s/370755368728/scratchpad/wt-bell)

Commits, each with one trailer paragraph (`Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13d`, `Spec: S-020`):
- e6bd0fc3: merge of item/P-005 at c6462c87, with `--no-ff`.
- 01371841: round 4.

**src/lib/tl-bell.js** (copied byte for byte to src/public/lib/):
- **Point 1:** `seen.upTo` is now the list's `listAt` whether the list was kept from an earlier visit or read in this one. `markSeen` stores the earlier of that time and the tap, and never stores anything earlier than the project's previous look. I updated its doc comment to match.
- **Point 4:** a counted project with nothing new whose `listAt` is earlier than its look is listed under `fresh0`, with `listAt` and `look` attached.
  - The label says "Nothing to compare yet in X".
  - Home's project line says "nothing to compare yet".
  - The sheet says "X’s list was read at T1, before you last looked, at T2: it is compared once it is read again."
  - In the label, a quiet project's kept-list age now sits beside its name, so no project is named twice.
- **Point 3:** the model gains `changes`, which is true when a tap would change some stored look. The button (or the can't-keep words) is shown only when `changes` is true. This applies to the first-look, quiet and new-events sheets.
- **Point 2:** when no project is counted, home's welcome reads "Welcome. This is all your projects at once. The count of what’s new starts from a project’s page, once you open it." If no project could be counted at all (only the portfolio), the second sentence is left out. When the button is offered, the welcome is unchanged.
- **Point 5:**
  - **Quiet sheet heading.** It is now "Nothing since you looked", with the line under it "Compared with your last look: Desk (last …)."
  - **Other headings.** They are now "Nothing to compare yet" or "Nothing counted". The earlier "Nothing counted: the portfolio isn’t counted" and "Not counted yet" headings are gone.
  - **Projects with no look yet.** The line now reads "Lab has no last look on this device yet: Mark as seen starts the count there." The "Mark as seen" part appears only when the button is offered.
  - **No project counted.** The "Not counted yet: …" line drops "Open a project to count it.", so where the count starts is said only once.

**src/public/timeline.js:**
- `pages[repo]` gets `lists: true`.
- `pages[pf.repo]` gets `lists: false`, with a comment.
- The bell passes `lists: pg(p).lists !== false`, so a project with no page entry reads "not counted yet", not as the portfolio.

**src/public/timeline.css:** `.tl-blage` uses `var(--space-6)`. Still 1 change against 3fe8bd6c.

**tests/desk/s020-bell.test.mjs:** now 24 tests.
- Existing tests are updated for the new headings and lines. The N1 and kept-age tests now use looks earlier than their lists, so they still test what they were written for.
- The DOM test gives the portfolio page `lists: false`. It now expects Desk's stored look to be its list time (NOW), not the tap.
- N3: the comment that shared a line with an assertion is on its own line.
- New tests:
  - Probe P2: look 09:00, list read 10:00 in this visit, event 12:00, tap 15:00. The stored look is 10:00 and the 12:00 event is still new. Also checks that the stored look never goes earlier than the previous look and never later than the tap.
  - The welcome in three states: a project counted, none counted, and only the portfolio.
  - N-A: lists older than or equal to their looks offer no button and a tap writes nothing; one newer list offers it.
  - N-B: stale words in the label, sheet and home line, and every project named exactly once in the label.
  - Words said only once on the quiet sheet, the no-look sheet and the no-project sheet.
  - A DOM check that a missing page entry reads "Not counted yet: Lab".
  - A check that deskWorld sets `lists` to true on project pages and false on the portfolio.

## 2. Why
Brief P-005-S-020-builder-bell-4.md, points 1 to 7. Point 1 follows your ruling under L-0095.

## 3. What I verified
- **Locked suites.** Base is c6462c87, archived to b-bell/base4; head is 01371841. I ran `b-bell/run.sh` with `S018_CLONES=…/clones` and a TMPDIR per suite, emptied after each run, and compared by test name with `cmp.py`:

  | Suite | Tests | Base failing | Head failing |
  |---|---|---|---|
  | S-025 | 520 | 105 | 100 |
  | S-024 | 477 | 104 | 99 |
  | S-023 | 469 | 105 | 100 |
  | S-020 | 463 | 113 | 108 |

  - The only differences are the 5 J14 tests, fail at base and pass at head.
  - The ledger test passes at base and at head in all four suites.
- **Desk tests:** `npm --prefix src test` gives 1866 tests, 1866 pass.
- **Locked J14 file:** 5 of 5 pass.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies:** `cmp` shows tl-bell.js, tl-page.js and tl-home.js identical to their src/public/lib copies.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-bell` reports "OK: 10 commit(s) … checked (4 merge(s) skipped, 0 exempt, 0 human)".
- **Push:** `git push` moved the branch from 752118af to 01371841.

## 4. What is undone
- Nothing from the brief.
- The three follow-ups you listed are left as they are.
- Round 2's merge 45c59398 still has no trailer.
- I deleted round 3's base and head .tap files from b-bell before this round's runs; round 3's report keeps their numbers.

## 5. Needed outside my lane
Design and Reviewer review of round 4, including whether the 5th timeline.js change is acceptable.

## 6. Open questions
- **Welcome when storage can't be written.** When storage can't be written but a project is counted, home's welcome still points to Mark as seen, and the sheet shows the can't-keep words in its place. I left it alone because you said to change nothing else, but it is the same defect as Design point 2. It is a one-line change.
- **Wording.** These are mine, not the owner's: "Compared with your last look: …", "X has no last look on this device yet: Mark as seen starts the count there.", "X’s list was read at …, before you last looked, at …: it is compared once it is read again.", the "Nothing counted" heading, and the welcome's "The count of what’s new starts from a project’s page, once you open it."
- **Equal times.** A list read at exactly the moment of the look counts as compared ("Nothing since you looked"), following "older than". If you'd rather it read "Nothing to compare yet", it is a one-character change (`<` to `<=`).

Scratch files are in /tmp/claude-0/s/370755368728/scratchpad/b-bell/: base-*.tap and head-*.tap for this round, base4/, msg4.txt, mergemsg4.txt and eye4.mjs. Nothing to save to memory.
