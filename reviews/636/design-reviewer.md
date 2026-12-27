Verdict: PASS
Outcome: The side bar is gone from home and nothing else on home moved. The arrows on the project cards are free to tap, and the bar still stands on a project's page. The page's calm grey and the blue wash (S-039) still work together with this.

Reviewed: c1febc63, for S-039 and S-040 together. The before picture is 0c38ed06, against the plans specs/S-039.md and specs/S-040.md, the ruling L-0251 and the NeedsBar card.

**Must fix:** none.

**What I looked at**

*Home without the bar (S-040), at 440 light and dark and at 390 dark*
- **The room where the bar stood:** it is empty. I measured every part of home at 440 light, before and after. All 100 parts stand in the same place; only the bar's own are gone.
- **The arrow on a project's card:** at 440, Model-Lab's arrow stands where the bar's touch area was. Before, a tap there opened the Needs you list. Now it opens Model-Lab, in light and dark.
- **Something new comes in:** home's line and the bottom tab both go from 10 to 11, and Model-Lab's own number goes from 1 to 2. A screen reader is told once. No bar comes up, as the owner approved.
- **The panel:** home's line opens it over the page, with all 10 cards. The close button returns to home at the same place, with no bar in any picture.
- **Coming back from a project** by the tab, by Back and by address: no picture of home had the bar, so there is no flash.
- **Going from home to a project:** the bar is there from the project's first picture, in its place, with no fade.
- **Large text at 320, light and dark:** the bar used to cover the edge of home's line; now that line and its arrow are clear. The page doesn't scroll sideways. At double size I opened and closed the panel from home's line, in light.
- **The card and the operating notes:** both now say that the bar is not on home. This matches the page.

*The grey and the wash (S-039), on a project's page at 440, light and dark*
- One push greyed the page once, on a normal connection and with GitHub's answers held back.
- The row being read kept its blue wash in every picture, on one row only, with no fade.
- The side bar stood still throughout, and the page came back whole.
- My earlier PASS on S-039 (a1f43700) stands for the rest.

*Locked checks I ran on this code:* all of S-040's (13 of 13 and 7 of 7), and S-039's check that a push greys only once (3 of 3).

**Not blocking**
- **N1. At double-size text on a 320 phone,** three things on home don't fit: "7 days ago" on a project's card runs off the screen, the title "Timeline" breaks before its last letter, and the number on the bottom tab is cut at the top. All three were there before this change. The tab's number matters a little more now: scrolled down on home, it is the only total still in sight.
- **N2. Carried over from S-039:** a page opened without a ready-made list still greys a second time, minutes after a push. It did so before this work, and the plan doesn't cover it.

**Not checked**
- A real iPhone or Safari.
- 390 light, and the design pack's 360 and 414 widths.
- Pages other than a project's (the bell, More, the Words sheet) by my own eye; S-040's locked checks cover their bar.
- The changed S-028 and S-034 checks and the full suite.
- Timings: other work was running on the machine, so I judged none.
- The Builder's own summary, which my role file bars me from reading.

**Open questions:** none.

I changed nothing in any repository, and my browsers are closed. /tmp/claude-0/s/833008158648/scratchpad/dr40 (201 MB) can be deleted.
