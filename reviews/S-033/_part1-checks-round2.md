Verdict: PASS
Outcome: S-033 part 1's locked checks hold AC1 and J2 as frozen, no more and no less. The gap I failed cb2a1014 on is mended. This is for the checks at 4c36acee, read from the worktree, which already holds some of part 2 (see "Which files I read").

Base path: scratch/ca33/tests/acceptance/S-033/.

**The mend**
- **The locking is S-033's own** (s033d-world.mjs:20-30). It sends `visibilitychange` alone and holds the page's timers. When the page shows, the event comes first and the overdue timers follow, in their order. A timer the desk clears on hearing the event doesn't run, so a right desk isn't tripped.
- **It is used in all three places,** the list asked for both ways and the records, each with timers held and with timers running. The second run is worth having: it catches a desk that starts afresh when shown but lets the request end while hidden (`shown-only`).
- **The proof now covers it.** The "right" stand-in listens for the event and no longer relies on a timer that looks while hidden. `clock-watcher` and `pagehide-only` are the two faults I asked for, and by reading they fail where the README says.
- **Still red today for the right reason:** the locked request ends 90 seconds after it was made, about 10 seconds after the page is shown, not 30.

**Part 1 as a whole**
- **Wrong builds caught:** a timer never started, only one of the two places mended, hidden time counted, no piece setting the 30 seconds back, and the file thrown away at the end.
- **A right build failing:** I found no case on a quiet machine. The README says to run a red file alone before believing it.
- **L-0184's 4 minutes:** my view stands. It is right and lets little slip. The README now says a real phone takes longer.
- **S-032's 90 seconds** beside a file still arriving is held nowhere yet. The README now says plainly that S-032's own checks must hold it (:62). Please carry that into S-032's checks.

**Which files I read**
I have no Git tool, so I couldn't read 4c36acee itself or compare it with the worktree. The worktree has moved on in at least these files:
- s033d-line.mjs has a new `serve` option, and s033d-env.mjs has a packing maker and more faults. Both read as part 2's. With `serve` unset, the line does for part 1 what it did before.
- s033d-opener.mjs and s033d-packed.mjs are new and look like part 2's. I didn't read them.

The two list and records checks, the steady check, s033d-world.mjs, s033d-standin.mjs and the README hold nothing of part 2 that I could see. Before filing, please confirm by Git that those six are the same as at 4c36acee. If one differs, this verdict doesn't cover the difference. Changes to the shared line and settings files should be read again with part 2, with part 1 run once more.

**Not checked:** I ran nothing. That the right stand-in passes and each fault fails as listed is the README's word; I followed only the locking faults through the code. No real iPhone was tried.

**D-050 flag:** the locking mend follows my own advice, so I'm partly judging my own idea. 3½ minutes was my figure too, and I passed S-033's plan.

*Added by the orchestrator: compared by Git with 4c36acee, five of the six files named above are the same. The sixth, s033d-standin.mjs, already held part 2's additions when it was read; the lines it uses for part 1's 30 seconds and for the locked phone are the same. It serves the proof only, and no check of part 1 runs on it in the build. What part 2 adds is reviewed with part 2.*
