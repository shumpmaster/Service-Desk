**On the real records, 105 of the 294 failed rows would stay red if a later pass took the red away: 36 of 46 on Model-Lab, 17 of 108 on Personal-Org-Operating-Model and 52 of 140 on Service-Desk.** This is worked out on the phone from the ready-made list as it is, with no new field. Of those 105, 39 did later pass, but the list cannot show it, so they stay red. None of the 30 rows I checked by hand was wrongly called answered.

## The figures

A = red only while no later pass is on record. B = every failed row is red. Rows are those drawn on their own, not rolled into another.

| | Model-Lab | Personal-Org-Operating-Model | Service-Desk |
|---|---|---|---|
| Rows | 693 | 740 | 3,593 |
| Failed (B: red) | 46 | 108 | 140 |
| Answered | 10 | 91 | 88 |
| Stay red under A | 36 | 17 | 52 |
| of which name no subject in the list | 1 | 0 | 40 |
| of which did later pass, by the records | 15 | 7 | 17 |
| Most red in any 20 rows in a row, B / A | 13 / 13 | 14 / 5 | 8 / 3 |
| Red in the newest 100 rows, B / A | 0 / 0 | 16 / 5 | 0 / 0 |
| Red in the newest 300 rows, B / A | 31 / 27 | 38 / 5 | 1 / 1 |

If the reader worked the answer out from the records themselves, 66 would stay red (21, 10 and 35), and the most in 20 rows would be 9, 5 and 3.

## The rule counted

A failed row is answered when a row in state `passed`, in the same project, has all of these. Each is read from the event's `id`, `title`, `piece`, `state` and time.

1. **The same kind of check:** a spec's review, a build's review, the locked tests' review, a brief's check, a research question's source check, or one named reviewer's verdict on one pull request.
2. **The same subject:** the same folder and file name once the round, the draft and the words "plan", "build", "review", "stage", "confirmation", "confirm", "recheck", "focused" and "verbatim" are taken out. What is left (a stage such as `1a` or `g5`, a spec such as `s016`, or `critic`) must match, and so must `piece`. A line that sums up several rounds names its spec and round in its `id`.
3. **Later:** a later time. Where both number their rounds in one draft, a higher round too; that alone orders two rounds of one commit.
4. **A spec's own `reviews/S-<n>/plan.md` holds its latest round,** so if it passed, it answers every failed round of that spec kept in the same folder with the same `piece`.

Everything else stays red: rounds kept in one file with no `plan.md` beside them, parts of a file (`#part-`), and lines of the dispatch log.

## Why 39 that later passed stay red

- **Rounds in one file (17).** The event gives the line, not the round. Model-Lab writes rounds oldest first; Service-Desk's `reviews/S-009/_critic-checks.md` writes them newest first. Guessing the order could call a failure fixed when it is not.
- **Lines of the dispatch log (10).** The log names the record it is about, but the event mostly does not carry it.
- **The rest (12)** sit under another name, as in Personal-Org-Operating-Model's S-012, whose re-scoped rounds were passed by a file named without the "r".

A new field made by the reader would answer them. It would raise the ready-made list's version, which costs a workflow approval in each project (specs/S-027.md:138).

## Two traps

- **"The same spec" is not enough.** On Service-Desk many changes were reviewed under S-001. Matching on the spec alone would mark at least 7 failures as fixed by the pass of a different change: `reviews/S-001-design-lab-answers/` (2 build rounds), `reviews/S-001-trial-view-1/` (1 build round), `reviews/S-001-notifications/` (spec round 4) and `dispatch-log/2026-10.jsonl` lines 180, 184 and 188.
- **"By round, then time" is not enough either.** A new draft starts its rounds again. S-035 failed at round 3 and passed at draft 6, round 2.

## Checked by hand

15 answered and 15 unanswered rows, five of each per project, drawn at random (fixed seed). I opened both records in each project's Git.

- **Answered: 15 of 15 right.** The later record is the same review of the same thing, and its verdict is PASS.
- **Unanswered: 12 have no later pass on record. 3 do,** and stay red by the rule: Model-Lab `research/Q-017-source-check.md` round 1, Personal-Org-Operating-Model `reviews/7/_plan-review-s012r-round1-verbatim.md`, and Service-Desk `dispatch-log/2026-12.jsonl:29`.
- I also read all 189 links by file name and saw none that joined two different things.

## How it was done

- **Lists:** made from the real records for S-027's trial, at Model-Lab 32f1010, Personal-Org-Operating-Model 811d01f and Service-Desk 85959e8.
- **Order of rows:** by when each happened, or was recorded where that is not known.
- **The 39** were found by reading the records, not by a program, so that figure could be off by a few.

## Not checked

- Failures after those commits, and any row the reader itself gets wrong.
- What a day's list looks like while work is failing. The newest 100 rows on two projects hold no failure at all.
