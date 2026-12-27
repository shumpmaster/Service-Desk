Verdict: FAIL
Outcome: Four must-fix points after the first trial, all mended with words.

There are four must-fix points in S-038 draft 4 (1dadd18c). All can be mended with words, and none needs a new trial before the plan goes on. The trial's figures are copied correctly, and the request sums hold. I read only and ran nothing. Without Git I compared the draft with the trial's papers, not with your diff.

## Must fix

**1. The plan doesn't mention the stopped run, and leaves out the weaker of two figures** (specs/S-038.md:9, :73-83, :143, :188-190).
- **The stopped run.** The plan says the trial "passed at its second try". There were three runs:
  - the first trial failed on a wrong step;
  - the second trial's first run also stopped at a wrong step (stopped-run/RESULTS.md:5, 27 December);
  - its second run passed.

  RESULTS.md:7 and RULE-40.md:137 both say the stopped run "stays on record as stopped, not passed". The plan never names it or links to its folder. The fault was the made-up case's, but the reader should be told.
- **Newer steps at 5 pushes.** Line :76 gives 61 of 118 newer steps confirmed at 1 push. The same file has 5 pushes: 34 of 77, 0 of 58 and 261 of 704, so 295 of 839, about a third (results/trial.jsonl, rows 13, 15, 17, `newer`). The plan leaves this out, and the question says only "about half" (:188).
- **The main cause isn't given either.** At 24 December's second point, 37 of the 38 newer steps left grey were held by one guard: a newer commit dated no later than the last day any spec was frozen (row 11). So what's new can stay grey to the end around each day a plan is approved.
- **Mend:** one line for the three runs, one for 5 pushes, one for the freeze day. In the question: "It passed on the third run. The first found a wrong step, and the second was stopped by a faulty test." Then: "About half of what's newer than the last list stayed grey one push on, two thirds at five."

**2. It isn't clear when the bounds on the sets of 30 are tested** (:64-65, :85, :142-149).
- Neither the 9 in 10 nor the 3 in 30 has been run with the door ("not run on the sets").
- First step 2 repeats "the same rule and bounds (RULE-40), all its cases and points". RULE-40 has no sets of 30. They appear by name only in step 5, on the finished code.
- But :85 puts the new thirty into "the trial's rule file", and :11 defines the trial as first step 2. So the plan can be read both ways.
- **Why it matters:** the owner approved these as a check before the build (specs/S-037.md:116-118). If they run only at step 5, the core code is rewritten before anyone knows whether the bounds hold. That is also a changed approved line that :115 doesn't name.
- **Mend:** say that step 2's repeat runs all four sets at 1 and 5 pushes, with the table's bounds, before the reader changes. If you mean step 5 only, name that change in the table and in the question. In either case, tell the owner these shares haven't been tried yet.

**3. After this plan, a dropped miss can come back with every test green** (AC5, :47-51).
- The door is safe only if every key the old records answer is told to the phone by a mark, by the list or by main's tree. Otherwise "known, but not held" turns into "none", and a step can lose its grey wrongly. RULE-40 checks this at every point and stops the run if it fails (RULE-40.md:89; run40.mjs:13-18).
- The plan states the rule (:30), but no standing test and no check in the job holds it.
- **How it gets through:** a later change adds a new kind of question and forgets its mark.
  - The rebuild test (:48) passes, because the question is noted.
  - The old cases don't know the new kind.
  - Only step 2 asks for "a case that bites" for each new kind, and only for S-036's.
- **Mend,** two lines in AC5:
  - at every change to the reader, and in the job for each set, no old key is told by nothing, and the notes read back lose nothing;
  - each new kind of key gets a case that goes wrong without it, and a standing case that stops biting turns the test red.

