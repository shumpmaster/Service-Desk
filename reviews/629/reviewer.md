Verdict: PASS
Outcome: Service-Desk's list job can move to the new code. The line names the right commit, the job still fits that code, and the list it makes starts with the newest steps. Two source notes and one reason in the pull request's text should be corrected first.

**What this covers:** item/P-005 at 5705c590 over main 70bc863c. That is one line in .github/workflows/desk-ready-list.yml, ledger entries L-0204 and L-0205, the digest, and the pull request's text.

## Findings

No blockers.

**To correct in the pull request's text**
1. **The 50-second run has the wrong source.** The text cites L-0204, which says nothing about that run. Name the run itself, or this review.
2. **The reason about the other two projects is not what L-0199 says.** The text says "their lists are small and gain nothing from it".
   - L-0199 says Model-Lab's first rows would be slower with the newest steps sent first: 5.7 seconds instead of 5.4, against a limit of 5.5. So its job may not move yet.
   - L-0199 says nothing about the size of either list.
   - True words would be: "The other two projects' jobs stay as they are. On a weak signal Model-Lab's first rows would come slightly later with it, past their limit."
3. **"About 8.5" is not in the timings file the text cites.** _timings-72e5caff.md has no weak-signal run of the list as made today. The figure is in L-0204 and specs/S-032.md:117, and it was measured on earlier code. Add that source.

**Small**
- **If the job can't make the newest-steps part, it still ends green.** The list then opens as slowly as today, and only the run's summary says why. After the merge, check that the summary has no such line. Until then, "ends the three missed limits" is expected, not seen.

## What I judged

- **The commit is right.** 70bc863c is GitHub's own merge commit of #628 and the tip of main. The preview's deploy of it succeeded.
- **Every use of the desk's code still fits.** The `stop`, `pulls` and make commands, their options and the three file names are unchanged. The version is still 1. The make step ran from a copy with no packages installed, as in the job.
- **The missing pull requests make no difference to the outcome.** The trial run had only the open ones. I read all 574 pull requests into main through GitHub's other interface and ran the make step with them:

| | Trial run, open ones only | My run, all of them |
|---|---|---|
| Time | 50 s | 53 s |
| Steps in the list | 7,660 | 8,398 |
| List file | 730 KB | 844 KB |
| Newest-steps part, packed by itself | 48 KB | 49 KB (limit 200) |

- **The 15 minutes hold.** The make step takes under a minute. The last runs that made a set took 1 to 2 minutes in all, with the old code.
- **The page reads the new file.** The file check in the preview's code accepts it, and so does the one in the code before #628. A page still open from before is therefore safe.
- **Production does not read these files.** GitHub's last production deployment is 24664c2d, of 23 November. Its code has no mention of the ready-made lists.
- **Nothing breaks between this merge and the next push.** The merge is itself a push with a new commit, so the job finds no set for it and makes one. Until that is up, the page uses the set already there, as today. If the run fails, the old set stays and the six-hourly run tries again.
- **The weekly comparison still works.** It takes the code's commit from the workflow file as it stood for each run, so older sets are not held against the new code.
- **Undoing it** takes one pull request that puts the old line back. That merge makes a list without the newest-steps part, which the page also reads. Nothing needs deleting or deploying.
- **L-0204 is a true reading.** The owner's file says only that it is a PASS. The three misses and the figures 6.5, 1.9 and 16.5 match #628's question and the timings file.
- **L-0205 changes no decision.** The work of all four entries is on main. It names what stays in force without the numbers (16 and 22 px, 44 by 44 px). Those remain in the old entries, and the locked checks cite them.
- **The text opens with "What this means for you".** Its claims on permissions, deploying and undoing are true.

## What I ran

| Check | Result |
|---|---|
| S-027/s027-job | 9 of 9 |
| S-033/s033d-job | 6 of 6 |
| S-032/s032-weekly | 5 of 5 |
| S-029/s029-workflows | 6 of 6 |

- **Two of these were red on my first try, both from my own setup.** One used an old copy of the other projects, and one ran in a folder without Git history. Both passed once that was put right.
- **All governance checks but one pass over 70bc863c..5705c590.** `record_checks merges` failed because I ran it as if this branch were main. Run with the branch's name, it passes. One other check gives its usual warning, which does not block.

## What I did not check

- The real job on GitHub with the new line, including its own way of reading pull requests, which is refused here.
- An iPhone, or any new timing in a browser.
- The third project's workflow at its newest commit: the copy I used is older than its main.

## Open questions

None for the owner.


*Filed with one quotation reworded ("says only that it is a PASS"), because the check takes the verdict word only on the first line. Nothing else is changed.*
