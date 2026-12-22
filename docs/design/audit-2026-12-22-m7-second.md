Verdict: FAIL

# M7 audit, second merge

The timeline now does what M7 promised. It tells a project's story: your decisions are marked as yours and stand out, AI sessions start and hand over in the list, commits fold into the step they belong to, and the map turns to the plan when you scroll past Now. All six items that blocked acceptance in the last audit are met.

The FAIL is narrow. Two small places still break the frozen words: home's calm line, and a green light beside something the desk can't read. I had filed both under "can wait". That was too soft, because M7 is accepted against the frozen words. Both are small fixes, and neither needs to hold the merge.

**Outcome:** fix the two items below and nothing I found on the desk stands between the owner and accepting M7, apart from what they try on the phone.

## What stands in the way
1. **The calm line leaves out what the AI team is doing (AC54).** With nothing waiting, home should say "Nothing needs you", what the team is at work on, how many projects are quiet, and when the desk last read. The code always says "All 4 projects are quiet" (src/lib/tl-home.js:495-501). It would say so even while work is running.
2. **A green dot beside "unknown" (AC5: green means on track, passed or done).** When Model-Lab can't be read, its At work now row says "The pipeline: unknown while the desk can't read Model-Lab" beside a green dot (src/lib/tl-page.js:1269). It should be grey or empty.

## Last audit's items not met, one by one
| Item | Now | What I saw |
|---|---|---|
| AC51, AC49: sessions and handovers | **Met** | Service-Desk's list holds 60 with 552 rows open, Model-Lab's 47 with 400. The sessions sheets list 63 and 8. "The last: …" is filled in |
| AC3: whose decision, who wrote it | **Met** | "Your decision" on 34, 40 and 83 rows in the three projects, and "Decided for you" on 3. Every sheet that opened names who decided or did it, and who wrote the record |
| AC4: weights | **Met** | Turning points bold, reviews and branches plain, commits grey. Merges into other branches now take the middle weight |
| AC4, AC50: commits roll up | **Met** | Commits standing alone are 101 of 552 rows, 1 of 400 and 0 of 502; before, 490 of 621. The bell says 132 things, not 238 |
| AC5: round mark | **Met** | On the icon's corner; commits wear none, as the library says |
| AC52: map at Ahead | **Met** | Turns at the divider. Names are whole words: "Branch map…", "First methods…" |
| AC9: phase pill, slide | **Met** | The pill and the branch map both follow the phase in view. A project slides in and back |
| AC17: 44 px | **Met** | None under 44 on the eight screens I measured |
| AC8: waiting on a list row | **Met** | "Waiting for your decision", in amber |
| AC54: calm line | **Not met** | Item 1 above |
| AC5: dot when unreadable | **Not met** | Item 2 above |

Also fixed since then: the gates in the phase menu, and the bell's two dead taps. The bell now lists only what the project's list holds, and handover part 50 opens on its row.

## Where the pieces join
- **Rolled rows:** they stay grey and quiet under a bold merge. A merge of 344 commits opens 20 at a time, and the line does not move.
- **Coming back:** leaving a project deep in its list and returning lands on the same row, with the same rows open.
- **The map's height on a phone:** the top of the page takes about 280 to 430 of 740, depending on lanes. The owner ruled "Keep it growing" (P-005-map-height), so this is not a fault.
- **Handover cards:** a full card is about 700 high. Tapped from the bell at 360, its middle is centred, so its kind and the start of its title sit under the map card. It is the right row, marked, but it opens mid-card. Lining up its top would be the most useful small fix after the two above.
- **The slide over long lists:** it ran and ended cleanly with 512 rows open. On this busy machine the page took half a second or more to settle, with 20 rows as well as 512. Only the phone can say how it feels.

## Can wait
- Many rows in the operating model repeat the title above them (118 of 502), partly because a merge, its pull request and its spec are separate events. Some review titles still read "not recorded" (L-0121).
- When reads run late, the label and the banner give different times (5:01 and 5:09 in my run).
- The folded map's squares are all grey, not status colours (MapFold).
- The branch map draws no gate lines or captions. Where the rows in view are not on it, it shows only a line of dots.
- The session tag is on sheets, not on rows (SessionLink).
- The dangling "·" on waiting rows. At 1280, the tab bar sits far from the column and sheets run the full width.
- One capture showed the pill and map a phase behind at a heading. I could not repeat it in seven more tries.

Left as the coordinator reports the frozen words: "What it changed: not recorded" on rows, and Critic or reviewer as the records say.

## Screens
| Screen | Score |
|---|---|
| Home; its nothing-waiting state | Pass; **fails item 1** |
| Needs you, waiting sheets, Words | Pass |
| Service-Desk, Model-Lab, operating model pages | Pass |
| Portfolio | Pass; says it keeps no list (L-0122) |
| Map, fold, Ahead and its two sheets | Pass |
| Event sheets, sessions sheet | Pass |
| Bell | Pass; handover landing to improve |
| Checking, lost address, late | Pass |
| Can't read | **Fails item 2** |
| More | M8's, not scored |

## Not seen, so not claimed
- **No real example on record:** a session or run at work, a "Handover needed" flag, an outlook on a handover card, the "Stopped" banner (AC15) and "no longer kept" (AC7).
- **Not reached:** "Earlier this month" (AC11), and six event sheets whose sample ids my shallow copies or older list no longer hold. Model-Lab's "spec is drafted" is one of them.
- **Checks and deploys** are after M7 (L-0123), and the page says so.

## What I ran
- **Code:** 75e8f7f7, in my own copy. I did not write to m2, I ran no test suites on this tree, and the timeline's code files match their public copies.
- **Browser:** the main screens at 360, 414 and 1280, light and dark, on real records of the three projects and the portfolio. The failure states, taps, folds and slides were at 360 only.
- **Result:** no page errors, no sideways scroll on the pages measured, and no text below 4.5 to 1 that my tool could measure.
- **Made up:**
  - Pull request #9001, which is one of the "3 things wait on you".
  - The last-look time, set back to 19 December for the bell.
  - The can't-read and late states, from a GitHub I made fail.
  - The nothing-waits state, from my own copy with the waiting cards removed.
- **Shots:** /tmp/claude-0/s/833008158648/scratchpad/dr-m2-shots. The joined sheets a.png to f.png are the quickest look.
- Nothing came from memory, I did not read any Builder's return, and no browser of mine is left running.

**In one line for the owner:** fix the calm line and the green dot, then M7 is ready for your own try on the phone. Try three things there: opening a project from home, tapping a handover in the bell, and scrolling past Now.

