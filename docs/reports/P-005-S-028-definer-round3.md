S-028 draft 3 is ready for its plan review: commit `9192c552aa947c788e32e661af299cf7c5d56faa` on `build/definer/S-028`, local only and not frozen. It starts from the tip of `claude/happy-hypatia-m52noj` (`752133d3`), which holds S-027's freeze, and changes one file: `/tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-028.md`. I read L-0136 in the ledger before writing it as approved. The plan grew from about 2,400 to 3,950 words, nearly all of it the two new parts.

## What changed
1. **Approved glass:** the mockup at d9894950 is named, and AC8 quotes the tint, blur, saturation, dark dimming and backdrop colours a test can hold. The bar is now 28 by 104 px, as approved.
2. **Coloured rows (AC7):**
   - **Amber:** `waiting on you`, and any step on the waiting list. Amber wins over red.
   - **Red:** `failed` only. No other state is coloured.
   - A failed row stays red after a later pass.
   - A rolled-up row takes its own colour only, and its line says "1 failed" or "1 waiting on you".
   - A greyed list keeps its colours, and the row at the pointer gets a blue ring instead of the blue wash.
   - Filters, dark mode, more contrast and "colour is never the only sign" are each covered.
3. **One glass (AC8):** a table covers every floating piece.
   - **Same glass:** the bar, the panel, the tab bar and the round button.
   - **Same look, no blur:** Back, the bell, More and the two pills, because nothing passes behind them.
   - **Unchanged:** menus, sheets, the map card, home's project cards and the core screens.
4. **"What this changes":** S-020 AC4 and AC19 and ten library entries are added, with file and line. I found no locked test that holds the glass or a row's colour. One Builder's test changes (`tests/desk/s020-shell.test.mjs:310`).
5. **From S-027's reviews:**
   - The count and plus sign come from S-027's one place.
   - The Check author's test opens the panel by tapping the bar.
   - **The facts check passes on a copy marked frozen.** After that I fixed one line number and one fact's wording, then reran only the check's own rule on the text; it passes.
6. **iPhone:** the Builder's first step tries the glass on a real iPhone: Safari's blur, the sliding panel, Reduce Transparency and Increase Contrast. If the glass isn't drawn or a limit is missed, work stops and the figures come back.
   - **Scrolling limit:** in a 10-second screen recording, at most 5 frames in 100 repeat, and at most 3 in 100 more than with solid glass.

There is no owner's question left. Four points sit under "To know, not to decide": home's one line, the red that stays, the top row without blur, and Reduce Transparency.

## For the Critic to weigh
These are my choices, not the owner's words:
- the top row without blur, although L-0136 says "one glass for everything that floats"
- red staying after a later pass
- the wording on rolled-up lines
- the scrolling figures

## What I could not settle
- **How red a long history looks.** The dispatch log has 113 lines recording a FAIL, but I did not count the rows they would colour. The first step does.
- **Whether words and icons stay readable on the tab bar and round button in this glass.** That was never measured there, so the build measures it.
- **Safari and VoiceOver.** Nothing has been tried on a real iPhone's Safari or with VoiceOver. Safari does not report Reduce Transparency, so the glass stays on for those users unless Increase Contrast is on.

All my checks pass, nothing here came from memory notes, and no process of mine is running.
