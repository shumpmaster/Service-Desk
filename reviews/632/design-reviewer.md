Verdict: PASS
Outcome: #632 can go ahead at 90fedbfb. The timeline says "Spec review" only for a review of a plan and "Review" for the rest, and both lines are plain and true. Three small things are left for later; the main one, a bar over some sheets' close cross, was there before.

**Reviewed:** 90fedbfb against main 3d4c7f4f, for the owner's "A" (L-0223). I passed 0ace57b8 first; three of my notes there are now mended.
**How:** I read the change and looked at the Builder's overviews. I took my own pictures in Chromium on sample projects: 390 light, 440 dark, and 320 with 150% text, light and dark. I compared with main at 390 and 440. I also ran the naming rule over the 1,015 review records the Builder had saved from the three real projects.
**Pictures:** scratch/dr43/out/ (this commit's begin with v2)

**Must fix:** none.

## Does the owner understand the two words?

Yes.
- **Spec review:** "One check of the spec by the reviewer. Each try is a round."
- **Review:** "One look at a piece of work, as recorded."

The new line for "Review", on each kind of record:

| Record | Plain and true? |
|---|---|
| A pull request's verdict ("Release the timeline", Passed) | Yes |
| A build's review ("The build passes independent review") | Yes |
| A triage ("Triage: why the first piece of work failed three times") | Yes. "One look" fits, where "one check" did not. |

"Look" is a lighter word than "check", but the title and "Passed" or "Failed" stand right under it, so nothing is lost.

**At 320 with large text** the line wraps to two lines, "One look at a piece of / work, as recorded.", light and dark, clear of the close cross and the "Needs you" bar. The Words sheet shows it the same way, right after "Spec review, round". Nothing ran off the side at any size.

## Is a step named one way everywhere?

Yes, apart from a short moment while some steps load (N1).

| Place | What I saw |
|---|---|
| Row in the list | "Review · Passed · …" on finished work, "Spec review · …" on a plan |
| Sheet, and its spoken name | The same word, with its own line under it |
| Map mark | "Spec review: S-002, the spec's review"; the marks look the same as on main |
| Key at the foot of the page | "Review", as on main; it opens the Words sheet |
| Filter | "Reviews and checks", unchanged; it covers both words and the automatic checks |
| Bell's list | It takes its word from the same place; I read the code only |

**On the real records:**

| Project | Spec review | Review |
|---|---|---|
| Service-Desk | 161 | 500 |
| Model-Lab | 19 | 89 |
| Personal-Org-Operating-Model | 139 | 107 |

No record titled as a spec's round says "Review" any more, and no triage file is called a spec review. I compared words with titles by pattern; I did not read all 1,015.

## What changed since my first look

- **The line on a triage** is now true of it.
- **While a step loads,** 284 of the 319 spec reviews have the right word from the start. Before, it was 44 of 318.
- **The Model-Lab record** (reviews/Q-018-rules/_critic-verbatim.md) now says "Spec review", which is right. **My first note on it was wrong:** I had judged it by its folder's name. The file is a re-check of S-002's own rules, so its title was right all along.

## Not blocking

- **N1. The other 35 spec reviews can still say "Review" for a moment while they load:** 34 in Service-Desk and 1 in Model-Lab. Their addresses don't say what they are, and the right word comes with the step. None goes the other way. I counted this from the real records and did not see it on the screen.
- **N2. The "Needs you" bar can cover part of a sheet's close cross. Main does the same.** On the plan's sheet, main and this change match exactly: 20 of 25 points covered at 440, 4 of 25 at 390. The "Review" line is one line where the old one took two, so at these sizes those sheets stand 22 px lower and some crosses meet the bar more:

  | Sheet | Main | This change |
  |---|---|---|
  | Pull request's verdict, 440 | 0 of 25 | 11 of 25 |
  | Triage, 390 | 16 of 25 | 20 of 25 |

  In every case I measured, part of the cross stayed free. It deserves its own mend soon.
- **N3. A verdict with no heading in its file shows "not recorded" as its title,** as before.

## Not checked

- On an iPhone: nothing. That leaves VoiceOver reading the new names and the iPhone's own larger text.
- The bell with a new review in it, and the loading line on the screen.
- The checks and the test suite; I did not run them.
- The old "Running" sessions, which L-0223 leaves until after M7.

**Open questions:** none.

Nothing was changed in any repository, and my browsers are closed. `scratch/dr43` and `scratch/w2.mjs` are mine and can be deleted once this is filed.
