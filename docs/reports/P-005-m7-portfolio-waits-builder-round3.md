The blocking finding and the dispatch-log month are fixed in one new commit, **4b837454**, on 529b0818 (`build/builder/S-020-portfolio-waits`, worktree `/tmp/claude-0/s/833008158648/scratchpad/b9`). I left the changed-notes case because it is not small. The tree is clean and nothing is pushed.

**1. What changed**
- **Empty histories (blocking, S-020 AC38).**
  - An empty history is now dropped only when its file is on main. A session ruling's missing question file is asked for once per device.
  - If that file comes to main later, in the same opening or a later one, its old empty answer is thrown away and the file is asked for at once.
- **A dispatch-log month that cannot be read (S-023 AC3).**
  - The project now says "Can't read since…" with its other steps kept, using `st.blobFailed`, which now also holds the time.
  - The failing log also stopped other steps' histories from ever being asked for, so the project would still have said "Checking". Texts that failed now wait until the untried texts and histories have been read.
- **Files.** The code is in `scheduler.js`, its public copy and `src/public/timeline.js`. The tests are in `tests/desk/s023-history-not-had.test.mjs` and `live-desk.mjs`.

**2. Why**
The Reviewer's second round, findings 1 and 2.

**3. What I verified**
- **Second open with a session ruling:** 1 history read of the missing file on the first open, then 0 history reads in 20 minutes on the second. Both cases of a file arriving later are tested by read count and by date.
- **Undo checks:** I undid 5 pieces one at a time, and each made a new test fail.
- **Desk suite, once at 4b837454:** 2,117 pass, 0 fail, 0 skipped.
- **Locked files:** the same 23, none from S-025, give 185 pass, 22 fail and 37 skipped. The failures match 529b0818 by name; two messages differ only in their stack-trace lines.
- **Guards:** the build passes. `surface_guard` and `v3_checks scope` are OK from ec80a437.
- **Joining:** a trial merge with j1's head (4251487d) has no conflict. I did not run tests on the merged result, and j1 is untouched.

**4. What is undone**
- **A decision card's notes file changed after it was added** still leaves "Checking". The desk never asks for the notes as they stood when they reached main, so "Can't read" would be untrue. It needs a new read of a file at a commit, and S-020-live-gaps allows that only for status files.
- **S-025's figures** are not measured, as you asked.

**5. What is needed outside my lane**
- The Reviewer should read 529b0818..4b837454.
- The changed-notes gap needs recording as known.

**6. Open questions**
None.
