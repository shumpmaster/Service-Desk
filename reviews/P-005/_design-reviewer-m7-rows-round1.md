## rows

Verdict: FAIL
Outcome: The new row line, the project and sprint lines and the made-up-address message follow the frozen plan, but an answered question's sheet can show its question cut off mid-sentence, and an address at a very old event now draws the whole list at once.

Judged: build/builder/S-020-rows at f16f7ada against d7bb36b2.

### What I ran
- **Build and tests:** both commits build PASS. `tests/desk/s020-rows.test.mjs` gives 13 of 13 at f16f7ada. I did not run the full suite.
- **Renders:** Chromium at 360, 414 and 1280, light and dark, on a clone of the real records with the clock at 21 Dec 2026, 23:30 UTC. I covered the three project lists before and after, answered steps, made-up addresses and old-event addresses.
- **Viewing:** I opened a sample across those widths and themes, not every shot. For the sprint and event-at-the-pointer screens I viewed the Builder's shots. For the portfolio page I read only the Builder's text dump.
- **Counts:** made in Node over each project's whole event list.
- **Result:** no page errors, and no sideways scroll on the three lists at any width.
- Nothing here came from memory. Shots are in `/tmp/claude-0/s/833008158648/scratchpad/dr-r3-shots`.

### The row's new line
**How often it reads "What it changed: not recorded":**

| Project | Events | Not recorded | Share |
|---|---|---|---|
| Service-Desk | 6,309 | 5,814 | 92% |
| Model-Lab | 1,925 | 1,925 | 100% |
| Personal-Org-Operating-Model | 1,642 | 1,642 | 100% |
| All | 9,876 | 9,381 | 95% |

- The 495 recorded lines are 486 commits and 9 reviews, all in Service-Desk.
- Of the rows showing when a page opens, Service-Desk has 8 of 21 not recorded, Model-Lab 20 of 20, and Personal-Org-Operating-Model 21 of 21.

**How much taller (rows showing on opening, folds shut):**

| Project | Rows at 360 | Rows at 414 | Rows at 1280 | Whole page at 360 |
|---|---|---|---|---|
| Service-Desk | 2,526 to 3,324 px (+32%) | +30% | +26% | 7,148 to 7,976 px (+12%) |
| Model-Lab | 2,590 to 2,990 px (+15%) | +17% | +19% | 7,252 to 7,682 px (+6%) |
| Personal-Org-Operating-Model | 2,694 to 3,114 px (+16%) | +17% | +18% | 3,881 to 4,349 px (+12%) |

**Judgement:** the line is right. AC55 (specs/S-020.md, T11) says that until the record exists "the outcome line reads "not recorded"". It is 13/18 px in the grey secondary text colour in both themes. The repetition is what the frozen plan asks for, so it is not a finding.

### Blocking findings
**1. An answered question's sheet can show a broken question as its heading.**
- **Where:** src/lib/tl-page.js:1183 (`quoted`), used for `title` a few lines below.
- **Cause:** the pattern stops at the first quotation mark inside the quoted question.
- **Seen on screen:**
  - `P-001-glance-count` is headed "Should Home's". The record asks "Should Home's "N need you" be the biggest text on Home, with a due time on its own line?"
  - `P-001-glance-lanes` is headed "On Waiting, how should".
  - `P-005-bell-unread` fills most of a 360 px screen with bold text and ends "As built it still says \".
