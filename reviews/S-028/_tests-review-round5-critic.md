Verdict: PASS
Outcome: Every Lighter value in the locked checks matches S-028 AC8's new words, and nothing in the glass check is loosened by the owner's choice. Icons are still held to 3 to 1 in dark, at the worst place.

I read build/check-author/S-028 at 0e15b92d in its worktree (/tmp/claude-0/s/833008158648/scratchpad/ca28). I compared the glass check line by line with an older copy (ca28b), which looks like the version from before 843d3f85.

**0e15b92d, the Lighter values**
- **Every value is right.** Tint, sheen with its three stops, blur, inner edge and shadow match part A's bullet character by character, light and dark. Dark keeps `brightness(.74)` and its blur is now 9 px.
- **Unchanged, as they should be:** the rim, the shade behind the panel, the solid colours, and the row colours in the same file.
- **No check is loosened.** The glass check, the library's token check and the proof desk all read this one file. I found no old tint or 10 px blur left in the tests. A desk still on the old glass fails.

**The contrast check (AC5)**
- **Still the worst place.** The solid button is brought behind the bar, the tab bar and the round button, twice each, and all six looks are required. The coloured rows and the panel follow, in light and dark.
- **Dark still holds icons to 3 to 1** against the 1 px next to their edge, and words to 4.5. There is no exception for dark or for the new glass. Part A's own figure is 3.25, so it passes with little to spare.

**843d3f85, the panel's icons**
- **Stricter in one way:** an icon in the middle of a long list is now brought into sight and must be measured whole.
- **Looser in one way, and fairly:** a panel with no icon now passes. No frozen words ask for one, and AC4 asks only for "its close button". A "×" written as text is still held to 4.5 to 1. The README says so.
- This change has nothing to do with the owner's choice of glass.

**Can wait**
1. README.md:50 still gives the old glass's figures: "2.1:1 to 2.6:1" without a soft edge, "3.7:1 at the least" with one. Measure them again for Lighter, or say they are the old glass's.
2. A panel whose only icons aren't drawn as `svg` would now pass with none measured. README.md:38 tells the Builder how icons are drawn, so I'd only add `svg` to that line.
3. The checks say "copied from the frozen spec", but specs/S-028.md:93 still has the old values, here and on the branch. The new bullet must be frozen before or with this merge, or spec and check disagree.

**Not checked:** I ran nothing, so 3.25 is the draft's figure and I haven't seen a run on this commit. I have no Git here: I couldn't see the two commits as differences, or confirm which commit the older copy is from. I compared only the glass check and the values file in full, so a change elsewhere in those commits could have escaped me. I didn't look at the Builder's side of the new values. The library file in its worktree (bu28) doesn't hold the glass tokens yet, so the token check stays red there until the library's change is joined.

**D-050:** I passed these locked checks at cc5d3b1f and reviewed part A's values as a draft, so I'm partly judging my own earlier work.

No facts here came from memory, and I changed no files.
