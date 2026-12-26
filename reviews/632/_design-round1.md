Verdict: PASS
Outcome: #632 can go ahead at 0ace57b8. The timeline now says "Spec review" only for a review of a plan and "Review" for the rest, in words the owner can follow, and nothing is newly broken or crowded. Five small things are left for later.

**Reviewed:** 0ace57b8 against main 3d4c7f4f, for the owner's "A" (L-0223).
**How:** I read the change and looked at the Builder's two overviews. I took my own pictures in Chromium on sample projects: 390 light, 440 dark, and 320 with 150% text, light and dark. I ran main beside it at 390 and 440. I also ran the naming rule over the 1,015 review records the Builder had saved from the three real projects.
**Pictures:** scratch/dr43/out/

**Must fix:** none.

## Does the owner understand the two words?

Yes.
- **Spec review:** "One check of the spec by the reviewer. Each try is a round."
- **Review:** "One check of a piece of work, as recorded."

Both are short, plain and true of nearly every record they stand on (N1 has the exceptions). The Words sheet explains them one after the other.

## Is a step named one way everywhere?

Yes, once it has loaded.

| Place | What I saw |
|---|---|
| Row in the list | "Review · Passed · …" on finished work, "Spec review · …" on a plan |
| Sheet | The same word at the top, with its own line under it |
| Spoken name of the sheet | "Review: Release the timeline", "Spec review: S-002, the spec's review" |
| Map mark | "Spec review: S-002, the spec's review"; the marks look the same as on main |
| Key at the foot of the page | "Review", as on main; it opens the Words sheet |
| Filter | "Reviews and checks", unchanged; it covers both words |
| Bell's list | It takes its word from the same place; I read the code only, as my sample had nothing new to list |

**On the real records:**

| Project | Spec review | Review |
|---|---|---|
| Service-Desk | 161 | 500 |
| Model-Lab | 18 | 90 |
| Personal-Org-Operating-Model | 139 | 107 |

I compared words with titles by pattern and sampled the results; I did not read all 1,015. Only one record has a word that disagrees with its title (N3).

## Broken or crowded?

- Nothing ran off the side at any size.
- At 320 with large text, both words, both lines and both entries in the Words sheet wrap cleanly, light and dark.
- The page reported no errors.

## Not blocking

- **N1. A triage record also says "Review", with "One check of a piece of work".** Triage finds out why a check failed; it is not a check itself. There are 20 of these in the 1,015: 12, 5 and 3 by project. On main they said "Spec review", which was further off, and their titles say what they are. L-0223 asks for a line that is true of each, so a word or line of their own would suit the item after M7.
- **N2. While a step is still loading, some spec reviews are called "Review" for a moment.** The desk has no title yet and can only go by the file's name. That gives the other word for 274 of the 318 spec reviews. The right word comes with the step. I worked this out from the code and the real records; my sample loaded too fast to show it.
- **N3. One Model-Lab record says "Review" but is titled "The spec fails its review"** (reviews/Q-018-rules/_critic-verbatim.md). The file is a review of rules, so the word is right and the older title is wrong. This change does not touch the title.
- **N4. The "Needs you" bar over a sheet's close cross: main does the same.** On the same plan sheet, main and this change match exactly, with 20 of 25 points of the cross covered at 440 and 4 of 25 at 390. The new line is shorter, so at these sizes some "Review" sheets stand 22 px lower and their cross meets the bar more:

  | Sheet | Main | This change |
  |---|---|---|
  | Pull request's review, 440 | 0 of 25 | 11 of 25 |
  | Triage, 390 | 16 of 25 | 20 of 25 |

  In every case I measured, part of the cross stayed free. The fault is older than this change and deserves its own mend soon.
- **N5. A pull request's review with no heading in its file shows "not recorded" as its title.** This is as before. It now stands under a word that is at least true.

## Not checked

- On an iPhone: nothing. That leaves VoiceOver reading the new names and the iPhone's own larger text.
- The bell with a new review in it, and the loading line on the screen.
- The checks and the test suite; I did not run them.
- The old "Running" sessions, which L-0223 leaves until after M7.

**Open questions:** none.

Nothing was changed in any repository, and my browsers are closed. `scratch/dr43` is mine and can be deleted once this is filed; the pictures and a plain copy of main are in it.
