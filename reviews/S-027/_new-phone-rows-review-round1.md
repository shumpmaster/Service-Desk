Verdict: FAIL
Outcome: The sessions half is right: on Service-Desk's real records all 83 starts stay, none twice or changed. The pull request half has one blocking fault. A phone with a list of its own can stop showing new steps for up to an hour, saying only "Checking…". A one-line mend worked in my copy.

## Blocking
**The new pull request rule also holds when GitHub refuses, and the page no longer says so** (`src/public/timeline.js`, `readPage`, `snap.pulls.reach === 'part'`).

- **Who it meets:** a phone whose list came from its own reading, not a set, and which has lost its kept pull requests. They sit in a separate store, whose failed writes are swallowed (`persistPulls`). I did not measure how often this happens.
- **What I saw,** with the pull requests refused and main moved on:

| | 1f7f220a | e0ac6d65 |
|---|---|---|
| New steps on main | shown | not shown |
| Pull requests already listed | gone | kept |
| What the page says | "Can't read Service-Desk's pull requests since 8:00 am, so some may not show here." | "Checking Service-Desk…" |

- **How long:** still so 31 minutes after GitHub answered again, and right at my next look, an hour later. The one-minute retry is only for a list from a set, so this phone waits 5, 10, 20, 40, then 60 minutes.
- **Why it blocks:** S-020 AC16's failure must be said. The desk's own test puts it as "AC16: never silently" (`s020-pull-words`, line 211). That test and `s020-live-gaps` still pass, because neither has a kept list with the pull requests lost.
- **A phone filled from a set gains nothing from the rule on a refusal.** #615 already holds its list, says why, and tries again each minute. Old and new code gave the same result there.

**Mend:** hold the list only while the first read is still to come, with `pullsUnread(snap)` in place of `reach === 'part'`. In my copy the own-list phone then behaved as on 1f7f220a, and the set phone was unchanged.
- The `failure: 'cloudflare'` case in the new test 3 must change. It hands the page `done: true`, which the real desk does not give a set phone whose pull requests failed.
- Add a case for the own-list phone: refused, new steps shown, the sentence shown.
- Keeping the old pull requests as well would be better still, but only with the sentence and the new steps. That can wait.

## Your questions
1. **Stale or twice?** No for sessions. The phone's own lines replace the set's as they come, and a session is told once. An open one from the set is never called "at work" before its lines are read.
2. **A removed one let go?** Yes, once its file has left main (the desk's own test).
3. **Does the rule stall anything?**
   - Needs you and the count: no. By reading, they come from the desk's own reads, not from this list.
   - New steps and the greyed state: yes, in the case above.
4. **Better than S-027 AC5 and S-020?** While the read is still to come, yes. On a refusal, no.
5. **Phones that already lost their sessions:** they come back when the lines are read, not before. In the small stand-in that was at the first look of the next opening. With 83 files it takes several calls; I did not time it.
6. **#615's gave-up rule:** its 16 tests pass with this code. I made no trial of the two together.
7. **Numbers:** they hold. I compared whole events, numbers included.

## What I ran
- **Real Service-Desk records,** without pull requests: 7,203 events, 83 starts, 118 handovers, 7,182 listed. All were identical with none, half and all of the session lines read.
- **Stand-in GitHub, old code against new:**
  - Session lines refused for 13 minutes: the old code lost the start, the new one kept it.
  - Pull requests refused, on an own-list phone and on a set phone.
- **Desk tests, one file at a time, none failed (95):** `s027-sessions` 3, `s027-pulls` 7, `s027-unfinished` 16, `s027-read` 12, `s027-loading` 11, `s020-pull-words` 9, `s020-live-gaps` 37. On the old code, two of the three new tests fail, as they should.
- The scope guard passed. The served copies of `sessionevents.js` and `tl-page.js` equal their sources. It merges cleanly with origin/main as last fetched and with b7905f7d.

## Not checked
- Your figure of 551 pull requests and 175 branches.
- The locked tests, the whole desk suite, the build and the other governance checks.
- Any browser, iPhone or the background worker that builds the list; my runs built it in place.

My copies are deleted, the worktree is untouched, and nothing of mine is running. Nothing here came from memory.

**Open questions:** is this meant to go into #615 or after it? If into #615, my verdict there must cover the new head.

