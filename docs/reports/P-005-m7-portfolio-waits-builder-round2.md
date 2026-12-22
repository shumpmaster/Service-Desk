Your items 3 and 4 and the Reviewer's findings 1 to 4 are fixed, in two new commits on ec80a437: 12d4d7ed, then **529b0818** (the head). They are on `build/builder/S-020-portfolio-waits` in `/tmp/claude-0/s/833008158648/scratchpad/b9`. The tree is clean and nothing is pushed. The Reviewer should read ec80a437..529b0818.

**1. What changed**
- **A card's or question's history that fails (your item 3).** The project now says "Can't read since…" and keeps its last whole read's steps. If some needed records have failed but another is only unread, it still says "Checking". The portfolio now follows the same rule.
- **A history answered empty (your item 4).**
  - It is no longer kept on the device as read, and old empty entries on a device are dropped.
  - It is asked for again every 5 minutes, as an optional read, so the core screens' read still stands.
  - An empty last page no longer lets page 1 supply a date.
- **Finding 1 (false "Can't read since").** A portfolio failure is now kept per file version, and a deploy's per record. Either is forgotten once nothing waiting needs it.
- **Finding 2 (two untested lines).** Both now have tests.
- **Finding 3 (failing histories hold back others).** Untried histories are asked for first and failed ones take turns, in the portfolio and in projects.
- **Finding 4 (deploy stuck at "Checking").** Another deployment with no statuses no longer stops the commit's deployments being read again, 5 minutes after the last read.
- **Files.** The code is in `scheduler.js`, `records.js`, `tl-waiting.js` and `timeline.js`. The tests are in the new `tests/desk/s023-history-not-had.test.mjs`, `s020-portfolio-waits.test.mjs` and `live-desk.mjs`.

**2. Why**
S-023 AC3 and S-020 AC16: a record that cannot be read is the can't-read state, never "Checking" for good.

**3. What I verified**
- **Desk suite**, once at 529b0818: 2,114 pass, 0 fail, 0 skipped.
- **Locked files**: 23 files, none from S-025, run at 529b0818 and at ec80a437. Each side gives 185 pass, 22 fail and 37 skipped, with no difference by name or message.
- **Undo checks**: I undid 13 pieces of the change one at a time, and each made a new test fail.
- **Guards**: the build passes with the public copies in step. `surface_guard` and `v3_checks scope` are OK from ec80a437; `surface_guard` ran before the last branch check but on this same head.

**4. What is undone**
- **S-025's figures** are not measured, as you asked. An empty history costs one request per file every 5 minutes, and only while it stays empty.
- **A question whose history fails on a device's very first open** still says "Checking". That failure fails the project's whole read, and S-025 AC9 asks for "Checking" when the device holds no successful read.
- **Two similar gaps I found by reading the code only, not tested:**
  - A dispatch-log month that cannot be read leaves a decision card's project at "Checking".
  - So does a card's notes file changed after it was added.

**5. What is needed outside my lane**
- **Joining S-020-live-gaps (5f1b356a).** Its card reads sit beside mine, and it handles its own failed card reads. A trial merge at ec80a437 conflicts in `timeline.js` and `tl-sheets.js`, and in generated public copies. In `timeline.js`, keep both its `cardRecords` context and my `notHad`/`cantDate` branch.
- **Pull request text.** It should mention the ac87 test edit that sits only in merge commit ec80a437 (the Reviewer's finding 6). Finding 5 is left as you said.

**6. Open question**
S-023 AC3 does not say which state an empty answer is between tries. I treated it as asked for and not received, so it says "Can't read since". Please have the Reviewer confirm that.
