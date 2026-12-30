# What was run for this pull request

src/ is that of ca0265a7; later commits change records and two lines of S-033's check.

| What ran | On | Result |
|---|---|---|
| tests/desk, whole | ca0265a7 | 2,787 passed, 0 failed, 4 skipped |
| S-051's locked checks, whole | ca0265a7 | all passed |
| S-029's locked checks, whole, with its list of files changed (L-0289) | ca0265a7 | all passed |
| Build, join, config check, surface guard, the browser check of the joined page | ca0265a7 | pass |
| s033d-list, as corrected (L-0290) | the merged code | 12 of 12 |

**Not run:** the other page checks. The phone gets the same code as #642 and the same styles but for their notes, which S-051's own checks prove to the letter and compare on 16 pictures.

## A correction to #642's record
reviews/642/_tests.md says the cause of s033d-list going red on and off isn't found. It is now: the check, not the desk. It counted the list requests of all three projects together, so when home had asked for the other lists first, it slowed nothing and waited for pieces that never came. The list itself had come whole and at once. It could be turned red and green at will, on main too.

## Still red, as on main
- S-033/s033d-steady: 246 s against 240 on #642's code, 245 on main before it. Not run again here.
- S-025/s025-github: one case waits for the experiment E3.
