Verdict: PASS
Outcome: S-032 at 72e5caff does what the plan asks. The card for a record now says it is loading only when none of its text is here. The fault I failed is gone, and the last change neutralises nothing the build gained. **This covers the code, not the pull request's text or its times.** The builder's locked reruns were still going when I wrote this, and the PASS counts on them.

Reviewed: ce00903a..72e5caff first, then the whole build bc72bc91..72e5caff, against specs/S-032.md and L-0198 to L-0202.

## Findings
**None that blocks.** My round 6 fault (B1) is mended at src/lib/tl-page.js:683-689. The question is asked of the file being drawn, in the one place every way of opening passes, and only when no text is here. B2 and B3 concern the pull request's text, which I'll check when it comes.

**Small points, no mend asked:**
- **No connection, after three failures.** If the ready-made file of texts has failed three times and the phone then goes offline, the card keeps "can't read this file right now". Before, it said "hasn't loaded". Both are true, but the page's other lines name the connection.
- **One failed check is enough for "can't read".** If the project's own check fails, the card says so at once, even while the text is still on its way by the other route. The words say "right now", and they go with the next good check or when the text comes (src/public/timeline.js, `fileState`).

## What I tried to refute
| Claim | Result |
| --- | --- |
| It asks for nothing new | **Holds.** I ran the old and new asking code (readyset.js) side by side on 4,000 random histories: failures, waits, lost connection, hidden page, refused lists. All 32,315 requests were the same, at the same moments. |
| The same in the whole desk | **Holds.** Eight situations, three runs each on old and new. The ready-made files were asked for equally often every time. Calls to GitHub matched in six. In the other two, with GitHub refusing, the count varies from run to run on both versions, over much the same range. |
| One redraw at most for each third failure in a row | **Holds.** 3,361 runs of failures reached three, with 3,361 reports. A fourth or later failure reports nothing. |
| No tapped fold or place lost | **Holds by reading and desk tests.** It is the same redraw the desk already makes when a slow line recovers, and it changes no list. s032-taps passes. I had no browser, so I didn't see it on a page. |
| The grey savings aren't undone | **Holds by reading and desk tests.** The files with the savings are unchanged or changed only at the card. In my trials the same list was kept through the failures, not made again. s032-plans passes. I have not timed it. |
| No record with its text here says "still loading" | **Holds.** None did in any of the eight situations. On ce00903a up to 13 did. |
| "Still loading" for ever | **Gone in the cases I raised.** With the texts' file failing, or GitHub refusing everything, the card had turned to "can't read" by the first look after the third failure, within about half a minute. When the file came, the text showed. |

## What I ran, on 72e5caff
- **82 desk test files** (S-018, S-020, S-025, S-027, S-029 to S-033): 933 passes, 0 fails, 3 skipped. The three are s027-ready-list's, which need files I didn't supply this time. They passed on c556b875, and nothing that makes the list has changed since.
- **Join check:** PASS (app.js b7e785656251, early.js d070e8a630da, index.html d9148437af36, tl-build.js b8e2f0783c5e).
- **Library copies:** the shared files are identical.
- **Ownership check:** OK for this commit. The builder's earlier commits were checked in earlier rounds.
- **.github and index.html:** untouched over the whole build.
- **The new tests are to the point.** They open the card six ways and check each state's words, with the head and with the whole list, and that the loading line goes in the drawing that brings the text.

## The whole build
My PASS on the code at c556b875 still stands for everything not changed since. That covers the 90 seconds, the weekly check, the tapped fold and the kept rows. Those runs, some of them in a browser, are in my fifth review and I didn't repeat them.

## This PASS counts on
**The builder's locked runs, on 72e5caff.** From its log, not run by me:
- **Done and green:** all eight S-032 files, once each: head 19, year 2, weekly 5, front 14, land 7, wrong 12, ninety 5, older 2. `s032-front`, which was red on ce00903a, is among them.
- **Still going, or not begun:** s032-land ten times, s032-rerun, and the 33 S-027, S-030 and S-031 files.

A red in any of these reopens this verdict.

## Not checked
- Anything in a browser on this commit, how it looks, and anything on an iPhone. The looks are the design reviewer's.
- All times and sizes, AC1's and AC2's, on this code, including Service-Desk's 20 seconds on normal.
- The pull request's text as it now stands.

## Open question
- For the owner, as before: is Model-Lab's miss set aside for this build (L-0201)? By AC1 it is a stop until answered.

I changed nothing tracked. My scratch copies are deleted and nothing of mine is running.

