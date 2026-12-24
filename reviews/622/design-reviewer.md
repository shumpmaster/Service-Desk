Verdict: PASS
Outcome: Pull request #622 at 15cc7c77 changes nothing the owner sees except the order in which the last pieces of a new phone's list arrive. Nothing jumps, and the row being read stays put.

The change is in when the desk reads the pull requests; it touches no words, styles or layout. I opened Service-Desk's real list in a browser over the GitHub stand-in, on this version and on main (cab277a7). Each version had eight openings on a new phone and one on a phone that already held the list. I logged every change on the page and compared the two.

## Blocking

None.

## What I compared

| Asked | This version against main |
| --- | --- |
| The greyed page | The same: grey blocks for the map card, greyed rows, "At work now". |
| "Checking for anything newer…" | The same words in the same place, with the same change to "Nothing newer. Read just now." |
| From grey to confirmed | Nothing jumps. Scrolled up, the row being read stayed at 329 px in every opening. At Now, the Now line stayed on its pixel. |
| Needs you count | The same steps: no number, then 2+, 3+, 4+, then 5. The plain 5 always came before the grey ended, and it never went back. |
| The map card | The same height, 216 px, greyed and confirmed. It fills once, with the same marks, chip and line "Build · 5 things wait on you". |
| Coming back with the list held | The same steps, with the same small move of the Now line on both versions (335, 319, 301 px). |
| The finished page | The same in every picture, light and dark, but for the clock. |

There were no page errors.

## Non-blocking

- **The newer rows can now join a moment before the grey ends (S-027 AC2).**
  - With quick answers from the stand-in, four of five new-phone openings drew the newer rows while the page was still grey, and the grey went a second or two later. On main they always came together. With slower answers both versions did it together.
  - This keeps the rule: what is newer still joins in one draw, the page stays grey until everything is read, and the row at the pointer does not move. At Now, the owner may see the last rows change and then darken, instead of both at once.
- **The Now line can keep the ready-made list's time for a few seconds after the grey goes** ("Now · 6:59 pm", then "11:54 pm"). Main does this too when answers are slower, so it is not new. Here it also happened with quick answers. The line still says "Checking for anything newer…", so it claims nothing false. It is worth a small mend one day.

## Not checked

- Whether the grey really ends sooner, as you asked for no times.
- A real iPhone.
- What shows when a page of pull requests fails or GitHub's limit is reached part-way.
- Main moving while the pull requests are being read. The Builder's new desk tests may cover it; I did not run them.

## Open questions

None for the owner.

I changed nothing in any repository and ran nothing in the Builder's worktree. The browsers I started are closed.
