Verdict: FAIL

**In plain English:** The new lines for checks and deploys are clear, and a failure is visible without opening anything. The list stays readable when many checks fail, and nothing jumps when the checks arrive. One thing must be fixed. While the checks haven't arrived yet, the page looks finished and says nothing about them, so a merge whose checks failed looks the same as a clean one. Today's desk always says something there. It is one sentence to add.

Findings are from 7d6d9c89 unless marked. I re-checked the must-fix on c88e2af4, and it is still there.

## Must fix

**1. Checks that aren't read yet are not mentioned anywhere on the page.**
- **What I saw:** I held back the small file's answer on Service-Desk at 440 px.
  - The grey went after about 3.5 s. The rows then stood in full colour with no tags and no line under the key. The key still shows its "Check" and "Deploy" icons.
  - With the answer 7 s late, that lasted until it came, at 10.7 s.
  - With no answer, it was still so after 20 s (c88e2af4: note `null`, 0 tags, page not grey).
  - Only a pull request's own sheet says "Its checks are not read yet."
- **Picture:** 6-checks-not-read-nothing-said.png.
- **Where:** `keyWords` in src/lib/tl-checks.js returns null in the state "waiting", and tests/desk/s036-tl-checks.test.mjs expects that null. In src/lib/smallask.js, `createSmallReader` sets no time limit on its request. From the code, a request that never ends keeps the page silent, and that project's file isn't asked for again in that opening.
- **Why it blocks:**
  - Checklist A5: an unknown is shown in words.
  - S-036 AC5: "With none held, the key's line says…" and "What can't be read says so."
  - Your brief: nothing unread may look passed or absent.
  - The change makes it worse. Main (8a94ebbd, src/lib/tl-sheets.js:170) always says "Checks and deploys are not shown yet."
- **What would settle it:** a line for that state, such as "Checks and deploys aren't read yet.", and an end to a request that hangs. I found no locked test in S-036 or S-030 that forbids such words. The exact words are the owner's.

## The line "The checks of N pull requests couldn't be read yet."

Keep the line, but change its words. I saw it at N = 20, with every pull request in the sample unread.
- **"Couldn't" and "yet" pull apart.** One says failure, the other says wait. I'd put to the owner: **"The checks of 20 pull requests aren't read yet. Their rows don't show it."**
- **It stands last in a long grey paragraph.** That paragraph opens "Shown: the last checks of each pull request", which isn't true at that moment. When N isn't 0, this line should come first.
- **The unread rows themselves carry no mark.** An unread "Checks failed" can't be told from a pull request with no checks. The words are honest; the place is weak. Not blocking, since the page does say it.

## Evidence by point

1. **The new steps: pass** (A1, A10–A14, A19, A25).
   - **Closed folds:** they read, for example, "3 checks of main failed · 1 deploy · 1 change: Build p71", and "Checks failed" on a pull request. All the table's words appeared on the right pull requests (51 to 61).
   - **Colour:** the tag is red. The row round it keeps its own colour. Opened, a failed step is red from edge to edge, in light and dark.
   - **Contrast in light:** red tag 4.7:1, grey tag 5.5:1.
   - **Many failures:** with a failure on nearly every merge, a fold is 46 to 66 px tall at 440, up to 86 at 390, and up to 106 at 320 with large text. No tag was cut off.
   - **Width:** nothing scrolled sideways at 320 (large text), 360, 390, 414 or 440 on Service-Desk. The other two projects were measured at 360, 414 and 440.
   - **Sheets:** close controls are 44 by 44.
2. **What isn't known: fails on point 1 above; the rest passes.**
   - A missing file (Service-Desk) and a damaged one (Model-Lab) both say "Checks and deploys couldn't be read."
   - An old file (operating model) says "as read at 17 Dec, 11:56 am".
   - With no ready-made list, the page says it is reading every record, then shows the checks.
   - An address whose run isn't in the file says "The desk hasn't read this check or deploy", with a link to GitHub.
   - When the phone went offline, the page stayed grey and said "Can't check for anything newer".
3. **Home and the bell: pass.**
   - **Home:** each strip says "Checking…", then is drawn greyed. The calm line reads "Last work recorded in Service-Desk, 9 hours ago. 3 projects are quiet."
   - **Bell:** a new red failure rang once, said "1 check of main failed", and landed on its merge's row. A grey one added in the same file wasn't counted.
   - **Portfolio:** its page has its step and its map.
4. **The grey: pass.**
   - One push greyed the page once, in Service-Desk and in Model-Lab.
   - The list and records were asked for packed, once each.
   - When the checks landed late, the rows on screen stayed at the same pixel, both at Now and while scrolled up.
5. **Glass, rows and cards: pass by eye,** light and dark. I made no side-by-side pictures against main.

**On c88e2af4:** I read the first two mends and ran their two test files, 11 of 11 green. By the code and its tests, an old "Checks passed" no longer returns on a closed pull request, and the page stays grey while more changed pull requests are on their way. I did not watch either in a browser.

## Not blocking

- **"Cancelled" on a pull request's fold** reads as if the pull request was cancelled. The plan fixes that word; "Checks cancelled" would be clearer. This is the owner's to change.
- **A pull request with no checks to count** has a sheet that says "Its checks are not read yet." From the code: they were read, and there were none.
- **Workflow names as titles** ("governance", "desk-build", "scrub-proof") tell the owner little. Plain words come before them, so A19 holds.
- **The time on an opened "Checks" line** is when it was read, while every other time in the list is when something happened. "As read at" would help.
- **In a pull request's sheet,** "as read at 11:56 am" sits in the red tag, as if the time were the failure.
- **The grey tag** has the same background as the fold it sits in, so it shows as an odd gap, not a tag.
- **A refused or cancelled deploy** shows only as "1 deploy" until opened. That follows the plan.

## Not checked

- Seconds and speed, as you asked.
- The real projects' lists and small files. Everything here is made-up samples.
- A real iPhone or Safari; this was Chromium.
- The `poom` and `md-extremes` fixtures the pack names; I used the three projects' samples from the locked checks.
- Reduced motion, "Refused" on screen, and the silent-session words ("No end recorded").
- The full locked suites.

## Open question for the owner

Which words should stand while checks aren't read, and which for N unread pull requests?

## Pictures

- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/1-merge-opened-light.png
- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/2-pull-requests-dark.png
- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/3-large-text-320.png
- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/4-bell-light.png
- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/5-home-light.png (I opened the quiet projects' fold for this one)
- /tmp/claude-0/s/833008158648/scratchpad/dr36-shots/6-checks-not-read-nothing-said.png

My worktree, browser and temporary folders are gone. I edited nothing in any repository.

