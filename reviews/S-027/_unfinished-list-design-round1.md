Verdict: FAIL
Outcome: The owner's own phone is mended and looks right at every moment. One rarer case blocks: a phone that was reading a list offline loses its rows and its place as soon as the connection returns. On main it keeps both.

I judged 7a7aa3f6 against main at 69906540, in Chromium on sample data, not on an iPhone. The machine was busy, so I compare what is shown and in what order, not the speed.

## Blocking

**B1. Coming back online wipes the list the owner is reading.** (Checklist item 15 and the pack's line 87: a refresh keeps the scroll. S-025 AC4: a kept list stays drawn, greyed, while the desk reads what changed.)

The phone held a whole list that had given up on some files; I made two fail. I opened it offline, scrolled up to a row, then let the connection come and go:

| Moment | This change | Main |
|---|---|---|
| Offline, reading | 20 rows, the row at the pointer | The same |
| Online | **0 rows**, page collapses to near its top | Same rows, same place |
| Offline again | 20 rows back, but not at the reader's row | Same rows, same place |
| Online again | **0 rows** | Same rows, same place |
| Set lands | 20 rows, neither at the reader's row nor at Now | Same rows, same place |

- **Your question, is that fair to the owner? No.** The desk showed that list a second earlier and calls it good enough to read offline. Nothing about it became less true when the connection returned.
- **On a weak connection the list can blink in and out,** until the set lands.
- **The place is lost for good.** In my first run Now ended at 337 px with the pointer near 510, so the page was at neither place AC5 names.
- **Cause:** `mayDraw` in src/public/lib/scheduler.js asks whether the phone is online at each drawing, so the answer flips with the signal.
- **What I would expect:** once such rows are on the screen they stay, greyed, until the set takes their place in one draw. The row at the pointer should hold, as in S-027 AC2.
- **How rare:** it needs a list with a file GitHub never gave, opened with no connection. The owner's half-read phone is a different case and never reaches this.

If the owner is waiting on the preview, this need not delay trying their phone there. It should be mended before the merge.

## What each phone shows

| Phone | Seen | Result |
|---|---|---|
| **Owner's half-read phone,** 393 light and 375 dark | "Checking Service-Desk…", no rows; then 20 greyed rows with "As of 20 Dec, 11:42 am, checking for anything newer"; then the grey goes and the map comes | Right |
| **Rows arriving** | One draw, with Now at the pointer. No undated row in any frame | Right |
| **Waiting cards arriving** | Nothing on the screen moves | Right |
| **Grey going** | Card height unchanged. Now moves down 13 px about a second later, still at the pointer; a new phone on main does the same | As before |
| **No set at all,** 375 dark | "Reading every record, which can take over half an hour", no half-read rows, then the whole list and map | Right |
| **New phone,** 393 light | Same steps, words and positions as main | No change |
| **Phone with a whole list,** 393 light | Same steps, words and positions as main; the set was not asked for again | No change |

"Exactly as before" for the last two rests on the words, rows, card height and positions I logged at each change. I did not compare the pictures pixel by pixel.

## Not blocking
- **N1. "Checking for anything newer…" after the grey has gone.** I saw it last until about 67 s, against 27 to 28 s for the grey. It reads as unfinished work beside a list that looks finished. On main too, so a follow-up.
- **N2. The wrong reason for a while after coming back online.** The page said "Can't check whether this list was withdrawn, so it stays grey" for over 20 s of desk time, though it was online and checking. My test was holding GitHub's answers for part of that, so please check it on a real return.
- **N3. The offline list is not greyed.** Commit c5a182ea's test says it is drawn greyed. On screen the rows are in full colour, with "Can't read" at Now. Main looks the same, so it is not new.

## What I could not check
- A real iPhone, and a real loss of signal: I cut the desk's own calls and told the page it was offline.
- Light at 375 and dark at 393, new and whole-list phones at 375, and the no-set case at 393.
- I did not run the project's tests.

## Open questions
None for the owner.

I changed nothing in the repository, and my scratch folder is deleted, pictures included.
