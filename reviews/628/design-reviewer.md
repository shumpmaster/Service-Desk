Verdict: PASS
Outcome: S-032 can go ahead at e5748405. The newest steps show first and say plainly what is still to come, nothing untrue is left, and rows hold their place when the rest lands. One small fault is left for later (N1); touch is not affected.

**Reviewed:** item/P-005 at e5748405. Its `src/public` and `src/lib` are the same, by git tree, as at 72e5caff, where I last looked at the page. For this confirmation I only read; I opened no browser.
**How:** Chromium on sample projects, at 390 light and dark, 375, and 320 with large text. Questions 1 to 5 were looked at in full at c556b875 and spot-checked at 72e5caff. Pictures: scratch/dr34/out32/

**Must fix:** none. B1 (a record's card said the desk had not read a file that was still on its way) is mended.

| | Result |
|---|---|
| 1. Loading lines, map break, wording | Pass. Quiet, readable in light and dark, and they wrap well. |
| 2. Greyed rows | Pass. Nothing see-through, no filter button until the whole list is here, row height unchanged. |
| 3. Movement as the list lands | Pass. The held row stays. The map moves only in the one case L-0202 rules on. |
| 4. Rows taken away after 90 seconds or a refused file | Pass, with N2. |
| 5. What lies ahead | Pass. All there, greyed, and it does not move. |
| 6. An older step's file | Pass. The card is right by step address, record address and a tap: still to come, no connection, "can’t read", and its text. |

- **The change to "can’t read":** the reader's place and open folds stay. Focus is lost only on the GitHub button (N1).
- **One refused file:** it says "still loading" for about 200 seconds with a stuck list. That is acceptable: the desk is still trying, and GitHub is one tap away.
- **Projects:** I looked at the greyed newest steps on Service-Desk only. Model-Lab's cards are right too. The other projects use the same code, but I did not open their cards.

**The pull request's text:** I found nothing untrue in what it says about how the page looks or moves, and N1 is told fairly. Two limits: I did not see for myself that main showed only the heading of what lies ahead, and I did not judge its times.

**Not blocking**
- **N1.** Focus on "Open on GitHub" falls to the page when the card changes to "can’t read", or when its text arrives. By the code, main already does the second. This affects keyboard use, and perhaps VoiceOver. Cause: the button has no `data-k` name in the card without text (`src/lib/tl-sheets.js:499`), and neither does the "can’t read" paragraph (`:498`). Mend both together, with a test that holds focus there.
- **N2.** When greyed rows are taken away, nothing says why they went.
- **N3.** Mended in 82d31c05. ProjectStates/README.md:19 now puts the named-step line just above the Now line, uses the curly apostrophe, and gives the record card's states as I saw them.
- **N4.** At 320 with large text, the "Needs you" tab at the right edge covers the ends of some lines in a card. The tab is not part of S-032.

**Not tried on an iPhone, any of it:**
- Safari taking the list in pieces on the real page (only the trial page was tried)
- how the greyed rows, the landing and the map's slide look and feel
- a card changing its words while open
- VoiceOver
- the iPhone's own larger text
- really losing and regaining a signal

**Also not checked:** the real Service-Desk list with breaks across several lanes, the slow-connection line, and a ready-made set deleted while the page is open. I did not run the checks or tests.

**Open questions:** none.

