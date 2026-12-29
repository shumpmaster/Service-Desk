# S-038: keys for the three reads that noted "everything"

29 December 2026. Not product code. The rule and the code were committed before the run.

**Outcome: passed, on the second run. No step was confirmed wrongly, and in the job's notes no step of any list carries "everything" any more. On the phone, steps without notes still count as "everything".**

Corrected after the second audit (reviews/S-038/repeated-trial/_audit-round2.md). Numbers marked as the audit's are its own.

**What to know first:**
- **More than half of these steps gain nothing on a phone.** 603 of the third project's 1,072 are rulings made from its ledger. The phone never has the ledger, so it can't build them, and they stay grey until the whole reading. **They keep AC2's limit now, but only by its letter.** At 26 of 51 lists they alone are more than 1 in 20 of the newest steps. That they stay grey is accepted (L-0284).
- **The job sends no notes for a step it doesn't name,** the ledger's rulings among them. The phone counts such a step as "everything". Counted so, the audit finds over 1 in 20 at 26 of the third project's 51 lists, 1 of Model-Lab's 49 and 2 of Service-Desk's 14.
- **One condition of the rule was not run as written:** "no step untouched by its notes reads otherwise … those the phone can't build among them". It never saw a ledger ruling (part 2).
- **The first run ended at a miss.** The fault was in one measure of the trial, not in the notes (RULE-EVERYTHING.md part 5). No step was wrong there either.
- **`q` is shown to be needed, `fz` is not** (part 3).
- **No point is fresh.** All were judged before.

## 1. What made the steps note everything
| Read | Steps of the third project's 51 lists | Now asks |
|---|---|---|
| The ledger and all its versions, for each ruling | 603 | `up` |
| The names of all files, for the owner's words | 117, of which 41 answer a question | `q <number>`, those 41 alone |
| The job's word for the commit that froze a spec | 352 | `fz <path>` |

The project has the first two because it has no `decisions/` folder.

## 2. The run
| | Service-Desk | Model-Lab | The third project |
|---|---|---|---|
| Lists, each the first reader's word for word | 14 | 49 | 51 |
| Over 1 in 20 with "everything", by the job's notes | 0 | 0 | **0, was 46** |
| Most in one list | 0% | 0%, was 0.4% | **0%, was 47.2%** |
| Moments judged, 1, 5, 17 and 50 pushes ahead | 14, 14, 11, 10 | 30, 47, 23, 9 | 30, 49, 22, 8 |
| Middle confirmed at 1 push, the same points | 97.2%, was 96.6% | 27.2%, was 27.1% | **35.5%, was 32.9%** |
| At 5 pushes | 96.2%, was 96.2% | 30.7%, was 30.6% | **49.0%, was 45.4%** |

- **Wrong steps: 0,** at the points and in the cases. Checks and deploys in a wrong row: 0.
- **Fewer confirmed than with the old keys: at no point.**
- **Untouched by their notes, yet otherwise in the whole reading: 0 of 125,041, of the steps the job names alone.** A step without notes on the phone always counts as touched, so this skipped every ledger ruling. **The audit ran the missing part,** at all 267 moments, with the job's full notes:

| Steps without notes on the phone, the audit's count | Untouched | Otherwise |
|---|---|---|
| The third project, all ledger rulings | 205 | 0 |
| Model-Lab | 111 | 0 |
| Service-Desk | 1,086 | 0 |

- **Sizes at Service-Desk:** notes and marks at most 48,709 bytes, with the records 1,442,523. Each is 11 bytes less than before.
- **Cases:** 147, one never made at these points ("spec: recent review files changed to name an old spec"). 1,056 results; 88 cases bite somewhere. 198,836 steps confirmed.
- **Model-Lab 40, the audit's point 2:** both freeze cases right.

**This also covers what the run before left out:** the other two projects at 17 and 50 pushes, 62 moments. The points are those of 1 push, not a spread made for each distance.

## 3. Are `q` and `fz` needed?
- **`q`: yes, by the measure "untouched, yet otherwise" put to the cases.** My runner put it to the points only, so I first reported that `q` wasn't shown to be needed. The audit put it to the cases: without `q`, a decision counts as untouched and reads otherwise in the whole reading. The three `q` cases show it at the third project's 55, and so does a case of the audit's own. **No step is confirmed wrongly even so:** the phone has every name in main's tree and makes the step right, so what differs from the list stays grey.
- **For the Check author:** lock the `q` cases with this measure.
- **`fz`: not shown.** Its answer goes with the spec's own file, so whatever changes it touches `f` too.
- **RULE-EVERYTHING.md part 2 says main only grows, so the freezing commit can't move. That is too simple:** a merge whose first parent is a branch moves it (KEYS-20.md part 5). The rule stands as frozen.
- **The ledger's cases** can't go wrong, since the phone builds no such step.
- One new case bites with the notes ignored, at all 9 places: a spec frozen, taken away before the list, and brought back frozen.

They tell what a step rests on. A door that answers only the questions in a step's notes (AC5's test) would need them. That test isn't written yet.

## 4. For the product's door
- Take the three reads as in every.diff. `*` stays as the safe answer in the three places KEYS-20.md part 5 names.
- **If the ledger's rulings should lose their grey too,** the rule must let a step stand that the phone can't build, once nothing newer touches its notes. That is a new rule and not tried as such. What speaks for it is the audit's 205 ledger rulings with 0 otherwise, not the 125,041 steps, which hold none of them. A good sign, not proof.

## 5. Files
`every.diff` (against the trial before), `cases6.mjs`, `runevery.mjs`, `sumevery.py`, `look-every.mjs`, `six.mjs` (the six cases of ../RESULTS.md part 6), `why.mjs`. **results/** has the rows of Service-Desk, Model-Lab and the made-up project; of the third project only counts.
