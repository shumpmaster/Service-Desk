Verdict: PASS
Outcome: If a phone stops the work that prepares a project's list, the page now starts it again, and prepares the list itself if that fails too, so it no longer stays grey for good. No blocking points; the results of the S-025 and S-027 locked files must still be on record before the merge.

I judged **93f08bb3** over main 75d446e0 (#619), Spec S-027 (AC4). The pull request's own branch (orch/P-005-worker, c1eee533) adds only records and the Check author's change to S-029's tests, 44652e20. It changes no code of the desk.

## Blocking findings
None.

## Before the merge
1. **S-025's and S-027's locked files.** The build report gives S-029's locked files and the whole desk suite, but not these two. S-027 is this change's own spec. If they ran, add the results; if not, run them.
2. **GitHub's build green on the final head,** with "Browser check" really run. Governance green once the verdicts are filed.

## What I judged earlier, over four rounds
- **a60cfe29, the first build.** I found that an honest worker still loading could be ended, and that the page would then freeze at every new commit. Both are mended.
- **cc27e0e8.** I found that a finished list could be painted over where no worker can be made, and that a newer list lost its place in line. Both are mended.
- **e9f4f78a.** Nothing new to mend. I then ran my own cases, with a stand-in worker and a clock moved by hand:

| Case | Result |
|---|---|
| Code that comes after 45 seconds, then answers | The same worker is kept; the page builds no list |
| Every worker silent, three later commits | 80 seconds, then 60 for each |
| The slowest case | 197 seconds, then 119 |
| Two projects with a commit every minute, every worker silent | They take turns; neither is starved |
| No worker can be made | Each list is whole at once |
| The worker dies while the page is hidden for two hours | A fresh one takes over 20 seconds after the page is seen |

I also took nine parts of the mend out, one at a time. Each time at least one test failed.

## What I checked now

| Point | Finding |
|---|---|
| The code I passed | `timeline.js`, `tl-build.js` and the worker's tests are the same, to the letter, as at e9f4f78a. Main brought no change to either code file. |
| `src/joined.json` | Matches a fresh join, made with the joining tool at its locked version and fingerprint. |
| The worker's tests on 93f08bb3 | 17 of 17 |
| The Builder's browser check | Right. Only a list that was built, with its job's number, counts. "Ready" and a refusal do not. |
| The locked page test and its stand-in (44652e20) | Right, by reading. They count only a message that carries the number of a job the page gave. A refusal with that number still counts there; the Builder's check covers that case. |
| Surfaces | The surface check passes over the branch. |

## The text for the owner
Nothing in it goes against what I know. It opens as it must and has every section. Please mend:
1. **"An iPhone does stop background work to save memory":** no record here shows it, and nothing was tried on an iPhone. Say "a phone can stop".
2. **The first Context line** names the build report, but the report doesn't say how the fault was found. Add a sentence there, or name another record.
3. **"It looks like what you saw on the morning of 23 December":** name the record of it.
4. **"Up to 9 seconds":** the measure was 9.3, on a processor slowed 6 times. Say "about 9".
5. **"About half a minute"** holds where the work had already loaded once. If it never loaded, it is a little over a minute.

## Known limits, accepted
- On a phone that stops this work every time, each later list takes about 60 seconds, at worst about 120, with one freeze. With two busy projects that can be about one freeze a minute.
- **Older than this change, for later:** on a confirmed ready-made list the page's time moves on when the records are read, not when the list is built. For that while it can say "Read just now" with the newest commit missing, and "Mark as seen" goes by the same time.

## Not checked
- Any browser, a real worker or an iPhone. For these I rest on the Builder's runs: the browser check, S-029's locked files, and a silent and a slow worker on the joined page.
- The whole desk suite: the Builder's word (2,462 passed, 0 failed, 4 skipped).
- The ledger and digest entries on the pull request's branch.

**Open question, for the Builder:** with the worker's file held back 45 seconds, the list stood only at 107 seconds. That is a minute after the code came, while a later commit took 13. The machine was busy, but one line on why would help. It does not hold the merge.
