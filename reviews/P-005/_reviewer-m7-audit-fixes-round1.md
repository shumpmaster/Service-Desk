Verdict: PASS
Outcome: All three fixes do what S-020 and the owner's answers ask and no locked check got worse, but one sheet on the portfolio's page, reachable only by typing its address, states as fact things the desk never read.

**Commit covered.** This verdict covers d7bb36b2 only. `build/builder/S-020-m7-audit` moved on to 5ccea57f while I worked, and I have not reviewed that commit.

**Not read.** I left the Builder's two returns unread, because my charter says I must not see the Builder's summary. Its open questions are the Design reviewer's in your brief.

## What I ran
I used my own detached worktrees, now removed. I changed nothing in the repository or in b1. My probes and logs are in /tmp/claude-0/s/833008158648/scratchpad/rv-r.

| Check | Result |
|---|---|
| Build at d7bb36b2 | PASS, 58 page modules in step |
| Desk suite at d7bb36b2 | 2025 tests: 2024 pass, 0 fail, 1 skipped |
| `surface_guard.py diff` from 2a781c97 (also `origin/item/P-005`) to d7bb36b2 | OK, 2 commits |
| `v3_checks.py scope --base 2a781c97` | OK, every commit inside S-020's areas |
| Locked checks through S-024's runner (S-018, S-020, S-023, S-024), at base and head | 533 tests each: base 356 pass, 97 fail; head 360 pass, 93 fail; 80 skipped in both |
| `s025-page.test.mjs` alone, at base and head | 10 of 10 pass in both, no change in messages |

I did not run S-025's other files, so its `reads` checks were not compared.

**Locked checks, by test name and message:**
- **No test went from pass to fail.**
- **Four went from fail to pass:**
  - AC54, nothing waits
  - AC54, while something waits
  - AC16, a failed read
  - J7 stopped, with something waiting
- **AC12 and AC53 stay red but lost all their "#/t/needs … not drawn" lines.**
  - AC12 now shows for Needs you the same "What it holds up: not recorded" fault that home already had at base.
  - AC53's remaining lines are about the Words sheet and handover entries.
- **The other 91 failures are the same at base.** The only differences are in two J5 stack traces.

## Findings

**1. One waiting list and one count: holds.**
- `needsNode` (src/lib/tl-home.js) draws from home's own model. It uses the shared `priorityNode`, `m.count` and the same `badgeOf`. There is no second list or count.
- AC18, AC20 and J4 are met for this screen.
- The locked AC18/AC58 check that compares home, Needs you, pills and badge is still red at both commits, because the adapter's `waiting-list` kind gives no `views`. So that locked check does not yet prove the agreement. The Builder's own test does, row for row.

**2. Needs you says nothing false in any state I tried.**
- I tried: unread, unread with a row already known, unfinished, finishing late, stale by 3 hours, can't read, can't read plus unread, every project failing with kept rows, and never read.
- "Nothing waits on you." appears only when every project is read and the list is empty.
- When stale, it shows "Late" and the age of the read, as home does.

**3. Non-blocking: the portfolio's sessions sheet states things the desk never read.**
- **Where:** src/lib/tl-page.js:361 marks every part of a no-list page as read. `sessionsNode` (from :944) has no `noList` case.
- **Reproduce:** open `#/t/p/<portfolio>/s/sessions/<any id>`. `deskWorld` gives no `hasSheet`, so any id opens.
- **What it says:** "None at work here now", "No AI session has worked here in the records read", "No run is queued, in progress or waiting on GitHub" and "No session here has ended with work open on record."
- **Why it is wrong:** the page behind it says the desk reads no runs or session lines for the portfolio. The portfolio's main line does carry commits with session trailers, for example 651abfe.
- **Before this change** it said "Checking portfolio…".
- **Why it doesn't block:** no control on the page leads there, since At work now is not a link when no session is known.
- **Suggested fix:** use the At work row's sentence in this sheet, and add a test.

**4. Non-blocking: "isn't counted" reads oddly on the page.**
- With a portfolio card waiting, the page says "1 thing waits on you" directly above "The portfolio isn't counted: the desk keeps no list of its events."
- On the bell, "counted" means counted as new. On the page it can read as if the waiting count is wrong.
- The brief asked for these exact words, so this is a question of wording, not a Builder fault.

**5. Non-blocking: the portfolio's Ahead card now makes a promise the desk can't keep.**
- It now says "Once its plan is on record, Ahead shows the rest…", but the page is built to keep no list.
- The About sheet's "Its phases" line promises the same.
- Both use the existing no-plan wording.

**6. The portfolio page's other states are honest.**
- Can't read, can't show and home still reading each keep their own words.
- "Checking portfolio…" now appears only while home really is reading it.
- No phase, map or "Nothing newer" is claimed.

**7. Non-blocking: two of the four newly green locked checks do not prove the screen is drawn.**
- **Cause:** tests/desk/S-018/view.mjs now fills `waiting` for Needs you from home's model, not from what was drawn. It already did this for home.
- **Proof:** I removed the Needs you drawing from the adapter. "AC54: while something waits" and "AC16: a failed read" still passed. "AC54: nothing waits" and J7 failed, as they should.
- **With only the rows removed,** J7 alone failed.
- **Is anything passing falsely today?** No. The desk does draw the rows, and tests/desk/s020-needs.test.mjs holds that.
- **Suggested fix:** take `waiting` from the drawn rows. The change to tests/desk/S-018/reads.mjs only passes the new screen in.

**8. The new tests fail when each fix is reverted.** All 10 pass unmodified.

| Change undone or broken | New tests that fail |
|---|---|
| Portfolio page code | 2 |
| Portfolio wiring in `timeline.js` only | 1 |
| Name clipping in the CSS | 1 |
| Needs you wiring in `timeline.js` | 2 |
| Row order reversed | 3 |
| "Nothing waits" shown while a project is unread | 2 |
| The can't-read block dropped | 1 |

**9. The long name (B3): holds in code.** The rule clips with an ellipsis, and the accessible name stays whole. The test reads the CSS text and measures no layout, so the drawn result is the Design reviewer's to confirm.

**10. AC10, AC48 and AC57: hold for this screen.** A row opens the same sheet as on home, going back returns to `#/t/needs`, and a reload restores the scroll. Rows are home's own markup, including "Can't be undone".

## Reviewer checklist
The §12 checklist is not in Service-Desk. I read it from the operating model copy at /tmp/claude-0/s/833008158648/scratchpad/t72/docs/archive/OPERATING_MODEL_v2.5.1.md.
1. **Mechanism:** the desk does the thing itself, with no special-casing for tests.
2. **Test changes:** two new files strengthen the suite. The adapter change is neutral, with the weakness in finding 7. No locked file was touched.
3. **Likeliest production failures:**
   - A false "nothing waits": covered.
   - A second count drifting from the first: covered.
   - The portfolio stating unread things: covered on the page, not in the sessions sheet (finding 3).
4. **New dependencies, permissions or network calls:** none.
5. **Rulings:** L-0094 and the owner's "Build it now (Recommended)" are followed. The Answered list and the rest of M8 are neither drawn nor hinted at.
6. **Redesign evidence:** does not apply.
7. **Surface:** clean.

There is no pull request body yet, so I did not judge its opening paragraph.

## Open questions
1. S-020:409 says the portfolio is read "as any other connected project, its events … included", but the desk keeps no list for it. L-0094 settles only what the bell says. Should the page's exception get its own ledger entry before M7's acceptance? This is about the plan's meaning, not a build choice.
2. Should finding 3 be fixed on this branch before it joins? It is a small change, and it is the same kind of fault B2 was raised for.

