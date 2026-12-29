# S-038, first step 2: what the repeated trial gave on the joined code

29 December 2026. Not product code. The rule, TABLE-40, the code, the seed and the draw were committed in that order before the run (part 7).

**Outcome: passed. No step was confirmed wrongly and every bound held.** It was one run, whole, from 28 December 22:12 to 29 December 01:21 UTC.

**What to know first:**
- **AC2's limit on "everything" was missed in the third project.** specs/S-038.md allows it on at most 1 in 20 of the newest steps and names no project. The rule asked it at four Service-Desk points only, and this report first gave only those. **The audit found it.** No step was wrong by it: such steps only stay grey after any change.

| Lists | Judged | Over 1 in 20 | Middle | Most |
|---|---|---|---|---|
| Service-Desk | 167 | 0 | 0.0% | 2.7% |
| Model-Lab | 49 | 0 | 0.2% | 0.4% |
| **The third project** | 51 | **46** | **12.2%** | **47.2%** |

  About two thirds of those steps are decisions, the rest drafted or frozen specs. **What causes it, and a second trial that gives the three reads a key, are in everything/RESULTS-EVERYTHING.md.**
- **Part of the frozen rule was not run, and this report didn't say so.** RULE-40.md asks the other two projects at 17 and 50 pushes too. The run judged them at 1 and 5 only. everything/ has them at 17 and 50, with the new keys.
- **On five times the history, only 3 days of new records fit at 1158, not 14.** Three is the least the rule allows. Four miss by 14,955 bytes, since one spec, S-019, takes up 0.7 MB (part 2).
- **One wrong step was found before the freeze, and mended then.** The product's door must have the same mend (part 5).
- **There is only one truly fresh point, 1160.** It has 94.7% at 1 push and 89.7% at 5.
- **48 of 137 cases never bit,** and seven kinds of key and every guard are not shown to be needed (parts 3 and 4).
- **In the other two projects only about a third of the newest steps are confirmed** at 1 push, with 3 days of records. They are told only.

## 1. Service-Desk's four sets of 30
Share of the newest two weeks' steps confirmed. The bounds: at least 90% at the middle, at most 3 points under half, those greyed by a record over 800 KB counted apart.

| Set | Middle, 1 push | Middle, 5 pushes | Under half, 1 and 5 | Greyed by a record over 800 KB, 1 and 5 |
|---|---|---|---|---|
| The old thirty | 98.12% | 96.57% | 0 and 0 | 1 and 4 (297, 357, 387, 417) |
| RULE-3's thirty | 97.32% | 96.41% | 0 and 0 | 0 and 3 (377, 409, 427) |
| Since 1 December | 98.85% | 96.76% | 0 and 0 | 0 and 1 (1154) |
| Newly drawn | 97.95% | 95.91% | 0 and 0 | 0 and 2 (1152, 1153) |

- **Of the newly drawn,** the other 29 lie beside used points: 98.07% and 95.93%. The lowest is 50.5% at 1 push.
- **24 December,** at least half asked: 95.2% at 1144, 94.4% at 1151.
- **Told only:** 337: 94.4% and 92.7%. 357: 93.3%, and 0% at 5 pushes, by a record over 800 KB. 1127: 97.4% and 52.2%.

**Further ahead, only wrong steps count, and there were none:**

| All three projects at 1 and 5; Service-Desk alone at 17 and 50 | Moments judged | Steps confirmed | Checks and deploys placed | Wrong |
|---|---|---|---|---|
| 1 push | 179 | 169,717 of 179,219 | 143,829 | 0 |
| 5 pushes | 179 | 161,091 of 190,781 | 136,492 | 0 |
| 17 pushes | 116 | 140,978 of 178,384 | 118,108 | 0 |
| 50 pushes | 77 | 104,333 of 156,071 | 89,935 | 0 |

**After a long absence much stays grey.** The newly drawn set has 95.6% at 17 pushes with 6 of 27 under half, and 78.4% at 50, over 17 points.

**The other two projects,** 30 points each:

| | Middle, 1 and 5 pushes | Under half, 1 and 5 |
|---|---|---|
| Model-Lab | 27.1% and 30.6% | 24 and 24 |
| The third project | 33.0% and 45.4% | 20 and 17 |

**Requests to GitHub at Service-Desk:** 7 to 316 at 1 push, 10 to 359 at 5. How long they take wasn't tested.

## 2. Sizes and the list
| Bound | Result |
|---|---|
| The list the same word for word | At all 267 points |
| Notes and marks at most 90,000 bytes | At most 48,720, at 1160 |
| New records with them at most 1,500,000 | At most 1,442,534, at 1160. 14 days everywhere |
| Five times the history at 1158: notes and marks at most 200,000 | 127,233 |
| The same with the records, at most 1,500,000 | 953,099, **with 3 days** |
| Five times at 417 | 35,454, and 1,092,253 with 14 days |
| "Everything" on at most 1 step in 20 | 40 of 1,930 at 1158, 0 of 2,193 at 417, 32 of 1,457 at 1144, 38 of 1,711 at 1151 |
| The notes read back lose nothing and judge the same | Yes, at 1144 and 1151 |

