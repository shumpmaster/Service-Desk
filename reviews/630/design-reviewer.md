Verdict: PASS
Outcome: This can go ahead. Frozen specs and registered experiments now show their record's own word in quiet grey, focus stays on "Open on GitHub", and the step you are reading does not move when "Unknown" becomes the word. Two wordings may puzzle a reader (N1); neither blocks.

**Reviewed:** item/P-005 at 605269e7 against main 21375b97, in dr42.
**How:** Chromium, one browser at a time, on sample projects that hold real titles and the real words. I also made the real lists of three projects with main's code and with this code, outside the repository, and compared them.
**Pictures:** scratch/dr34/out32/ W1 (390), W2 (320 with 150% text), Y1 (440, grey and after).

**Must fix:** none.

## 1. The record's own word: pass
- **What changed on the real lists:** 115 steps, and only their state and word.

| Project | Steps | Words |
|---|---|---|
| Service-Desk | 34 | frozen, superseded, registered, draft |
| Personal-Org-Operating-Model | 79 | frozen, superseded |
| Model-Lab | 2 | frozen, draft |

- **True:** I compared all 115 words with the record as it stood at that step's commit. All match.
- **Fit:** the longest words are "superseded" and "registered". Both fit on the row, light and dark, at 390 and at 320 with large text; "superseded" fits on the event's card too. Nothing is cut and nothing scrolls sideways.
- **Colour:** the same grey (`text-2`) as "Done" beside them, not a warning colour.
- **Where it shows:** the row and the event's card, both seen. By the code, home and the bell do not show this word.
- **The portfolio:** its page keeps no list of steps, so nothing changes there.

## 2. Focus on "Open on GitHub": pass
Last review's N1 is mended. Focus stayed on the same button when "still loading" became "can’t read" (390 light, 320 large text), and when the text arrived (390 light and dark, 320 large text). The page and its folds did not move.

## 3. "Unknown" turning into the word: pass
I used a list made by main's code and let the grey go.
- **The step at the pointer and the map stay exactly where they are**, at 440, 390 and 320 with large text. At Now, the rows on screen stay too.
- **A row's height can change by one line,** because the word is shorter or longer than "Unknown". I put the 115 real small lines into the page at six sizes:

| Width | Rows that change height |
|---|---|
| 320, 375 and 390 | None |
| 440 (the owner's phone) | 58, each 16 px shorter |
| 390 with large text | 7, one line taller |
| 320 with large text | 6, one line taller |

- **What a person sees at 440:** neighbouring rows close up by 16 px each, once, in the same drawing that ends the grey. It happens only while a list made by the older code is in use.

## Not blocking
- **N1. Would a person misread the words?** Mostly not: "draft", "registered" and "superseded" read plainly beside "Done". Two cases may puzzle:
  - **"A spec is drafted · frozen"** (53 real rows). The spec came in already frozen, so it is true, but it reads as a contradiction. The next row often says "A spec is frozen · frozen".
  - **"frozen" alone** can sound like "stuck" to someone who does not know the term. The grey helps, since a real problem is red.
  - S-020 AC5 fixes the word as the record's own. A line in the desk's glossary saying what "frozen" means would help without changing it. That is for the owner or a later plan.
- **N2.** The record's words are lower-case beside "Done" and "Passed". This follows from AC5, and open pull requests already do the same.
- **N3.** 21 of these steps still say "Unknown", because their files give no word that can be used (L-0209 says so).
- **N4, already on main.** At 320 with large text, the "Needs you" tab at the right edge covers the ends of some lines.

## Not tried on an iPhone, any of it
- how the rows closing up at 440 looks and feels
- VoiceOver reading the words, or keeping its place on the button
- the iPhone's own larger text (mine was imitated)

## Also not checked
- The real lists drawn whole in the page; I used their words, titles and small lines in sample projects.
- The word in a step's rolled-up lines or a milestone's sheet.
- Merged and closed pull requests in the real lists, which held only an older sample of open ones for Service-Desk and none for the other two.
- The checks and tests, which I did not run.

**Open questions:** none.

I changed nothing in any repository. dr42 is clean at 605269e7 and my browsers are closed. scratch/dr34 can be deleted once the pictures are no longer needed.

