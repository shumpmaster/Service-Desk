Verdict: PASS

For S-049's code, 7366e81e..df6f7974. No must-fix is left. The merge still waits for the items under "Still open". Two facts about the speed of a phone that remembers every part unfolded must reach the owner in plain words (below).

Reviewed against the frozen plan specs/S-049.md, S-032, and the owner's rulings L-0275, L-0282 and L-0287. Nine rounds, the last on df6f7974: by reading, desk tests and probes on the desk's fake page. No browser.

## The last commit, df6f7974
On a phone that remembers parts unfolded, their rows now wait until the page's check is done, or until the reader moves. This fits AC10: "The rows round Now come first; the rest fill in without moving the step read."

**Can the rows wait forever? I found no such way.**

| How the check goes | The rows |
|---|---|
| Ends well, fails, or the project can't be shown | Come |
| Offline or no answer | Come once the desk counts the read as failed (from reading) |
| Reader leaves for another project and comes back | Still wait, then come when the check ends |
| Tab hidden | Pause, and go on when it is shown again (from reading) |
| A second check, or a push landing, after the page has settled | Come at once (from reading) |
| A link to a step inside such a part | That step and those round it are there from the start |
| Opened again where the reader left off, inside such a part | The step is there from the start and stays at the pointer |

- **While they wait nothing is hidden silently.** The part stands open, says "30 events", and has a button: "Earlier here: 30 more events". A tap on it brings 20 at once.
- **Lesser:** after a scroll or a tap the rows come at the next drawing, not at once. While the page is checked that is soon. With a poor connection it can take longer; the commit before drew them itself. Calling `fillLate()` when the reader moves would cure it, but as I tried it the page came to 4,098 bytes, 2 over the limit.

**Nothing lost, doubled or moved, as far as I tried**
- Tapping "Earlier here" while the rows waited gave no step twice.
- They come by the same drawing as before, which holds the row being read, also under a glide or an open sheet. I read that and did not see it in a browser.
- A part folded or opened by hand is no longer among those that wait.

**What waits on the owner** is counted from the whole list, so the number is right while the row waits. It is not said to be elsewhere.

**The guard for browsers without `requestAnimationFrame`** can go. Safari on the phones this desk supports has it, and no server or build step runs this code. No desk test fails for the lack of it.

**With no part kept open the path is unchanged:** it stops at the same early check as before.

## Is the measure honest?
**It is, if both times are reported:** when everything is in, and when the kept-open rows are in. By itself the first number would only show that the cost moved past the finish line. There is a real saving too: about 34 drawings of 21 rows instead of 192.

**The owner should be told two things:**
1. **"About 14 seconds later" fits only Service-Desk on a normal signal,** and only by reckoning: the whole list is in after about 3.4 s and the check ends at about 18. On a weak signal it could be over 30 s (about 11 s and 45 s in S-036's last timing). Use the measured times for both signals.
2. **The saving is for a reader who sits still.** Once they scroll or tap during the check, the rows come and every later drawing is of the whole list again. By reckoning that takes them back towards the 22 s. The limits are measured on an untouched page, so this is no miss by the plan, but it should be said. One timed run with an early scroll would settle the number.

## The whole work
- **The ring (AC1 to AC3) and folding (AC4 to AC9):** as the plan says. Folds are kept by each part's own id. Two tabs, a full store, numbers that moved and links into folded parts all hold.
- **Going up the list:** the row being read is held as earlier steps load, also on a fast flick. Each new scroll up near the top brings one batch of 20. Main could throw the reader thousands of pixels there.
- **Folding or opening takes no other step away.** None went in 26,370 random draws with sprints, on 4d1b2324. That code hasn't changed since.
- **A folded line keeps its height while greyed.** On the first opening it may grow by a row, about 18 px, when the grey ends. That follows AC5.
- **Every must-fix I raised in the earlier rounds is mended.**
- **Older locked checks:** those the plan names in S-030, S-031, S-032 and S-035, and the three L-0287 allows. None was made weaker. One limit: s035-look's sample has no milestone, so S-049's own checks hold those names.

## Checks I ran on df6f7974
- **Desk tests** of S-020, S-027, S-032, S-035, S-036, S-039 and S-049: 964 run, 960 pass, none fail, 4 skipped.
- **The new tests catch the old code:** four of the six in s049-late go red on 1b8c37be. The other two hold on both.
- **Size:** +4,007 of 4,096 bytes. joined.json matches, and the surface guard is OK.
- **Where the rest is:** the timing script and the two approved test changes are on orch/P-005-after-641 (b010edf4), together with this commit. They are not in df6f7974 itself.

## Not checked by me
- The browser files on this commit, a real iPhone, and all times.
- The older S-009 to S-020 files, said to be red on main in the same way.

## Lesser, for a later plan
- The rows could come at once when the reader moves, as above.
- Opening a long part draws all its steps at once, as on main. S-020 AC11 says it shouldn't.
- The button for earlier steps stands far from where they appear, as on main.
- A tapped milestone can leave the screen as the list lands, where its loading line is nearer the pointer than its heading. S-032 and S-049 AC6 pull apart there.

## Still open
1. **The browser files at the final head,** S-049's own among them. s049-fold-quick matters most now, since it opens with every part unfolded. s049-held should be green several times in a row.
2. **AC10's times again on this code,** on a quiet machine: weight, limits, unfolded and turns, with the time the kept-open rows are in. No change to the page after them. "Can't tell" is no pass (L-0286).
3. **The pull request's text:** the times are still a placeholder, and the two facts above belong in it.
4. **The ledger, the reviews and the design library's cards** must land with this work.
5. **After the merge, on the preview:** the owner flicks up the list fast on their iPhone, and watches the end of the first check with parts left open.

I changed nothing in the branch. My worktree and scripts are removed.