- **Today's largest is 57,466 bytes under the limit.** Past it the number of days falls.
- **Why 3 days at 1158:** two specs, S-020 and S-019, are 0.7 MB each before packing. Both were touched in the last four days, one in the last three. With 4 days it comes to 1,514,955 bytes (results/lookdays.txt, looked up after the run).
- **Five times is worked out, not built.**

## 3. The cases
| | |
|---|---|
| Cases | 137, none never made |
| Results | 2,484, of which 1,280 bite |
| **Bite somewhere** | **89: 86 on real history, 75 on the made-up project** |
| Ran and never bit, not counted as passed | 48 |
| Confirmed wrongly | 0 of 1,506,390 steps |
| All grey by a guard | 177 results: 157 for a record over 800 KB, 20 for a revert |

**BITES.md names them all, with their points.** 14 bite on real history alone, so a test on the made-up project proves nothing for those.

**13 bite only with every guard off,** never with the notes ignored. They test the guards, not the notes (results/wrap40.txt).

**On real history without any case,** the notes were needed at three points: Service-Desk 242 and 337, and Model-Lab 125. At 19 of the 358 judgings at 1 and 5 pushes something would have gone wrong with neither guards nor notes.

## 4. What nothing here shows to be needed
- **Seven kinds of key,** each left out alone: `l`, `ph`, `bh`, `in`, `be`, `has` and `*`. For the first six a reason is written in KEYS-20.md. For `*` it was added after the run (part 5 there).
- **All five guards,** each left out alone. In the trial before, guard 5 (the freeze) was needed in 40 results. The versions the phone now reads, and `rx`, may do its work. I haven't checked.
- **Some keys rest on very little:** `gk` on 1 result, `kr` on 2, `up` on the made-up project alone.

They passed by never being needed, which isn't proof that they work.

## 5. The wrong step found before the freeze
- **Where:** in a try at Model-Lab 40, the case "a recent spec frozen, its day not given".
- **Why:** S-036 takes the commit that froze a spec from the job's file. The trial's phone had left it out for a spec changed since the list, so the freezing commit was confirmed outside its row.
- **The mend:** the phone reads the versions since the list. For an old spec it marks the newer commits as known but not held, under `rx`.
- **The product's door must do both,** or carry the job's word for every spec (RULE-40.md part 5).
- **What the run shows of it:** the case made for `rx` bites at all 21 places and is never wrong. The case that found it ran at 13 points and bit at none; Model-Lab 40 isn't one of them.

## 6. S-037's 63 cases
**57 went wrong again without the rule. 6 didn't:**
- opener: an open pull request, its head unsigned, that names an old session
- third 1a, 1b and 1c: a spec's freezing day, changed and changed back
- a recent spec frozen, its day not given
- a branch rewritten, one deleted, new ones at an old and a new commit

**Why, tried after the run and not guessed** (`everything/six.mjs`, at the made-up project and eight real points: Service-Desk 625 and 1012, Model-Lab 40, 85 and 129, the third project's 24, 40 and 55, as many as each case can be made at):

| Case | Reason | How it was tried |
|---|---|---|
| Third 1a, 1b, 1c | S-036 takes the commit that froze a spec, and the word main first got, from the job. A change changed back adds later versions only, so it moves neither | With the job's words taken out of both readings, the later reading moved a spec's step or a fold at all 9. With them, at none |
| A recent spec frozen, its day not given | The same. At Model-Lab 85 and Service-Desk 1012, where it bit, the spec it picks was frozen already by the job's word, so its step stays. **At Model-Lab 40 a new step does arise,** and the phone makes it as the whole reading does | The same: moved without the words at 5 of 7, with them at none. And both readings' steps held against each other |
| Opener | **The case stopped testing its subject.** It makes the head commit 30 seconds after the pull request was opened. S-036 takes the commit it was opened at, finds none, and no longer looks at the session its words name | With the head made before the opening it goes wrong again without the rule, with the old error, at the made-up project and 6 of 7 real points |
| A branch rewritten | **The case was never one GitHub could give.** At Model-Lab 129 it gave one branch name twice, with two heads. S-038's first trial mended the case | S-037's own trial run again at 129: wrong as then. With that one mend, right |

- **For the Check author:** the opener's case should have its head made before the opening. As it stands it proves nothing. The rule holds there with the earlier head too (everything/).

Five more went wrong at fewer points than then (results/wrap40.txt).

## 7. How it was run
- **The order, by commits:** the rule 6d6f8563, TABLE-40 a2e7cac7, the code with its keys and cases 96d0b7df, the seed 052d380c, the draw fc487a6b. The seed is the first 8 characters of the code's commit. All 390 checksums in FROZEN.sha still held after the run.
- **Up to three copies ran side by side,** paused a few times to free the machine. Neither changes a result.
- **Written after the run,** and judging nothing: `rows.py`, `bites.py` and `lookdays.mjs`. They run in the trial's working folder, beside its `out/`.
- **results/** has the rows of Service-Desk, Model-Lab and the made-up project. Of the third project there are only counts.

## 8. What this doesn't show
- What RULE-40.md's part 6 names, the time on a phone among it.
- **Most points and cases aren't fresh.** Earlier trials judged them.
- Old branches, checks, deploys and all cases are made up (RULE-40.md part 4).
- That it holds in the product: its door isn't written yet.
