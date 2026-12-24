Verdict: PASS
Outcome: A phone that can open the smaller records gets them, with every check made before the grey goes. Any other phone gets today's file.

**What this covers:** build/builder/S-033-2 at ce7629ac, over main 1ed9477d. I held it against S-033's AC2 to AC6 and J1 as frozen, L-0185 and L-0186. I also judged the proposed job change for the three projects. There was no pull request text to read yet. This PASS is on the code: AC2's times have not been measured.

**Blocking findings:** none.

## Safety
- **The fingerprint comes first.** GitHub's SHA-256 of the packed file itself is checked before the file is opened. The names, form, text and main's tree checks follow as today.
- **Another uploader's file is never sent.** The server sends the packed file only if the job put it up, it is whole, and GitHub has its fingerprint. Otherwise it sends today's file and says so.
- **A file that won't open can't loop.** Today's file of the same set is asked for at once, and no packed file again in that opening, for any project. I tried a set with both files broken: one packed request, one plain, then the set was refused and the page went on as S-027 says.
- **A wrong fingerprint, or a later failed check,** refuses the set, as the plan asks.
- **A set is offered only once its list is up.** The records are asked for by the list's commit, as today.
- **The grey** waits on the same conditions as before. That part of the code is unchanged.

## The rest
- **Server:** it hands the bytes on unopened, with no Content-Encoding and never stored.
- **Old and new together:** an older server refuses the new question, and the page asks once more without it. An older page never asks for the packed file, and an older desk passes over its name.
- **Maker:** it packs at level 11 with the 16 MB window and is stopped at two minutes, then uses level 9. It opens the file again and compares it. If that fails, only today's two files go up, and the summary says so.
- **On Service-Desk's real records at main:** 7.07 MB became 4.00 MB, 56.6%, inside AC2's 60%. Packing took 59 seconds on this busy machine. Pull requests were left out of that run.
- **Moving the job to newer desk code changes nothing else.** The code the job uses today and the new code made the same list and records from that main, byte for byte once opened.
- **Weekly check:** it finds a packed file that differs, won't open, or comes from another uploader or run. It accepts a set without one, and gives the 5 MB sign.
- **Trials:** the packed-file trial is gone, and the list trial's page is as it was before it.
- **Let-go requests** now count as answered, so they no longer raise the slow-connection flag.

## The proposed job change
**Right as proposed, once the real commit is in it.**
- **It grants nothing new.** In all three projects the permissions, triggers, actions, inputs and time limits are unchanged.
- **Order:** today's records go up, then the packed ones, then the list, one at a time.
- **A lost run** leaves no list without its records, and the next run puts the whole set up afresh.
- **Clearing and withdrawing** take the packed file too, the list first.
- **The locked job checks** pass 6 of 6 with each project's changed file. Without the change, 5 of 6 fail, as expected.
- **DESK_COMMIT is still a row of zeros.** It must become the commit on Service-Desk's main that holds this code. With the zeros in, the job fails.

## Small points, not blocking
1. **One locked check can fail on a busy machine.** "The packed records have not landed" in s033d-page failed in 3 of my 8 whole runs, and passed 3 of 3 alone. The page's clock runs ten times as fast there, so its 30-second rule comes after about 3 real seconds, and the page rightly asks again. Holding the file for 33 seconds instead of 20 gave the same failure every time. The Check author should slow that check's clock.
2. **If only the packed file's upload fails,** the job stops and the new list doesn't go up until the next run. The older list stays, so nothing wrong shows.

## Before the job changes go to the owner
The plan asks for two measurements first, and I have seen neither:
- the server's processor time for a real packed file, on the preview: over 10 ms, stop;
- level 11's time on GitHub's own machines. The new test ready-packed-time reports it in the pull request's checks.

## What I ran, in a scratch copy, now deleted
- Locked checks: s033d-server (13), s033d-maker (9) and s033d-weekly (5) pass; s033d-job and s033d-page are as told above.
- Desk tests: ready-packed (10), s027-weekly (17) and s027-ready-list (14, with 3 skipped) pass.
- The join check and the ownership check: both OK.

## What I did not check
- AC2's times, s033d-size on the other two projects, and part 1's locked checks again.
- A real iPhone with the real packed records. The trial's sample opened on the owner's.
- The jobs on GitHub itself. Their upload and clearing steps ran here against a stand-in.

## Open question
How will the preview get a real packed file to measure, when no job makes one yet? It needs an answer before the job changes are put to the owner.

