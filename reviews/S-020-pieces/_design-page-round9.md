Verdict: PASS
Outcome: The fix changes only the time that the project page's "Can't read" block and Now row show. A first open with no read of the commit list now says "Can't read" with no time and holds still, the held time moves only when a read adds something to the list, and the desk-read failure path renders exactly as it did before.

**What I ran** (the repository was not changed: `git status` is empty, and only my own scratch folder was written to)
- I diffed c6462c87..7abe5e29 and f8260c51..7abe5e29. The changes in src/public are words and time logic only: src/public/lib/tl-page.js:531-532 and :719-721, src/public/timeline.js:412-414, src/public/lib/scheduler.js:697-706, :1864-1872, :2582-2583 and :2622-2624. No CSS or token changed. The src/lib copies match their src/public mirrors (`cmp`).
- A minute-by-minute run of the real scheduler with a fake clock and a fake desk function, drawing the page through its own shell each minute. I ran it at the head (7abe5e29), at the commit just before the fix (f8260c51) and at c6462c87, using copies made with `git archive` in my scratch folder (since removed). The three scenes:
  - **first**: the branches read fails from minute 0, with no kept read.
  - **held**: the branches read fails from minute 5, a push at minute 8 brings a 12:07 pm commit in through a compare, and the branches read keeps failing after that.
  - **deskfail**: the desk's own read fails from minute 5.
  - I ran the same scenes on the v2.5 project too.
- Playwright and Chromium screenshots at 360×740 and 414×896, light and dark, full page, with rendered text, computed styles, a contrast ratio for every text node, and a check for sideways overflow.
- `node --test` on tests/desk/s025-cant-read-first-open, s025-cant-read-since and s025-branch-rounds: 5 of 5 pass.

**What the runs show**
- **first** (B1). Before the fix, the block read "Can't read since 12:02 pm", then 12:03, 12:04 and so on to 12:11, one minute later each time. At the head, every minute from 2 to 11 reads "Can't read", then "So nothing from Service-Desk shows, even something that waits on you. What waits on you there: Unknown while the desk can't read it." The second line has no "after <time>". There is no Now row: on a first open the list ends with "Checking for anything newer…" instead, under S-025 AC6, as before the fix. So no time shows anywhere.
- **held** (Q2). Before the fix, minutes 8 to 15 said "after 12:04 pm shows" while the 12:07 pm commit "Push the fix for the held time" was drawn, so the sentence was false. At the head:
  - minute 7: "Can't read since 12:04 pm", Now 12:04 pm;
  - minutes 8 to 15: "Can't read since 12:08 pm" and "after 12:08 pm shows", with Now 12:08 pm and the 12:07 pm commit drawn;
  - the time stays at 12:08 pm through minute 15.
- **Trying to break Q2.** I ran the same scene with the compare failing (502). The time stays at 12:04 pm and nothing new is drawn. The page falls back to "Checking for anything newer…", the same at f8260c51, so the fix did not cause it.
- **deskfail.** The page's HTML is byte-identical at f8260c51 and at the head for minutes 5, 7, 8 and 11: "Can't read since 12:04 pm", Now 12:04 pm.
- The v2.5 project gives the same sequences in all three scenes.

**Checklist items** (part A; part B does not apply, because mockup v2 does not draw this state)
- **4, Quiet is honest: pass.** No scene shows "Quiet". The first-open block says "Can't read", and with no read there is no true time to give. This is the B1 call under L-0093 and S-025 AC3 and AC11.
- **5, No made-up figures: pass.** With no read, no time shows. In the held scene, the time is a read that the drawn list actually holds.
- **19, Plain words first: pass.** "Can't read" and "So nothing from Service-Desk shows, even something that waits on you." are plain and true.
- **10 and 25, contrast and dark: pass**, with 0 of all text nodes under 4.5:1 in all 24 head captures and 12 v2.5 captures:

  | Text | Light | Dark |
  |---|---|---|
  | Block head (16 px, 600) | 14.94:1 | 13.74:1 |
  | Second line (14 px, 400) | 4.60:1 | 5.35:1 |
  | "Now · 12:08 pm" | 6.18:1 | 9.61:1 |
  | "Checking for anything newer…" | 4.84:1 | 7.33:1 |

- **Tokens only: pass.** The diff adds no colour, size or class.
- **6 and 12, every project and width: pass.** Sideways overflow is 0 in every capture, there are no page errors, and Service-Desk (v3) and v2.5 both render. md-extremes was not rendered: the change only removes words from an existing block and adds no layout.
- **11, tap targets: unchanged.** "Try again" is 100×44 and "Open on GitHub" is 147×44.
- **20, times: pass.** All times show in Chicago time (18:08Z shows as 12:08 pm).

**Findings**
- None blocking.
- Non-blocking, already there before this change (a follow-up to file): the page's text renders in the `-apple-system` stack, and no IBM Plex face loads on html.tl-page. Item 23 applies only to fonts a change sets, and this change sets none.

**Open questions**
- Not a finding, possibly a wording question for the owner: on a first open, the "Can't read" block sits directly above a spinning "Checking for anything newer…". Both are true, since the reads are retried every minute. The pairing comes from S-025 AC6 and is unchanged by this round.

**Evidence** (all outside the repository)
- Screenshots: /tmp/claude-0/s/370755368728/scratchpad/dr-page/r9/shots/{first-m05,first-m09,held-m07,held-m08,held-m12,deskfail-m08}-{360,414}-{light,dark}.png
- Style and text report: /tmp/claude-0/s/370755368728/scratchpad/dr-page/r9/shots/report-first-m05.json
- v2.5 project: /tmp/claude-0/s/370755368728/scratchpad/dr-page/r9/v25-shots/
- HTML and results for each minute: /tmp/claude-0/s/370755368728/scratchpad/dr-page/r9/{head-html,prev-html,base-html,nocmp,nocmp-prev}/ (each has a gen.json)
- Scripts: /tmp/claude-0/s/370755368728/scratchpad/dr-page/tools/gen3.mjs and gen4.mjs (the compare-failure variant)

Nothing from memory was used.
