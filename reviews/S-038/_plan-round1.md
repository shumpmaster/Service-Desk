Verdict: FAIL
Outcome: The way is sound, but the rule can still confirm a wrong step, and two bounds can't be judged as written.

S-038 draft 1 (829c3256). The way is sound and the split from S-037 is nearly clean. But AC3's rule can still confirm a wrong step, two bounds can't be judged as written, and the owner's question asks for a choice already made.

I read only and ran nothing. Base: /tmp/claude-0/s/833008158648/scratchpad/df36/. "Plan" is specs/S-038.md.

## Must fix

**1. Plan :31, "If the whole answer is here all the same, the step may be confirmed", lets a wrong step through.**
- The job's notes hold only the lookups the reader made then. If a newer record changes one answer, the reader can go on to a lookup nobody noted.
- **Example, from the code:** a pull request's verdict takes its piece from the first `Spec:` line in that pull request's commits, then from that spec (src/lib/recordevents.js:661-662, :723-730).
  - The list was made when no commit had such a line, so it says "not recorded".
  - A new commit names an old spec that isn't here.
  - The commits' whole answer is here, but the spec's isn't. The phone gets no spec and also says "not recorded", so it equals the list. The full reading names the piece.
- Rule 3 (:32) catches this only if a verdict's "own pull request" counts as changed by a new commit. The words don't say so, and other chains have no such cover.
- **Mend:** once any note is touched, rule 3 holds for the step. The phone notes its lookups afresh, and every answer must be wholly here. Add the example to J2.

**2. Plan :31, :34, :95: nothing says what happens when the phone can't tell which keys something newer touches.**
- S-037:62 said it: "If the phone can't tell which, all steps stay grey". Plan :95 rewrites that line, and :34 lists only four causes for all grey. This isn't one of them. ":34 the step stays grey" doesn't help, because no step knows it is touched.
- **It happens when:**
  - a branch is deleted or rewritten. Its commits leave the full reading, but nothing newer is "filed", and the old ones aren't here to name;
  - a merge brings in commits that aren't here;
  - a revert names a commit that isn't here;
  - a pull request or branch stands at such a commit.
- **Mend:** put the sentence back, name these cases, and say that a record which disappears touches its notes too. Add a deleted and a rewritten branch to J2 by name.
- **The end of S-037:63 has no holder either:** a step the list lacks counts as newer only if its record reached GitHub after the list's commit; otherwise it isn't drawn. Plan :29-35 keeps only S-037:59-61 and :64-66.

**3. Plan :30 and :50: "confirmed wrongly" isn't defined, and what is compared got narrower.**
- RULE-3.md:88 defines wrong, and :12 also compares the session itself (ended or not, name, context, handover) and whether its rows are listed. Sessions come out beside the steps, not in them, and the audit showed that this hid faults (reports.md:500). The plan drops both.
- **The fold's line has no rule.** :33 ties a folded step to its host, not the host to what is folded in it. A confirmed row's closed line says what it holds, and `rolls_into` is a field of the folded step only (src/lib/tl-page.js:188-200, :1435). If a newer merge takes a commit out of a branch's fold, or a review round joins one, the row can look checked with the wrong line.
- **Mend:** write out what is compared, sessions and the fold's line included. Or say that the fold's line stays grey until the end.

**4. Plan :26: "the time" is a lookup, but nothing says what touches it.**
- Time always moves. Read strictly, no running session is ever confirmed. Read loosely, one that passed 24 hours is confirmed as "Running".
- **Mend:** the step's times are what is compared, and its state is worked out on the phone at that moment (S-036 AC1, S-027 AC2). Any other use of the clock keeps the step grey.

**5. Plan :27, :55: the marks for the old records' keys grow with all of history, and nothing limits that.**
- S-037 AC2 rests on the new records growing with how busy the days are, "not with history" (specs/S-037.md:55). The marks break this, and holding fewer days doesn't shrink them.
- My rough sum: 10,000 keys at 3 bytes that don't pack is 30 KB, and five times that in AC2's year. The plan admits the marks aren't in its 25 to 45 KB (:124), yet sets 60 KB for both, today only.
- **Mend:** count the marks today and on AC2's five-times history, before anything is built. Set a bound for the year.

