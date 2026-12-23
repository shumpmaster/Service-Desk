**The "Waiting since" fix is done and ready for review. The Outcome fix is not started: it changes what the ready-made lists hold, so I stopped as you asked and it needs a decision.**

- **Commit:** `f9825cc3458b74ec47c433033bdb225a830e26c5` on `build/builder/S-023-waiting-since`, from a03522cc
- **Worktree:** /tmp/claude-0/s/833008158648/scratchpad/bu23
- **Trailers:** `Agent-Session: …/builder-23` (you gave no number, so I used 23) and `Spec: S-023`

## Not proven
- **No browser run.** S-025's and S-027's locked tests and S-020's screen tests were not run. Neither was a real phone or live GitHub; the phone tests use a made-up GitHub.
- **The locked runners I ran are red on main too.** S-018, S-020, S-023 and S-024 fail 177, 82, 71 and 67 checks, both on my commit and on untouched a03522cc. The failing checks and their messages match exactly, so the fix adds no red, but those checks prove nothing about it.

## 1. "Waiting since"
**How many were wrong, by the desk's own code:** every question the desk ever listed, always too early.

| Project | Wrong | Median | Most | Waiting now |
|---|---|---|---|---|
| Service-Desk | 222 of 222 | 5.7 min | 147.9 h | 1 question, wrong by 4.6 min |
| Model-Lab | 61 of 61 | 72.8 min | 17.3 h | none |
| Personal-Org-Operating-Model | 9 of 9 | 113.3 min | 22.8 h | none |
| portfolio | none ever | | | none |

With the fix's rule, the same count gives 0 wrong of 292.

**Gates:** they use the same code, but 0 of 11 gate cards and 0 of 10 hold cards were wrong, because those cards are committed straight to main. The fix covers them too.

**Cause:** GitHub's history of a file names the commit that wrote it. When a merge brought the file, that is the branch's commit, and the desk used its time.

**Fix:**
- The shared rule is in `src/lib/tl-waiting.js`, with the reading in `src/lib/scheduler.js` and a small part in `src/public/timeline.js`. Everything that draws from the waiting list gets it.
- The desk finds the merge from main's newest commits, reads back only as far as needed, and keeps the answer on the device.
- Until it knows, the project says "Checking". If the reads keep failing it says "Can't read since". It never shows the branch's time.
- **Cost:** normally one more GitHub request the first time a waiting file is seen, and more pages for an older one.

**Ready-made lists:** no version change is needed for this fix. They don't hold the waiting list, so a phone with an old list still gets the right times from its own read.

**Checks run on the final code:**
- **New tests:** 9 in `tests/desk/s023-waiting-since.test.mjs`. Seven failed on main's code. The reopen test failed on my first version, before I fixed the extra reads it covers. The ninth passes on both, guarding something that must not change.
- **Desk tests:** all 188 files pass, run one at a time.
- **Build and `surface_guard`:** both pass.
- **Older desk tests:** I changed the made-up data in three files and the shared fixture, because it lacked the main commits the desk now reads. No assertion changed.

**Left as they are:**
- **Core board screens:** they still use the file's oldest commit, which is S-001 J2's own rule. The board and the home page can therefore show different times for the same question.
- **Portfolio:** it keeps the writing commit's time, because the desk may not read its commit list.

## 2. Outcome: decision needed
On Service-Desk's main, 20 verdict files have only blank lines between Verdict and Outcome, for example `reviews/608/reviewer.md`. Outcomes are stored inside the ready-made lists, so the fix needs all of this:
- `READY_VERSION` from 1 to 2, and `BUILT_FORM` (the list each phone keeps) from 5 to 6.
- The desk commit named in `desk-ready-list.yml` moved in all three projects. The owner approves each of those changes.
- New lists made before the new desk goes live. Otherwise a new phone reads every record itself, which takes tens of minutes.

If the rule changed without the version moves, phones with an old list would keep showing "not recorded" until it was rebuilt, and the weekly comparison would report differences.

AGENTS.md line 74 and S-018's README item 17 both say Outcome is the line right after Verdict, so this also changes a written rule. None of the 76 verdict texts I found in the locked JSON cases has the gap. The rule's spec is S-020 (T11).

**Choices:**
- **A (my recommendation):** hold it for the next change that moves the lists' version anyway, and until then have reviewers write Outcome directly under Verdict. The cost is that those 20 files stay "not recorded" for now.
- **B:** do it now as its own release, with the three workflow changes.

## Needed next
- **Weekly sample:** once this branch and `build/builder/S-020-sample` are both merged, `weekly-sample.mjs` needs a small follow-up. It must pass each history entry its main commit, or it will go on showing the old times. I can do that.
- **Paired measure:** still waiting for your word. I kept bu29 and w29/pair for it.

**Disk:** my locked runs filled the shared disk from about 14:54 to 14:57 UTC. Any "ENOSPC" failure in another agent's run around then was my doing, and that run only needs repeating. My temporary files are cleared, and there was 23 GB free at my last check.

**Question:** Outcome, A or B?
