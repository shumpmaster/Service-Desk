Verdict: FAIL
Outcome: Two blocking faults on the project page. The plus sign falls out of the project pill at 360 wide, so an unfinished count reads as final. When the grey goes, the row a reader has scrolled to moves or leaves the screen.

Most of this change does what S-027 asks. The greyed list says what it is, every page opens at Now, and each jump I tried from a card lands on its step or says plainly that there is no row. Two things fail. On a 360-wide phone the project pill says "8" when the truth is "8 so far, maybe more". And if you scroll up to read while the list is still grey, your place is lost when the checked list arrives. I tested in Chromium on the project's sample data, at head d2d3d6e0, not on a real iPhone.

## Blocking findings

**B1. The plus sign drops out of the project pill, leaving a smaller number that looks final.** (AC6; checklist items 5, 12, 16)
- **Real page, Service-Desk at 360 px, light and dark:** the pill holds "6+" or "8+", but the "+" wraps to a second line below the 18 px disc. In dark it is a black mark on near-black. The eye reads "6" or "8", while the tab beside it says "7+" or "9+".
- **Other widths:** Service-Desk with one digit is fine at 375, 390, 393, 402 and 414.
- **The long name fails wider too:** I put "Personal-Org-Operating-Model" and "1+" into the same pill, and the "+" wrapped at 360, 390, 402 and 414. "12+" broke over three lines. With "Service-Desk", "12+" also wrapped at 360. These were swapped-in words that measure the style only; I did not get that project to show a plus on real sample data.
- **Cause:** `.tl-badge` can shrink inside the pill's flex row and may break before the "+" (src/public/timeline.css:232, 312, 328). The style is old, but the "+" is new here, so this change brings the fault.
- **Not affected:** the pill's screen-reader name is right ("8 things wait on you so far, may be more"). The tab, home sentence and headings also show the plus correctly.
- **Pictures:** 4-plus-sign-lost-at-360-dark.png, 5-plus-sign-lost-at-360-light.png

**B2. The row a reader has scrolled to does not stay put when the grey goes.** (AC2: "What is newer joins in one draw. The row at the pointer stays there, its folds open.")

I opened Service-Desk greyed, scrolled up 700 px with real wheel input, then let the rest arrive. This is how far the row at the pointer moved:

