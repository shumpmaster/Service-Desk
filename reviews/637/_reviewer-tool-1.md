Verdict: PASS

**Outcome:** the fault is real, and the mend does only what the tool's note and specs/S-037.md say. The tool can still flatter us in one way: the unpacking isn't slowed as a phone's would be. By my sums that is worth at most about 0.5 seconds, on Service-Desk's grey. On the present figures it turns no miss into a pass. The tool's remaining trips very likely still make us look slower overall.

**Reviewed:** bff2a76b..af984fbf alone: s037-opener.mjs, the new s037-opener.test.mjs and the README. Not the desk's code, and not whether AC8 is met.

**Must fix:** nothing.

## Is the fault real?
Yes. The old loop looked at the 128 KB limit once for each chunk (s037-opener.mjs, `transform`). The desk hands a finished file over in one chunk (`openText` in src/lib/ready.js), so all of it went to Node and back in trips of 8 KB.

- The new check fails on the old opener: a 606 KB file made 74 trips, all of it.
- On real files, the old opener made about 60 trips for Service-Desk's list and 460 for its records. Now it is 16 each.

## Does the mend do more than it says?
No. The loop has one new condition, `took < EARLY`.

- **Unchanged:** the three pieces held back (L-0229), the 8 KB size, the phone that gives nothing before the end, and the failure on bad bytes. No limit, row or way of counting time changes.
- **Closer to the spec:** AC1 names S-033's opener for the measuring, and after 128 KB the file now goes to that one.
- **The new check:** it runs the tool's own page code and passes 4 of 4, in about 2 seconds. It doesn't cover the worker's path or a real browser.

## Can it now make us look faster than a real iPhone?
**Yes, a little.** Node unpacks at this machine's full speed, while the test phone's own work is slowed 4 times. S-033 has the same gap. The mend moves more of the file onto that path, and the README now says so, without a size.

I opened the real files here, once as a phone would (streamed) and once as the tool does (all at once). I took the difference times four, scaled by size for the other two projects:

| AC8's rows | Most it can flatter us, *worked out* |
| --- | --- |
| Service-Desk, first rows | about 0.02 s |
| Service-Desk, whole list | about 0.15 s |
| Service-Desk, grey | about 0.5 s |
| Model-Lab, first rows / grey | about 0.05 / 0.15 s |
| Operating model, first rows / grey | about 0.05 / 0.1 s |

It is the same on normal and weak, since the line plays no part. It is a sum from Node, not a reading of an iPhone, whose opener may be faster or slower.

**Working the other way:** each file still makes up to 16 trips no phone makes. The fall in Service-Desk's grey, 36.4 to 17.1 s for about 490 fewer trips, gives roughly 0.04 s a trip. That is about 0.6 s a file, or 1.2 s on Service-Desk's grey. So the balance is still likely against us.

## What it means for the figures so far
- **Service-Desk on normal, now timed five times with this mend** (b52/time3.out): 2.2 / 4.4 / 17.1. That run used a copy of the opener whose code is the same as af984fbf's.
  - The grey is within its room of 18 by 0.9 s, more than the 0.5 above.
  - **The whole list still misses its limit of 4.**
- **The mend won't help two of the misses on weak.** Model-Lab's list (143 KB) made about 15 trips before and makes the same now, so its first rows (6.2 against 5.5) need another cause. The same goes for Service-Desk's first rows (7.4 against 7): its head is out after about 74 KB, inside the first 128.
- **Part of those misses may still be the tool.** The remaining trips fall on just these rows. That is a lead, not a finding, so don't take it off the figures by hand.

## Not blocking
1. **Give the trips' own time in the report.** S-033 AC2 says the opener's time counts "and the report gives it". S-033's opener notes its time; this one doesn't note its trips. Without that, nobody can say how much of a miss is the tool.
2. **A finished file needs no trips at all,** since the page uses its text only when whole. Dropping them would be fair, but it improves our figures again, so it needs the same open change and look as this one.
3. **Any AC8 row that passes by less than the table's amount** should be called too close to tell.
4. **Tell the owner plainly** in the pull request text that the tool was mended after the first timing missed, with both sets of figures.
5. The README's "red (3 of 4)" reads as three failures. It is one failure and three passes.

**Ran:** the new check on both openers, and two short Node measurements of the real files, a few seconds in all. The timing was going on: I overlapped the end of Service-Desk's fifth run on normal, and perhaps a run after it. That fifth run was the fastest of the five, so I see no harm, but run again any later one that stands out around 23:39 to 23:45 UTC.
**Did not run:** a browser, s037-page.test.mjs, or any timing of my own.

**Waits on:** s037-page.test.mjs with the mended opener, once the machine is free; then all six rows timed with af984fbf.

**Open question, for the Check author:** can the trips' time be noted before the six rows are timed? Otherwise the remaining misses can't be split between the tool and the desk.

I changed no file and used nothing from memory.

