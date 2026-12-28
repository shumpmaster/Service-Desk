Verdict: PASS

**Outcome:** I could not refute the yardstick by getting text out early. In every path I tried, text comes no earlier than on the owner's iPhone (L-0229). The charge is real, sits in the right place and has no number that could be tuned to the limits. By my sums it still leaves out at most about 0.1 s on Service-Desk's whole list and 0.25 s on its grey. What the tool still adds is likely more than that.

**Reviewed:** af984fbf..4b500de9 alone (13f98571, 4f25e00c, 4b500de9). Not the desk's code, and not whether AC8 is met.

**Must fix:** nothing in the tool. Points 1 to 3 below should be settled before set 2 is timed.

## Can text come earlier than on a phone?
I ran the desk's own head reader over Service-Desk's real packed list, with the new and the old opener.

| Path | What I found |
| --- | --- |
| Pieces of 8 KB | The head comes with 98,304 bytes in, the earliest a phone could give it. The old way gives the same. |
| Chunks of 64 KB or 13,331 bytes | Never earlier, sometimes later. |
| 128 KB inside a chunk | Each piece still waits for its own bytes and three more; the new check covers it. |
| A finished file in one chunk | All its bytes are already there, so nothing is early. |
| A file asked for twice | The second opening counts its own bytes from zero; first text at 32,768. |
| A small file | Under 32 KB, nothing comes before the end. |
| A worker | The same code. The new check gets the right text and the same charge there. |
| A file that only starts like a known one | Its bytes are compared before any text is given; its own text comes out. |

## Is the charge honest?
- **Size:** it came to 4 times Node's own time, as said: 55 ms for Service-Desk's list and about 250 for its records; 11 and 58 for Model-Lab's; 10 and 49 for the operating model's.
- **Place:** it is paid before the text is handed out, on the page's own thread, and shared out as the bytes come. It never hides behind the trip at the end.
- **Not fitted:** the 4 is S-027's frozen slowing, and the run stops if the browser is slowed by another number. The rest is measured.
- **What to say openly:** the rule was written after three medians had missed and a trial with one trip had passed. The README says so.
- **Fair to the old code only if it is timed with this same tool.** S-033's own measurement charges nothing for unpacking, which would flatter the old code. An unpacked list needs no charge, as the browser opens it itself, slowed.

## Does a page that waits for the whole file still go red?
- **By s037-page.test.mjs, yes, by reading.** The tool gives a phone that hands over nothing early no head at all (I ran that), and the test asks for one. I did not run the browser test.
- **By the timing alone, only on weak.** There the whole list takes about 8 s or more against 7 for first rows. On normal, the trial's whole list of 3.1 s would pass the 3.5 for first rows. So the timing doesn't replace the page test.

## The most it can now flatter us
This is worked out from Node, with "4 times slower than this machine" taken as true. It is what a phone spends handing text over in many chunks, where the tool gives one.

| AC8's rows | At most |
| --- | --- |
| Service-Desk, first rows | about 0.01 s |
| Service-Desk, whole list | about 0.1 s |
| Service-Desk, grey | about 0.25 s |
| Model-Lab, first rows / grey | about 0.03 / 0.06 s |
| Operating model, first rows / grey | about 0.02 / 0.05 s |

It is the same on normal and weak. **Against us**, S-033's trip at the end took 0.07 to 0.14 s for the list in most runs and 0.2 to 0.7 for the records, and the new trip comes on top. So the balance is likely still against us, except on first rows, where it is about even.

**The real unknown is the iPhone.** If it unpacks at half the speed charged, add about 0.06 s to Service-Desk's whole list and 0.3 s to its grey. A row that passes by less than that should be called too close to tell. Model-Lab's first rows on weak (5.3 of 5.5 in the trial) pass by 0.2, which these sums don't threaten, though the spread between runs may.

## Settle before set 2
1. **The timing folders don't hold this tool yet.** In bu52k and bu877k, s037-opener.mjs, s037-measure.mjs and s037-measured.mjs differ from 4b500de9. Copy all three into both.
2. **Check that every opening shows a charge above zero.** A packed file the tool doesn't know, or two files with the same first 8 KB, falls back to many trips and no charge, and the run doesn't stop. A line saying "charged in those times: none" is not a valid run.
3. **Set 1 may be disturbed.** My commands ran from 00:28:19 to 00:28:58 UTC, during Service-Desk's fourth or fifth opening on weak. The fourth has 8.3 s for first rows and an odd 0.47 s for one file. Take that row again.

## Not blocking
4. **The head's charge is missing from the record.** It is written down only when a file is opened to its end, and the head reader stops early. The time is in the figures (about 10 ms), but "before the first rows" can read 0.
5. **"Up to 16 trips a file" is wrong on weak.** Pieces there were as small as the network's chunks: 82 trips an opening, against 42 on normal. The old way was harsher on weak than the README says.
6. **One weak opening in set 1 showed no head:** rows and whole list both at 9.4 s, with one trip of 1.8 s. A median hides that. Have the table count openings without a head, and look for it in set 2.
7. README: a semicolon is followed by a capital ("27 December 2026; With").

## For the owner
Both sets belong side by side, each with its tool named. A sentence that holds: "We changed the measuring tool twice after the first times missed. The first change mended a fault. The second takes out work no phone does and adds work every phone does. How fast your own iPhone unpacks is still not measured."

**Ran:** the tool's nine checks (all pass), and one Node run of the real files from all three projects.
**Did not run:** a browser, s037-page.test.mjs, or any timing.

**Waits on:** both sets on all six rows, the old code timed with the same tool, and s037-page.test.mjs with 4b500de9.

**Open questions:** none.

I changed no file and used nothing from memory.

