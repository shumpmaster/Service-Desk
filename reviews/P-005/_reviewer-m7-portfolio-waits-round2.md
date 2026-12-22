Verdict: FAIL
Outcome: Findings 1 to 4 are fixed and the new "Can't read since" reading is right, but every later open now re-asks GitHub for histories the desk had already learned are empty.

This is round 2 and covers ec80a437..529b0818 (round 1, on ec80a437, was PASS). I read the diff and ran the two test files that carry the new tests (23 pass), plus live-path probes at both commits.

**Blocking**
1. **Empty histories are forgotten for files that will never have one** (src/lib/scheduler.js: the `HISTORY_CACHE_KEY` load and save filters).
   - **Cause:** a ruling given in a session has no question file, so `neededReads` (src/lib/model.js, `qpath`) asks for a path that GitHub truthfully answers `[]`. That answer used to be kept on the device. It is now dropped on save and on load.
   - **Reproduced:** with 30 such rulings and nothing changed, each later open makes 30 history reads in 4 blob calls. At ec80a437 it made 0 reads in 2 calls.
   - **On Service-Desk's main today:** 22 of the last 30 days' rulings have no question file in its history. That is about 22 extra requests at every open, on every device.
   - **Rule broken:** S-020 AC38, "a later open reads only what changed". S-025 AC7's figure counts only the page's reads, so its locked test will probably not catch this.
   - **Fix:** drop an empty history only when its file is on main. Add a test of a second open with a session ruling.

**Not blocking**
2. **One "Checking" for good remains.** If a dispatch-log month older than the last two cannot be read while a decision card waits, the project was still "Checking" after 20 minutes, asking once a minute. ec80a437 does the same. S-023 AC3 wants "Can't read", and `st.blobFailed` already holds the failure. Fix it with item 1, or record it as known.
3. **A narrow wording case.** When a call stops early, histories it had not reached are also marked as failed. They go first in the next call, so I accept this.

**What holds**
- **The new reading fits S-023 AC3 and S-020 AC16:** a history answered empty for a file on main is a record that cannot be read. One need that is only unread keeps the project at "Checking".
- **Retries do not loop:** 14 empty histories were each asked 12 times in an hour. 14 failing ones made one call a minute, at most 24 of its 25 units.
- **Partial histories date nothing:** the server returns null if the last page fails, and an empty or unreadable last page gives no date.
- **Core screens:** no change in the ordinary case. With an empty last page, a question's raised time is now missing instead of wrong. An unreadable last page now counts as a failed read. I saw both only in the code.
- **src/public/timeline.js:** I agree that only words and states changed, not the look.

My worktree is removed, and I moved no shared ref.
