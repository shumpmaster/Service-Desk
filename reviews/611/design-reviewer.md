Verdict: PASS
Outcome: At 885c0f86 the trial page says plainly and truly what is happening in every state I could reach, fits one phone screen at normal text size, and shows nothing from the records; larger text is the one thing the changes made worse.

Nothing failed that should stop this. One thing got worse: with text enlarged by about 30% or more, the results table now runs off the right edge, so a screenshot could miss the "Matched" column. The owner should take the screenshot at Safari's normal text size. Otherwise the owner sees one page that warns them not to let the phone lock, says at once if they are signed out or if the desk's server is failing, and asks for a screenshot when it is done. Nothing here is irreversible, and I found no reason for the desk itself to look different.

This verdict covers commit 885c0f86. My first round looked at 6b48cc5a, and I say below what I carried over from it.

## Findings

**Blocking:** none.

**The first round's five points**

| Point | Now |
|---|---|
| 1. No warning about the phone locking | Fixed: "This can take a few minutes. Keep this page open and don't let the phone lock." |
| 2. Two instructions disagreed after the page was left | Fixed: one red message replaces the other line and asks for a new private tab |
| 3. Signed out took 3 minutes to show | Fixed: it showed in under a second, for both a sign-in redirect and a 403 |
| 4. Larger text and wrapped figures | Partly fixed: figures no longer split from their units, but see finding 1 |
| 5. Refusals not plain | Fixed: "Can't be checked", "GitHub says wait", "GitHub said no" |

**Non-blocking** ("item" is the design pack's checklist)

1. **Larger text now scrolls sideways, sooner than before.**
   - The fixed spaces in src/public/ready-trial.js (`secs`, `size` and "Yes, …") and the no-wrap rule at src/public/ready-trial.css:16 stop the table shrinking.
   - With my longest test figures the table needs a page about 331 px wide. On a 390 px phone it fits at 115% and overflows at 130%. In the first round it overflowed only at 200%.
   - Item 12 asks about 360 and 414 px at normal size, and both fit, so this does not fail it.
   - Simplest answer: tell the owner to use the normal text size. No code change is needed.
2. **If every file fails its match, the page is taller than one screen.** The content is 880 px tall on a 360×640 screen and 766 px on 390×664. The first round measured 785 px at 360 px wide, so the narrower last column made this rare case longer. It would need two screenshots.
3. **Some failure words still wrap at 360 px**, such as "None / made / yet" beside long figures. They stay readable and the page still fits.

**Two desk rules this page does not follow, carried over and not counted against a trial page**
- Item 23: it uses the phone's own font, not IBM Plex.
- Item 20: its times follow the phone's time zone, with none named, rather than America/Chicago.
- I read both rulings as being about the desk's own screens. If this page stays past the trial, both apply.

## What I looked at this round

I used the installed Chromium with Playwright on the checkout at 885c0f86. The desk's real server code ran over a made-up GitHub with small made-up records.

| State | What the page says |
|---|---|
| Running | The new warning, "Counting…", then "Asking…" |
| Done | "Done. Please take a screenshot of this page." with times, sizes and "Yes" |
| Page left (simulated) | "The page was left or the phone locked, so these times don't count. Please run it again in a new private tab." |
| Signed out at the start | "You're signed out. Please open the desk in a new private tab, sign in, then open this page there." It stops and names what is unread |
| Signed out during the lists | The same message; finished times stay, and the table says "Signed out" |
| Desk's server failing | "The desk's server is failing. Trying again. Still unread: …". It gives up after about 75 seconds and goes on to the lists |
| Server fails, then recovers | It carries on and gives the times; "Still unread: portfolio" was true, because the portfolio was not asked for again |
| GitHub failing for all projects, or for one | "The desk can't read from GitHub just now.", naming only what is unread |
| Portfolio alone unread | "It ended after …. Still unread: portfolio." |
| Connection lost | "Connection lost", then "Not asked" |
| A part over 90 seconds (clock moved on) | "Over 90 s" |
| Lists missing or refused | "None made yet", "Not the job's file", "Can't be checked", "GitHub says wait", "GitHub said no", "GitHub failed", "File store failed" |
| Damaged file | "No: its bytes are not the ones GitHub recorded" |
| Opened at another address | "This page works on the preview only." |

- **Light and dark:** I ran done, running, page left, signed out and server failing across both themes, though not every message in both. The colours are unchanged from the first round, where the lowest contrast was 5.18:1 in light and 6.77:1 in dark, against dark backgrounds I assumed. Both pass 4.5:1.
- **One screen:** with long figures put into the finished page, the content is 540 px tall. It fits at 360×640, 375×553, 390×664 and 430×740 in both themes, with no sideways scroll and no split figures. The tallest running or page-left state I measured was 578 px, at 360 px wide.
- **Colour alone:** every red or green entry also has words.
- **Nothing from the records:** the page shows only project names, times, sizes and fixed words. In the first round it left nothing stored on the device. I did not repeat that check; the changed code still uses the same in-memory stores.
- **Page errors:** none in any state.

**The changed line in src/public/lib/recordevents.js.** It adds one more condition inside code that runs only when a caller passes a `turns` list. I found no such caller in the page code, so it gives no reason to repeat the desk comparison. The page's copies of recordevents.js, ready.js and eventbase.js match the originals in src/lib.

**The desk's own pages, carried over from the first round.** I compared main (6ccaf353) with 6b48cc5a on 56 screen views, at 360 and 414 px, light and dark.
- Markup and text matched on 54. The other two differed only in "checked 15 s ago" against "checked 21 s ago".
- Main against itself showed the same kind of noise: 9 picture differences, against 11 for the pull request. I did not examine those one by one.
- The old and new header readers agreed on all 22,090 reads, and eventbase.js has not changed since.

## What I could not check

- A real iPhone or Safari: its text-size control, screen lock, private tab and screenshot.
- The real preview: its sign-in, a real release, GitHub's real redirect, and real times.
- Two messages I did not trigger: "The desk's server can't be reached." and "Not finished in 3 minutes."
- Two states I saw only in the first round: the desk's code not loading, and the ready-made address missing. Their words have not changed.
- The desk against the pack's three named test projects. The first round used one small made-up repository for every project.

I changed no file in the repository or the checkout, and my scratch folder is deleted.

## Open questions

None for the owner.
