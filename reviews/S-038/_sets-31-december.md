# The four sets on the finished code, 31 December 2026

237 moments at 144 points of Service-Desk's own history, in the four sets the trial of S-038 drew; tests/desk/S-038/points.mjs, 1 and 5 pushes ahead. Bounds: 0 wrong, 90% at the middle, at most 3 of 30 under half. No run was repeated for a better figure; each row is another build.

| Build | Rule for a pull request's rows | Confirmed | Wrong | Old thirty, 1 / 5 | RULE-3's, 1 / 5 | Since 1 December, 1 / 5 | Newly drawn, 1 / 5 | Under half |
|---|---|---|---|---|---|---|---|---|
| 391a0715 | all rows of a card wait together | 262,641 | 0 | 90.71 / **88.53** | **82.72 / 77.93** | 98.91 / 96.54 | 97.65 / 95.71 | newly drawn at 5: **4** |
| 8245010a | none | 292,719 | 0, but numbers and headings weren't compared | 97.52 / 96.14 | 96.66 / 95.98 | 99.02 / 96.82 | 98.25 / 96.13 | at most 1 |
| 36f07a11 | a row waits for its neighbours' number | stopped after 112 moments | 1 moment (940, at 5): two rows part from their card | – | – | – | – | – |
| c918db47 | the same, with steps of unsure place | 289,473 | 0 | 97.35 / 94.95 | 96.66 / 95.37 | 98.72 / 95.40 | 97.48 / 92.79 | newly drawn at 5: **4** (1124, 1125, 1126 and 1128, 37 to 40%) |

- The four moments under half all cross one merge, #605, with 783 files.
- **15 of the 144 points** are cut at 14 days where the job would send one file. The first trial did the same.
- What the last rule costs, at the same moments with and without it: 940 at 5, 84.3 to 72.5%; 1128 at 5, 51.7 to 39.7; Model-Lab 84 at 5, 97.6 to 88.5; five ordinary moments since 18 December at 1, 0 to 0.4 points.
- The other two projects' moments aren't in the sets. The Reviewer ran 190 of Model-Lab's and 120 of the third project's on c918db47 (_reviewer-c918db47.md).
