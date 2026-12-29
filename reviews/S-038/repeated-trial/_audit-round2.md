Verdict: PASS

**GO for the two new keys and `up`.** Verdict: PASS, with one false statement to correct before the report is accepted (point 1). I found no step confirmed wrongly, and no fault in what the keys note. "0 of 125,041" does not cover the ledger's rulings, though the rule and the report both say it does.

Read: 747ad40b, `tests/desk/s038-trial/everything`, and the saved rows of both runs in `s38h`.

## Must fix
**1. The measure "untouched by its notes, yet otherwise" never saw a single ledger ruling.**
- `RULE-EVERYTHING.md:37` asks it for all steps, "those the phone can't build among them". RESULTS-EVERYTHING.md part 4 says the 0 of 125,041 "speaks for" letting such rulings stand.
- **Why it's false:** the packed notes hold only the steps the job names (`packNotes` in rule40.mjs). The job can't name a ledger ruling. The phone therefore has no notes for it, and a step without notes counts as "everything" (`closure`, rule40.mjs). It is always touched, so this measure skips it.
- **What I counted:** all 603 of the third project's rulings lack notes on the phone. None was among the 125,041.
- **I ran the missing check** at all 267 moments, with the job's full notes for steps that have none on the phone:

| Project | Steps added | Otherwise |
|---|---|---|
| Third project (all ledger rulings) | 205 | 0 |
| Model-Lab | 111 | 0 |
| Service-Desk | 1,086 | 0 |

- So the idea survives, but on 205 rulings, not on 125,041 steps.
- **To do:** correct RESULTS-EVERYTHING.md (part 2's line, part 4) and the Builder's report. Say the rule's condition wasn't run as written, and give these numbers as the audit's. No new run is needed.

**2. "No step carries everything any more" is true of the job's notes, not of the phone's.**
- Counted on the phone, steps without notes pass 1 in 20 at 26 of the third project's 51 lists, 1 of Model-Lab's 49 and 2 of Service-Desk's 14.
- The report says the limit is kept "only by its letter" for the rulings. It should add that no notes are sent for them, or for any other unnamed step. Otherwise the 0 reads as more than it is.

## Your questions
**1. Do the keys note enough? Yes.** I wrote four cases, ran them with the new ones, and left keys out one at a time.

| Fault | Result |
|---|---|
| A question answered again in another folder, with a second file for it | Right. **Without `q`, one decision counts as untouched and reads otherwise** |
| The same words filed again in an earlier folder | Right, with or without `q` |
| A freeze commit moved behind a merge's second parent | Right. Both the spec's steps are gone from the whole reading, and they stay grey |
| A ledger ruling superseded, its entry changed | Right, with full notes too. It is missed only when both `up` and `f` are left out |

- **`q` is shown to be needed, by the trial's own measure.** The three `q` cases show it too, at the third project's 55. The report says neither key was. The runner doesn't apply this measure to cases, so nobody saw it. Report it, and let the Check author lock those cases with this measure.
- **`fz`: the conclusion holds, the reason doesn't quite.** KEYS-20.md part 5 says main only grows, so the freeze commit "never moves". It can: a merge whose first parent is a branch changes main's own line. The step then stays grey because its `in` note is touched, not because of `fz`. Correct that sentence, and lock my merge case.
- **`up`** is doubled by `f`: leaving out either alone changes nothing.

**2. The first run's miss and its mend were honest.**
- The first run did end where the report says: point 22, two steps, none confirmed wrongly. The mend was committed before the second run, which started from the beginning.
- All 47 rows of the first run come out the same in the second, but for that one point.
- **The mend hides nothing here.** In the third project, 46 results pass by the mend alone, counting the rulings I added. In 36, the only change is main's address moving to the new head. The other 10 are the same to the letter.
- What confirms a step, and what counts as wrong, wasn't changed.

**3. The reasons for the six cases and `*`.**
- **Third 1a to 1c, and "a recent spec frozen":** confirmed. I repeated the test at the made-up project and at Model-Lab 40 and 85. Without the job's word the step moves at every one; with it, at none.
- **Opener:** confirmed. With the earlier head it goes wrong without the rule at the made-up project and at the one Model-Lab point where it can be made. Lock it that way.
- **A branch rewritten:** the reason agrees with the second trial's record. I didn't rerun S-037's old trial.
- **`*`:** good, but for the sentence on main's line above. It says openly that where `*` stays is untested.

**4. Do the plan's words stay true for the third project's rulings? Yes today, with one line to settle.**
- **AC1: true.** For the other two projects it limits only the first rows and "all confirmed" (20 and 40 seconds). Nothing is cut there today, so the page waits for the whole reading, and the rulings lose their grey then.
- **The page's words: true.** The line for early steps ends "Those in grey are still being checked" (S-037 AC4). That covers the rulings, and it isn't shown there while nothing is cut.
- **AC2's limit: kept in the job's notes,** see point 2.
- **AC2's opening line isn't met to the letter.** It says every step of the days covered "carries its notes". Unnamed steps get none in the file. That was so in every trial, and AC5 keeps them grey, so nothing is unsafe.
- **If that project is ever cut,** the gain will be thin at times. The job named under 9 in 10 of the newest steps at 11 of 51 lists, 65.5% at the lowest. The latest four have 94 to 97%. AC5 already makes the job say so.

## Numbers I worked out again
All agree with the report:
- 0 wrong, 0 lists differing, 0 with "everything" in the job's notes, 125,041 steps in the measure.
- The middles at 1 and 5 pushes, and fewer confirmed at no point.
- 147 cases, 1,056 results, 88 biting somewhere, 198,836 steps confirmed.
- The third project's middle: 32.9 to 35.5% at 1 push, 45.4 to 49.0% at 5.
- The order holds: rule, code, first run's end, second run, results. All checksums of both runs hold.

## Not checked
- The whole run again, and the time on a phone.
- AC5's test, a door that answers only a step's notes. It isn't written yet, and is still the one that should prove `fz`.
- `s38h` no longer holds its three project copies, so I ran on those from `s38g`.

No browser was used. One of my counts ran beside other checks for a while, so I passed 1 core then, always at nice 19. My copy, which held the private clone, is deleted, and the branch is as I found it. Only counts are given for the third project.

## Questions for the Orchestrator
1. **Should the ledger's rulings lose their grey early?** I'd leave it, as the Builder advises. It needs a new rule, notes sent for unnamed steps, and its own trial. 205 results are a good sign, not proof.
2. **AC2's "every step … carries its notes":** may it be read as "every step the job names"? I think AC5 supports that. It touches frozen words, so please write the reading down as a decision.

