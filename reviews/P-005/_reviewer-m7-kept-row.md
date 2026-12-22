Verdict: PASS
Outcome: Reloading a project or going Back to it now returns the owner to the row they left, however much has arrived since, and a row too tall for the screen shows from its top.

This covers the code, 75e8f7f7..012aacf3. **L-0127 needs one correction before it is pushed**, given below.

## (1) The kept row, 193d7d8b
I ran my three cases again, left at row 289:

| Case | Now shows |
|---|---|
| 30 newer rows arrive | Row 289, where it stood |
| Row 289 rolled up, with or without 30 newer | The row that holds it |
| Row 289 gone, with or without 30 newer | 288, its neighbour in time |

- **S-025 AC5:** never more than 20 rows are drawn. The page is laid out twice at that opening, but the event reader does not run again.
- **Round button:** it brings the newest rows back, and they stay after a redraw.
- **Read not finished:** the page shows the nearest row it has, then moves to row 289 once that arrives. If the owner scrolls first, it leaves them there.
- **Fresh opening:** it still starts at what waits on the owner, on the newest page.
- **Back from another site:** now treated like a reload. That was tested with the browser's signal faked, not a real trip away.

## (2) The tall row, 012aacf3
In Chromium at 360 wide, on Service-Desk's real records:
- **Tall row:** in a short window, a 254 px row in 196 px of room landed with its top 16 px under the map card. It held the marker, as FixedCentre asks.
- **Ordinary row:** still lands exactly centred.
- **No later shift:** neither had moved after two minutes of redraws.
- **No jump between the two rules:** a row at the size limit lands in the same place under either.
- **AC50:** no handover was among the 20 rows drawn, so I tested tall branch rows instead. A bell entry lands through the same code.

**Tests:** 580 desk timeline tests, 579 passing, none failing, one skipped. The build passes, and no locked test, spec or ledger file changed. I did not run the locked tests again.

## L-0127 (36f5944e)
It is what I asked for: it names v10, removes v9 and leaves L-0125 standing.
- **Fix:** it says "about 500 record texts, 584 requests in the first 5 minutes, measured by the Reviewer". I did not measure that, and I found no review or return that holds it. Cite the record or drop the figures.
- The same goes for "8 of Service-Desk's 63 placed sessions", which has no source I could find.

## Not blocking
If the owner taps the round button while records are still being read and then leaves, coming back returns them to the older row, not to Now. This was already so before these commits.

## Open questions
None. I removed my worktree and temporary files. Nothing here came from memory.
