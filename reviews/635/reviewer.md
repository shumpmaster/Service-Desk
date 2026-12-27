Verdict: PASS
Outcome: S-035 can go ahead at d1733ebf. In the project's list, neighbouring steps of one pull request share a card, with the same rows in the same order as before. As the owner chose (L-0236), the time, the number and "Show all of it" now stand 24 px in, clear of the "Needs you" bar. One rare case is left, and it doesn't stop this: at 320 px with text at 150%, the time can still fall to the left on its own line (N1).

**Reviewed:** d1733ebf on build/builder/S-035 against its base 9b5bab13, under frozen S-035 and L-0230 to L-0233 and L-0236. This is my third look. The first, at 51f72785, was a FAIL. The second, at f90ba1f8, was a PASS. There is no pull request yet, so I had no text to check; it must open with "What this means for you".

**Must fix:** none.

## This look: the room for the bar

**What changed in src/.** Two lines of styles in src/public/timeline.css and nothing else: one new rule at :473, and the right side of a card's heading at :574. The rest is one desk test and three additions to the operating notes.

**The sum.** The page's edge is 16 px, the row's is 6 and the new room is 24. That makes 46 px from the screen's edge, for a bar of 44. The heading's number ends where the rows' times do. The rule has no condition, so no row moves as the bar comes or goes.

**What it reaches**

| Place | Result |
|---|---|
| A step's first line and its who line, also for steps brought back by Show | 24 px in, as wanted |
| A card's heading | Its number stands 24 px in |
| A session's or handover's own number | It gets the room too. It stands at the left, so nothing seen moves. |
| "Show all" under the owner's quoted words, sessions and handovers | Unchanged, at the left |
| Sheets, home, the bar's panel, "At work now" | Not reached: none of them is inside a list row |

**The number and the time.** The way they stay together doesn't depend on a fixed width. I worked out the room for a pull request that waits, from the styles and the Inter font: at 440, 414, 390, 360 and 320, in a phase or in none, the pair fits on one line at the right at today's text size. It still fits at 320 with text at 130%.

**The new test** reads its numbers from the styles. The rule it looks for isn't in f90ba1f8, so it fails there. It doesn't check that other places stay as they were; I did that by reading.

**The operating notes** agree with the code, including the older fault of the blue wash. I could not confirm "2 of 20 stops", which was measured in a browser.

## Not blocking

- **N1. At 320 px with text at 150%, a lone row's time can stand at the left, on a line of its own.**
  - **Why:** the number and time together need about 197 px there ("#634 26 Dec, 11:33 am"). A step in a milestone now has 194, and one in a sprint 177. Before the 24 px they had 218 and 201, so this change brings it about. Worked out, not seen in a browser.
  - **Why it doesn't stop this:** nothing is cut, overlaps or scrolls sideways, and the two can't share a line that narrow. But the plan wants the time at the right, so it is worth a small mend later.
  - **The Builder's own large-text run can't show it.** scratch/b51/line.mjs enlarges only the page's root size, and these lines have sizes in px, so their text stays the same.
- **N2. "The Needs you bar never covers them" is a little strong.** The small "3 new" label that can appear beside the bar reaches further in, and can cover a time while it shows.
- **N3. The size limit is nearly used up:** 2,930 bytes more as sent (gzip, script and styles) of 3,072. That leaves 142.
- **N4. The timings are of 51f72785.** Model-Lab's first rows have 0.011 seconds of their allowance left. Two lines of styles should not slow them, but I didn't measure it.
- **N5. Between Now and Ahead the pointer washes the nearer of the two,** where it used to wash nothing. I found no harm in it.
- **N6. Bold that starts or ends with a slash keeps its `**`.** It can't be told from a path, and no record has it today.

## What stands from my earlier looks

**The points I held it for at 51f72785 are all mended:**

| Point | How it stands |
|---|---|
| The pointer found no row on a card's heading or gap outside a phase | It takes the nearest row there |
| The time fell to the left while the number stayed above | Both go under the kind, at the right, wherever they fit on one line (see N1) |
| `**` was lost from some paths | They stay whole |

**The cards, over the three real lists.** That code hasn't changed since.

| | Service-Desk | Model-Lab | Personal-Org-Operating-Model |
|---|---|---|---|
| Rows in the list | 4,405 | 693 | 763 |
| Rows in cards | 1,653 | 353 | 384 |
| Cards | 848 | 221 | 133 |
| Untitled reviews now named | 320 of 327 | 20 of 32 | 71 of 71 |

- The rows and their order are identical, old code and new.
- The first 300 or so steps get the same cards as the whole list.
- The ready-made lists' first part is byte for byte the same, and nothing that makes the lists changed.
- Titles and headings can't put unsafe HTML on the page: its markup writer escapes text and attributes.
- The new tests fail when the old code is put back, but for the one that guards the owner's quoted words, which didn't change.

**The brief's seven points**

| Point | Result |
|---|---|
| 1. The spec's own mechanism | Yes: one rule for the cards, no special cases |
| 2. Changed tests in tests/desk | Four files hold the new layout, each as the spec says. None is weaker now: the one that covered less has its cover back. Two files are new. |
| 3. Likeliest failures | Rows lost or moved, the pointer on a card's edge, and the first line's wrap each have a test |
| 4. New dependencies, network calls or permissions | None |
| 5. Rulings | None broken; L-0236 is followed |
| 6. A design killed before | Doesn't apply |
| 7. The Builder's surface | The guard passes, 4 commits |

## What I ran at d1733ebf

| Check | Result |
|---|---|
| The page joined again | Same as src/joined.json |
| Six files of tests/desk, one at a time | 70 pass, 0 fail |

At f90ba1f8, 11 files gave 126 passes and no fail.

## What I didn't check

- No browser, no full suite and no locked tests. Still for others to show: the 20% length with the new room (L-0236 gives 11.2% at the owner's width), colours as drawn, forced colours, focus, VoiceOver, and the sheet's cross against the bar.
- S-035's locked checks and the design library, which are not in this commit.

**Open questions:** none for this build. L-0236 says the change to tests/acceptance/S-020/s020-ledger.test.mjs is still to be asked again; it isn't in this commit.

I wrote no file.

