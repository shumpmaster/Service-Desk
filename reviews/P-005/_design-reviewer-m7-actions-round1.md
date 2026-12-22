## actions

Verdict: FAIL
Outcome: The answer buttons now work on the live read path and open the right pages, but a waiting question's sheet prints each choice's whole record text as its bold heading and then repeats most of it underneath.

Judged: build/builder/S-020-actions at 067da9cf against 31d71c9a.

### First: my mistake in the shared checkout
- **What happened:** I wrote to /home/user/Service-Desk, against my read-only charter. My harness's `dr-clones` folder holds links to the real checkouts. I copied it as if it held clones and did not check, so my commands ran in the Chief of Staff's checkout.
- **What I did there:** I checked out `origin/main` detached, staged and committed made-up record changes as 3579aa43 under the name `orchestrator`, and moved `refs/remotes/origin/main` to that commit.
- **When:** the reflog has the checkout and the ref move at **02:31:08 UTC on 22 Dec**, and your fetch putting the ref back at **02:34:07 UTC**. Any check that read `origin/main` between those times may have read made-up records and should be rerun.
- **What such a check would have seen:**
  - Missing: `decisions/P-005/stop-4.md`, `dor-3.md` and `failure-13.md`, and the answer files for `P-005-needs-you` and `P-001-design-lab-open`.
  - Restored: those two questions, in `questions/`.
- **State now:** `origin/main` matches GitHub at 4bbe2c8c and the checkout is on its branch. The two untracked briefs are intact, now committed in 4a0b205f. The other three repositories show no change. The loose commit 3579aa43 is still in the object store.
- **Since your messages:** I stopped my leftover run, built separate clones with their own refs, and retook every capture below from them. I have removed those clones and my worktree. The earlier shots are set aside in `dr-a-shots-old` and not used.

### What I ran
- `s020-actions` 11 of 11 and `s020-actions-live` 12 of 12. I did not run the full suite.
- Chromium at 360, 414 and 1280, light and dark: 13 sheets, 78 renders. No page errors, no sideways scroll, no text under 4.5:1.
- The only control under 44 px is the dotted kind name (16 px high), which was there before.
- I viewed a sample across widths and themes, not every shot. Nothing came from memory. Shots: `/tmp/claude-0/s/833008158648/scratchpad/dr-a-shots`.

**Which screens came from made-up records**

| Screens | Records |
|---|---|
| Readiness card `P-004-dor-fail-1`, hold card, question `P-005-m7-red-checks`, both Run events | Real, unaltered. The page behind them counts 9 waiting because of the made-up state |
| Stop card `P-005-stop-4`, Design gate `P-005-dor-3`, failure card `P-005-failure-13`, questions `P-005-needs-you` and `P-001-design-lab-open` | Real text, but **made up as waiting**: I took their answers away |
| Portfolio card and question | **Made up**: real Service-Desk text under invented names, drawn with `live-desk.mjs` and placed in the page |
| The two "not read yet" sheets | **Made-up state**, drawn the same way |

### Blocking
**1. A question's choices are printed twice, the first time as one long bold heading.** (src/lib/tl-sheets.js, `choicesOf` label and `choiceNode` :879-886)
- **Seen on `P-005-needs-you`, choice A:** the bold heading is "Build Needs you now from home's list (Recommended) — Brings: the tab works when … Asks of you: … Costs: …". Under it come the "Recommended" tag, then "Brings:" and "Asks of you:" with the same words again.
- **Worst case:** on `P-005-m7-red-checks` choice A's heading runs over ten bold lines at 414 px.
- **Rule:** v56 draws a short plain label, then what follows from it, then the key (timeline-v56-craft.html, `nyOpt` and `NY_SHEETS.q`: "Only what needs you"). DecodedCard gives each choice "with what it brings about and what it asks of". Also checklist 19.
- **Why it counts against this change:** the code is older, but at 31d71c9a both questions showed no choices, before and after the page was read. This piece puts the text on screen.
- **Fix:** where the record marks Brings, Asks of you or Costs, end the heading before them, drop "(Recommended)" since the tag says it, and give Costs its own line, because today it appears only in the heading.
- **Two tests to know about:** `s020-sheets-2.test.mjs:72-75`, a desk test rather than a locked one, pins the long heading and must change. The locked `d2-j17-not-recorded.test.mjs:331` checks the first 40 characters of the choice's words, so keep whole text where a choice has no such parts.

### Non-blocking
**2. "Not recorded" is said of a record the desk has not read.** The new line is clear and rightly removes the empty Answer button. But the same sheet still says "The idea: not recorded", "Established: not recorded" and four more. For `P-005-m7-red-checks` the record does hold its idea and what is established. Under AC55 "not recorded" means no record exists. Leave those lines out while the record is unread. They were there before.

**3. A question with no lettered choices does not say what it asks.** `P-001-design-lab-open` shows "eleven short questions on the desk's screens", six "not recorded" lines and one Answer button that opens a page with an empty ruling. The eleven questions are one tap away in Records. A line saying so would help. It is the same as before, and of the 235 past questions I checked it is the only one with no lettered choice.

**4. Some headings are codes.** "P-005-needs-you", "P-005-m7-red-checks" and the made-up portfolio card's "Q-026-stop-1" stand as titles, against PlainTitle. The first question's file opens with a plain heading, "Needs you is a blank screen: build it for M7, or hide the tab until M8?". The question titles were there before. The portfolio's may belong to the branch that names its steps.

**5. "Or in your own words" and "Send your words" are not on the question's sheet.** AC21, AskSheets and v56 draw them. They were absent before, and I did not settle whether they belong to M7 or M8.

**6. The failure card's first choice has no plain name.** It reads "retry" in grey where the others have a bold label. It was there before.

### What passes
- **Questions:** choices, how sure, next and heading now show without waiting for the project's page. The recommended choice is edged in blue and not picked. Each button opens the answer file with that letter filled in (AC21, AC57).
- **Stop, readiness and failure cards:** every choice has its own button, opening the right answer file with the right word. "Can't be undone" sits beside each closing choice, before any tap.
- **Gate:** Proceed, Hold, Recycle and Kill each fill in their ruling. Hold adds a Reason line, and Recycle adds Into and Reason. Kill carries "Can't be undone". The gate case is among its records.
- **Hold card:** Open on GitHub goes to the governance workflow's page. No run was available in my harness, so I did not see it open a particular run.
- **Not-read line:** it wraps cleanly at 360 px and reads in both themes.
- **Portfolio card:** it draws the same sheet, with five choices. No portfolio step is listed on the live desk yet, as the piece's own test says, so the owner will not meet this sheet until that changes.
- **Run tag:** two real headless commits show "Run", 20 px high, radius 6, 12 px text, as SessionLink asks. The sheet says the session is not recorded and that a run is a log, not a conversation. "Open the run" goes to that run's own page. The tag is on the event's sheet, not on the list row.