| Browser's own scroll anchoring | Newer pushes | Row's top, before and after |
|---|---|---|
| On (Chromium's default) | 0 | 445 to 441: stays |
| On | 3 | 445 to 227: moves up 218 px, under the map card |
| Off | 0 | 445 to 2864: gone from the screen |
| Off | 3 | 445 to 2650: gone from the screen |

- **With anchoring off,** the waiting cards arrive above the row in several steps and push it off the screen. The reader ends up looking at waiting cards.
- **Why the "off" rows matter:** as far as I know, Safari on iPhone lacks this anchoring. I could not check that here, as only Chromium is installed. The 218 px move happens even with it on.
- **Cause, from reading the code:** once the owner scrolls, the landing is dropped (src/public/timeline.js:1106-1112) and I found nothing afterwards that holds the row. The shown list stays at 20 rows, so three newer ones appear to push three older ones off the top.
- **What does hold:** a page left at Now, and a gate row jumped to while grey, both stay at the pointer.
- **On the wording:** AC10 lets a jumped row go "until the owner scrolls or taps". AC2 has no such exception, so I judged against AC2.
- **Test gap:** I found no S-027 test for a reader who scrolls while grey and is then joined by newer events. s027-keep.test.mjs:14 compares places before the list is confirmed.
- **Pictures:** 2-reading-a-greyed-row-before.png, 3-same-moment-after-the-grey-went.png (anchoring off)

## Non-blocking findings

- **N1. Two lines disagree when checking cannot finish** (item 3). With no stop record, or no connection, the top line says "Can't check whether this list was withdrawn, so it stays grey". The Now line still spins "Checking for anything newer…". With no connection, nothing is being checked.
- **N2. The no-row line for a deploy is hard to read** (item 19). It reads: Deploy, "deploy 77867d48f915ce51c310f8645c7bd20f08c5dfe3: waiting for your approval", has no row on the timeline, so this is Now. The 40-character code is the record's own title, now quoted mid-sentence over four or five lines.
- **N3. Home's project rows may not speak the plus** (AC6). Their badge can draw "N+" (src/public/lib/tl-home.js:471), but the spoken name never says "so far, may be more" (:469). This is from the code; I did not catch such a row on screen.
- **N4. "Filed here, and waiting on you: Question question:P-001-bb-red, Question question:P-001-aa-blue"** names both steps correctly, but only by code, not by what each asks (item 19).
- **N5. One jump I could not explain.** With the "Only what was merged" cut on, I changed the page's address by script to a hidden row. The page stayed at Now with the filter on. A real tap on "Show on timeline" worked with the "Research" cut on. Please check a typed or followed link with a cut on.
- **N6. Design library 73:** its round button, landing at Now and no-row line match the page. A search of its README and its TabBar and DeskHome pages found no mention of the plus sign. I also saw nothing there on the "As of" line, the filed-here line or the filter-off line.

## What I looked at

| Asked for | Result |
|---|---|
| Greyed list, three projects, 390 and 360, light and dark (Service-Desk also at 414) | "As of 11:42 am, checking for anything newer"; rows clearly grey |
| Portfolio | "Checking portfolio…", then "Nothing waits on you", or its two sample steps. It has no event list, and says so |
| Grey goes, page at Now | Now stays at the pointer. Both move down 23 px together as the map card fills in |
| Grey goes, reader scrolled | **Fails, B2** |
| Plus sign: home, Needs you, tab, headings | Correct at 390 and 360: "8 things need you so far. Still checking Service-Desk and Model-Lab." |
| Plus sign: pill | Correct at 390 for Service-Desk; **fails at 360, B1** |
| "Show on timeline", all 10 sample steps and 2 portfolio steps, 390 light; 4 repeated at 360 dark | 9 land on their own row. The deploy and both portfolio steps land at Now with the no-row line |
| Two questions filed in one commit | One row names both, the tapped one first |
| Filter taken off | "The map's filter is off now: it hid this row." on the right row, 390 light and 360 dark |
| Jump before any list exists | The step's own sheet opens |
| "Go to it" on the wait sheet | Present, 58 by 44 px. I did not tap it |
| Round button | Named "Go to now"; returned to Now from three places |
| No ready-made list after 30 s | "Reading every record, which can take over half an hour" (Service-Desk); "about 5 minutes" (Personal-Org-Operating-Model). Model-Lab not run |
| Slow after 15 s; no connection | Both say so in plain words |
| Contrast | No text measured below 4.5:1 (3:1 for large text), greyed text included. My tool looks at colours, so it did not catch the wrapped "+" in B1 |
| Touch sizes | Everything at least 44 by 44, except the "Stop card" explainer link in the sheet's heading (78 by 16). I did not compare it with main |
| Sideways scroll, unnamed controls | None found at 360, 390 or 414 |
| Reduced motion | No animation running on the greyed page |
| S-028 half there | None seen: no floating bar or panel, no coloured rows, home unchanged. A search of the timeline code agrees |

## What I could not check
- **Greyed icons:** the 3:1 rule for marks. I looked at them but did not measure them.
- **A withdrawn list, or a refused second part,** on screen. The project's tests cover these; I did not run any tests.
- **Only a real iPhone can show:**
  - how far the row moves in Safari (B2), under a real finger and with a flick still running
  - the glass and the greyed text in daylight
  - VoiceOver reading the new lines as they appear
  - larger text sizes, which could bring B1 to wider phones
  - the real wait on a phone network

## Open questions
None for the owner. Both blocking faults are measured against the frozen spec, and I found no conflict between rulings.

I changed nothing in the repository; its head is still d2d3d6e0 and the tree is clean. My scratch copy and scripts are deleted. Five pictures (1.5 MB) remain in /tmp/claude-0/s/833008158648/scratchpad/dr613:
- /tmp/claude-0/s/833008158648/scratchpad/dr613/1-greyed-list-at-now-390.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613/2-reading-a-greyed-row-before.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613/3-same-moment-after-the-grey-went.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613/4-plus-sign-lost-at-360-dark.png
- /tmp/claude-0/s/833008158648/scratchpad/dr613/5-plus-sign-lost-at-360-light.png
