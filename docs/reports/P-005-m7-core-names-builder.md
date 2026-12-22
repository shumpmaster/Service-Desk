**Check 77 is fixed, but the branch cannot join yet: the scope check fails on `src/lib/board.js`, which is outside S-020's file list.** The core Waiting screen now calls a hold card, a merge by hand, a merge conflict and a missing card file by J4's names. Check 88 stays red. One desk-suite test failed on the full run; I corrected its old wording and it passes when its file is run alone.

Branch `build/builder/S-020-core-names`, commits 12a16159 and 42611a8d on d7bb36b2, in `/tmp/claude-0/s/833008158648/scratchpad/b7`.

## 1. Changed
- **`src/lib/tl-waiting.js`**: the four names now sit in one constant, `STEP_NAMES`, which J4's list uses.
- **`src/lib/board.js`**: the core cards take their names from it. Before, they said "Hold", "Merge card" (for both merge kinds) and "Decision" (for a missing card).
- **`src/public/sandbox.js`**: the first line of those cards' sheets now says the same name in lower case. It said "hold", "merge card" and "decision".
- **`src/public/lib/board.js` and `src/public/lib/tl-waiting.js`**: synced copies.
- **`tests/desk/S-018/core.mjs`** (new): opens the real core page at `#/waiting` on a case's records, under the fake DOM with no network. It reads each row's name off the drawn card.
- **`tests/desk/S-018/adapter.mjs`**: a new `answer()` adds `views.core.Waiting` to the command-line answer and keeps any `views` that `run()` returns. `run()` stays synchronous, so the other builder's views should merge cleanly.
- **`tests/desk/s020-core-names.test.mjs`** (new): 3 tests.
- **Old words replaced in existing tests**: `ac80-board`, `ac91-glance-waiting`, `ac95-qw2-places` and `ac96-qw3-blockers`.

## 2. Why
S-020 AC53 (`specs/S-020.md:450`) requires these four names to be the same on J4, the core Waiting screen and the timeline.

**Where else the old words reached:**
- They reached both name lines on the cards' sheets, and the "Cards waiting on it" list on a question's sheet. All now use J4's names.
- I found none in the notification code, and no widget copy in the desk's source.
- I left two descriptive phrases: "a held loop" in notices, and "a governance hold" on the core project page.

## 3. Verified
- **Locked files that use the waiting list, under the S-025 hooks, before and after:**
  - 39 passed and 23 failed before; 40 passed and 22 failed after. The "after" run is on the final code.
  - The only status change is check 77, from red to green.
  - The only changed failure messages are 87 and 88, because `views` now exists.
  - I did not run every locked file that contains `view` cases, since I did not change that kind.
- **Desk suite, `npm --prefix src test`, on 12a16159:**
  - 2,028 tests: 2,026 passed, 1 skipped, 1 failed.
  - The failure was `ac96-qw3-blockers.test.mjs`, which still expected "Hold". I fixed it in 42611a8d and that file now passes 25 of 25.
  - I did not repeat the full 31-minute run after that one-line test change.
- **Reverting the fix:** with the `src` changes removed, the two new naming tests fail. The third covers only the adapter, so it still passes. I did this before moving the constant from `waiting.js` to `tl-waiting.js`.
- **`npm --prefix src run build`:** PASS.
- **`surface_guard.py diff`:** OK, 2 commits checked.
- **`v3_checks.py scope --base d7bb36b2`:** FAIL, 1 violation, `src/lib/board.js`.
- **Screenshots:** before and after at 360 light and 414 dark, of the Waiting screen and the four sheets. No kind line is cut and nothing scrolls sideways. They also predate moving the constant, which does not change what is drawn.

## 4. Undone
**Check 87** still needs the home, Needs you, pills, badge and sentence views.

**Check 88** is red for these reasons:
- **Names:** decision cards read "Decision" on the core screen, where J4 says "Stop card", "Readiness card" or "Failure card". Gates read "Gate · Design", where J4 says "Design gate". See section 6.
- **Order:** the core screen's order differs from J4's `order` in several cases. For example, it puts the hold card before the missing card.
- **Deploys:** in the deploy case J4 lists two waiting deploys and the core screen draws none.
- **Handovers:** not on J4's list or the core screen yet (M8).
- **An answered question still showing:** in `S018-D3-J4-po-main`, the core screen draws a Personal-Org-Operating-Model question that J4's question rule treats as answered. I left it because it is outside this brief.
- **Home rows:** the adapter does not report them yet, so the count and state comparison fails.

## 5. Needed outside my surface
- **A ledger entry with `extends_scope: src/lib/board.js`.** The names are made there, so I found no clean way round it. My first version also changed `src/lib/waiting.js`, also outside the list; I moved that part out so only one file needs widening.
- **The Design reviewer's look at the new kind lines**, if you want it.

## 6. Open questions
**Should decision cards and gates on the core Waiting screen also take J4's names?** I built neither reading.
- **For:** J4 says "one name per kind everywhere", and locked check 88 demands it.
- **Against:** AC53 names only these four for the core screen, AC20 keeps its rows drawn as they are today, and S-001 still sets "Decision" and "Gate · <phase>".
- **If yes:** it is a small change in `board.js` and `portfolio.js` (portfolio cards also read "Decision"). A portfolio card whose file name gives no gate has the J4 name "not recorded", so what it should show would need settling too.

**Files, all under `/tmp/claude-0/s/833008158648/scratchpad`:**
- `/tmp/claude-0/s/833008158648/scratchpad/b7-shots/before`
- `/tmp/claude-0/s/833008158648/scratchpad/b7-shots/after`
- `/tmp/claude-0/s/833008158648/scratchpad/b7-tools/acc-before.log`
- `/tmp/claude-0/s/833008158648/scratchpad/b7-tools/acc-after.log`
- `/tmp/claude-0/s/833008158648/scratchpad/b7-tools/desk.log`
