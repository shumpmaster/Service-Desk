# TabBar

The main sections as icons only, in a floating 62-high glass capsule, with the round button beside it. From refs 11 and 12.

- 20 (`space-20`) from the left, 34 above the bottom edge; glass as TopButton.
- Icons 27, bold, `text-1`. The selected tab sits in a 74 by 54 `fill-selected` pill and switches to its filled icon in `accent` in light and `accent-text` in dark (S-022 AC14: `accent` on `fill-selected` is 2.49:1 in dark).
- Craft has four tabs; the desk has two (Desk, Needs you; the Plan tab was removed in v53, see below), so the bar is narrower. Each tab keeps an accessible name.
- Tap a tab here to try it. Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use.
- **v37 (look item 4A):** glass (surface-floating, a 24-point blur, glass-edge along the top and a faint shine); the selected tab keeps the blue.
- **v42 (round 8, answer 25):** clearer glass, as TopPills: 38% (44%), blur 30, saturate 2.4, the glass rim.
- **v48 (round 9, answer 3):** the Needs-you tab opens the NeedsTab view (one list of what is the owner's), its icon lit and its badge the waiting count, the same number as home's PriorityList (only what really waits; examples never count) (a small ink disc, 18 high, ringed in the bar's colour); Desk returns home with its PriorityList. Plan is off while the view shows.
- **v53 (round 9, answers 14 to 17):** **the Plan tab is removed.** The owner: answer 15, “I’m torn on this slightly, generally speaking I feel like the plan shouldn’t be a completely separate tab. I feel like it should be the intersection of completed, in progress and future work.”; answer 16, “Yeah that’s exactly what I mean”; answer 17, to option A with the tab removed, “I agree with your recommendations” (decisions/questions/P-005-design-round-9.md). The plan is now each project page's Ahead (AheadSection), below Now, and the map card's right-hand side (PlanAheadMap), so a tab of its own would be a second door to the same place. The bar holds **Desk** and **Needs you**, with the round **Now** button beside it; **Desk** is lit on home and on a project's page (Needs you lit while its view shows). Nothing is left that pointed at Plan: its tab, its handlers, the Needs-you view's "Plan off" rule.
- **S-028 AC8:** the one glass (the glass tokens) in place of v37's and v42's. Size, place, icons and the selected tab's solid pill are unchanged. A 1 px soft edge (`glass-halo`) round each icon keeps 3:1 over whatever passes behind. The badge reads 99+ from 100 on.
- **S-031:** it fades with the top row's buttons, by the same rules (TopPills), and slips 12 downward. On home it is the only thing that fades; on Needs you too.
