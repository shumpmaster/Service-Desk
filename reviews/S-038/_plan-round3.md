Verdict: PASS
Outcome: The must-fix is mended, and no new one was found; the trial still had to be run.

S-038 draft 3 (d4cc14d6). The must-fix is mended, and I found no new one. There are three small wording changes to make before the owner sees it, and one thing to do before the freeze.

I read only and ran nothing. Base: /tmp/claude-0/s/833008158648/scratchpad/df36/. "Plan" is specs/S-038.md.

## 1. What is compared: mended
- **The rule (:32)** now compares everything the row shows. It names the session behind a handover, and whether a merge went into main. What it leaves out is right: those parts are read live, or stay grey.
- **"Wrong" (:58)** follows AC3, so the trial can now see such a fault.
- **The notes** cover what a row draws from beside its step (:11, :26), and first step 1 lists it (:122).
- **J2** holds both cases (:107, :108), each with its place in the code.
- **A merge into another branch:** where the phone's own building gets it wrong, the row differs from the list and stays grey. That is the safe side.

## 2. The question: true, with two small changes
No cost was lost in the cut. It still tells of the rework, the merges, the verdict, the deploy, the fold's line, the 3 in 30, and what happens if a step proves wrong.
- **:151, "past 60 in about a month":** write "past 60 around the end of January". That is just as short, matches :132, and stays true if the answer comes later.
- **:149, "checked in 20 to 25 seconds":** write "the newest steps should be checked in 20 to 25 seconds". Without "should", an untried sum reads as a promise. The line under the question says it is a sum, but only after the choice.

## 3. The log's new field: keep it
- **What is logged today can't give the count.** The line holds `rows_ms`, `confirmed_ms`, `set` and `refused` (tests/acceptance/S-018/d3-j9-device-log.test.mjs:40). One time for "confirmed" doesn't say whether anything was confirmed early. The weekly script can't work it out afterwards either, because deleted branches aren't on record (plan :136).
- **The price is close to nothing.** That locked test probably has to change anyway. S-037 AC4 (:70), which comes here whole, has the device's log name a step that was put right, and the "list" line has no field for that.
- **So name both in one row, :98:** "It also says when no step was confirmed early, and names a step put right (S-037 AC4)." Otherwise the second field could stop the build under "any other stops the work" (:101).
- **Tell the owner in one clause,** as he approves it: "Your device's log also notes when nothing could be checked early, or a step was put right." It costs him nothing, so it needs no choice of its own.

## 4. What moved out: no rule lost
- **The locked table.** The plan keeps what binds: which lines of S-037 stay or come (:73-84), the older tests that change, and "any other stops the work" (:101). The moved file only applies that, check by check. Its corrections, such as s037-maker:29 now being split, agree with the plan.
- **The draw rule.** The plan keeps what guards the result: pushes no trial has used, the seed after the code is fixed, 24 December left out, and the rule file frozen before the draw (:66). The spacing and the order of the two groups are detail.
- **Before the freeze:** both files are only in the scratchpad, which can be cleared. File them in the repository, and name their paths at :66 and :86. The plan now points to a brief and a rule file that nobody could find later.

## Can wait
- **AC5 (:45), "It must come out the same":** add "in everything AC3 compares". Then the test that lasts after the trial also covers sessions and merges, not only the step's own fields.
- **The draw file's "reported apart":** make sure it reaches the trial's report. The points of 7 to 25 December lie beside used ones, so they prove less.

## Not checked
- The log's code. I looked for where its fields are written and found only its key (src/lib/scheduler.js:41).
- Whether S-037's build would put the wrong step's name in an existing field. If it does, only the new field changes the test.
- The counts and push numbers in the two moved files.

## D-050 flag
I passed S-037 without noticing that its AC4 asks the log for something the locked test doesn't allow. Part 3 corrects that. The case for keeping the new field also rests on a suggestion of mine from round 2: to report the all-grey openings weekly.
