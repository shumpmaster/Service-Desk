Verdict: PASS

First steps 1 and 2 of S-038 are met. I couldn't refute "0 wrong", and every bound comes out the same from the rows. One result is missing from the report and must go in before it is accepted (point 1). Points 2 to 4 must be settled before the product's door is accepted; none needs a new run.

Read: `build/builder/S-038-trial` at d3667724, `tests/desk/s038-trial`, `specs/S-038.md`, and the working folder's saved rows.

## Must fix
**1. The third project breaks AC2's "everything" limit, and the report doesn't say so.**
- `specs/S-038.md:30` says at most 1 in 20 of the newest steps may carry "everything". It names no project.
- `RULE-40.md:48` bound this at four Service-Desk points only, and `RESULTS.md:57` reports only those.
- From the saved rows, over all lists judged:

| Project | Lists | Over 1 in 20 | Middle | Most |
|---|---|---|---|---|
| Service-Desk | 167 | 0 | 0.0% | 2.7% |
| Model-Lab | 49 | 0 | 0.2% | 0.4% |
| Third project | 51 | **46** | **12.2%** | **47.2%** |

- The 3-day cut isn't the cause. With 14 days I got 26 of 137, 10 of 50 and 8 of 57 at three late points (65, 69, 71).
- About two thirds of those steps are decisions, the rest are of kind "other".
- **No step is wrong because of it.** They only stay grey after any change.
- The trial still passes: its frozen rule didn't ask this, and the plan's table of bounds doesn't list it. But AC2 as written would fail there.
- **To do:** put the numbers in RESULTS.md, "What to know first". Before first step 3, either give the decisions' read a key, or have the Orchestrator settle whether AC2's limit means Service-Desk only. That second way changes a frozen plan's meaning, so it needs its own decision.

## Settle before the door is accepted
**2. Nothing in the run guards the first half of the freeze mend.**
- With that half taken out in a copy, all 124 of the made-up project's results I compared stayed right.
- Model-Lab 40 did go wrong, in both "a recent spec frozen, its day not given" and "…and changed once more". That point isn't in the run.
- **To do:** the Check author locks Model-Lab 40 with both cases.

**3. Three faults I planted in the noting went unseen.** Each gave 0 wrong on the made-up project, and 0 wrong in 33 cases at Service-Desk 1012:
- a step no longer takes on the notes of another step it read;
- it no longer takes on the notes of what was worked out ahead;
- the words a changed file held before are forgotten.

Other notes may cover for them, so this proves no wrong step. It does mean "0 wrong" says little about these three rules, and AC2 (:28) asks for the first two by name. AC5's test, where a door answers only the questions in a step's notes (:49), is the one that should catch the first two. It hasn't been tried yet. **To do:** the Check author plants these faults against that test and sees them turn it red.

**4. Two reasons are owed in writing.**
- **`*` has neither a case nor a reason.** AC5's words are for each *new kind* of key, and `*` is AC2's own exception, so this isn't a miss today. The report names it as not shown to be needed, as asked. Still, write the reason in KEYS-20.md. The reader's own comment gives half of it: a spec changed and changed back shows in no comparison.
- **Six of S-037's 63 cases stopped biting.** AC5 lets a case leave its list only with a reviewed reason. RESULTS.md part 6 offers "I think… haven't checked" for five of them.
  - For third 1a to 1c, the code gives a likely reason. The job now names the first version that said frozen, so later changes no longer move that step. I read this and didn't test it.
  - The other three need looking into.

## Your five questions
**1. Order: holds.**
- The commits run rule, table, code, seed, draw, results. No later commit touches a frozen file.
- The first output was written 5 seconds after the draw was committed.
- All 390 checksums hold, before and after my work.
- The seed is the code commit's first 8 characters. I repeated the draw in a copy and got the same 30 points.

**2. Independence: good enough for "0 wrong" to mean something.** The truth comes from the product's untouched code at f7944b7c, reading everything. I planted seven faults in throwaway copies:

| Fault | Caught |
|---|---|
| Marks for old records not read | Yes, 15 cases wrong |
| One step's title altered on the phone's side | Yes, 2 cases |
| Second half of the freeze mend removed | Yes, by the `rx` case |
| First half removed | Only at Model-Lab 40 (point 2) |
| The three in point 3 | No |

**The limit:** both sides get their made-up GitHub answers from one source. A wrong idea of what GitHub says would fool both. RULE-40.md part 4 names what is made up.

**3. Bounds: all the same,** worked out with my own script from the 3,698 saved rows.
- **Middles at 1 and 5 pushes:** 98.12 and 96.57; 97.32 and 96.41; 98.85 and 96.76; 97.95 and 95.91.
- **Under half:** only points greyed by a record over 800 KB: 1 and 4, 0 and 3, 0 and 1, 0 and 2.
- **24 December:** 95.2% and 94.4%.
- **Sizes:** notes and marks at most 48,720 bytes; with the records 1,442,534, at 1160.
- **Five times the history:** 127,233 and 953,099 at 1158; 35,454 and 1,092,253 at 417.
- **Wrong, lost or differing lists:** 0. All 30 points of each set are there, and no row is double.
- **Cases:** 137, 2,484 results, 1,280 biting, 89 cases biting somewhere, 1,506,390 steps.

**4. The mend is general, as far as I could push it. The frozen plan needn't change.**
- I wrote six variants: frozen on a branch and merged; frozen, reopened and frozen again, both recent and old; frozen and reopened; deleted, brought back and frozen; an experiment frozen.
- None went wrong on the made-up project, at Model-Lab 40 or at Service-Desk 1012. None bit there either, so they show no harm rather than proof.
- AC2 already obliges the product's door: "known, but not held", and "a miss is never dropped in silence" (:27). So does AC3's line that S-036's changes go into TABLE-40 before first step 3 (:46).
- Put the mend in the Builder's brief and the locked checks.

**5. Is any of them a miss of the plan's words?**
- **48 cases that never bit:** no. The plan asks that they be named, and BITES.md does. The six in point 4 still need their reasons.
- **Guards not shown to be needed:** no. They are named.
- **`*`:** no, see point 4.
- **3 days at five times the history:** no. S-037 AC2 (:56) allows fewer days, "never under three". Three days still cover the 300 steps the head holds: at 1158 the 300th is 2.2 days old, at 1160 it is 2.5. In a quieter spell they might not. The trial shows the size only. The share confirmed and the time at five times are still AC1's to show (:23).

## Lesser
- **First step 1 is met, but narrowly:** 1,109 calls free, or 1,029 if every move falls on one project. COUNT.md:48 adds that larger openings would leave about 989, under the 1,000. The plan's own count is above it, so work needn't stop. The owner should hear the 989 beside the 1,109.
- **Room for the records is thin:** 57,466 bytes under the limit today. The report says so.
- **Only 1160 is truly fresh,** with 89.7% at 5 pushes. The report says so too.

## Not checked
- The whole run again; time on a phone; late answers from GitHub.
- Whether the made-up GitHub answers match the real ones.
- The request counts in RESULTS.md part 1, and why the opener and branch cases stopped biting.

No browser was used. My copies, which held the private clone, are deleted. The branch and working folder are as I found them. Only counts are given for the third project.

## Question for the Orchestrator
Does AC2's "1 in 20" hold for all three projects, or for Service-Desk only? As written, it reads as all three.

