S-027's full build is finished on build/builder/S-027 at f8e8d6cd, with both halves, the jumps' corrections and your branch merged in. AC1 is met on every project and signal. The build is not pushed. AC1 to AC11 are met in tests here. AC8's server time is not shown, and a real iPhone has only run the trial.

## Not proven, or red
1. **AC8's server time (10 ms or less) is not shown.** My local measure is 0.95 ms a call, against a stand-in for GitHub.
2. **AC1's weak-signal margin on Service-Desk is thin.** Rows take 9.7 s against 10, and the grey goes at 56.3 s against 60.
   - The script reports that its processor slowdown did not reach the background worker that rebuilds the list. A real phone may lose the grey a little later than these figures.
   - The second file alone is most of the wait: the two files come to 7.31 MB, about 39 s at 1.5 Mbit/s, and they grow with the project.
3. **J3's test for the other two projects is red.** Neither Model-Lab nor Personal-Org-Operating-Model has `desk-ready-list.yml` on main yet. No preview should be judged before all three have a set.
4. **S-024's ledger check "the loaders found by search are exactly LOADERS…" is red.** It fails in the same way on main at 3b53cb35, which is also the merge base.
5. **Two refuse tests failed in the final full run, with nothing of mine beside them.** They are "none within 30 seconds…" and "…asks for the file once a minute…". Each then passed three times out of three with only those tests running. They run time 20 to 30 times faster than normal, so about 0.4 s of real delay fails them. Expect them to come and go on a busy machine.

## AC1 (locked script as corrected, one full run, all 30 openings counted)
| Signal | Project | Rows, s (limit) | Spread | Grey gone, s (limit) | Spread |
|---|---|---|---|---|---|
| Normal | Service-Desk | 2.7 (3.5) | 2.6 2.6 2.7 2.7 2.8 | 14.6 (20) | 13.6 13.8 14.6 14.9 14.9 |
| Normal | Model-Lab | 2.1 (3.5) | 2.0 2.0 2.1 2.2 2.3 | 8.1 (20) | 7.1 7.7 8.1 8.4 8.7 |
| Normal | Personal-Org | 2.0 (3.5) | 2.0 2.0 2.0 2.1 2.1 | 7.7 (20) | 7.5 7.6 7.7 7.9 8.2 |
| Weak | Service-Desk | 9.7 (10) | 9.5 9.7 9.7 9.8 9.8 | 56.3 (60) | 55.3 55.8 56.3 56.4 56.8 |
| Weak | Model-Lab | 6.7 (7.5) | 6.7 6.7 6.7 6.7 6.9 | 23.6 (40) | 23.5 23.5 23.6 24.0 24.3 |
| Weak | Personal-Org | 6.7 (7.5) | 6.7 6.7 6.7 6.7 6.8 | 21.9 (40) | 21.8 21.8 21.9 22.0 22.1 |

- **Timing and load:** it started at 07:33:39 UTC at load 0.92 and ended at 07:45:24 at load 1.63.
- **Overlap with the Check author:** I sampled every 15 s from 07:33:54 and found no other acceptance test running. I saw no overlap, so I did not run it a second time.
- There was no COMPRESSED TWICE line. I did not run `--code one`.

## Tests on the joined tree
These ran at dad1f0d6. Only your branch was merged after that, and `src` is unchanged by it.

| S-027 file | Result |
|---|---|
| set, stop, keep, limits, count, server, jumps, now | all pass |
| refuse | 27 pass, 2 as in item 5 |
| job | 8 pass, 1 as in item 3 |

- **The desk's own tests:** 485, 860 and 975 pass, 0 fail.
- **S-018 to S-025:** nothing red outside L-0126's list except item 4. All of s025-reads passes, split by test. S-018's device-log file is still red, for the reasons L-0126 already covers.
- **Build check:** passes.
- **surface_guard:** OK over `claude/happy-hypatia-m52noj..HEAD` (16 commits). Run from a1728229 it flags the Check author's and your own merged commits, so use the first range.

## Criteria
- **AC1:** met, as above.
- **AC2 to AC5, AC7, AC9 to AC11:** their locked tests pass, with item 5's two noted under AC5.
- **AC6:** its tests pass. In one quiet opening of Service-Desk, the count was whole at 7.0 s on a normal signal and 18.5 s on a weak one, counted from the tap.
- **AC8:** the limits on requests and calls pass. The server time is item 1.

## Where the 26.6 s went
- The old desk made its calls for what waits one after another. It also showed the count only at the end of the whole read, after records the count does not need. The open pull requests' verdict calls were not the cause.
- The count's own reads now go first and side by side. Modelled on the real clones at 200 ms a request, Service-Desk's count falls from about 8 s to about 4 s. I have not timed this on the owner's phone.

## Measuring /api/ready's processor time on the preview
Someone with the Cloudflare sign-in runs these, opening a project's page several times on a fresh device while the first command runs:
1. `npx wrangler pages deployment tail <deployment id> --project-name <project> --format json > tail.json`
2. `node src/tools/ready-cpu.mjs tail.json`

The second prints the number of calls, the middle and the highest, for each part. Cloudflare documents the processor-time field for Workers; I could not confirm it for Pages. The trial page and its files are out, and this does not need them.

## What changed since the halfway status
- The code files are now asked for at low priority and the list's file at high priority.
- The comparison with main starts as soon as the count is in, without waiting for the second file.
- The grey goes on AC2's three conditions alone, not on the desk's other records.
- Three of a minute's twelve calls are kept for what is newer than the list. This took Model-Lab's weak grey from 73 s to 24 s.
- I fixed two faults of my own: a list kept from an earlier opening could look confirmed, and a thirteenth call could slip into a minute.
- A set newer than the phone's last check of main is not taken for a lost commit; one of the desk's own tests covers this.

**In the other Builder's files:** the reading states and count badges in `tl-page.js`, and small parts of `timeline.js`, `tl-home.js` and `tl-shell.js`.

**S-029's three notes all hold:** `early.js` stands alone, hands over on `window.deskEarly`, and imports nothing. The early requests for code are `modulepreload` lines between two marker comments in `index.html`.

## For the owner
- On a weak signal, Service-Desk's list shows in about 10 s but stays grey for nearly a minute. That time grows with the project unless the second file is made smaller.
- After the grey goes, some of the desk's other details may still be coming in.

## Needed outside my lane
- The workflow on Model-Lab's and Personal-Org-Operating-Model's main, and a set for each.
- The processor-time reading on the preview.
- AC1 and the count's wait on a real iPhone.

I have no open questions. The worktree is /tmp/claude-0/s/833008158648/scratchpad/bu27m. My scratch is cleared to 3.5 MB, and nothing of mine is still running. The quiet time can end.

