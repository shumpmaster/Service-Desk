Verdict: PASS
Outcome: Nothing S-027's AC3 or AC4 asks is dropped, and no limit has moved.

- **Part 12, the slow line:** as strict as before. It still looks at 9 seconds of the page's clock and gives the line 13 more (2.6 s at speed 5 then, 6.5 s at speed 2 now).
- **Part 15, the 3 seconds:** the same limits, 2.7 to 5 seconds. Counting from when the page asks is closer to AC4's words, and a read sent just after the list's own request is still caught, however late it reaches the server.
- **Part 16, a list that comes slowly:** one hair looser. The pieces come 1.7 seconds apart, not 2.2, so by itself this part would now pass a desk that gives up after 2 seconds without a piece. Part 15 catches that desk, unless it uses a different wait once pieces have begun. A desk that counts 3 seconds in all, not since the last piece, is still red here.

Can wait: say in the README that parts 15 and 16 lean on each other for this.

# 2. s027-count, 4caeea92
Verdict: PASS
Outcome: Nothing AC6 asks is dropped. In one way it is stricter.

- **While a source is held:** every painted frame up to the end of the quiet is still checked for a plain number, a 0 or "nothing". The quiet is still 5 seconds of the page's clock. Only the longest wait for it is shorter, 16 to 18 seconds, not 23. That matters only on a page that never goes quiet.
- **After it is let go:** the plain 10 must now come within 60 seconds of the page's clock, or 30 where the panel is opened, not 150. That is stricter. A right desk that needed the next minute's calls could go red here, so look at that first if one ever does.
- **The new "setting" failure hides nothing.** The desk's own faults while a source is held are judged before it, and a hold that ran too long is still red.

Can wait: the commit's message says "Not run yet". Record the three green runs where the review is kept.

# 3. S-030's checks, f6012c3a
Verdict: PASS
Outcome: Nothing S-030 asks is dropped. My first three points are taken in rightly.

- **Each piece of a name is measured over its own place.** That is less only where it was wrong before: a number is no longer judged on a tint that lies under the title alone. The 4.5 to 1, the worst tenth and the need to have seen "open", "draft", "closed" and "#711" all stand.
- **The README now names the outline** as not counted, and says what that makes red. It cites S-020 AC17 for the words and L-0123 for the skip.
- **The skip's condition is unchanged;** only its words are fuller.

Can wait:
1. A short piece has fewer places to sample, and one with fewer than four clear ones is passed over. Have the check count the pieces it passed over, so that a quiet gap would show.
2. Still open from last time: the Builder's own small test of a made-up deployment and status, which these checks can't prove until the desk draws them.

**Not checked:** any run; rev/pulls-reds.md, which I left closed as it isn't a check; the rest of either file beyond the lines changed and what they rest on.

**D-050:** I passed S-027's first locked checks, whose clocks were too tight, and S-030's checks at 89f9f7dd. The points in 3 were mine.
