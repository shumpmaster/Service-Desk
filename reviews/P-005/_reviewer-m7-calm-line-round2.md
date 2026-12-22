Verdict: PASS
Outcome: Both faults are gone at 2821108b, and the new flag changes nothing except which runs list the calm line uses.

- **My two cases, run again on the real scheduler:**
  - B1: a desk-deploy run held on an older commit is no longer called "at work". One held on main's head still takes the calm line away.
  - N19: after the owner leaves the page, the ended run is gone at the next poll, even when that poll answers faster.
  - Request counts are the same as in round 1.
- **The flag:** only `runsAtWork` reads `activeNewest`. The page still gets its full `active` list, including the held run. Every poll creates `pageActive` before it sets the flag. A re-read made before that would report a failed re-read, not crash, and I see no way to reach it, since the answer link needs a finished read.
- **Checks:** 83 pass, 0 fail (`s020-home`, `s020-page-2` and `-3`, `s025-*`, and any `scheduler*` tests in `tests/desk`). Build check PASS and surface guard OK on this commit. I did not run the full desk suite.
- **N20 (not blocking, comment only):** `src/public/timeline.js`, above `AT_WORK`, says a held run "whose commit main has moved past waits on no one". That is untrue: its approval still waits on the owner, and the desk just doesn't list it yet (M8's list). Reword it so nobody builds on it.

No new open questions. The orchestrator's commit 532b380d on the builder's branch, from round 1, still needs settling before the merge. My worktree and probes are removed.
