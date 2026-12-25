Verdict: FAIL
Outcome: Interim, not for reviews/628. B1 is only half mended at ce00903a: an older record opened by its **step's own address** still says the desk has not read it. Please have this mended along with the fault you found.

Reviewed: ce00903a, stopped part-way as you asked. My browser and run are closed, and nothing of mine is running. dr42 is unchanged.
Pictures: scratch/dr34/out32/

## Must fix

**B1, the part that is left. The step's own address (`…/e/<step>`) still shows the old words.**
- **What I did:** I opened the older memo Q-101 by its step address with only the start of the list here. This is the same way I found B1 at c556b875.
- **What it says:** "The desk has not read this file, so it is not shown here…". It said so in all three settings (390 light, 390 dark, 320 with 150% text), and in each of these states:
  - while the rest is still to come
  - with no connection
  - with the whole list here but the records' texts not yet
- **Why it is wrong:** the text then arrives in that same card, so the words were untrue.
- **Pictures:** J1.png and J2.png, fifth card from the left; J3.png, fifth card.
- **Cause, from reading the code:** `src/public/timeline.js:906` works out `fileState` from `pl.reader`, which is empty for a step address. Line 2015 then sets `page.reader = jump.path` and leaves `fileState` as null, and null means "not read".
- **Test:** the mend needs one that opens by step address. The `/r/<file>` address and the tap already work.

**The fault you named** (a record shown in full that still ends with "The rest is still loading…"):
- I saw it too, but only for a moment, as the text landed. The line stood under the finished memo, then went, and the GitHub button moved up 44 px (290 to 246).
- My last run was stopped before it printed the end of a card whose text was already here, so I have not confirmed the lasting form.

## The card's states so far

| State | By `/r/` address (390 light and dark, 320 at 150%) | By a tap in a greyed card (same three) | By step address |
|---|---|---|---|
| Still to come | "The rest is still loading…", right | Right | **Wrong** |
| No connection | "The rest hasn’t loaded.", still grey dot; loading words return with the connection | Not tried | **Wrong** |
| Whole list here, texts still to come | Still says loading, right | Not tried | **Wrong** |
| Truly not read (`src/desk.js`) | Old words, right | Does not apply | Does not apply |
| Given up, or project unreadable | **Not seen** (see below) | Not seen | Not seen |

- **Is "The rest is still loading…" understandable in an otherwise empty card? Yes, so no must-fix.** The kind, file name and path stand above it, the spinner sits beside it, and the GitHub button is below.
- **GitHub button:** there in every state seen, 44 px high.
- **Layout:** nothing scrolls sideways. At 320 with large text the line fits on one row.
- **When the text comes:** the card stays open and its top stays put. The file name becomes the memo's title and the text takes the line's place.
- **"The desk can’t read this file right now…" is not seen.** In my first try the held reads never finished, so they could not be given up. That was my setting, not a fault of the page. The second try was stopped.

## Your other points
- **N1:** settled by L-0202.
- **N3:** mended in the code (one curly apostrophe). I have not yet seen that line on the page at this hash.
- **N4, library 77:** no must-fix.
  - BranchMap agrees with what I saw.
  - ProjectStates has three wording points for its owner:
    1. It puts the named-step line "at the page's top". I saw it just above the Now line.
    2. It writes "haven't loaded" with a straight apostrophe; the page's is curly.
    3. It leaves out the record card's states, and the "hasn’t loaded" forms of the named-step line and of "The rest…".

## For the last look, at the new hash
1. The card by step address, in every state.
2. The given-up card, light, dark and at 320 with large text.
3. A card whose text is already here under a greyed list, and the landing without the extra line.
4. No connection, by a tap.
5. The curly apostrophe on the page, and a quick check that resting and landing are unchanged.

The final verdict for reviews/628/design-reviewer.md will then cover the whole of S-032, including what was not tried on an iPhone. I start no browser until you send the hash and say the machine is free.

