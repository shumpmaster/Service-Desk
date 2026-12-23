Both of the Reviewer's code points on #613 are fixed, at 36fcff99 on build/builder/S-027-pulls. The joined-tree work you ordered has not started: I was waiting for your word that build/builder/S-027-design is done. The system asked me to report now, which ends this run, so please resume me or start a new Builder for the rest.

## Not done yet, in your order
1. **Merge build/builder/S-027-design and your branch.** The design branch got its first commit, 2e632f2a, at about 09:03 UTC. A trial merge with mine shows no conflicts. I did not merge it, because its Builder may still be working. Your branch is at dc2c5e34. After merging, run `node src/tools/build.mjs --write`.
2. **The desk's own tests** on the joined tree.
3. **One whole pass of the locked S-027 files,** one at a time with nothing else running, every red named.
4. **S-018 to S-025.** I stopped that run as you asked and have no results for it on this code.
5. **AC1 again, last, on a quiet machine.** The figures you have are from before this fix, and the grey now waits for one more read. The script needs `S018_CLONES=/home/user`. Its GitHub returns no pull requests, so it will not show the time a real, longer list of them takes.

## What was wrong and what changed
**The grey going before the pull requests were read.**
- A list from a set now stays grey until its pull requests are read at main's current head, with no failure and no read under way. Lists read without a set still follow S-025. The change is in `scheduler.js`, so `whole` in `timeline.js` did not need touching.
- If the read fails, the page says, for example: "As of 11:42 am. Can't read Model-Lab's pull requests since 12:00 pm, so it stays grey."
- While that read is out, the list stays as the set made it, so the wrong "Commit" row no longer appears.
- In a later opening, what is newer on main no longer waits for the desk's other reads.

**The same record asked for twice.**
- The Reviewer's first suggested way is real: a call still out when the list landed gave its answer to the old reader, so the new one asked again. The page now waits for that call and uses its answer.
- The second way, the page and the desk asking for the same text side by side, is closed by the same change.
- The repeats I reproduced in the locked "file lands late" test had a third cause. On a slow machine the test holds a call past the desk's 30 s limit, so the desk rightly asks again. **That test can still go red under load.**

**For the Reviewer to judge:** after a failed read, today's rule waits 5 minutes before trying again. For a greyed list from a set I try again at the next check, a minute later. GitHub's own rate limit is still waited out in full.

## What I verified at 36fcff99
- **New desk tests,** `tests/desk/s027-pulls.test.mjs`: 7 pass. They cover a first and a second opening with the read answering, still out and refused, plus the late list. With the fix switched off, three of the six pull request tests fail: both refused ones, and the second opening with the read still out. The late-list test also fails without its fix.
- **The desk's own tests:** 492, 860 and 975 pass, 0 fail. The build check passes.
- **The Reviewer's six cases in a browser,** on sample Model-Lab with a pull request merged after the set was made:

| Opening | Read | Result |
|---|---|---|
| First | answers | Grey gone at 4.2 s, "Merge" row there |
| Second | answers | Grey gone at 5.6 s, "Merge" row there |
| Both | still out | Grey for the 40 s or more I held it, with the reason shown. Gone with the right rows at the next check, about 63 s after opening |
| Both | refused | The same |

- **Locked S-027 files, two at a time, on a busy machine** (load 7 to 17):
  - limits, server, jumps and now passed whole.
  - 19 tests failed there and passed when run again alone: 9 in refuse, 4 in set, 3 in count, 2 in keep and 1 in stop. I am not counting these as a clean pass; step 3 decides.
  - J3's test was red because the clones were old. You say they are up to date now; I have not run it again.

## Correction
S-024's LOADERS red came from my own helper, not from main. I have corrected the helper's loading order but have not run that check again.

## State
- **Outside the agreed files:** `tl-page.js` has a small change, the reason in the greyed line.
- **The worktree** is /tmp/claude-0/s/833008158648/scratchpad/bu27m, with everything committed and nothing pushed.
- **Nothing of mine is running.**
- **To rerun the locked files:** `w27m/l27.sh "<parts>"` in the scratchpad runs them one after another. It sets `S018_CLONES` to the old scratchpad clones, so change that to /home/user before running J3's test.

