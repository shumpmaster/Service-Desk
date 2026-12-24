# RoundButton

The one separate action beside the tab bar, in a 56-point glass circle. From refs 11 and 12.

- `size-round`, glass; the glyph 26, bold, `text-1`.
- Craft uses it for "+" (create). The desk uses it for Now, which centres the plan on the current step.
- Held for about half a second, it turns the ContextView on or off (round 7, answers 4 and 5); it is filled blue while the ContextView is on.
- **v33 (round 8):** holding it fills a ring around it in 450 ms, so the press visibly charges before the Context view turns on (M8). It dips and springs back like every control (M1).
- **v37 (look item 4A):** glass, as the tab bar.
- **v53 (round 9, answers 14 to 17, “I agree with your recommendations”):** with the Plan tab gone, the bar is Desk and Needs you; the round button still jumps to Now, and Ahead is a short scroll below it (AheadSection).
- **v55 (round 9, answer 20, “Go with all of your recommendations”):** unchanged; the bell beside the title no longer leads to what waits on you (the Needs-you tab and this button's Now do).
- **S-027 AC11:** its tap goes to the list's Now line, whether or not anything waits on you, from any place and any number of taps. To a screen reader it is "Go to now". This sets aside v55's "what waits on you" for this button; the Needs-you tab alone leads there.
- **S-028 AC8:** the one glass, as TabBar; size and place unchanged.
- **S-031:** it fades with the tab bar, by the same rules (TopPills).
