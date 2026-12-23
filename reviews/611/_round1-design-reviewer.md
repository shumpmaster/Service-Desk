Verdict: PASS
Outcome: The trial page is readable, fits one phone screen at normal text size and shows nothing from the records, and the desk draws the same as on main; five wording and layout points are worth fixing but do not block.

Nothing failed that should stop this. The owner will see one plain page that times today's count, then six file downloads, and asks for a screenshot. The likeliest trouble is the phone locking itself during the run, because the page does not warn about that beforehand. If it happens, the page asks for a screenshot and for another run at the same time. Nothing here is irreversible. The desk itself does not change for the owner.

## Findings

**Blocking:** none.

**Non-blocking, most useful first** (lines are in src/public/ready-trial.js at 6b48cc5a; "item" is the design pack's checklist)

1. **The phone may lock before the run ends (item 19, plain words).**
   - Line 21 says only "Running. Keep this page open." The Builder's own picture shows a 31-second run, and a failed count alone waits 3 minutes (line 11). An iPhone set to lock after 30 seconds would spoil the run.
   - Suggested: "Running. This can take a few minutes. Keep this page open and don't let the phone lock."
   - If the words stay, the owner's instructions should say this.
2. **Two instructions disagree after the page was left (item 19).**
   - It then reads "Done. Please take a screenshot of this page." (line 145) directly above "The page was left or the phone locked while it ran. Please run it again." (line 45).
   - The second should replace the first. It should also say to use a new private tab, since a plain reload may find the desk's code already on the phone. The page does report that in its small print.
3. **Signed out takes 3 minutes to show (item 19).**
   - With both a sign-in redirect and a 403, the page says "Counting…" for 3 minutes, then "Not finished in 3 minutes." and "portfolio not read." Only the table says "Signed out".
   - The same 3-minute wait happens when the desk's server fails. The words are true, but the count line gives no cause and does not name the three projects still unread.
   - This should be rare, because the sign-in normally guards the page itself.
4. **Larger text does not fit one screenshot.** It stays readable with nothing cut off, but the page is taller than the screen (figures below). At 200% it also scrolls sideways: 241 px of content in a 195 px view.
   - If every file fails its match, the page is 785 px tall on a 740 px screen at normal size.
   - At 360 px, some rows wrap when failure words appear: "2 / KB", "Yes, 0.0 / s". A no-wrap rule on the figures (ready-trial.css:15) would help.
5. **Some short refusals are not plain (item 19).** "No SHA-256", "Key refused" and "GitHub's limit" (line 14) mean little to the owner. They work for whoever reads the screenshot.

**Two desk rules this page does not follow, which I did not count against a trial page**
- Item 23: it uses the phone's own font, not IBM Plex (ready-trial.css:6).
- Item 20: its times follow the phone's time zone, with none named, rather than America/Chicago (the `time` helper).
- I read both rulings as being about the desk's own screens. This page is linked from nowhere and is due to be removed. If it stays past the trial, both apply.

## What I looked at

I used the installed Chromium with Playwright. The desk's real server code ran over a made-up GitHub with small made-up records.

**Each state, from its drawn text (all at 360 or 390 px)**

| State | What the page says | True? |
|---|---|---|
| Waiting | "Running. Keep this page open.", "Counting…", then "Asking…" | Yes |
| Done | Times, sizes, "Yes" | Yes |
| One list or all lists missing | "None made yet", then "Not asked" | Yes |
| File not put up by the job | "Not the job's file" | Yes |
| No fingerprint | "No SHA-256" | Yes |
| GitHub's limit, key refused, GitHub down | "GitHub's limit", "Key refused", "GitHub failed" | Yes |
| Address missing | "Failed (404)" | Yes |
| Damaged file | "No: its bytes are not the ones GitHub recorded" | Yes |
| Desk's code not loading | "The desk's code did not load, so nothing was counted." | Yes |
| Connection lost | "Connection lost", "Not asked" | Yes |
| Not signed in | See finding 3 | Yes, but late |
| Page left (simulated) | See finding 2 | Contradictory |

**Size (item 12).** I put real-length figures into the finished page. It fits with no sideways scroll and no cut text at 360×640, 375×553, 375×667, 390×664, 414×720 and 430×740, in light and dark.

| Larger text, on a 390×664 screen | Page height | Room |
|---|---|---|
| Page zoom 115% | fits | 577 px |
| Page zoom 130% | 706 px | 511 px |
| Page zoom 150% | 739 px | 443 px |
| Text only 130% | 877 px | 664 px |
| Text only 150% | 1040 px | 664 px |

**Contrast (items 10 and 25), calculated from the stylesheet.** The lowest is 5.18:1 in light, for the small grey print. In dark it is 6.77:1, against the lightest of three dark backgrounds I assumed. Both pass 4.5:1.

**Colour alone (item 13).** Every green or red entry also has words.

**Nothing from the records.** The page shows project names, times, sizes and fixed words. It does not show the count itself. In the runs I logged, it left nothing in local storage, session storage, databases, caches or service workers.

**The desk's own pages**
- I compared main (6ccaf353) with this pull request on 56 screen views: Home, the Needs you list, the bell, the words page, project pages, and gate and pull request sheets, at 360 and 414 px, light and dark.
- In the controlled run, the page's markup and text matched on 54 of 56. The other two differed only in "checked 15 s ago" against "checked 21 s ago".
- Main against itself gave the same kind of noise: 2 text differences and 9 picture differences, against 11 picture differences for this pull request. I did not examine those picture differences one by one.
- In the first comparison run, neither version had page errors or sideways scroll, and the desk never requested the new ready.js or the trial page.
- **eventbase.js:** the old and new header readers agreed on all 22,090 reads, over 4,410 Markdown files in the three projects plus edge cases.
- **recordevents.js:** by reading, the added code runs only when a caller passes a `turns` list, and no page code does.

## What I could not check

- A real iPhone or Safari: its text-size control, screen lock, private tab and screenshot. I used Chromium only.
- The real preview: its sign-in, a real release, GitHub's real redirect, and real times.
- States I did not trigger: a part taking over 90 seconds, one project unread while the others are read ("Ended, with a project not read, after…"), and the "works on the preview only" message on the live desk.
- The desk against the pack's three named test projects. My comparison used one small made-up repository for every project.
- A second repeat of the main-against-main control and of the comparison, which was cut off by a shutdown. The first round of each finished.

While I worked, the branch moved from 6b48cc5a to bc63d041. Nothing under src or tests/desk changed between them, so these results hold for both. I changed no file in the repository, and my scratch folder is deleted.

## Open questions

None for the owner.
