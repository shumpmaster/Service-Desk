## actions

Verdict: PASS
Outcome: A waiting question now shows a short plain name for each choice with what it brings, asks and costs on lines of their own, and nothing the record says is lost.

Judged: build/builder/S-020-actions at d7609b17, round 2, against 067da9cf.

### What I ran
- **Tests:** the eight `s020-actions*` and `s020-sheets*` files, 85 pass, 0 fail. I did not run the full suite.
- **Every past question:** I put 238 Service-Desk questions (666 choices) through the new rule.
- **Renders:** nine sheets in Chromium at 360, 414 and 1280, light and dark. No page errors, sideways scroll or text under 4.5:1. I viewed a sample.
- **Made up:** all nine sheets were put back to waiting in my own clone, with their real text. The exception is the gate, whose plain words are the locked AC57B sample. The not-read states I checked as text only.
- I used one browser at a time and only my own clone. The shared checkout is unchanged. I did not read the Builder's return or its list of long headings. Nothing came from memory.

### My earlier findings
- **1 (blocking), choices printed twice: fixed.**
  - `P-005-needs-you` choice A now reads "Build Needs you now from home's list", the Recommended tag, then Brings, Asks of you and Costs.
  - The rule is sound. In all 238 questions no choice it shortened lost a word, and no title fell back to a code.
  - Words between the name and the parts are kept on their own line, as in `P-005-m7-red-checks` choice B.
  - Headings that stay long are the record's own words.
- **2, "not recorded" said of an unread record: fixed** for questions, cards and gates. Those lines are left out. A gate keeps its four choices and says its whole record has not been read.
- **3, a question with no lettered choices: fixed.** It says what it asks is in its record, with a link that sits inside the sentence.
- **4, codes as titles: fixed** for questions, on the sheet and in home's rows. I did not draw the portfolio card's title again; the piece's tests cover it.
- **6, failure card: fixed.** "Try again from where the work stopped" and "Send it back to be built again" both draw as bold names, with the record's own line and the key beneath. They are plain and match what the record says each does.
- **5, "Or in your own words":** agreed, M8's. Withdrawn.

### The gate's sheet
It shows the sample's idea, established, not yet, next and heading, with "On plan" and "Steps waived" as tags (AC57). Proceed, Hold, Recycle and Kill each have their button, and Kill carries "Can't be undone" beside its name.

### Non-blocking
**1. An old question that asks two things shows two "Answer A" buttons.** `P-005-s019-confirm-stop` lists choices A to D, then A and B again. Both A buttons fill in "Ruling: A", so the answer would not say which was meant. The fault is in the older record form and was there before. The later `P-005-m7-red-checks` avoids it by offering "Choose per question". Worth a line in the question template: use each letter once per file.

**2. Two titles open in lower case,** "eleven short questions…" and "the superseding spec's…", because the record's words follow "Ruling needed:". It was the same before.

