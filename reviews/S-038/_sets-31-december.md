# The four sets on the finished code, 31 December 2026

237 moments at 144 points of Service-Desk's own history, in the four sets the trial of S-038 drew; tests/desk/S-038/points.mjs, 1 and 5 pushes ahead. Bounds: 0 wrong, 90% at the middle, at most 3 of 30 under half. No run was repeated for a better figure; each row is another build.

| Build | Rule for a pull request's rows | Confirmed | Wrong | Old thirty, 1 / 5 | RULE-3's, 1 / 5 | Since 1 December, 1 / 5 | Newly drawn, 1 / 5 | Under half |
|---|---|---|---|---|---|---|---|---|
| 391a0715 | all rows of a card wait together | 262,641 | 0 | 90.71 / **88.53** | **82.72 / 77.93** | 98.91 / 96.54 | 97.65 / 95.71 | newly drawn at 5: **4** |
| 8245010a | none | 292,719 | 0, but numbers and headings weren't compared | 97.52 / 96.14 | 96.66 / 95.98 | 99.02 / 96.82 | 98.25 / 96.13 | at most 1 |
| 36f07a11 | a row waits for its neighbours' number | stopped after 112 moments | 1 moment (940, at 5): two rows part from their card | – | – | – | – | – |
| c918db47 | the same, with steps of unsure place | 289,473 | 0 | 97.35 / 94.95 | 96.66 / 95.37 | 98.72 / 95.40 | 97.48 / 92.79 | newly drawn at 5: **4** (1124, 1125, 1126 and 1128, 37 to 40%) |
| 7a45257e (S-056) | numbers and headings grey to the end; which pull request is compared | 292,655 | 0 | 97.52 / 96.14 | 96.66 / 95.98 | 99.11 / 96.82 | 98.25 / 96.17 | newly drawn at 1: 1 (1128, 49.2%) |
| **253c7d48** (the finished build) | the same, and a handover or a start waits for all its session's known work | 292,467 | 0 | 97.52 / 96.10 | 96.66 / 95.98 | 98.95 / 96.82 | 98.20 / 96.09 | newly drawn at 1: 1 (1128, 49.0%) |

- The four moments under half all cross one merge, #605, with 783 files.
- **15 of the 144 points** are cut at 14 days where the job would send one file. The first trial did the same.
- What the last rule costs, at the same moments with and without it: 940 at 5, 84.3 to 72.5%; 1128 at 5, 51.7 to 39.7; Model-Lab 84 at 5, 97.6 to 88.5; five ordinary moments since 18 December at 1, 0 to 0.4 points.
- The other two projects' moments aren't in the sets. The Reviewer ran 190 of Model-Lab's and 120 of the third project's on c918db47 (_reviewer-c918db47.md).
- **On 7a45257e all eight bounds hold.** Four moments at 5 pushes are only just over half: 1127 at 51.0%, 1128 at 51.6, 1125 at 51.7 and 1124 at 53.1. Moments whose new records are over 800 KB stay all grey, as S-038 has it: 1 and 4 in the old thirty, 0 and 3 in RULE-3's, 0 and 1 since 1 December, 0 and 2 in the newly drawn.
- **The other two projects on 7a45257e, 0 wrong:** Model-Lab 194 moments, 234,413 confirmed; the third project 124 moments, 48,286 confirmed (14 days of new records; 21,203 with 3 days).
- **On 253c7d48 all eight bounds hold too.** The lowest two at 5 pushes: 1127 at 50.77% and 1125 at 51.34. The moments kept all grey by records over 800 KB are the same in number as on 7a45257e. Model-Lab: 194 moments, 234,197 confirmed; the third project: 124 moments, 48,286 confirmed; 0 wrong in both.
