Verdict: PASS
Outcome: Service-Desk's job will also make the smaller history file, with no new permission. If that file fails, today's two files still go up.

**What this covers:** pull request #626 at d1669050 over main 3cfe4c7e: one file, .github/workflows/desk-ready-list.yml, and the pull request's text. I held it against S-033's J1, AC4 and AC5, L-0185 and L-0187.

**Blocking findings:** none in the change. **One step comes before the owner is asked:** L-0187 wants the server's time for today's records read first. The text rightly shows that task as open. I have not seen that reading.

## What held
- **The commit it names is right.** 3cfe4c7e1b38582adcb015dcf95263b29dd1cb14 is #625's merge and the newest commit on main. Its src/ and tests/ are the same as at dcf64768, which I passed.
- **It grants nothing new.** I compared the job before and after, part by part. The permissions, triggers, actions, inputs, conditions and time limits are the same. Only step names, comments, the scripts and that commit differ.
- **It is the patch I judged,** line for line, apart from the commit.
- **The order of uploads:** today's records, then the packed ones, then the list, one at a time. A list never stands without today's records.
- **A packed file that can't be put up:** I ran the job's own steps with that one upload failing. The job went on and said "The packed records could not be put up, so today's two files go up alone." The other two files went up, the list last, and both steps ended well. If GitHub kept half a file, the server would not send it, as it takes only whole ones.
- **A lost run** leaves no list up, and the next run clears what is left and puts the whole set up.
- **Clearing and withdrawing** take the packed file with its set, the list first. The newest three sets of each of the two newest versions stay, as before.
- **A set without the packed file is not made again for that,** as L-0185 says.
- **Undoing it, as the text says,** works: with the packed file gone from the release, the server sends today's in the same answer.
- **The text** opens with a plain "What this means for you". Its figures match the logs I read for #625: 48 seconds, not 63, and 18.5, not 22. It says plainly that no iPhone has opened the real file yet.

## Worth mending in the text, not blocking
- **"From the next update of main":** this merge is itself an update of main, so the job runs at once. The smaller file can be there some minutes after the merge. Better: "Some minutes after you merge this, …".

## Right after the merge
Three things show that it worked:
- the job's summary, with no line about the packed records;
- three files for the new commit on the release, about 0.8, 7.1 and 4.0 MB;
- the server's time for the packed file. Over 10 ms, L-0187 says to take the packed files off and put the workflow back.

## What I ran, in a scratch copy, now deleted
- s033d-job: 6 of 6. s027-job: 8 pass, 1 skipped.
- The failed upload, as above, with a stand-in for GitHub.
- The ownership check: OK, 1 commit.

## What I did not check
- The job on GitHub itself: it can't make the third file there before this is merged.
- GitHub's own build and governance checks on this pull request, which were still running when I looked.
- The packed file on a real iPhone.

## Open questions
None.

