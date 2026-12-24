Verdict: PASS
Outcome: When the phone ends the page's background work, the owner's rows stay on screen, greyed, and the page mends itself without a reload. Nothing jumped, blanked or took the focus in any case I tried, and no word I saw was untrue.

I judged e9f4f78a over ffea3a80 in Chromium at 393 px, one browser at a time, on the sample projects. I silenced the background work in three ways: as it was running, as it restarted, and every time. Nothing blocks.

**How long the owner waits (page time, small sample)**

| Case | Before (ffea3a80) | Now (e9f4f78a) |
|---|---|---|
| Silenced once, then restarts | not run | 25 s grey |
| Silenced every time, new commit, dark | Still grey when I stopped watching, about 3 minutes on | 85 s grey, then the new list |
| Silenced every time, first opening, no ready-made list | not run | Opens at 163 s, 85 s after its reading ended |
| Silenced every time, first opening, ready-made list | not run | Rows readable from the start; grey gone at 104 s |

**What the owner sees**
- **Words:** the page says "Checking Service-Desk…" and, at Now, "Checking for anything newer…". The ready-made list says "As of 11:42 am, checking for anything newer". The work is unfinished, so these are true. The line about reading every record goes when the reading ends, and the page never blamed the connection.
- **Meanwhile:** the rows and "Waits on you here" stay. The map is its grey stand-in and the phase pill says "Checking", as in any check today.
- **On arrival:** with the reader at Now or mid-list, the scroll and the row at the pointer stayed at the same pixel, and the page grew only below.

**What the owner can still do while it waits and as the list lands**

| Action | Result |
|---|---|
| Typing in the "become a milestone" sheet | Every letter kept, with caret and focus |
| Scrolling while grey | Works; not pulled back on landing |
| Keyboard focus on a row | Stays on that row |
| Project menu open (light) | Stays open, focus kept |
| Phase menu open (dark) | Stays open; changes in place from "Its phases show here once they are read." to the phases |

**VoiceOver, by reading the page's live regions only:** the page writes "10 waiting on you" again at each redraw, with the words unchanged. Nothing new is announced, and nothing says that the list has arrived or that the page is checking. That was so before this change.

**While the page builds the list itself:** with 900 made-up rows and the processor slowed four times, the longest freeze was 0.9 s, against 0.04 s when the background work does it. I did not reproduce the 9 s in your draft.

I also ran the change's own test file: 17 of 17 pass.

**Non-blocking**
- **N1 (item 3, waiting is real):** for up to about 85 s after the reading has ended, the page says only "Checking…". That is true, but it gives no sign that this check is slower than usual. A follow-up could add a few plain words once the first restart has failed, such as "This is taking longer than usual."
- **N2 (item 4, quiet is honest):** on a phone that ends this work every time, each new commit greys the page for a minute or more. Your draft says so. If the owner's phone does this often, it needs another look.
- **N3 (existing):** someone using VoiceOver is not told when a greyed list is ready. This is not from this change.

**Your draft for the owner** (read after judging)
- "That usually takes 80 to 120 seconds" covers only the case where the page has to build the list itself. When the restart works, it took 25 s here. I suggest: "If the restart works, about half a minute; if the page has to prepare the list itself, usually 80 to 120 seconds, at worst about 200."
- The rest matches what I saw, except the 9 s freeze, the 200 s worst case and the two-project case, which I did not test.

**Not checked**
- An iPhone, Safari or real VoiceOver. Whether iOS ends this work the way I imitated is unproven, and your draft says so.
- Service-Desk's real list size.
- The page joined with the three-file build. Your draft lists that check as still to do; it matters here because the joined page starts a joined copy of the background file.
- Widths other than 393 px. No styles or layout code changed.
- The Builder's pictures: I saw only their file names and used my own. I did not open the code review.

**Open questions:** none for the owner.

I changed nothing in the repository, and my browser runs have ended. My scratch folder is /tmp/claude-0/s/833008158648/scratchpad/drw and can be deleted.

