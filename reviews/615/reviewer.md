Verdict: PASS
Outcome: A half-finished list kept on a phone no longer counts as a list: the ready-made one takes its place, whole. The full run of the older locked tests has no red test outside L-0126's list.

This covers #615 at 1f7f220a. Its source, tests, checks and workflows are identical to 29ef8b43, the commit of the locked run. Its source, checks and workflows also equal a6a310c8, whose code I reviewed.

## The older locked tests (S-025's run)
- **Result:** 576 tests: 428 passed, 68 red, 80 skipped by their own marks. I counted these from the raw logs.
- **Every red test is allowed.** I matched all 68 to L-0126 by name: 53 by a script and 15 by eye. None is outside the list. Main at 69906540 has the same 68.
- **Not one unbroken run:** 565 tests ran first, then the last 11, all green. Together they are the same 576 names as in a complete run, with none missing and none run twice. I accept that.
- An earlier run with 113 red tests is void: the copies of the projects it reads were not set.

## What holds
1. **Only a list read to its end counts as one.** A half-read list is not shown, and the ready-made list is asked for at once.
2. **The change is whole.** The ready-made list takes the old one's place in one draw, on the screen and on the device.
3. **A list with a file missing** waits up to 30 seconds for the ready-made one. With no connection it shows at once, and it stays when the connection comes and goes.
4. **If the ready-made list is withdrawn,** its rows go, and the phone's own reading carries on from where it stood.
5. **The range is clean.** Every governance check I ran on it passed, and so did the scope guard over its 22 commits.
6. **The pull request's text is right.** It opens with "What this means for you", and it says the fix is proved only on the owner's phone.

## GitHub's own run on this head
- **Tests:** 2,381 passed and none failed, of 2,385.
- **Build and the check of the text:** both passed.
- **Governance:** red only for the three missing verdict files: `design-reviewer.md`, `owner.md` and `reviewer.md`.

## Known, and can wait
- With no ready-made list to be had, such a phone shows "Checking Service-Desk…" until its own reading ends, which can take over half an hour. The pull request says so.
- On a phone filled from a ready-made list, the AI sessions and handovers leave the list until their files are read. The mend comes in a later pull request.
- The missing branches on the map are not mended here (L-0158).

## What I did not run or see myself
- The S-025 run and S-027's locked tests were run by the Chief of Staff. I checked the S-025 logs, not the runs.
- The browser try, in Chromium with real data, is the Chief of Staff's too: marks, folds and typed words held as the list was replaced. A jump of 92 px seen once could not be made again.
- No iPhone and no weak signal. That this was the fault on the owner's phone is shown only when Service-Desk opens whole there.

**Before the merge:** all three verdict files must be in, and GitHub's governance run green on the head that is merged. If that head changes anything but review files, this verdict does not cover it.

**Open questions:** none.

