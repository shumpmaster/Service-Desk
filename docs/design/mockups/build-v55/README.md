# Mockup v55: the bell and More

`../timeline-v55-craft.html`: v54 with the bell opening what happened since you last looked, its dot meaning "new since you looked", and More opening a sheet of notifications, usage, the words and the mockup's previews. With them, the faults the options page found: home's new count read from the bell, the operating model's home row naming its latest event, and the glossary sheet in the card map's words (round 9, answer 20; library: BellSheet and MoreSheet, new; the v55 notes on TopCapsule, TopButton, RoundButton, PopoverMenu, NeedsTab, HomeHeader, DeskHome, ProjectLine and Glossary, and the contrast fixes on SessionName, HandoverFlag, AtWork and the other cards measured below 4.5:1).

The owner (decisions/questions/P-005-design-round-9.md), answer 20, to the options page docs/design/mockups/options-r9-bell/ (recommended there: A for the bell, A for More): “Go with all of your recommendations”. Option B of each (the band at the top of home; More as a page with Back) is not built.

## How it is built
`python3 v55.py ../timeline-v54-craft.html ../timeline-v55-craft.html`. A layer only: `source/bell.css` goes before v54's last `</style>`, `source/bell.js` before its last `})();</script>`, and there are two `rep()` changes, each asserted to match once: the title "Desk Timeline v55" and the footer "Mockup, version 55 (v54 with …; then version 54: …". The script also asserts that the functions and names the layer wraps or reads are there as v54 has them (`pwGloss`, `PWGL` and the glossary entries it rewrites, `PWDOT`, `closeLayers`, `knClose`, `r8Centre`, `seGo`, `npSet`, `NP_STATES`, `render`, `UI.bellOn`, …). It also checks the hooks the layer relies on: the bell's and More's `data-jump-needs` and `data-menu`, home's project line (`.fh-pline`), v54's session items (`data-se`), the events' numbers (`dataset.pwn` on `.no4`), home's rows (`data-sgp`) and the quiet list's strip.

`source/bell.js` is option A of both from `../options-r9-bell/source/bl.js`, as drawn and checked there. Option B, the "now" phones and the phone's hash are left out. `source/bell.css` likewise comes from `bl.css`. Elements are found by data attributes, not by their words: `data-bl` on the sheets (`bell`, `more`), `data-blgo` on an entry, `data-blseen`, `data-blneeds`, `data-blsw` on the switch, `data-blask`, `data-blsec` on a section, `data-blwords`, and `data-blfeed` and `data-blst` for Mockup only. The operating model's row gets `data-v55ho` on its new strip dot. `window.__bl` exposes the entries for the checks.

## What changes
- **The bell** opens a sheet, "Since you last looked". It says since when (13 Nov, 11:00 pm, marked EXAMPLE: no record keeps when you last looked, records request item 8) to the mockup's clock (11:25 am). The 8 entries are grouped by project, oldest first: The timeline 7 and the operating model 1. Each entry is two lines: plain words cut at two lines with a fade, then the time and codes in grey. A tap closes the sheet, opens the project and lands on the event, outlined in blue. The sheet also has one line pointing to Needs you, one line for the three projects with nothing new, alerts sent "not recorded yet", and **Mark as seen**. Afterwards the sheet says "Nothing new". From a project's page the sheet opens over the page (in v54 the bell went home).
- **The bell's dot** means "new since you looked". Its label says the same with the count: "New since you last looked: 8", then "Nothing new since you last looked". In v54 the label said "Needs you: 2" while home said 3. The Needs-you badge alone means "waiting on you".
- **Home's "9 new since you looked"** (v40's fixed example) now reads the bell's own count for that project: **7** for The timeline. Mark as seen turns it to "nothing new", and it stays so after visiting a project and coming back.
- **More** opens a sheet in four parts:
  - **Notifications**: one switch, off. A tap draws the iPhone's own ask as an EXAMPLE step. Allow turns it on; Don't Allow leaves it off and says where to change it. Under the switch is what sends an alert, from the rulings.
  - **Usage**: helpers' tokens where their lines record them (The timeline 4.1 million, Model-Lab 29.0 million). Everything else says "Not recorded yet": each session's own tokens and context, Actions minutes and spend.
  - **Words**: opens the glossary sheet.
  - **Mockup only**: v54's feed preview and four states, moved here unchanged and ticked when in use.
- **The operating model's home row** says "6:05 am · A session handed over (part 11): the spec-number fix released as 3.7.3, two lessons written". Its strip has a dot for the handover between PR #59 and now, placed by time. In v54 the row said "13 Nov, 10:56 pm" and the release.
- **The glossary sheet** uses the card map's words (answer 13; docs/design/cards/README.md, Glossary):
  - "The reviewer: Checks the spec, in a spec review. Three failed spec reviews stop the work." (v54: "Plan reviewer: Checks the plan")
  - Spec writer writes the spec.
  - Spec is the checkable statement of what done means for part of the plan.
  - "Spec review, round".
  - The stop card comes after three failed spec reviews.
  - Freeze locks the spec.
  - S-011 is a spec's id.
  - A new word: "New since you looked" (the bell's dot).

  The dotted words that opened "Plan review, round" now open "Spec review, round".
- **The quiet list's strips** (home's "Nothing waits on you in …" row, opened) label their dates in the rows' own grey; v45's lighter grey measured 3.0:1 in light, found when this layer's check first opened the list.
- **Counts unchanged**: home 3, the badge 3, Needs you 3, the timeline's pill 2.

## Where each fact comes from
As on the options page (`../options-r9-bell/README.md`, "Where each fact comes from"). The entries are v54's own events and session items between the last look and the clock. The operating model's latest event is v54's item `ho:p11` (handover part 11, docs/handoff/2026-11-14-chief-of-staff-p005-11.md). **Examples**: the last-look time and the phone's permission ask. **Not recorded**: when you last looked (item 8), alerts sent (item 33), sessions' own tokens and context (item 9), Actions minutes, and spend (item 34).

## Checks and screenshots
The results are in the hand-off report. Scripts and output are in the session's scratchpad `v55/`: `check.js` (from options-r9-bell's), `old/v54_check.js` and `old/v53_check.js` (v54's and v53's own, rerun on v55), `libcontrast2.js` (every library card's words, light and dark, read from the rendered pixels) and `shots.js`.
