Verdict: FAIL
Outcome: The cards themselves are right. No row is lost, moved or drawn twice in any of the three real lists, and the ready-made lists don't change. Two things the plan asks for by name don't work: the pointer finds no row on many cards' headings and gaps, and the time drops to the left of a second line on some rows that wait on the owner. A smaller mend to stray `**` marks belongs in the same go. All three are small.

**Reviewed:** commit 51f72785 on build/builder/S-035 against its base 9b5bab13, under frozen S-035 (draft 7) and L-0230 to L-0233. There is no pull request yet, so I had no text to check. It must open with "What this means for you".

## Must be mended first

**1. On a card's heading, or between cards, the pointer finds no row wherever the card stands outside a phase** (src/public/timeline.js:1531-1546, `crossed`; used by `markCentre` at :1552 and `rowAtPointer` at :1181).
- **The rule:** the table "What each part of the page does with a card's edges" says that on a heading or a gap the pointer "takes the nearest row".
- **The cause:** `crossed` looks for the nearest row only when the line is inside a section (`tl-lv`). Rows numbered after the phases stand straight in the list with no section round them, so it returns null.
- **Shown:** I ran the page's own `crossed` with made-up rows, the line on a heading between two of them. Inside a milestone it gives the row below. At the project's own level it gives `null`.
- **How often:**

  | Project | Cards outside any phase | Of those, with a heading |
  |---|---|---|
  | Service-Desk | 499 of 848 | 348 |
  | Model-Lab | 125 of 221 | 55 |
  | Personal-Org-Operating-Model | 133 of 133 | 104 |

- **What goes wrong:** the owner stops scrolling with the pointer on such a heading. No row is washed, and the number beside the map goes blank (src/lib/tl-map.js:1146-1149). The place is kept with no row (timeline.js:2133), so Back or a reload returns to a scroll height only. If steps have arrived since, that is another row.
- **Why it matters now:** the same null existed before, but only over a 2 px gap. By the styles, the gap is now about 14 px, and a heading adds about 34.
- **What isn't affected:** the row being read while steps arrive uses `rowRead`, which already takes the nearest.
- **Tests:** none in tests/desk covers `crossed`.

**2. On a waiting pull request's row, the number can stay on the first line while the time falls to the left of the second** (src/public/timeline.js:1494-1501; src/public/timeline.css:455-460).
- **The rule:** "Where the time doesn't fit either … both stand together there, at the right, the time last."
- **The cause:** where the time doesn't fit beside the kind and tag, `markLong` takes the class `two` off again and leaves the line to wrap. That works only if the number doesn't fit on the first line either. If it does fit, it stays up there and the time wraps alone. `.prn + .tm { margin-left: 0 }` then puts the time at the left.
- **Worked out, not seen in a browser.** I used the styles and the Inter font. The same sums agree with the two pictures I checked, in scratch/dr44 (390 and 440, in a milestone, "11:33 am").

  | "Pull request" + "Waiting for your decision" | Room left | Number needs | Time needs | Result |
  |---|---|---|---|---|
  | 440, in a milestone, "26 Dec, 11:33 am" | 86 px | 37 | 102 | splits |
  | 440, in a milestone, "9 Dec, 9:05 am" | 86 | 37 | 93 | splits |
  | 390, outside a phase, "11:33 am" | 52 | 37 | 55 | splits |
  | 390, in a milestone, "11:33 am" | 36 | 37 | 55 | right, by 1 px |

- **What goes wrong:** any lone pull request that has waited since an earlier day splits like this at 440 px, inside a milestone. The pictures show only a time from the same day, so they miss it. The iPhone's own font is not Inter, so the 390 case that is right by 1 px could go either way.
- **Tests:** none in tests/desk covers `two`.

**3. A `**` that starts a path is lost when a later one ends a path** (src/lib/tl-sheets.js:271, `plainMarks`).
- **The rule:** AC6 fails if "a `**` in a path is lost".
- **Shown:** `**/node_modules and dist/**` becomes `/node_modules and dist/`, and `see **/x.js or tests/**, both` becomes `see /x.js or tests/, both`.
- **How often:** no record in the three lists has this today, so alone I would not have held the build for it. The Builder's test covers `**/*.js and **/*.css`, which passes only because of the single `*`.

## Not blocking