**6. Plan :57: "10% longer at most" can't be tested as written.**
- Building takes about 0.5 seconds in Node (specs/S-037.md:127), so 10% is 0.05 and noise decides. It doesn't say how many runs, against which code (today's, or first step 2's), or on what device. First step 3 needs the phone's figure, but the browser comes only at step 5.
- **Mend:** medians of ten runs in turns with the code before this work, and 10% or a fixed allowance, whichever is more. Leave the phone's figure to step 5.

**7. Plan :22: "keep the limits they have when this is built" doesn't say which limits, or at what size.**
- By the plan's own sums, all confirmed passes 60 seconds around the end of January by growth alone (:127). If this is timed after that, it is a stop or no stop, depending on the reader.
- **Mend:** write the numbers in. Say whether S-036's room (11, 18 and 52) counts again, and that each project counts at its size at which freeze (S-037:50). State that the unrounded median is compared.

**8. First steps, plan :112-117: the dearest comes before the most telling.**
- Step 2 changes how the whole reader gets its records. Only step 3 shows whether the notes fit and whether 24 December gets better. The ledger says nobody has tried this way (L-0234), and :126 says "Not tried".
- **Mend:** after step 1, a throwaway trial off the product code:
  - count the marks;
  - note the lookups that greyed 24 December's two points, the session's first;
  - report share and size.
  
  Change the reader only if that holds.

**9. The owner's question (:142-149), and the lines written before L-0234.**
- It asks the direction again: "May the newest two weeks lose their grey early…". The owner chose that in L-0228 and L-0234. Ask: **"Do you approve this plan for the newest steps?"** B is then "Not this plan: all the grey goes at once".
- **Costs left out:**
  - The code that reads every record is changed at its core, and all of the timeline rests on it (:135 says so, the question doesn't).
  - Fewer steps stay grey after a change than the owner approved in S-037.
  - Up to 3 openings in 30 may have under half confirmed. "Now and then most steps" should give that number.
  - It takes a verdict for the desk as well as the merges.
- **Out of date:** :4 "if the owner says so", :9 "before the owner has said which way to go", :62 "would say". Cite L-0234.

## "What leaves S-037" against L-0234
- **They agree** on AC1 to AC6, J1, J2 and the timing. The locked checks' table names every check in the four test files once, on the right side. I compared it with the check author's copy in /tmp/claude-0/s/833008158648/scratchpad/ca37/.
- **What stays of S-037 stands alone,** but for the two lines in point 2 and these small ones:
  - S-037:101's checks "to be run first" (s027-grey, s027-pulls, s032-year) are on neither side. They belong here, with the cut.
  - "Its cases" (:72) should say which. A set of the other version, a file missing and no packed form (S-037:108) stay; the rest come here.

## Lesser
1. **Steps built from other steps.** Reviews get the steps made so far, and folding reads other steps' links (src/lib/eventreader.js:21-28; recordevents.js:702). Say that a step takes on the notes of any step it read, and add these reads to first step 1. AC5's rebuild should catch a miss, but late.
2. **All records under a key must be noted,** not only the one used. With two specs of one number, the reader takes the first (src/lib/eventbase.js:357).
3. **"Everything" as a note (:113)** contradicts :24, "only through lookups with a key". Say it is the one exception, and how many steps may carry it.
4. **:116, "at least the 63 cases … must go wrong again".** S-036 changes the reader, so one may rightly stop going wrong. Then a good result trips the stop. Let a named, explained case pass.
5. **:40, "proves each set":** say what happens when a step fails. S-037:75 said it stays unnamed, and the job says so under 9 in 10.
6. **:51, "the middle point" of 30:** say it is the mean of the 15th and 16th, unrounded, at 1 and at 5 pushes.
7. **:59, "thirty newly drawn":** say from which pushes. The last draw had none free after push 967, so December could be missing again.
8. **:9, "their joined code":** S-035 is approved too and changes how rows show. Name it.

## What holds
- Empty answers are noted, and a first record under a key that had none is in J2.
- A record that gives up a key is covered, if lesser point 2 is taken in.
- A clash of marks can only grey too much.
- Building each step again from its notes alone is the right test, and leaving out one kind on purpose proves that it bites.
- Going back to version 2 works.

## Not checked
- The scripts and the 100 cases beside RULE-3.md, any count or size, and the 23 lines beyond a quick search.
- S-036's code, which isn't built.
- Titles, only in part: a renamed pull request touches its own key, but I didn't follow S-035's card headings.

## D-050 flag
I passed S-037's plan, whose AC3 left out sessions. The Builder's trial found that, not I. This plan rewrites AC3, so points 1 to 4 touch my own earlier check.
