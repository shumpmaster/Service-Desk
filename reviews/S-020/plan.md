Verdict: FAIL

I'm checking whether S-020 does what stop card 11 asked, and whether the lines it cites exist. I read the spec, the stop card, E1, the S-018 locked checks and the plan.

**Blocking**

1. **The spec can't show it fixes what the owner ruled wrong.**
   - The ruling is "Decision: checks-wrong", reason "reccomended" (decisions/P-005/stop-11.md:1-3). It says nothing about which checks were wrong or why.
   - The spec admits this (specs/S-020.md:9, :29, :732, :1008). Open question 38 asks which checks were found wrong. Line 732 says "until it is answered, nothing here goes further than S-019 went."
   - So the only changes are the three notes from the S-019 draft 9 review, the E1 re-pointing, and renaming the checks to S-020. The spec cannot show these cover what the owner found wrong, and I can't verify it either. A freeze would lock a spec whose reason for existing is unanswered.
   - The question is already open in the draft. It should go to the owner or the Chief of Staff first, and the answer should be written into the draft before any freeze.

2. **A "checks-wrong" ruling gives no reason for a whole new spec.**
   - A "checks-wrong" ruling points at the check stage, not the spec. The spec itself says it changes no criterion, join, area, fact or limit (:9).
   - It therefore re-reviews about 1,300 lines to authorise a rewrite of the checks. It also resets plan-review rounds to zero (:364), which gives it a fresh set of rounds to fail in.
   - It doesn't say why S-019 couldn't stay frozen while its checks were redone. That route, and the case for or against it, should be stated.

**Non-blocking**

3. **E1 now points at an unfrozen draft.**
   - experiments/P-005-E1.md:3 and :51 name specs/S-020.md, which is `status: draft`.
   - If S-020 fails or is withdrawn, E1 names a spec that doesn't exist. The risk isn't listed under "Risks".
   - The J11 test lines (s018-j11-experiments.test.mjs:42-73) are cited as the `test(...)` declarations, and they check out.

4. **The text is contradictory in places and hard to follow.**
   - Line 11 says "this is draft 9" and says S-019 is frozen, while line 364 says S-020 is "draft 1".
   - Lines 734 and 756 still say "checks for S-019" and "E1 re-pointed to S-019 in draft 4", beside the S-020 lead paragraph at :732.
   - The supersession note at :9 reconciles these, but a Check author has to work it out by hand.

**Checked and holding**
- `milestones: M7, M8` exist in docs/projects/P-005.md (:68, :97).
- The join-up review section is present (spec :688).
- These citations match the files:
  - d3-j9-device-log.test.mjs:10 and :109-126
  - d3-ac38-limits.test.mjs:16
  - d3-ac45-notes.test.mjs:32-34
  - d3-lib.mjs:208 (`unseen()`)
  - d3-README.md:11 ("eleven kinds") and :38, :41, :57, :80, :148, :153, :164
- The "four other files under tests/ and one under checks/" claim is consistent with the grep results.

**Open questions**
- Which checks did the owner find wrong, and why? The notes for stop card 11 are not in this pack. Question 38 asks the same thing.
- Should S-019 stay frozen while only its checks are redone? If so, what is S-020 for?
- Should E1 be re-pointed only once S-020 is frozen?
- I did not read the full text of the acceptance criteria and join sheets (:372-:700), which the spec says are S-019's word for word. I can't confirm that claim, because the S-019 text was not compared line by line.