Verdict: FAIL
Outcome: The mend does end the long grey, but if main moves while the pull requests' pages are still being read, the grey can go with a pull request shown wrongly, and it stays wrong until the next push.

This covers build/builder/P-005-pulls at fd4eeef8 over main cab277a7.

## Blocking finding
**The grey can end sooner than AC2 allows, when main moves between two pages.**
- **Cause:** in `applyPulls`, the last page's head becomes the head of the whole read (`j.head = asked.head`). Page 1 may have been read at an older head. The desk then takes the pull requests as current and never reads page 1 again for this head.
- **Seen on the desk's stand-in,** with 850 pull requests and 60 open questions. Main moves at 55 s, and one pull request is renamed and closed:

| | Pages asked for at | Grey gone | The page says | GitHub says |
|---|---|---|---|---|
| fd4eeef8 | 0, 61 and 62 s | 62 s | "Quick fix", open | "Quick fix, renamed", closed |

- It still said "open" at 200 s.
- **How likely:** it needs the first minute's calls to run out after page 1, and a push before the rest. That is not today's usual opening.
- **Main has the same line.** In my trial main read all three pages at 120 s, so the fault didn't show. But your report has main reading page 3 at about 125 s, so I expect it there too (by reading, not tried). This mend makes a read split over two minutes a normal path, so it belongs here.
- **Mend, tried:** keep page 1's head in `j.cold`, and use it as `j.head` at the end. Page 1 is then read once more. The grey still went at 62 s, the pull request read right, and `s027-pull-pages` and `s027-pulls` stayed green. It is three changed lines. Please add this case as a test.

## Your questions
- **Asked twice?** I found no way. A page is marked as out in the same step that sends it.
- **Lost?** No. A failed read is asked for again at the next check.
- **On the wrong project?** No. Each project keeps its own state, and the answer goes to the one that asked.
- **Limits: hold.** There were at most 12 calls in any 60 seconds in every trial. By reading, the 24 across projects still bounds every new call, and a call stays within 25 units, so under 30 requests.
- **What waits on the owner: first in the opening minute, but not after it.** Where those reads need more than 12 calls, the calls that come free at 61 s go to the page and the pull requests. The owner's reads wait for the check at 120 s.
  - Main already gave those calls to the page.
  - With 90, 110, 130 and 200 questions the count was whole at the same second on both builds (120, 120, 120 and 240 s).
  - This branch uses one call more there, so a rare case could lose a minute. It can wait.
- **A slow answer** holds the comparison once. If the whole call is lost, the comparison waits for the next check, but the grey had to wait for the pull requests anyway.
- **A refused answer** (502) leaves the comparison's own answers in place. Only a 401 stops the call, and then the key is bad for every read.
- **The timer** ends when the page is left: I left at 30 s and nothing was asked at 61 s. By reading, it also ends when the page is hidden. If the page is hidden while the pages are being read, up to two more calls can still go. That is harmless.

## Each part undone

| Undone | A test fails? |
|---|---|
| Page rides in the opening's comparison call | Yes |
| Pages left over read alone when a call comes free (`fill`) | Yes |
| Page rides in the comparison's later calls | **No** |
| Pages read alone straight after the comparison | **No** |
| Timer's check that lets it run for the pages alone | **No** |
| Timer starts a read for the pages alone | **No** |
| No riding after a failed read | **No** |
| Never two at once (`pullsOut`) | **No** |
| Redraw at the last page | **No** |
| Room kept in the opening call | **No** |
| Room kept in the page's own calls | **No** |

For the last seven, by order of need:
- **The timer's two lines and "no riding after a failed read"** are what the report claims, so each needs a test. For the timer, hold the second part past the first minute, so that only the pull requests can be asked for.
- **The room kept** needs a comparison with more than 20 items.
- For the others, a test or a line saying why not is enough.

## The draft for the owner
It is plain and in the right form. Before it is filed:
1. **L-0176 isn't on main or on this branch.** It is on claude/happy-hypatia-m52noj and orch/P-005-pulls. It must be in the pull request, or merged first.
2. Fill in "BROWSER TIMES TO ADD". The first paragraph should then give the browser's figure; 16 seconds comes from one run without a browser.
3. Quote a few of the owner's own words from L-0176 in Why.
4. "The grey then goes after about a minute" is right as far as I saw, up to 200 questions.

## What I ran
All in scratch copies, one file at a time, now deleted. No browser and no whole suite.
- **Desk tests, all passing:** s027-pull-pages 8, s027-pulls 7, s027-unfinished 19, s027-read 15, s027-ready-list 14, s027-count 4.
- **Trials:** main moving between pages, 90 to 200 questions on both builds, and the page left at 30 s.
- **The join:** a fresh one gives the same `src/joined.json`. The served copy equals its source, and the surface guard passes.

While I worked, the worktree's `src/lib/scheduler.js` was changed back to main's for a time by someone else. I judged the commit, not the worktree, and it is clean again now.

## Not checked
- The locked files, the whole desk suite and the browser times, none of which the report has either.
- The report's 127 and 16 seconds on the real list.
- The other two projects' pages, and a real iPhone.

## Open questions
None beyond the newest-300 limit, which you are already taking to the owner.
