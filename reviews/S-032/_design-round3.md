Verdict: PASS
Outcome: S-032 can go ahead at 72e5caff. A record's card now says the right thing in every state, however it is opened. One thing you asked about does fail, but does not block: when the card changes to "can’t read", focus on its GitHub button is lost (N1).

Reviewed: 72e5caff, covering the whole of S-032. Questions 1 to 5 were looked at in full at c556b875. Here I repeated only what the "How" column says.
How: Chromium on sample projects, one browser at a time, nothing timed.
Pictures: scratch/dr34/out32/

## Must fix
None. B1 is mended, and the extra "The rest is still loading…" under a finished record is gone.

## The record's card

| State | What it says | Seen in |
|---|---|---|
| Still to come | "The rest is still loading…" | Step address, record address and a tap; 390 light and dark, 320 with 150% text |
| Whole list here, text not yet | The same | The same |
| No connection | "The rest hasn’t loaded." with a still grey dot; the loading words return with the connection | Step address and a tap; same three settings |
| Reads refused | "The desk can’t read this file right now…"; the text appears once reads work again | Record address in all three settings; step address and a tap at 390 light |
| Truly not read | The old words | At ce00903a, same three settings; not repeated |
| Text already here, list still grey | The full text, no loading line, with the head only or the whole list | Same three settings |

- **Layout:** the GitHub button is there in every state and 44 px high. Nothing scrolls sideways.
- **Pictures:** N1.png (light), N2.png (dark), N3.png (320, large text).

## The change to "can’t read"

| Does it… | Result |
|---|---|
| move the reader? | No. The page's place, the card's top and the map stay. A long record scrolled part-way did not move. Inside the changed card, the GitHub button moves down 54 px because the new words are longer (173 px at 320 with large text). |
| close a fold? | No. An open milestone, the open project menu and an open step card all stayed. |
| drop focus? | **Yes, on the GitHub button only (N1).** Focus stayed on the back link, on the project menu, on a link in a step card, and on the button of a record whose text was already here. |

**One refused file, about 200 s of "still loading": acceptable.** In my run the words changed about 200 s after opening, with the list stuck too. The desk is still trying until then, so the words are true, and GitHub is one tap away throughout. The card stayed open when the greyed rows behind it went at about 90 s.

## The six questions

| | Result | How |
|---|---|---|
| 1. Loading lines, map break, wording | Pass. Quiet, readable in light and dark, and they wrap well. The apostrophe is now curly on the page (s390l-off.png). | At c556b875; the offline line again here |
| 2. Greyed rows | Pass. Nothing see-through, no filter button until the whole list is here, row height unchanged. | At c556b875 |
| 3. Movement as the list lands | Pass. The row I followed stayed at the same height. The map goes to the step at the pointer in the one case L-0202 rules on. | At c556b875; one row again here, twice |
| 4. Rows taken away after 90 s or a refused file | Pass, with N2. | At c556b875; the 90 s case seen again behind a card |
| 5. What lies ahead | Pass. All there, greyed, and it does not move. | At c556b875 |
| 6. An older step's file | Pass. B1 is mended. | Here, as above |

**Every project the desk shows:**
- **Service-Desk:** the only project whose head and greyed list I looked at.
- **Model-Lab:** its plan's card says "still loading", then "can’t read" when refused. A question's card says "Checking Model-Lab…", then the same.
- **The other projects:** their cards use the same code, but I did not open them.

## Non-blocking
- **N1. Focus falls to the page when the card changes from "still loading" to "can’t read".**
  - **Seen at:** 390 light and 320 with large text, with focus on "Open on GitHub".
  - **Who it affects:** someone using a keyboard, and possibly VoiceOver. Touch use is unaffected. No S-032 criterion or checklist item names focus, so it does not block.
  - **Cause, from the code:** the loading line has a `data-k` name and the "can’t read" paragraph has none (`src/lib/tl-sheets.js:498`). The page therefore matches the new paragraph to the old button's line and builds a new button.
  - **Related:** the button has a name only in the card with text (`:516`), not in the one without (`:499`). So focus is also lost when the text arrives. By the code, main already does that; I did not run main.
  - I advise mending both together, with a test that holds focus on that button.
- **N2.** When greyed rows are taken away, nothing says why they went (from c556b875).
- **N3. Library 77, ProjectStates, three wording points for its owner:**
  1. It puts the named-step line "at the page's top"; I saw it just above the Now line.
  2. It writes "haven't loaded" with a straight apostrophe; the page's is curly.
  3. It leaves out the record card's states, and the "hasn’t loaded" forms of the named-step line and "The rest…".
- **N4.** At 320 with large text, the "Needs you" tab at the right edge covers the ends of some lines in a card (N3.png). The tab is not part of S-032.

## Not checked
**Not tried on an iPhone, any of it:**
- Safari taking the list's file in pieces on the real page (only the trial page was tried).
- How the greyed head, the landing and the map's slide look and feel.
- The card changing its words while open.
- VoiceOver, including where its cursor goes in N1.
- The iPhone's own larger text; mine was imitated in Chromium.
- Really losing and regaining a signal.

**Also not checked:**
- The real Service-Desk list, with breaks across several lanes.
- The slow-connection line, and a ready-made set deleted while the page is open.
- The checks and tests, which I did not run.

## Open questions
None.

I changed nothing in any repository. dr42 is clean at 72e5caff, my browsers are closed, and scratch/dr34 can be deleted once the pictures are no longer needed.