- **Extent:** 44 of Service-Desk's 397 answered questions are cut this way.
- **Rule:** PlainTitle ("in a sentence") and AC55 T11 (the title is the record's own).
- **Same place, same fix:**
  - 55 headings run past 200 characters, the longest 1,148. Checklist 16 wants long text at three lines, faded, with the whole text one tap away.
  - 244 are headed only "Question". 123 of those have an "as put" line that the pattern does not match.

**2. An address at a very old event draws every row at once.**
- **Where:** src/lib/tl-page.js:396-399 (`reach`).
- **Measured:** opening Service-Desk's oldest event puts 5,736 rows on the page, against 1,764 before. The page is 877,376 px tall.
- **Freeze:** the longest single one is 2.2 s on this machine and 11.3 s with the processor slowed four times. Before, those were 0.4 s and 1.6 s.
- **Rule:** AC11 (:437), earlier events load "in pages … and never all at once on opening".
- **What it was fixing:** before this change that address opened with the event missing and no message, which broke J13. So the aim is right and the method is not.

### Non-blocking findings
**3. The addressed event is not brought to the pointer.** src/public/timeline.js has no scroll to it.
- After 20 s the page is still at the top. The row sits 2,537 px down for a November event and 4,756 px down for the oldest.
- J13 says "an event at the pointer". d7bb36b2 did the same, so this is a follow-up, but fix it with finding 2 because the extra rows are otherwise drawn for nothing.
- The Builder's x-pointer shots don't show this, because the shot tool has its own pointer step.

**4. An answer the desk has not read is left out silently.** (src/lib/tl-page.js, `doneSheet`, `words`)
- `P-005-needs-you` and `P-005-store-scope` read "Question", "Answered", with no date and no answer line. For `P-005-needs-you` that was still so 10 simulated minutes later. Both files are on main with a `Ruling:` line.
- I did not settle why the text was missing, and it may be my test setup.
- Whatever the cause, the sheet should say the answer has not been read yet. The record row is there, so AC24 is met.

**5. Long recorded outcomes are not shortened.** The longest is 344 characters. One row on screen runs to 6 lines at 360 px (108 px). It is the record's own sentence, so I name it only against checklist 16.

**6. It does not merge cleanly with f775b1db.** There are conflicts in src/lib/tl-page.js and its src/public/lib copy. The joined result needs its own look at the portfolio page. There the new line reads "portfolio, what it is for: not recorded", which AC55 T12 allows.

### What passes
- **Project line:** "Service-Desk, what it is for: not recorded" at the head of the list (AC55 T12), and the same form on the other two.
- **Sprint lines:** "What it is: not recorded" and "Its branch: …" (AC55 T12, T16). A long branch name wraps inside the row at 360 px.
- **Answered step's sheet, apart from findings 1 and 4:** a gate, a stop card and a question open as "Answered", with the time, the answer on record, a GitHub button and the records (AC24, J13). A close mark shows on each. A card still waiting keeps its full sheet.
- **Made-up address:** "Can't find that question in what the desk has read", with the code in grey, on the project's page (J13, AC48). It reads clearly in light and dark. A made-up pull request, a hold no longer on record and an id of the wrong kind also fall back to the project's page.
- **Not judged:** the real merged pull request #595 also gives "Can't find that pull request" here. My test GitHub returns no pull requests, so check that one on the preview.

### The three open questions
1. **Which plan's `purpose:` is the project's, where there are several?**
   - Open, and a choice of the plan's meaning. AC55 T12 and T17 name the record but not which plan file carries it.
   - "Not recorded" is the correct reading until it is settled. It changes nothing on screen today, because no real plan carries a `purpose:` line.
2. **Is drawing every row back to an old event acceptable?**
   - No. The frozen lines settle it: J13 wants the event at the pointer, and AC11 forbids all at once.
   - A window around the event, with earlier and later pages loading from it, meets both. How to build that is a choice of build and needs no owner question.
3. **Should the phase line be added?**
   - Settled that it is drawn. PlainTitle puts a line "under each project, phase and sprint: the phase's in the operating model's words". v56 draws it (timeline-v56-craft.html:8757) and holds the four sentences (:8638-8641).
   - No record is missing, so "not recorded" would be wrong there.
   - It was already absent before this piece, so it does not fail it. Adding it is a choice of build.
   - I found no line that puts it later than M7, but I did not search the milestone table for it. I would close it before M7's acceptance.

I changed nothing in any repository or any builder's worktree. My three worktrees and the browser profiles I made are removed.