**4. The changed promise has no upper limit, and the owner isn't told so** (:65, :115, :193).
- "We'd count those apart and name them" sounds like bookkeeping. In fact any number of the 30 moments could then be all grey for that reason, and the bound would still hold.
- **Mend:** add to :193 "with no limit on how many". Say in :65 whether those points still count towards the middle. As written, a tester could leave them out of the 9 in 10 too.

## Lesser points

1. **The repeat on S-036's code: say what can't be made for old points** (:143-145). S-036's checks and deploys come from GitHub, not Git, and old branches aren't on record. The case for the edge of the newest 300 also loses its purpose, since S-036 carries every pull request (specs/S-036.md:110). Name what is replaced by made-up data.
2. **If the repeat fails,** :141 says the work stops and :59 that the figures come back. Add that the reader is still untouched then, and that a rerun after a mend is told as one more run. A faulty case is likely again.
3. **AC1's own moment may be all grey.** S-001 changed on 26 December (:155), and AC1 counts the share on that day's history, 5 pushes on (:14, :21). Choose the moment so that push isn't in it, or say how it counts.
4. **24 December's points are a weak standing test** (:49). Nothing goes wrong there even with every guard off (:79). They test the share, not the truth. Add 337 at 5 pushes, where 18 steps go wrong without the notes.
5. **Option C leaves out what the owner was told.** L-0234 says the hand-written rule can still be chosen, and :9 repeats it. C says only "all grey goes at once".
6. **"1.28 million steps"** (:188) are the same steps judged over and over, in made-up changes. "1.28 million checks" is truer.
7. **"The Builder counts again first"** (:167) isn't among the first steps, and nothing says what happens if fewer than 1,000 stay free.
8. **S-037 J1's row** (:116) doesn't name what else joins the new records: what is said of records left out, and the names of steps the list lacks (TABLE-40.md:19-21).

## Your six questions

**1. Claims against RESULTS.md.** Every figure I checked matches: 0 wrong, 1,284,505, 97.2 and 95.0%, 34.8 and 103.4 KB, 46, 12, 61 of 63, and the code counts (575 and 819). The limits are told well but for must-fix 1.

**2. Do the criteria hold the trial's rule?** Mostly yes. The three answers, the clock, all five guards and TABLE-40 are in AC2 and AC3 as the trial had them. The gap is must-fix 3.

**3. Changed approved words.** Both are named. S-027 AC8 is told fairly, S-037:118 not quite (must-fix 4). The only other unnamed change I found is the one in must-fix 2.

**4. The full trial again.** It can be run, once must-fix 2 and lesser 1 are settled. A failure stops the work with the product untouched.

**5. The owner's question.** A reader who knows nothing else could choose between A, B and C, but would think the all-grey change smaller than it is, and the trial smoother than it was. These could go:
- "A row's '3 changes' line clears last."
- "A usual opening takes about as many as today."
- "The trial runs again on the new code first; a wrong step stops work" can become "We repeat the trial before changing anything."
- The set-by-set figures ("4 in one set of 30 and 3 in another") can become "more than 3 in one set".

In B, say that the extra requests to GitHub are approved with it too.

**6. The sums.**
- **GitHub:** the "with this" column follows from the trial's counts, less the two requests of the desk's own check: 6, 12, 19, 24, 38, then 57, 59 and 304. The "today" column fits S-025:99 with three pages of pull requests, and heads and spec histories taken off.
- **Calls:** 297 needs 12 calls of 25, and 304 needs 13. S-027 AC8 allows 12 in 60 seconds (specs/S-027.md:62), so the largest opening may have to wait for the next minute. Say so at :167.
- **Cloudflare:** 8,993 leaves 1,007, so 7 to spare is right for three devices. Eight extra calls that day would use it up, so the new count matters.

## Not checked
- The Git counts: 33 pushes to S-001, 4 and 3 points, 1 of 726.
- The locked-test table line by line, and the trial's code beyond the stop checks.

## D-050 flag
I passed draft 3. It already had the rule for marks without a standing check (must-fix 3), and I didn't raise it.
