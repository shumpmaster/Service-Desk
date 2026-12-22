**Builder return: S-020 action pages, fix round.** Branch `build/builder/S-020-actions`, head `067da9cf`, worktree /tmp/claude-0/s/833008158648/scratchpad/b5. Not pushed. All five items are done and 31d71c9a is merged in. Two things need you:
- The live desk never lists a step that waits in the portfolio (Open question 1).
- S-020-pull-words will give one small conflict (Needed, 1).

Correction to my first return: that round turned **17** locked checks green, not 18.

## 1. Changed
Commits on top of 256e3630: `b1ad97a4` (items 1 to 4), `42a26581` (item 5), `7019a806` (merge of 31d71c9a), `ca33d16e` and `067da9cf` (follow-ups to the merge). Each src/lib change is copied to src/public/lib.

- **src/public/timeline.js**
  - Each project's page, and the portfolio's, now gets the question and card texts the desk already read for its waiting list. They are kept apart from `files`, so the page is not taken as read.
  - `BUILT_FORM` goes from 1 to 2: a list kept on a device is rebuilt once from its kept reads, with no new read.
- **src/lib/tl-page.js**: the sheet and the reader fall back to those texts.
- **src/lib/tl-sheets.js**
  - A question or card whose record is not held says "The desk has not read this step's record yet, so its choices are not shown here. Open on GitHub shows them." It offers no empty Answer.
  - A v2.5 question with no lettered choice gives the one ruling to copy, as today's desk does.
  - The Run tag opens the run's page.
- **src/lib/portfolio.js, scheduler.js**: the portfolio's `questions/` files are now read.
- **src/lib/eventbase.js, events.js, recordevents.js, reviewrounds.js, summaryrounds.js**: a commit whose trailer names `gha-<run>` links that run's page, and so do the records it wrote. The session stays "not recorded". The events.js edit is 3 lines.
- **tests/desk/S-018/action.mjs**: gates no longer have a stand-in record. The question, stop, readiness and failure stand-ins, and Ahead's plan, stay; each has a live-path test.
- **tests/desk/S-018/adapter.mjs**: conflict resolved with both sides kept, your `views` plus `views.core.Waiting`.
- **tests/desk/S-018/view.mjs**: once joined, AC20 also compares each home row's state. I read it off the row's drawn wait colour.
- **New**: tests/desk/live-desk.mjs (real `createDesk` and `deskWorld` over a made-up GitHub) and tests/desk/s020-actions-live.test.mjs (12 tests).

## 2. Why
- **Reviewer's claims:** 1 to 3 were real, and the snapshot's text settles all three.
- **Read cost:** none for a project. The portfolio costs one blob per question file, read once per version inside its existing call. That was zero when I looked, because its main held no `questions/`.
- **Other question forms:** numbered questions, ones the desk can't split and ones with no OPTIONS give the same single Answer link as today's desk. The test compares them with `answerButtons`.

## 3. Verified
Locked files ran under the S-025 hooks, not the whole runner.

| What | Commit | Result |
|---|---|---|
| Desk suite, `npm --prefix src test`, once | 067da9cf (final) | 2078 tests, 2077 pass, 0 fail, 1 skipped |
| 14 locked files that reach `waiting-list` or `action-page` | 31d71c9a, then 7019a806 | 130 results; red 55 to 37; 18 turned green, none turned red |
| The same 14 files | 067da9cf | 37 red, the same ones |
| 25 locked files | 256e3630, then the fix edits before commit | 253 results; red 32 to 31; only check 61 changed, to green |
| 5 S-018 event, session and state files | the same pair | 98 results, 0 red on both sides |
| S-025 page and reads files | the fix edits before commit | 12 pass, then my 40-minute limit stopped it |
| 5 more S-025 reads tests | started on ca33d16e, branch moved to 067da9cf mid-run | 5 pass |
| Build, surface_guard (31d71c9a..HEAD), scope (origin/item/P-005) | 067da9cf | PASS, OK, OK |

- **Edits before commit:** the source was what I then committed, except one later re-arrangement of timeline.js's portfolio lines to avoid a conflict.
- **Fails without its fix:** I reverted each fix in turn, and at least one live test failed every time.
- **Still red in J6:** Approve (2), Hold, Merge, Not yet, Send your words (2), Start the next session (2), and AC21's "no action reaches the network". The timeline does not draw those M8 buttons yet.
- **Trial merges** (throwaway worktree, removed):
  - The fix commits joined with 7bd3c091 and f16f7ada cleanly; 488 desk tests, 0 fail.
  - The final head joined with S-020-holds-up and S-020-rows cleanly, and with S-020-pull-words after one conflict. On all three together the S-018 adapter and S-020 desk tests gave 464, 0 fail.

## 4. Undone
- 8 of the 25 tests in the S-025 page and reads files were not run on either side, because of load. They cover failed reads, later opens, pushes, a capped read, a grown project and a store that refuses writes.
- AC20 stays red. Its state lines are gone. What remains:
  - The core Waiting screen says "Decision" or "Gate · Design" where J4 says "Stop card" or "Design gate".
  - Its order and some of its lists differ from J4's.
  - Handovers are not built.

## 5. Needed outside my surface
1. **S-020-pull-words** conflicts on one line of src/public/timeline.js: both branches set `BUILT_FORM = 2`. Keep 2 and one comment naming both reasons. If either branch reaches a device before the other, the second needs 3.
2. **The Reviewer** should look at `ca33d16e`, which goes beyond the five items.

## 6. Open questions
1. **Portfolio steps never show on the live desk.** With a card and a question in a made-up portfolio, home listed neither and the portfolio stayed unfinished ("Checking").
   - **Cause:** a step is dated only from the commit that added it (S-023), and the desk's function reads no history for the portfolio (S-001 J23).
   - **Effect:** the owner was told these steps "still show on home and in Needs you" (the portfolio card, L-0122). They do not. The answer buttons are ready, but my test had to hand in the dates.
   - **To decide:** fixing it means widening what the function may read, so I did not. Should it be fixed before M7, or wait for the portfolio item after M7? The owner should hear the correction either way.
2. **Portfolio cards with other file names:** a card whose name is not in S-009's form has no answer path, so it offers only Open on GitHub. The spec does not settle this.
3. **Gate cards:** the plain words come from the gate's case in `docs/gates/`. From reading the code, that text does not reach the live sheet; I did not test it. The four rulings do show.
4. **Try again** reloads the page and so reads every project, which is wider than J6's words.

Nothing here came from memory, and I have nothing to add to it.
