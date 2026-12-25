Verdict: FAIL
Outcome: The newest steps look right, and the whole list lands without anything jumping, in light and dark at every width I tried. One thing must be fixed. An older step opened from its address shows a card saying "The desk has not read this file" when the file is still on its way. It is a small change of words. The fade, the glass map and the greyed look from S-031 show no change.

Reviewed: c556b875, on the sample Service-Desk list with a head and a held-back file. Pictures are in scratch/dr34/out32/.

## Must fix

**B1. An older step's card says the desk hasn't read a file that it is about to show.** (S-032 AC4: "nothing is untrue and each thing answers"; checklist 4, quiet is honest.)
- **What I did:** opened an older research memo by its address while only the head was there.
- **What it shows:** the title "Q-101-memo.md", then "The desk has not read this file, so it is not shown here. It is one tap away on GitHub."
- **Why it's wrong:** those words are for a file the desk doesn't read at all (src/public/lib/tl-sheets.js:496-497). This one appears by itself soon after, as "Sample memo 1" with its text. The line on the page behind the card correctly says it "is still loading".
- **How long it stands:** until the records arrive, not just until the list lands. With the records held back, it still read that way after the whole list was in. On a weak signal the records can take most of a minute.
- **What is needed:** words that say it is still coming. The plan opened to be read already has "The rest is still loading…", and this same card has "Checking Service-Desk…" for a file being read. With no connection it should say it hasn't loaded.
- **Why the locked check misses it:** it asks only that the card opens and names the file.
- **Pictures:** f-memo-2.png (wrong words), f-memo-whole.png (a moment later), d-memo-after.png (list landed, still wrong)

## Your six questions

| # | Answer | Pictures |
|---|---|---|
| 1. The loading lines | They read as the page's own quiet lines: 13 px, the page's grey, with the small spinner Now has. The colours come to roughly 6 to 1 in light and 7 in dark (worked out, not measured). They wrap cleanly at 320 and at 150% text. The map's break is a short dotted stretch on the same solid edge as the line, clear over dark and amber. | A390l.png, A390d.png, C1.png, G2.png, Z.png, Z2.png |
| 2. Greyed as S-031 has it | Yes. I saw nothing see-through. There is no filter button until the whole list is in. The foot row stays 44 px and the card 236 px when it comes; the line only wraps to two rows. | D2.png, G1.png |
| 3. The landing | At Now, mid-list, with a sheet, with the phase menu open and with the map folded, the held row, sheet, menu and map stayed put. I checked the painted frames too. One case is under N1. | D1.png, D2.png |
| 4. Rows taken away | After 90 seconds, or a refused file with no older set, the rows go and the page returns to its top. One line says "Checking Service-Desk… Reading every record, which can take over half an hour". With an older set there, its rows take over, under "As of 10:00 am…". | E1.png, F1.png |
| 5. What lies ahead | Right, and not too much. All of it is there, greyed, with the same words, and it didn't move by a pixel when the list landed. | G1.png |
| 6. An older step's file | It opens at once, but with the wrong words: B1. | F1.png |

**Also fine:** "Commit 6caa387 is still loading, so this is Now."; the AI sessions and the plan, each with "The rest is still loading…"; "still loading" on home and in the bell; the true event counts on each milestone. An older pull request that waits, inside a milestone, has its mark on the map (g390l150-in.png).

**VoiceOver words:** each loading line is plain text with its spinner hidden, and the line naming a step is announced as a status. The map's break is not announced, but the lines in the list say the same.

## Non-blocking
- **N1. The map slides when a loading line stands at the pointer.** The row below the line keeps its place, as AC4 asks. The pointer then stands on a step that has just come in above it, so the highlight and the map go to that step. AC5 says the part of the map on the screen stays. The library says the map follows the row at the pointer. See the open question. (d-ms-line-before.png, d-ms-line-after.png)
- **N2. After the 90 seconds, nothing says why the rows went.** The line says what the desk is doing now, which is all the plan asks for. An owner who was reading may wonder where the rows went.
- **N3. One apostrophe differs.** "Some steps here haven't loaded." has a straight one; "hasn’t loaded" beside it has a curly one (tl-page.js:86-90).
- **N4. The library has no words for this yet.** Nothing on orch/P-005-next mentions S-032. BranchMap needs the break, and ProjectStates the loading lines.

## Not checked
- A real iPhone or real VoiceOver. I used Chromium, and simulated larger text by scaling text only.
- The real Service-Desk list. The sample's head has only short stretches of lanes, so I didn't see a break across several lanes at once.
- The locked checks and desk tests. I used their helpers but didn't run them.
- The slow-connection line while only the head is there, and a set that is gone when asked for again.
- Whether the sentence in B1 can also be reached on main, by tapping a record inside a greyed card.

## Open question
For the Chief of Staff, on N1: when steps fill in above a loading line at the pointer, should the map stay (AC5's words) or follow the pointer (the library's rule)? I haven't held it against the build, because the plan and the library pull different ways.

I changed nothing in any repository, and my browsers are closed. My scratch is scratch/dr34 and can be deleted once the pictures are filed.
