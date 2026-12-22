**Builder 5 return: S-020 timeline actions**

Committed as `256e3630` on `build/builder/S-020-actions`, one commit on d7bb36b2, not pushed. All three parts of the brief are done. 18 of the locked checks I ran went from red to green, and none went from green to red. The J6 checks still red are listed below with why.

## 1. Changed, by file
- `src/lib/tl-sheets.js`
  - **Hold card (check 94):** Open on GitHub opens the latest governance run on the head, by run number. With no such run, or none read yet, it opens `…/actions/workflows/governance.yml`. It used to open the card's file.
  - **Pull request (a slip the brief didn't name):** Open on GitHub opened the project's front page. It now opens `/pull/<n>`.
  - **Deploy (the same slip):** it also opened the front page. It now opens `/actions/runs/<id>`.
- `src/lib/tl-page.js`, `src/public/timeline.js`: carry the hold card's page to its sheet.
- `src/public/lib/tl-page.js`, `src/public/lib/tl-sheets.js`: generated copies.
- `tests/desk/S-018/action.mjs` (new), `adapter.mjs`: the `action-page` kind. It draws the desk's own sheet or page, finds the button by its words, and reports the link, copy text or words it carries. A button that isn't drawn gets `not_built`.
- `tests/desk/S-018/view.mjs`: fills `views` for `waiting-list` from the drawn home, Needs you, pills, badge and sentence. `views.core` and each row's `state` are left out, as you asked.
- `tests/desk/s020-actions.test.mjs` (new, 11 tests); a comment in `tests/desk/s018-adapter.test.mjs`.

## 2. Why
J6 and AC21 say where each button leads, but no locked check could see it. Hold cards, pull requests and deploys led to the wrong page.

**J6 checks, green:**

| Checks | What they cover |
|---|---|
| 40 | Ask for a milestone |
| 41, 51, 54, 58 | Answers to a failure, question, readiness and stop card |
| 42–45 | Gate Hold, Kill, Proceed, Recycle |
| 49 | Open in Claude |
| 50 | Open on GitHub, for a record |
| 55 | Record the order |
| 62 | Try again |
| 94, 95, 96 | Open on GitHub, for a hold, merge and missing card |

Check 87 (AC18/AC58, the counts agree) is green too.

**J6 checks, still red:**

| Checks | Why |
|---|---|
| 38, 39, 46 | A deploy's Approve and Hold aren't drawn (M8) |
| 47, 48 | Merge and Not yet aren't drawn (M8) |
| 52, 53 | Send your words isn't drawn (M8) |
| 56, 57 | Start the next session isn't drawn (M8) |
| 59 | AC21 over every button; it stops at the first undrawn one, Approve |
| 60 | AC22 needs the action lanes, which aren't built |
| 61 | **A gap in the desk, not an undrawn M8 button.** A headless run should offer Run in place of Open in Claude, but the sheet offers neither. The reader drops the run's id (see 5) |

Checks 77 and 88 were left alone. 88 is still red; I didn't run 77 by name.

## 3. Verified
- **Locked files, before and after:** 25 files (S-018, S-020, S-023, S-024) under the S-025 runner's hooks, with your clones and my own TMPDIR. There were 253 results each time, compared by name and message. The 18 above turned green. Check 61 is still red with a new message: "the sheet offers null, not "Run"". Every other result is unchanged.
- **Tests fail when a fix is undone:** I reverted six pieces one at a time: the hold rule, the pull request page, the deploy page, each of the two hand-offs, and the badge count. The matching test failed each time. I did not do this for the answer-link or Try again tests, which cover behaviour that already existed.
- **Desk suite:** `npm --prefix src ci && npm --prefix src test` gave 2036 tests, 2035 pass, 0 fail, 1 skipped.
- **Build:** `npm --prefix src run build` gave PASS, 58 page modules in step.
- **Lane:** `surface_guard.py diff --range d7bb36b2..HEAD --branch build/builder/S-020-actions` gave OK, 1 commit.
- **Scope:** `v3_checks.py scope --base origin/item/P-005` gave OK.
- **Not done:** the whole S-025 runner (as told), and no look in a real browser.

**What the Reviewer should weigh:**
- **Stand-in records.** Most locked J6 cases name a target but supply no record, and the desk only draws a choice its record offers.
  - For question and card answers, the adapter writes a minimal record offering the named choice. For Ahead's two buttons it writes a minimal plan. The address, file name, filled-in text and words are still the desk's.
  - So those greens don't show that the real record offers the choice. My tests cover that for the answers and gates, on the five real records in the locked J4 cases. I added one made-up commit there to date records the cases leave undated.
- **Try again.** The adapter reports the project named on the button. The tap itself reloads the page, which reads every project again. That includes the one named, but it is wider than J6's "reads that project again now".

## 4. Undone
- M8's buttons, the action lanes, `views.core`, and Run for a headless run.

## 5. Needed outside my surface
- **Check 61:** `sessionOf` in `src/lib/events.js` / `eventbase.js` drops a `gha-…` session id, so the sheet can't know the run. I left it because another builder has that file. The sheet needs the run id, then a Run button; J17's session wording (T3, "not recorded") must still hold.
- Nothing needed in `tests/acceptance/**` or `governance/**`.

## 6. Open questions
1. Is a full page reload acceptable for Try again, or should it read only the named project? Check 62 passes either way, and I didn't change it.
2. Should Run for a headless run be fixed in M7, with whoever has `events.js`, or go with M8?

Nothing here came from memory, and there is nothing new to save.

