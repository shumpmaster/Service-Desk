Verdict: PASS
Outcome: A download that is still arriving is no longer thrown away, however slow. The trial page tells whether the phone can open the tighter file.

**What this covers:** build/builder/S-033-1 at 73e224b3, over orch/P-005-grey b5a7117e: S-033's first part (AC1) and the trial page, against the frozen plan, L-0183 and L-0184. It takes in and replaces my trial verdict at 32930005. I have not seen the full run's result, the locked checks' coming addition or a pull request text. This PASS is on the code, and counts on the locked checks passing.

**Blocking findings:** none.

## The slow-download mend (AC1)
Both places that ask, early.js and readyset.js, follow the same rule.

- **A trickle:** a piece every 25 seconds keeps the request for as long as it lasts. Today's slow reading still starts at 30 seconds, and the file still wins when it lands. If only the records trickle, the page stays greyed, as the plan accepts.
- **A stalled line:** the request ends 30 seconds after it was made, or after its newest piece.
- **Hidden and shown:** hidden time isn't counted, and the 30 seconds start afresh when the page is shown. On a dead line shown again every 20 seconds, the request never ended. It ended 30 seconds after the last showing. That is what the plan's words ask for, and today's reading still starts, since its own 30 seconds add up.
- **The file complete just as the 30 seconds end:** if the last bytes come first, the file is kept. If the 30 seconds end first, the request fails cleanly and is asked for again. No half file is ever used.
- **Early.js handing over mid-download:** the desk takes over the same request, asks no second time, and the 30 seconds run on from the newest piece.
- **Asking again (S-027 AC5):** with nothing ever arriving, the records are asked for again at once, then 15 seconds after each failure. For a list the desk itself asks for, the 30 seconds and the start of today's reading fall together, so it asks once a minute. The locked checks allow that.
- **No other limit cuts a download short:** I found no time limit in the desk's server code for these files.
- **Early.js's size:** it went from 6.5 to 7.3 KB. I found no size limit for it.

## The trial page
- **"Can" is reliable:** the page says it only when the whole opened text matches its fingerprint.
- **A bad download is never held against the phone:** damaged, cut off, too slow or signed out each get their own words.
- **The 16 MB window is really tested:** the sample repeats itself 15.8 million bytes on. Told that the window is 8 MB or less, an opener fails on it.
- **The small mends are in:** each trial's button rests while the other runs. A Mac is no longer called "not an iPhone". An opening that stops part-way says to close other tabs and try once more.
- **Only "Its browser doesn't know this packing" is a firm No.** With any other reason, try again before stopping part 2.
- **The rest is untouched:** the list trial's script is unchanged, and an ordinary opening downloads nothing of the trial's.

## Small points, not blocking
1. **A dropped download goes on arriving.** When a set is withdrawn or refused while its records are coming down, the page forgets that request but doesn't end it. The same holds for a list still arriving when today's reading finishes first. This was so before, but the 90 seconds ended it. Now it lasts as long as pieces come: in my trial it was still open 280 seconds later, while the page asked for a new list beside it. No wrong row can show, but on a slow line the two share the speed. **Best mend:** end the request when its set is dropped.
2. **A timer that fires late can end a good request.** If the phone freezes the page without first telling it that it is hidden, and the held timer runs before the "shown" event, the request ends at once. In my trial, after 10 frozen minutes, it did. By reading, the same could happen when a piece arrives while the page is too busy to look at it. The file is then asked for again from the start, and nothing wrong is shown. **Best mend, for both files:** when the timer runs late, or finds the time up, look once more shortly after before ending. createReadySet already does this for its 3 seconds.
3. **An old comment:** list-trial.js still calls its 90 seconds "as long as the desk itself waits for a list". That is no longer true.

## What I ran, in a scratch copy, now deleted
- ready-quiet (9), packed-file-trial (7), s032-list-trial (10), s027-loading (11), s029-early (3), s027-ready-address (11), s027-unfinished (19), s027-at-work (6) and ac91-glance-load (6): all pass.
- The join check with esbuild 0.28.1: PASS, and src/joined.json matches. Both copies of the shared code are the same.
- The ownership check: OK, 7 commits checked, 2 merges skipped.
- My own trials of the cases above, with a stand-in clock and network. For the trial page, at 32930005: the window tests, and the page in Chromium.

## What I did not check
- The locked checks in tests/acceptance/S-033. I read them but did not run them, so the 4 minutes at 0.4 Mbit/s rest on the full run.
- An iPhone or Safari: whether iOS keeps a download alive while the phone is locked, and in what order it runs held timers. No browser here opens the tighter packing, so "can" was seen only in Node.
- The preview deploy.

## Open questions
None that hold up the code. The pull request text must tell the owner that the limit on a very slow line is now 4 minutes, not the plan's 3½. The Chief of Staff set that (L-0184), and the entry itself says the owner is told.

---

**The three small points are mended, at 9f83c805: PASS stands.** I read b9be09ef over 73e224b3, and the locked checks' new real-lock cases (4c36acee). **A request is now let go in two cases only:** its set was withdrawn or refused, or today's reading finished first and nothing more is wanted. In both, the page was already going to ignore the answer. A list still arriving while today's reading goes on beside it is kept. The request handed over by early.js is let go in the same two cases. No other reader can lose it, because it is handed over once and each request has its own stop. **"Look once more" can't go on for ever:** when the 30 seconds are up it looks again a second later and ends the request, unless a piece came or the page was shown again. A quiet request therefore ends after 31 seconds, and a held timer that runs too early no longer ends a good one. **Letting go is not counted as a failure:** it starts no retry of the old file and shows the owner no message. After a refusal, the next list is asked for at once, and only once. For a list the desk asks for itself, the extra second means today's reading has always started first. So on a dead line the second request now comes 91 seconds after the first, where it came at 60. That still fits S-027 AC5's once a minute, as the locked checks read it. The old comment in list-trial.js is mended too. In a scratch copy, now deleted, ready-quiet (13), s027-loading (11), s029-early (3), s032-list-trial (10), s027-unfinished (19) and s027-at-work (6) all pass. So do the join check and the ownership check. I read the new locked checks but did not run them, so they rest on the full run. Nothing was tried on an iPhone.
