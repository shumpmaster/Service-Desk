# MilestoneSelect

Selecting a milestone without losing the phase. Chosen by the owner on 25 November 2026 (decisions/questions/P-005-design-round-7.md: answer 18, "I don't like how the timeline perspective gets thrown off when you select a milestone"; answer 19, "A is good, but yeah we need the whole phase map").

- **The map never zooms.** It always shows the whole current phase, drawn as MilestoneMap draws a milestone: each sprint on its own lane (a little closer, 40 apart), every event as its icon, the words in the window and on main, the window in the centre.
- **The selected milestone** (tapped in the list; the one in progress when the page opens) has its stretch of the map outlined with a dashed blue line over a faint tint, and a chip names it; the chip's cross clears it.
- The FixedCentre arrow and the window follow the scroll as before.
- Replaces MilestoneMap's zoom; MilestoneMap's drawing stays.
- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use.
- **v34 (round 8, answer 6):** a second tap on the selected milestone folds it and clears the selection; a third opens and selects it again (item 7).
- **v56 (round: the outside review before the freeze, decisions/questions/P-005-freeze.md, “All as reccomended”; docs/design/audit-2026-11-29-v55-outside.md):** the chip names the milestone on a row of its own where the map has one lane, clear of the fold handle and the gate flag (B8).
- **S-030:** the chip stands at the card's left, beside "main", clear of the Needs you bar. This replaces v56's place for it.
- **S-049 (L-0275):** while a milestone's or sprint's heading is at the pointer, the dashed outline is that one's; the chosen milestone's comes back once the pointer leaves the heading.
