# The pictures, and a jump found while making them

The Builder's report of 30 December 2026, as handed over.

The pictures for S-052 are ready: **12e0319e2727509da59421538b57a37eb494c260** on build/builder/S-052-pictures, one commit off orch/S-052 (a6d4a090), not pushed. Surface guard OK, 1.9 MB together.

**The sheet:** /tmp/claude-0/s/833008158648/scratchpad/bu52/docs/handover/P-005/s052-gap/sheet.png (2400 by 3616)

It shows six pictures, not five, as the moment after a tap needs two:
1. Today: nothing at the gap.
2. A: the line at the gap, "Earlier: 7416 more events, 30 Sep to 23 Dec".
3. A after a tap: the step being read hasn't moved, and new steps stand above it.
4. A after a tap, scrolled up: the line stands above the new steps and now says 7360.
5. A: the page's top, with today's button.
6. B: the page's top without the button.

The six pictures also stand in that folder one by one, with the README.md. **b-gap.png is left out,** as it is the same as a-gap.png.

**I looked at all six on the sheet, and each shows what its title says.** What differs from the plan or from the real thing:
- **The numbers differ from the plan's.** The frozen copy gives 7416 events to 23 Dec, and the plan says 6141 to 20 Dec. I set the page's clock to 23 December, as the copy holds steps of that day.
- **A's top says 7360,** not 7416. Scrolling up to the button already loads steps, as it does today.
- **B's top hides an open point:** how scrolling up would load steps without the button isn't decided. In the mock nothing loads.
- **Steps of a part further up** would come in up there. Here all the new ones came in at the line.
- **What was real in the tap:** I put today's own button over the line and tapped it by touch. The page itself kept the step being read in place, to the pixel.
- **Size:** I took the pictures at 1320 by 2868. The single ones are saved at 880 by 1912 with fewer colours, to stay under 2 MB. The blur behind the glass looks a little coarser for it.

**One thing for S-052's Builder and Check author (AC2):** when I pressed the list's button by a script, with no touch and with the button far above the screen, the step being read was **not** kept. The page jumped to its top, 4 times of 4, with and without the mock. With a touch on the button placed on the screen it was kept, 3 times of 3. I haven't found the cause. The gap line will be pressed just where the list's button is far off the screen, and also by keyboard and VoiceOver. So AC2's check should press it without a touch too.

**One browser, now closed,** and nothing of mine is running. One short measuring run of S-038's (`--runs 1`) was still there when I started, after you had said I could open the browser. My worktree bu52 stays for you, and my scripts are in /tmp/claude-0/s/833008158648/scratchpad/bu52s/.
