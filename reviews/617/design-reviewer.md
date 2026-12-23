Verdict: PASS
Outcome: The list row or waiting card being read no longer flies away when a commit lands, and the grey ends within seconds; but the page still jumps for an owner reading Ahead, so the pull request must not say it never moves.

Judged: fb5163c8 beside main 15c9e231, in Chromium at 360, 390 and 414 px, light and dark, on sample projects. Desk seconds; most movement runs were at 10 times speed. Load was 1.1 to 4.8.

**Blocking:** none. Every fault below is on main too, so none counts against this change.

**What I saw (S-027 AC2 and AC3; pack items 4, 10, 12, 15, 24, 25)**

| Check | Branch | Main |
|---|---|---|
| Commit lands while reading mid-list | Row stays at the same pixel, all 20 rows stay | All rows go; the row ends about 1,750 px away |
| Six commits in a row, 360 px | Row and map height never change | not run |
| Map card's height | 172 px throughout | 172, 162, 172 |
| Owner scrolls during the check | Page follows the owner, no pull back | not run |
| Back, forward and reload to a kept place | Exact, on home and the project page; an owner who moves first is left alone | not run |
| A row's sheet open | Stays | Closes and comes back |
| New phone with a ready-made list, normal speed: grey gone after | Model-Lab 2.5 s, Personal-Org-Operating-Model 2.6 s, Service-Desk 4.1 s | Model-Lab 3.3 s |
| Stop record refused or never answered (Model-Lab) | Stays grey: "Can't check whether this list was withdrawn, so it stays grey" | not run |

- **Your 8 and 17 seconds:** not confirmed. My samples are small, and main's one-minute wait did not show in them.
- **Told truly:** yes. While grey it says "Checking Service-Desk…" and "Checking for anything newer…", and Now keeps the older time.
- **The pulse:** each grey lasted 2.4 to 2.9 s. It is not too often to read by: the words stay readable and the row stays put. It came only on a phone that had read its own list in that opening. On a phone with a confirmed ready-made list, new commits brought no grey at all.
- **Contrast while grey:** the lowest was 4.67:1 light and 4.86:1 dark, over 149 texts in each.
- **Reduced motion:** nothing moves.
- **Portfolio:** its page draws as it should.

**Your two questions**

- **Point 3, "over half an hour":** withdrawn. It showed only during the first full reading and never at a later commit, on either side. What I saw on main earlier was most likely a first reading still under way.
- **Point 1, the blank map:** it does not block. Main blanks it too, and the height now holds. Putting it in the L-0167 plan is fine. Please include the phase pill, which flips from "Build" to "Checking" and back at each commit.

**Follow-ups, not blocking**

- **F1, Ahead vanishes at each commit (item 15; S-027 AC2). The most important one.**
  - While the page checks, the plan under Now is taken away. An owner reading the Launch gate is thrown about 700 px up to Now and not brought back.
  - Main does the same.
  - *Steps:* open Service-Desk with no ready-made list, wait until it is whole, scroll to the Launch gate, then push a commit.
- **F2, a half-typed wish disappears (item 15).** With "Ask for something to become a milestone" open, the sheet closes during the check. It returns with the words, but the keyboard's focus is lost, so typing stops. Main does the same.
- **F3, a small jump at the very top.** The row moves 25 px and the buttons 50 px, then back, because the "Checking" line comes in above. Main does the same.
- **F4, focus on a list row is lost** when the new list replaces the old one. During the check it now stays, which is better than main.

I would mend F1 and F2 before the taller map, not with it: they interrupt reading and typing, and the map only looks empty. Keeping the last plan greyed, as the list now is, may cover both.

**Please change in the pull request's text:** say that the *list and waiting cards* hold still, and name Ahead and its sheet as still to come. I judged your message's wording and have not opened the draft.

**Not checked:** an iPhone or Safari, a real finger's glide, real GitHub, the real projects' size, a real screen reader, a selected milestone's chip, main rewritten, and the test suites.

**Open questions:** none for the owner.

My browser is closed and the repository is unchanged. My copy, 261 MB, is still in /tmp/claude-0/s/833008158648/scratchpad/dr27. A safety check stopped an earlier command of mine as a possible removal, though it deleted nothing, so I have left the deleting to you.
