Verdict: PASS
Outcome: Service-Desk's list job now names the merged gaps plan, ff28a3efa09031262dd1237696e8a0f6feb2760b. Nothing else in the job changes.

**Reviewed:** pull request #638 at 62736cb2 over main ff28a3ef: one line in .github/workflows/desk-ready-list.yml, L-0265 with its digest, and the pull request's text.

**Must fix:** nothing.

**What held**
- **The commit is right.** It is #637's merge and main's newest commit, with two parents. It holds the work I passed, and its `src/` is the same as at bff2a76b.
- **It makes version 2 of the list.** The job's rights, starts and limits are untouched.
- **Today's desk goes on.** The job keeps the newest version 1 lists beside the new ones; I tried its clearing rule earlier.
- **L-0265 is right:** the owner's PASS, the merge at 02:47 UTC, and the order of what follows.
- **The text** opens with "What this means for you", says that nothing looks new yet, and tells the owner not to approve the deploy yet.

**Ran:** s036-job 7 of 7, and the ledger, digest, frozen plans, scope and surface guard checks; all pass.
**Not run:** the job on GitHub, which can make the new files only after this merge.

**Waits on:** GitHub's own checks, which were still running when I looked, and the owner's verdict. After the merge, the run should be green with no warning that no small file was made.

**Open questions:** none.
