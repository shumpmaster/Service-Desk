# S-038: keys for the three reads that noted "everything"

29 December 2026. Not product code. The rule and the code were committed before the run.

**Outcome: passed, on the second run. No step was confirmed wrongly, and no step of any list in the three projects carries "everything" any more.**

**What to know first:**
- **More than half of these steps gain nothing on a phone.** 603 of the third project's 1,072 are rulings made from its ledger. The phone never has the ledger, so it can't build them, and they stay grey until the whole reading. **They keep AC2's limit now, but only by its letter.** At 26 of 51 lists they alone are more than 1 in 20 of the newest steps.
- **The first run ended at a miss.** The fault was in one measure of the trial, not in the notes (RULE-EVERYTHING.md part 5). No step was wrong there either.
- **Neither new key was shown to be needed.** No case goes wrong without `q` alone or `fz` alone (part 3).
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
| Over 1 in 20 with "everything" | 0 | 0 | **0, was 46** |
| Most in one list | 0% | 0%, was 0.4% | **0%, was 47.2%** |
| Moments judged, 1, 5, 17 and 50 pushes ahead | 14, 14, 11, 10 | 30, 47, 23, 9 | 30, 49, 22, 8 |
| Middle confirmed at 1 push, the same points | 97.2%, was 96.6% | 27.2%, was 27.1% | **35.5%, was 32.9%** |
| At 5 pushes | 96.2%, was 96.2% | 30.7%, was 30.6% | **49.0%, was 45.4%** |

- **Wrong steps: 0,** at the points and in the cases. Checks and deploys in a wrong row: 0.
- **Fewer confirmed than with the old keys: at no point.**
- **Untouched by their notes, yet otherwise in the whole reading: 0 of 125,041.**
- **Sizes at Service-Desk:** notes and marks at most 48,709 bytes, with the records 1,442,523. Each is 11 bytes less than before.
- **Cases:** 147, one never made at these points ("spec: recent review files changed to name an old spec"). 1,056 results; 88 cases bite somewhere. 198,836 steps confirmed.
- **Model-Lab 40, the audit's point 2:** both freeze cases right.

**This also covers what the run before left out:** the other two projects at 17 and 50 pushes, 62 moments. The points are those of 1 push, not a spread made for each distance.

## 3. Why no case needs `q` or `fz` alone
- **`q`:** the phone has every name in main's tree, so it makes the step right. What then differs from the list stays grey by itself.
- **`fz`:** its answer goes with the spec's own file, so whatever changes it touches `f` too.
- **The ledger's cases** can't go wrong, since the phone builds no such step.
- One new case bites with the notes ignored, at all 9 places: a spec frozen, taken away before the list, and brought back frozen.

They tell what a step rests on. A door that answers only the questions in a step's notes (AC5's test) would need them. That test isn't written yet.

## 4. For the product's door
- Take the three reads as in every.diff. `*` stays as the safe answer in the three places KEYS-20.md part 5 names.
- **If the ledger's rulings should lose their grey too,** the rule must let a step stand that the phone can't build, once nothing newer touches its notes. That is a new rule and not tried as such. The 0 of 125,041 above speaks for it.

## 5. Files
`every.diff` (against the trial before), `cases6.mjs`, `runevery.mjs`, `sumevery.py`, `look-every.mjs`, `six.mjs` (the six cases of ../RESULTS.md part 6), `why.mjs`. **results/** has the rows of Service-Desk, Model-Lab and the made-up project; of the third project only counts.
