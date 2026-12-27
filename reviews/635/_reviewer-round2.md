Verdict: PASS
Outcome: S-035 can go ahead at f90ba1f8. The three points I held it for are mended, and so are my three smaller ones. The cards, the list's order and the ready-made lists are as they were when I first checked them.

**Reviewed:** f90ba1f8 on build/builder/S-035 against its base 9b5bab13, under frozen S-035 and L-0230 to L-0233. This is my second look. I read the whole difference from 51f72785, which failed. There is still no pull request, so I had no text to check; it must open with "What this means for you".

**Must fix:** none.

## My earlier points

| Point | Now |
|---|---|
| 1. The pointer found no row on a card's heading or gap outside a phase | Mended. It takes the nearest row there, as it does inside a phase. |
| 2. The time could fall to the left while the number stayed above | Mended. Where they would part, both now go under the kind, at the right, the time last. |
| 3. `**` was lost from two paths | Mended. Both my examples stay whole. |
| N1. A test covered less than before | Mended. A new test covers the owner's quoted words. |
| N2. "Pull request 9, Pull request" read aloud | Mended. It says "Pull request 9". |
| N3. `**` in the title on a pull request's waiting sheet | Mended. |

## What the mends could have broken

**The pointer** (src/public/timeline.js:1534-1554), by reading the code:

| Place | What happens |
|---|---|
| A closed fold | Its heading stands for it; rows not drawn have no height and are skipped. |
| A filtered list | Only drawn rows count. With none left above, it takes none. |
| "Show … more steps" inside a card | There are rows on both sides, so the nearest is taken. |
| "Earlier", above a first row outside any phase | None, as before. |
| The list's very first card heading | The row under it. |

**The first line** (timeline.js:1496-1504, timeline.css:458-463)
- By the styles, the new break adds no height: its 2 px gap is taken back.
- The picture shows it right at three widths, which look like 440, 390 and 320, with a time from an earlier day. That is the case that failed.
- "0 of 13" and the 360 width are the Builder's measurements. I ran no browser.

**The `**` marks**
- Real bold beside a path is still cleaned: `**Files in** src/**` becomes `Files in src/**`.
- In the three real lists the same 9 details change as before, and nothing else.

## Do the new tests fail without their mends?

I put the old code back in memory, one part at a time, and wrote no file.

| Old code put back | Result |
|---|---|
| The pointer | Its test fails |
| The first line | Its test fails |
| `plainMarks` | Its test fails |
| tl-page.js (the spoken heading and the waiting sheet) | Both tests fail |

The new test for the owner's quoted words (N1) guards behaviour that didn't change, so it has no mend to fail without. The first-line test uses made-up positions, so it proves the choice of layout and not how a browser draws it. The file says so.

## The handover note

docs/handover/P-005/list-cards.md is plain, opens as it should, and agrees with the code and with the timings in scratch/b51/_timings.md. See N2 below for one gap.

## Not blocking

- **N1. Between Now and Ahead the pointer now takes one of the two.** On "At work now" or the key it used to wash nothing. Now it washes the Now line or Ahead's nearest row, and the place is kept by Ahead instead of by the scroll alone. I found no harm in it, but the Design reviewer should know.
- **N2. The note's "A step with no card" leaves out sessions.** A session's start or handover never gets a card, even where its record names one pull request.
- **N3. Bold that starts or ends with a slash keeps its `**`,** such as `**src/lib/** holds it`. It can't be told from a path, and no record has it today.
- **N4. The size limit is nearly used up.** The page is 2,894 bytes larger as sent (gzip, script and styles), of 3 KB. A style change for the owner has about 100 bytes to spare, or 180 if a KB is counted as 1,024.
- **N5. The timings are of 51f72785, not of this commit.** Their file says so. Model-Lab's first rows have 0.011 seconds of their allowance left. I see nothing in the mends that should slow the first rows, but I didn't measure it.

## What I ran at f90ba1f8

| Check | Result |
|---|---|
| Surface guard, 9b5bab13 to f90ba1f8 | Passes, 3 commits |
| The four changed files in src/lib and src/public/lib | Identical |
| The page joined again | Same as src/joined.json |
| The ready-made lists' first part, three projects, base against this | Byte for byte the same |
| 11 files of tests/desk, one at a time | 126 pass, 0 fail |

From my first look, and not touched since: which rows share a card, the counts (1,653, 353 and 384), the order of the rows, the names for untitled reviews, and the escaping of records' text.

## What I didn't check

- No browser, no full suite and no locked tests. Still for others to show: the 20% length, colours as drawn, large text at 320, forced colours, focus, VoiceOver, and the sheet's cross against the bar.
- S-035's locked checks and the design library, which are not in this commit.

**Open questions:** none.

This verdict is for f90ba1f8. A later style change needs its own look. I wrote no file.

