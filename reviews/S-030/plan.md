Verdict: PASS
Outcome: Draft 4 of specs/S-030.md closes all four must-fix points, and nothing new blocks the freeze. The owner's three questions are now fair, plain and backed by the Facts.

This is for 89afa867 in /tmp/claude-0/s/833008158648/scratchpad/d30.

**The four points**
1. **The owner's questions: closed.** Question 1 opens with their own words and says what A leaves out, and that the map shows one phase at a time. "Every branch shows" is gone. The figures for 1 B and 2 B are now measured in Facts (:86, :87).
   - **My correction:** I said the evidence pointed away from "three times Build's marks". Measured, it is 3.2 times, so the old figure was right and only its evidence was missing.
2. **"Only what was merged": closed.** The filter keeps the same rows and counts wherever a mark sits, before and after the grey ends (:36), and J2 tests it.
3. **The map's height: closed.** It may grow in the draw that ends the grey, and the row at the pointer stays where it is (:29).
4. **S-020 AC42 and AC45: closed.** Both are listed as changed (:48, :49).

**My earlier can-waits are taken too.** Main's deployments and checks stay on main. The pull request's number is the last part of a name to be dropped. The Design reviewer will look at 375 by 667 with the bar and chip showing. The darker line stays above 3 to 1 even where the tint and the window overlap (3.8 at worst, by the spec's figures). The new picture matches the text: M7 is chosen, its chip sits beside "main", and the arrow is clear of the names.

**Can wait, all wording**
1. **Question 3 assumes A for questions 1 and 2.** If they pick B in either, 278 px no longer holds. Add one line: "These heights are with A for questions 1 and 2."
2. **:29 covers the row at the pointer only for the draw that ends the grey.** A later read can bring a pull request that adds a row too. Say the row stays put then as well. "At any other time" should also except the owner folding the map.
3. **:86 gives 414 lanes for 298 pull requests** and doesn't say why. If the rest are pull requests that also have a lane in a phase, say so.
4. **:24, "the number goes last",** could be read as its position. "Is dropped last" is clearer.

**Not checked:** I ran nothing and could not use Git, so the measurements and the commit are the spec's word. Speed on a phone, and the bar beside the taller card, are still unseen. The spec says the first, and leaves the second to the Design reviewer.

**D-050 flag:** this checks how my own draft 3 findings were closed.
