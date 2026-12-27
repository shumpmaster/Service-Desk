# FixedCentre

A fixed point the list scrolls past, and its match on the branch map. Chosen by the owner on 24 and 25 November 2026 (decisions/questions/P-005-design-round-7.md: answer 8, "an arrow fixed in the middle of the screen that is always identifying the phase or milestone or task or action that is in line with it. And along with it an arrow pops up on the horizontal scrolling branch timeline to match"; answer 17, "Option A for sure").

- **The centre** is the middle of the list's window, between the floating band and the tab bar. A small pointer in the one blue sits fixed in the left margin there.
- **The marked row** is the smallest row the centre line crosses: a phase heading, a milestone, a sprint, an event, a plan or one of its actions. It takes a light blue wash; nothing else changes.
- **On the map**, a small blue arrow marks the matching event: on main it stands above and points down; on a lane it stands under the mark and points up, so it covers no name (S-030). It marks the event itself, a sprint's or milestone's first event, or the event a plan follows. It moves with the scroll and hides when the event is off the map's edge.
- Hidden while the ContextView is on, and on home.
- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use.
- **v33 (round 8):** the pointer stands 4 in from the edge with a rounded tip (L9); the row's wash fades in 120 and out 200, with the map's arrow (M6). "Needed by" and the other jumps land the row they name at the centre, its arrow on the map (F1).
- **v34 (round 8, answer 6):** the project opens, and a tap on the round button lands, with what waits on you (Stop card 5) at the pointer and its arrow on the map (item 4; it sets aside round 3 answer 4's "Now just under the floating band").
- **v36 (round 8, answer 12):** with no Now card, the landing and the round button's tap find the waiting stop by its own mark; it wears a blue NOW tag (item 3). WaitSheet's Go to it lands a row at the pointer.
- **v53 (round 9, answers 14 to 17, “I agree with your recommendations”):** the pointer and its wash reach Ahead's rows (AheadSection), and the map's arrow their stations on PlanAheadMap.
- **S-027 AC10, AC11:** a project opened with no step named, and a tap on the round button, land on **Now**, whatever waits. This sets aside v34's and v36's landing on the waiting stop. Show on timeline, and WaitSheet's Go to it, land the step's own row at the pointer; a step with no row opens the page at Now, with one line above it that says so.
- **S-028 AC7:** a coloured row at the pointer keeps its colour and takes a 2 px `accent` ring in place of the wash.
- **S-030 AC4:** when a drawing makes the map taller, the row being read and the pointer both stay where they are on the screen. The owner's next scroll brings the pointer back to the middle of the list's window.
- **S-031:** the list's window is counted from the map's foot to the tab bar's place whether the buttons are there or away, so the pointer and the row at it never move with the fade. The map's arrow is in `accent-text` on a solid casing.
- **S-035 AC5:** on a card’s heading, or in a gap between rows, the pointer takes the nearest row. The wash covers the row, never the card.
