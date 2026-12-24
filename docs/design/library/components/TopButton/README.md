# TopButton

One page action or the way back, in a 44-point glass circle at the top corner. From refs 12, 15 and 17.

- Size `size-hit`, full radius, glass: `surface-floating` (78% opaque) blurring what is behind, with `shadow-float` and its white inner edge.
- Icon 24, bold, `text-1`. On: filled `accent-select` with a white check (ref 15).
- Sits 16 (`space-16`) from the screen edge, 6 below the status bar.
- Icons: Phosphor (MIT), regular for rows, bold for controls and menus, fill for anything selected; Craft's own are Apple's SF Symbols, which a web page cannot use.
- **v55 (round 9, answer 20, “Go with all of your recommendations”):** the bell and More each open a sheet (BellSheet, MoreSheet), from home and from a project's page alike; the bell on a project's page no longer goes home.
- **v56 (round: the outside review before the freeze, decisions/questions/P-005-freeze.md, “All as reccomended”; docs/design/audit-2026-11-29-v55-outside.md):** no magnifier among home's top buttons (B7): nothing on the desk offers search.
- **S-028 AC8:** the one glass without the blur, since nothing passes behind the top row. It covers Back, the bell, More, the pills and home's ? button. The menus are unchanged.
