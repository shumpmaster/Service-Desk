**S-027 is ready on `build/builder/S-027-height`, tip 231ca46a: three commits on 3f193bb8, not pushed. Gaps, now, jumps, keep and all the desk tests pass there. This also covers my round 3 (2e632f2a), which I hadn't reported.**

## Unproven or not run
- **No real iPhone.** Chromium's made-up touch gives no true fling, so I simulated the glide with a script.
- **s027-set and s027-count were not run on this tip.** They are for the other Builder's quiet run. In round 3:
  - set passed 19/19 once, then gave 18/19 and 16/19 under load 15–18, with different tests failing each time.
  - count had full passes when calm and 1–2 timeouts under load. The old code timed out on the same tests (8 and 16) under that load.
- **The scrolling table below was measured just before the move to 3f193bb8.** It had the same map card code, but not the later one-line Now fix (231ca46a). I did not repeat it on the tip.
- **If newly read rows add a lane to the map, its height can't be known ahead.** The hold at the pointer's mark then keeps the row at the mark, but the row moves on the screen with the mark.

## Commits
| Commit | What |
|---|---|
| 822d8e60 | `docs/handover/P-005/ready-made-lists.md` |
| fe7a944d | The map card has its final height from the first greyed drawing, with its desk test |
| 231ca46a | **Not asked for.** Now went on saying "Checking" when the pull requests can't be read, while the line above said the list stays grey. It now says "Can't check for anything newer". It stands alone, so you can leave it out, but the notes' row for those words would then need changing. |

The surface guard is OK on all three.

## Results on 231ca46a
| Tests | Result |
|---|---|
| s027-gaps | 28/28 |
| s027-now | 4/4 |
| s027-jumps | 15/15 |
| s027-keep | 5/5 |
| All desk tests | 2342: 2339 pass, 0 fail, 3 skipped |
| Build check | PASS |

In `s027-read`, 2 of the 12 tests fail on 3f193bb8, as they should: the card's height, and the Now words.

## Round 4: the map card's height
- **How it works:** the greyed map stands as tall as the map of the rows already shown. The summary line's room is kept by the line it would become. That line is unseen, hidden from screen readers and absent from the page's text, so it wraps the same way.
- **Card height, greyed against read:** the same in all 192 cases. The old code differed in all 192 (126 px against 172 px at 360 px wide). The cases were made-up events under the three projects' names, at 360, 375, 390 and 414 px, text at 1, 1.3, 1.6 and 2 times, light and dark, with 0 and 9 things waiting. I enlarged only the card's text, by script, not with the phone's own setting.
- **A new look for the Design reviewer:** a soft grey bar now stands where the summary line will come. I looked at it in light and dark.
- **A desk test I changed:** `tests/desk/s020-map.test.mjs` had asserted that the card is marked as having no line while it is being read. It now asserts that the line's room is kept.

## Handover notes: what I corrected in your draft
- Added the greyed line "Can't read … pull requests since …", and Now's "Can't check for anything newer".
- "Run workflow" makes nothing while the release still holds a set of main's newest commit. To remake that set, delete its two files first.
- A withdrawn set is never made again. The next list comes once main has moved.
- One mistake in the stop record's form makes the whole record count as unreadable.
- With the record missing or unreadable, the jobs fail visibly rather than quietly making nothing.
- Stopping a project does not grey a page that already confirmed its list since the desk was opened. The page also doesn't give "stopped" as the reason: it goes on saying "checking for anything newer".
- `tail.json` holds sign-in headers, so it must be deleted afterwards.
- "About a minute" to make a list is now worded as expected, because the spec calls it an estimate.

## Round 3: the Design review of #613
**B2, the row being read** (Chromium at 390 px, distance from the pointer's mark, scroll anchoring on and off):

| Newer events | Old code | New code (scrolled up, down, or fold open) |
|---|---|---|
| 0 | moved −9 to +23 px | 0 px |
| 3 | moved −191 or −223 px (fold case −57) | 0 px |
| 30 | the row left the list | 0 px |

- All 18 cases are 0 px, and with the card's height kept, 0 px on the screen too. The open fold stays open and no row is dropped.
- **While the page is still moving:** the row follows the finger or glide (394–400 px) with no jump back, and no script scrolls during it. The old code jumped about 200 px or lost the row. After the height change I repeated only the simulated glide (396–400 px, no script scrolls), not the finger drags.

**B1, the count pill:** whole and on one line at 320, 360, 390 and 414 px, for 1+, 12+ and 99+, in two projects, with text at 1, 1.3 and 1.6 times. The old code broke in many of these.

**N1–N5** are fixed. In round 3, 10 of the 11 `s027-read` tests failed on the old code. The 11th, "own move loads no earlier page", passes on both.

**N6 is not done, as it is outside my lane:** the design library doesn't mention the plus sign, "As of", or the filed-here and filter-off lines.

**Safari:** Apple's Safari 27 release notes say it adds scroll anchoring, iOS 27 included, and browser compatibility data lists no earlier Safari with it. The hold doesn't depend on it.

## Files changed
- **Round 4, code:** `src/lib/tl-ahead.js`, `src/lib/tl-map.js`, `src/lib/tl-page.js`, their built copies in `src/public/lib/`, and `src/public/timeline.css`
- **Round 4, tests and notes:** `tests/desk/s020-map.test.mjs`, `tests/desk/s027-read.test.mjs`, `docs/handover/P-005/ready-made-lists.md`
- **Round 3 (2e632f2a, already joined):** `src/lib/tl-home.js`, `src/lib/tl-page.js`, their copies, `src/public/timeline.css`, `src/public/timeline.js`, `tests/desk/s020-rows-2.test.mjs`, `tests/desk/s027-jumps.test.mjs`, `tests/desk/s027-read.test.mjs`
- I touched nothing outside my lane, and no locked test.

`build/builder/S-027-design` stays at 89dbc96f, merged nowhere by me. Nothing of mine is running and my scratch folder is deleted. The worktree `/tmp/claude-0/s/833008158648/scratchpad/bu27d` remains, on the new branch, with only the untracked `src/node_modules` link.
