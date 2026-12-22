## What this means for you
**Both parts are built, but one kind of waiting deploy still never shows.** If main moves on while a deploy waits, that deploy drops off home, and nothing says so. This could happen right after this merge, if a records-only pull request lands before the owner approves the deploy. It needs a new read, so I did not build it (section 4).

- **The portfolio:** a card or question waiting there now shows on home and in Needs you with its date. The portfolio no longer sits at "Checking".
- **A waiting deploy:** at my base it was already listed, so the old report is out of date on this. What could still get stuck was a deploy whose records GitHub refuses to give. That now shows "Can't read since…".

**Not finished:** the last tests in the locked file `s025-reads` had not run on either side when you told me to stop.

Tip: `ec80a437` on `build/builder/S-020-portfolio-waits`. It holds S-020-actions at `d7609b17`, is clean, and is not pushed.

**GitHub requests for the portfolio** (counted through the desk's own server function, over a made-up GitHub):

| Moment | Nothing waiting | One card and one question |
|---|---|---|
| First read | 3 (branch, tree, idea log) | 7 (branch, tree, 3 texts, 2 histories) |
| Each later read, nothing changed | 1 | 1 |
| That card changes | n/a | 4 (branch, tree, 1 text, 1 history) |
| Later opening, same device | not measured | 2, with no history |

With nothing waiting, the call names no history. The histories ride in the one text call the portfolio's read already makes.

## 1. Changed, by file
- **src/lib/github.js, src/lib/api.js:** the portfolio's text call also accepts `history`.
  - It takes only cards in queue/ and files in questions/, each counting 2 of the call's 25.
  - A failed history does not fail the texts. Only a rate limit or a 401 stops the call.
- **src/lib/scheduler.js:**
  - It asks for the histories of the portfolio's waiting files only, and keeps each on the device by path and file version.
  - It records since when a history or deployment read has gone unanswered.
  - It reads a commit's deployments again when those it holds belong to another run.
- **src/lib/tl-waiting.js:** the list of the portfolio's waiting paths. The card title is the actions branch's, as you asked.
- **src/public/timeline.js:**
  - Unanswered histories or deployments show "Can't read since", with the last whole read's steps kept.
  - A portfolio read that never answers now counts as failed, as on the core screens.
- **src/public/lib/:** `scheduler.js` and `tl-waiting.js` synced.
- **Tests:**
  - New: `tests/desk/s020-portfolio-waits.test.mjs` (9 tests).
  - Changed: `live-desk.mjs`, `fake-desk.mjs`, `s020-actions-live.test.mjs` (its handed-in history is gone), `j23-portfolio.test.mjs` and `ac87-portfolio-6b.test.mjs`. The last two said the call takes only `target, blobs`.

## 2. Why
- S-020:409 includes the portfolio's waiting steps, and the owner was told they show.
- S-020:553 allows the read of the commit that added a record.
- S-023 AC3 says a record that cannot be read is "Can't read", not "Checking".

## 3. Verified
- **The deploy at my base:** a script over the real `createDesk` and `deskWorld`, using the locked case's run 45202613953, listed it as due 2026-11-23T15:12:33Z. `b88bb223` gave the same. With the deployments read failing, Service-Desk was still at "Checking" after 12 minutes. That is now fixed.
- **Tests fail when a fix is undone:** I undid 10 pieces one at a time before the last merge, and at least one test failed each time. One of the ten was my title line, since replaced by the actions branch's.
- **Desk suite** (`npm --prefix src test`, at the tip): 2,100 tests, 2,099 pass, 0 fail, 1 skipped. The skipped test needs `S018_CLONES`; run alone with it, it passes.
- **Build:** PASS, 58 page modules in step.
- **surface_guard** (`b88bb223..HEAD`): "OK: 15 commit(s)… checked (5 merge(s) skipped…)".
- **v3_checks scope** (`--base b88bb223`): "OK: every spec-scoped commit stays inside its spec's Areas touched".
- **Locked files, before and after,** compared by name and failure message. "Before" is my base plus the same `d7609b17`.

| Files | Before | After | Differences |
|---|---|---|---|
| `s025-page` (complete) | 10 pass | 10 pass | none |
| The other 25 files, up to the stop | 255 done, 22 red | 255 done, 22 red | none |

- **What did not run:** the rest of `s025-reads`, on both sides. That includes its capped-read, grown-project and store-refuses-writes tests.
- **origin/main:** both sets of results come from runs started at 03:08, after the made-up records were gone. An earlier pair started at 02:33 was thrown away.
- Nothing was run against the real GitHub.

## 4. Undone: other places the live desk holds back a waiting step
1. **A deploy on a commit that is no longer main's head** is not listed.
   - I found this in the code, not in a live run: the desk asks for runs by the head's sha only (`github.js:139`), and the poll's `jobs` part has no list of waiting runs. J4's own deploy case has two runs on older commits.
   - **What listing it needs:** asking for `actions/runs?status=waiting` on each poll of a project whose deploys need the owner. The server can already do this (`active`), but only while that project's page is open. It is 1 request a poll, free when nothing has changed. It also needs S-026's pricing and a rule in the read model.
2. **A missing card whose status file has changed more than once** leaves the whole project at "Checking" (confirmed over the real desk).
3. **A project's own card or question whose history cannot be read** leaves it at "Checking", not "Can't read" (confirmed).
4. **A project's history answered empty** is kept and never asked for again, so it stays at "Checking" (confirmed).
5. **One undated step hides all of that project's dated steps** (confirmed; already on record).
6. **Handovers** are M8's.

**Limits of what I built:**
- While a deploy or portfolio history cannot be read, that project's other steps stay as of its last whole read. The page gives that time.
- With many files waiting in the portfolio, histories past the call's 25 wait for the next read, 5 minutes later. Until then it says "Checking".

## 5. Needed outside my surface
- S-001:17471 still says the portfolio's reads are "only the branch, tree and blob forms". S-020:409 and :553 go past it, so a record should say so.
- The final full run needs to cover the rest of `s025-reads`.

## 6. Open questions
1. Should item 1 in section 4 be built before this merge, or recorded as a known gap? Until then, holding other merges to main while a deploy waits keeps it on home.
2. Should items 2 to 4 be fixed in M7? S-023 AC3 already says "Can't read" for item 3.
