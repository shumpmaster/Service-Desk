Draft 2 of S-020 is written but not committed: this folder is not a git repository, so there was no `build/definer/<task>` branch to commit to.

**1. What I changed**
- **`specs/S-020.md`, draft 2:**
  - **Three checks written in.** These are the owner's answer to open question 38 (`decisions/questions/P-005-s020-q38.md`, "Yes, those three"). They sit under a new heading, "The three checks stop card 11 found wrong", in "Locked checks whose meaning S-019 changes". Each one says why no criterion changes:
    1. **AC40's tests.** A test that needs the three repository copies fails, with a message, when `S018_CLONES` is unset, points at nothing, or points at a copy without full history. It never skips. The spec now says who provides the copies: the Orchestrator, which starts every gate and Build run. It fetches the three repositories with full history, sets `S018_CLONES`, and logs the three commits. If it has no read access to one of them, the run stops under the existing stop rule. This answers S-019's open point S19-12.
    2. **AC61's census check.** The only allowed finding is the one S-019 already expected: the `no group` lines for merge cards and portfolio queue cards. Any other line fails, and so do a script error, empty output or an unreadable repository. The S-018 test itself stays as it is.
    3. **AC63's watcher.** It must catch three planted stubs (one reads an environment variable, one reads a file, one calls `fetch`). If any of the three goes unreported, the case fails.
  - **The case for a new spec.** The header note now says why S-019 can't simply stay frozen while its checks are redone, what that costs, and the other route if the owner prefers it.
  - **Records updated.** A new section, "What changed from S-020's draft 1", and new lines under "What changed from S-019". The owner's answer is recorded as Q38 under "Owner's rulings", and question 38 is marked answered. "Plan review" now records round 1 as FAIL. The brief says draft 2 and holds the checks to the three requirements.
  - **Two new risks:** E1 pointing at a spec still in draft, and a check run without the copies.
  - **Wording fixes:** inline notes where text kept from S-019 said "draft 9", "checks for S-019" or "E1 re-pointed to S-019".
- **`experiments/P-005-E1.md`:** the 6 December amendment now says E1 does not run under S-020's name until S-020 is frozen, and that E1 goes back to S-019 if S-020 is withdrawn. The rule itself is unchanged.

**2. Why**
The plan review (`reviews/S-020/plan.md`) failed draft 1 on two blocking points: the spec didn't know which checks were wrong, and it gave no reason for being a new spec. The owner's answer to question 38 settles the first; the header note now answers the second. The two non-blocking points (E1 and the confusing wording) are fixed as above.

**3. What I verified**
I compared draft 2 with a copy of draft 1 taken before editing:
- Every acceptance criterion and join line is identical.
- These sections are byte-identical: everything from "Acceptance criteria" through the join sheets to the join-up review, "Areas touched" and "Facts relied on", and "The census, form by form" with its script.
- The diff is 41 lines. `status: draft` and `milestones: M7, M8` are unchanged.

The edit script checked that each replaced passage occurred exactly once.

**4. What is undone**
- No commit: there is no git repository here.
- The notes' item 4 (three non-blocking points the owner left to me) is not decided. Stop card 11's notes are not in my pack, and the spec says so.
- No freeze. Draft 2 needs plan review round 2.
- The reviewer's last open point is still open: the criteria and joins have not been compared with S-019 line by line, because S-019's text wasn't diffed.

**5. Needed outside my lane**
- **Stop card 11's notes** (`decisions/P-005/stop-11-notes.md`) added to my pack, so I can decide item 4.
- **S-019's open point S19-12**, to confirm which three repositories `S018_CLONES` names. I read them as Model-Lab, Personal-Org-Operating-Model and portfolio.
- **Orchestrator read access:** confirmation that it already holds read access to those three repositories. If it doesn't, providing the copies needs a credential, which is a stop for the owner.
- **A commit** of draft 2 and the E1 change to `build/definer/<task>`, then a fresh Critic for round 2.

**6. Open questions**
- The provider of the copies is my decision (the Orchestrator). Does the Chief of Staff agree, or should it be someone else?
- Should item 4's points wait for the notes, or go to the Check author?
- The other route (S-019 stays frozen, the three checks go into the Check author's brief only) is in the spec as the alternative. It needs the owner only if they prefer it.