I've revised specs/S-020.md to draft 3. It answers all four findings from round 2 of the plan review, and no criterion changes. I couldn't commit it: this folder is not a git repository, so the edit is in the working file only.

**1. What I changed**
- **Finding 1, blocking (wrong repository copies).** Requirement 1 in "The three checks stop card 11 found wrong" now names the three copies as exactly Service-Desk, Personal-Org-Operating-Model and Model-Lab. Each is cited to S-019's open point S19-12 and to the owner's answer (q38:14).
  - It says the portfolio is not one of the three: only the AC61 check needs it.
  - The "the Check author confirms" clause is gone.
  - A test fails, naming each missing copy, if any of the three is missing, even if its own cases read fewer of them.
  - The Orchestrator now provides four copies: the three, plus the portfolio. It puts them at the four fixed paths (/home/user/...) that S-018's frozen census script reads, includes item/P-005 in the Service-Desk copy, and logs all the commits.
  - Requirement 2 runs on those same four copies. The risks line and the line in "What changed from S-019" now say the same.
- **Finding 2 (`src/lib/records.js:21` can't be checked).** The merge-card file names are now cited to text the spec keeps from S-019: the census section's note "S-019." and J4. records.js:21 is marked as the Builder's to confirm.
- **Finding 3 (the AC61 allowance described but not shown).** The allowance is now written out as two whole-line patterns, cited to specs/S-019.md:62 and the kept text:
  - `^(SD|ML|PO|PF) origin/main queue/[^/]+-merge-(by-hand|conflict)\.md: no group$`
  - `^PF origin/main queue/[^/]+: no group$`

  It also lists what counts as a failure: a line on item/P-005, a file placed by two or more groups, any other "no group" path, a script error or no output.
- **Finding 4 (long paragraphs).** The supersession note on S-019 is split into five paragraphs with its words unchanged, apart from naming the three copies. The note on S-018 stays one paragraph; only its S-020 draft number changed, to 3.
- **Bookkeeping.** I added a section "What changed from S-020's draft 2" and recorded draft 3 and round 2 in "Plan review". The Q38 ruling, open question 38 and the brief now say draft 3.

**2. Why**
The review asked for the exact repositories for each check, each cited to the record that needs it, and would not pass a "confirm later" clause. AC61's script reads four repositories at fixed paths that can't change, because S-018 is frozen. So the Orchestrator has to provide four copies, even though the owner's answer speaks of "three". I kept the S-018 note as one paragraph so it can still be checked against S-019 by diff.

**3. What I verified**
- The acceptance-criteria section is identical to S-019's (`diff` printed nothing).
- The census section still has 185 form lines (the script's own regex), so AC61's record is untouched.
- The two patterns gave the right answer on all 7 test lines (3 allowed, 4 refused, including a line on item/P-005 and a file placed by two groups).
- The old wrong list and the "confirms against S19-12" clause no longer appear (grep count 0).

**4. What is undone**
- No commit, for the reason above.
- The second paragraph-length finding (the S-018 note) is left as it was, on purpose; the reason is above.
- The non-blocking points from item 4 of stop card 11's notes are still not decided, because the notes are not in my pack.

**5. Needed outside my lane**
- Someone needs to commit this to build/definer/S-020.
- I can't read tests/acceptance/S-019/README.md:118 (S19-12), the cases/d3-ac40 files or d3-ac40-wait-count.test.mjs. I cited them through the review's own reading of them (reviews/S-020/plan.md:17, :19, :32), and the round 3 Critic should check those citations.
- The Builder needs to confirm records.js:21.

**6. Open questions**
- Does the Orchestrator's read access cover all four repositories? If it doesn't, the spec stops the run and sends it back to the owner, but no record in my pack confirms the access. This is for the Chief of Staff to answer.
- The test for S-020 will have no default for `S018_CLONES` (the current test defaults it to /home/user). The Check author states in the test files how the variable is read, and the Orchestrator sets it to match.