- **N1. One test covers less than it did.** tests/desk/s020-rows-2.test.mjs:110 used to check that long words stay whole where the button would take as much room. S-035 rightly ends that for steps. The code still does it for the owner's quoted words, sessions and handovers (timeline.js:1519-1526), and I found no desk test left for it.
- **N2. A card whose pull request has no title is read aloud as "Pull request 9, Pull request"** (src/lib/tl-page.js:1303). The second half adds nothing.
- **N3. A pull request's own waiting sheet doesn't take `**` off its title** (src/lib/tl-page.js:1878). No title needs it today.

## The brief's seven points

| Point | Result |
|---|---|
| 1. The spec's own mechanism, not something that only passes tests | Yes. One rule (`pullOf`, `cardsOf`) serves the first steps and the whole list. I found no special cases. |
| 2. Changed tests | See the next table. |
| 3. Likeliest failures | The pointer on a card's edge and the wrapped first line are both uncovered, and both are wrong (1 and 2). Rows lost or moved is covered and holds. |
| 4. New dependencies, network calls or permissions | None. |
| 5. Rulings | None broken. The counts are those of L-0231 to L-0233. |
| 6. A design killed before | Doesn't apply. |
| 7. The Builder's surface | `surface_guard.py` passes: 1 commit, 0 exempt. |

**The changed tests in tests/desk:**

| File | Change | Follows from the spec? |
|---|---|---|
| s020-marks-weights | Every state is a tag. A turning point no longer takes more room than a plain step. | Yes: AC3, and the trial's 9 and 7 px |
| s020-rolled-sessions | The card's classes on a row | Yes, neutral |
| s020-rows-2 | Long details are always cut, with the button on the who line | Yes, but see N1 |
| s028-rows | Compares the first line without the owner's tag | Yes. The old line never held that tag, so it is as strict. |
| s035-cards (new) | Nine tests of the rule, order, names and marks | Adds cover, but none for 1 or 2 |

## What I checked and found right

- **Which rows share a card,** over the three kept lists:

  | | Service-Desk | Model-Lab | Personal-Org-Operating-Model |
  |---|---|---|---|
  | Rows in the list | 4,405 | 693 | 763 |
  | Rows in cards | 1,653 | 353 | 384 |
  | Cards | 848 | 221 | 133 |
  | Steps in the list's first part whose card differs from the whole list's | 0 of 332 | 0 of 301 | 0 of 300 |

  No row that links to two pull requests gets a card.
- **Order:** the list's rows are identical, old code and new, in all three projects.
- **Ready-made lists:** nothing in src/tools or ready-head.js changed. The first part, which uses the page's code, is byte for byte the same for all three.
- **Edges, by reading and the desk's tests:** a section's heading or a "still loading" line ends a card. A filter that hides the row between two joins them. Steps brought back by Show stay inside their row's card. A lone row gains a heading when a second joins, and rows keep their own keys, so none is drawn anew. The band lies over the ground colour, with the amber line above it.
- **Copies:** the four changed files in src/lib and src/public/lib are identical. Joining the page again gives exactly src/joined.json.
- **Unsafe HTML:** none. Titles, headings and spoken names go through the page's own nodes, and its markup writer escapes both text and attributes.
- **Names for untitled reviews:** 320 of 327 in Service-Desk, 20 of 32 in Model-Lab and 71 of 71 in the operating model. All others stay "not recorded", and only reviews are named. No made name carries a round.
- **Stray marks today:** 9 of Service-Desk's details are mended, and every `**` in a path stays.
- **Size as sent:** about 2.7 KB more with gzip (script 1.4, styles 1.3), under the 3 KB limit.
- **Tests:** 28 files of tests/desk, one at a time, none failing: the five touched here, and those on the joined page, ready-made lists, first part, map, bell and sheets. ready-packed-time ran no test.

## What I didn't check

- No browser, no full suite and no locked tests. So these are read only: the 20% length, colours as drawn, 320 px with large text, forced colours, focus, VoiceOver, and the sheet's cross against the bar.
- S-035's locked checks, which are still being finished, and the timings, which are not mine to repeat.
- The design library, the plan's edits and the new handover note. They are not in this commit. The note, docs/handover/P-005/list-cards.md, was staged in the worktree while I worked; I left it alone.

**Open questions:** none for the owner. When 1 and 2 are mended, please look at a pull request waiting since an earlier day, at 390 and 440, and at the pointer on a card's heading below the phases.

I wrote no file.

