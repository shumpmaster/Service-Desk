# One locked test reads the map filter's "Research" as a search box: let the Check author correct it?

Milestone: M7

## In plain words
- The idea: the locked tests check the desk against what the frozen plan says, no more and no less. The plan says the desk has no search (S-020 AC56: no magnifier and no search field).
- Established: piece 11 (the map card) is built. The frozen design's map filter has a cut named "Research", for research memos. The locked AC56 test flags any control whose name contains the letters "search" anywhere, so "Research" counts as a search control and the test fails on every page. The same test already checks the words on screen for "search" as a whole word only, so "Research" passes there. The Builder left the Research cut out for now; everything else in the filter is drawn.
- Decoded: the test's control check is stricter than the plan, by one missing word boundary. The correction makes it look for the word "search", as the line beside it already does.
- Left open: nothing else in AC56.
- Next: with your yes, the Check author makes the one correction, a Critic checks it, it joins the timeline's branch, and the Builder draws the Research cut in piece 11's fix round.
- Heading: pieces 10 to 14 are in review or fix rounds; piece 15 (the words, widths and contrast sweep) is last.
- Outlook: Plan adjusted, Late.

WHY: Changing locked tests after they are locked is yours (your answers "Correct the three" and "Correct the one").
OPTIONS:
  A. Correct the one (revise) — Brings: the test looks for the word "search" in a control's name, as it already does for words on screen; the design's Research cut is drawn. Asks of you: allow one more change to a locked test without a new plan. Costs: under an hour of helpers' time.
  B. Leave the cut out (keep) — Brings: no test change. Asks of you: accept the map filter without the design's Research cut. Costs: the filter departs from the frozen design.
  C. Rename the cut (revise) — Brings: the cut drawn under another name, such as "Memos". Asks of you: a change to the frozen design's words. Costs: a design layer and a library change.
RECOMMENDATION: A. The plan forbids a search box, not the word "Research", and the test's own line beside it already reads it that way. Sure: high. Would change it: a wish to keep the letters "search" out of every control's name.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: one locked test line and one filter cut
DEFAULT: none   TIMEOUT: none

## Context
- The Builder of piece 11 found the AC56 test flags the design's "Research" cut as a search control and left the cut out (source: tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs, on item/P-005, line 213)
- AC56 forbids a magnifier and a search field (source: specs/S-020.md, on item/P-005)
- The owner allowed locked tests to be corrected before (source: decisions/questions/P-005-s025-now-time.md)
