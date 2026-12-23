# S-027 AC9: what the weekly comparison compares when a branch or a pull request has moved since

*For the Chief of Staff to rule on. Draft 2, 23 December 2026, after reviews/S-029/_plan-review-round1-critic.md. Not a spec; it changes nothing by itself. Raised in docs/reports/P-005-S-027-first-step-builder-round2.md, point 2, and reviews/611/reviewer.md, "Not blocking" 3.*

**The fault.** `ready-list.mjs --against` makes a set again from today's branches and pull requests (src/tools/ready-list.mjs:161-169, :341-372). The set was made from those of its own moment. Once one has moved, a true set reads as different, and AC9 would withdraw it.

**The rule: make the set again as things stood when it was made, not as they stand today.**
1. **Main** comes from Git at the set's commit, as now.
2. **Branches** come from GitHub's own record of every push, new branch and deletion, with the commit before and after and the time (`GET /repos/<project>/activity`). It gives each branch's head at the set's `made_at`. Where a branch moved while the job was running, either head is accepted. A commit no longer on any branch is asked for by its id.
3. **Pull requests** opened after `made_at` are left out, and enough older ones are read to fill their places. The job notes `made_at` before it reads anything, so for one opened or changed while the job was running, either answer is accepted, as for branches.
4. **A pull request that GitHub shows has changed since** (its text, its state, its commits or its checks) is not guessed at. The script lists each difference that rests on it, with the time of the change. The Chief of Staff checks every one by hand against GitHub's own history of that pull request, and writes down what they found. All are reported the same day, those shown right included, as AC9 asks.
5. **Anything else that differs, or cannot be shown right,** is a difference. It withdraws sets exactly as AC9 says. That includes a commit GitHub no longer has: a safe answer, though it may be a false alarm.
6. **Each set is remade with the desk's code at the commit that made it,** named in the project's workflow file as it stood for that run (`DESK_COMMIT`). Releases keep sets of the last two versions, and today `--against` looks only for the current one (src/tools/ready-list.mjs:303).

**Does it change a frozen criterion? No, as I read it.** AC9 has the script make each set "again", compares "everything in them", and withdraws "unless the Chief of Staff can show which are right" (specs/S-027.md:67). Points 1 to 3 and 6 make "again" mean the same set. Point 4 uses AC9's own exception, and nothing goes uncompared. **What would change it,** and so needs the owner: skipping changed pull requests without the check by hand, or a lighter comparison.

**The work by hand should be small,** since a release keeps only the newest three sets of a version (specs/S-027.md:118), but it was not counted; count it on the first real run. A check not done withdraws a good set. A check done wrongly could leave a wrong row.

**Evidence.** GitHub's record answered on 23 December 2026 for Service-Desk and Personal-Org-Operating-Model (`gh api repos/<project>/activity`). For Service-Desk it goes back to 30 September 2026, the day main was created. Not tried: rebuilding a set this way, reading a deleted branch's commit by its id, or how far back GitHub keeps a pull request's edits.

**When.** This must be built before the timeline goes live. If it is not, the owner decides on any lighter check until then.
