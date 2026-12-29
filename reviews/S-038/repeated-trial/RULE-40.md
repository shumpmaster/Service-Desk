# S-038, first step 2: the rule of the trial repeated on the joined code

28 December 2026, frozen before the run. It is reviews/S-038/second-trial/RULE-40.md with what S-035 and S-036 change and the four sets of points written in (specs/S-038.md, "The Builder's first steps", 2). **What isn't named here stands as written there:** the door (part 1), when a step loses its grey (part 2), the guards (part 3).

The reader is Service-Desk's own code at f7944b7c, with S-035 and S-036 in it, copied and handed the door. The untouched code beside it is the first reader, and its reading of everything is the truth. Nothing of this goes into the product.

## 1. What S-035 and S-036 change
- **Pull requests:** the list carries every one, in all three projects. So the edge of the newest 300 is gone, with its case, and none is made up from its merge.
- **A branch's own commits** are steps, folded into its row. The new records hold them for each open branch. For a branch that moved, the phone compares it with main.
- **The word a spec's or experiment's file held as main got it, and the commit that froze a spec,** come from the job for every file here. For one changed since, the phone reads the versions, as the product's page does. **For an old spec changed since, the job's word isn't here:** its newer commits then count as "may have frozen it", known but not held.
- **A session** is at work by its last recorded work, on main or on a branch. That turns with time, as "Stalled" does.
- **Every review round since 6 December** makes a step, unless another file already holds the same words.
- **Checks and deploys** are never steps, so the reader and the door hand none. What can go wrong is the row each is folded into. That is checked by the desk's own code (`placeChecks`): a line counts once the step it ran on is confirmed, and must then stand in the same row as in the whole reading.
- **S-035's cards** draw on a row's own step and what is folded in it. They ask the records nothing.

**Three new kinds of key:** `bc`, `fw`, `vw`. All kinds, and the cases, are in KEYS-20.md.

**A pull request's branch (`ph`) has no biting case.** The reason is written there.

## 2. The points
**Four sets of 30 on Service-Desk, each at 1 and at 5 pushes:**
- **the old thirty** and **RULE-3's fresh thirty,** as in reviews/S-037/first-step-2/;
- **thirty since 1 December,** spread for each distance as RULE-3 did, on main as it stood then (1,160 pushes);
- **thirty newly drawn** by reviews/S-038/_draw-rule.md. Main stands at push 1,166 (1767cb4a). **Only one push after the 1,160th has 5 after it,** so the draw is that one and 29 of the unused ones of 7 to 25 December. The 29 lie beside used ones, and are reported apart. No spacing is asked of them.
  - **There are 47 unused ones, where the draw rule says 48.** I count by the day of the commit in UTC, 7 to 25 December without the 24th, and leave out every push the other three sets or S-037's trials used. **The 48 come from counting by the day in the owner's time zone,** six hours behind, with the same pushes left out. That adds 1143, 1145, 1146 and 1155 and drops 1067, 1069 and 1152. UTC it is, since the plan calls 1144 and 1151 24 December's two points: in the owner's zone 1144 is of the 23rd.

**Also:** 24 December's two points at 1 push; 337, 357 and 1127 at 1 and 5, told only; 17 and 50 pushes ahead for wrong steps only, wherever main reaches that far.

**The other two projects:** RULE-3's thirty points, at 1, 5, 17 and 50 pushes, with 3 days of new records. Told only. On a real phone nothing of them is cut today.

## 3. The run (`run40.mjs`), in this order
1. The sizes at 1158 and 417, and 24 December's two points.
2. All other points.
3. The bounds of the sets.
4. All cases at all 20 points, and on the made-up project.
5. The read-back at 1144 and 1151.

At every point the list is first checked word for word. **Shards:** any number of copies of run40.mjs may run side by side, and more may join, pause or go. Each takes the next piece nobody has. How many there are changes no result: a piece is worked out by itself.

**It passes if**
- the list is the same word for word everywhere;
- no step is confirmed wrongly, no check or deploy stands in the wrong row, and a push that does nothing confirms nothing wrongly;
- in each set, at 1 and at 5, at least 9 in 10 of the newest two weeks' steps are confirmed at the middle (the mean of the 15th and 16th, not rounded);
- in each set, at 1 and at 5, at most 3 of 30 points have under half confirmed. Those greyed by a record over 800 KB are named and counted apart, but still count in the 9 in 10;
- at 1144 and at 1151 at least half are confirmed;
- notes and marks are at most 90,000 bytes at every point of Service-Desk, and 200,000 on five times the history at 1158 and 417;
- the new records with notes and marks in them are at most 1,500,000 bytes, today and on five times the history. Where 14 days don't fit there are fewer, never under three (S-037 AC2). The report names how many;
- at most 1 in 20 of the newest steps carries "everything" at 1158, 417, 1144 and 1151;
- the notes read back lose nothing, no old key is told by nothing, and the read-back judges the same.

**Five times the history is worked out, not built:** five times the marks, five times the old answers in the notes, and five times what grows with history by S-037's table (plans still open, the dispatch log's month, branches, what is said of the records left out).

**The controls** are as before, at 1 and 5 pushes and in every case. **A case counts only where it bites.** The report names every case that never does, and each guard and key not shown to be needed.

**The first wrong step, missed bound or other list ends the run.** A run after a mend is told as one more run. A script that breaks before it gives a result may be mended; that is told, with the new checksum.

## 4. What is made up
- **Old branches aren't on record.** Each stands where today's copy of it stood at that moment, by its commits' times. Where several stood at one commit only one is kept, as the others began later.
- **Checks and deploys of old points:** a failed check of main and a deploy for each commit and merge of those days, and one line for each pull request, every fifth about another commit.
- **The cases.**
- As before: old titles and words are today's, and "changed last" is put together from what is on record.

## 5. Tried before the freeze
**Of this trial's points none was judged with this code.** All but the newly drawn were judged by earlier trials, so they aren't fresh.

**Judged while the code was written:** Service-Desk 700, 1000, 1060; Model-Lab 40, 121; the third project's 30, 62; the made-up project, all cases, which the run repeats. The list alone also at 200 and 1165, at Model-Lab 130, and at the third project's 20 and 72.

**Every case is built at all its points, and every moment of the run read, with inputs.mjs, before the code is frozen.** It says only whether each input is one GitHub could give, and judges nothing. An impossible one is mended before the code is frozen; what was found stands in that commit's message.

**One step was confirmed wrongly in these tries, and mended before the freeze.** It is a finding for the product's door.
- **Where:** Model-Lab 40, the case "a recent spec frozen, its day not given".
- **Why:** S-036's reader takes the commit that froze a spec from the job. A commit is folded into the step it makes, which the reader asks by `rx <sha>`. The trial's phone had left the job's word out for a spec changed since the list. So its door answered "none", and the freezing commit was confirmed outside its row.
- **The mend, two parts:**
  1. For a spec here, the phone reads the versions since the list, as S-036's page does, and so finds the commit itself.
  2. For an old spec, the job's word isn't here. Its newer commits are then known, but not held, under `rx`, and stay grey.
- **So `rx` is needed.** The trial before had written that no case could need it. One does now (KEYS-20.md).
- **The product's door must do both,** or carry the job's word for every spec.

**Two mends of the trial's own tools:** about 70 branches had stood at a commit they never stood at (part 4), and reading a commit twice is spared, with the same results.

## 6. Not tested here
Time, on a phone or in Node. Late answers from GitHub. The "waiting on you" tag and the dot for "new". Old titles, words and deleted branches. What S-047 and S-049 change: they aren't in this code.
