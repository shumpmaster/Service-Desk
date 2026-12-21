# Brief: Builder, piece 13 (the bell), round 3 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026. Round 2 (45c59398) failed the Design review on three points; the Reviewer's findings, if any, are added below.*

**Fix (Design reviewer, round 2).**
1. The new mark on a folded level row sits on a line of its own above "MILESTONE 2.1" (src/lib/tl-page.js:651 puts the dot first in `summary.hd`, a wrapping flex row where `.lv` takes `flex-basis: 100%`, timeline.css:336-337). Draw it beside the row's label, as NewMark's library card places it, at both widths.
2. The portfolio has no project page and is never counted, yet the sheet offers "Open a project to count it" for it (timeline.js:378; tl-bell.js:303). Keep "Open a project to count it" only for projects that have a page; for the portfolio say plainly that the desk keeps no list of its events for the bell to count (for example "The portfolio isn't counted: the desk keeps no list of its events."). When the portfolio is the only project not counted, the label and heading say so in the same plain way.
3. The group heading's count (`span > b`, tl-bell.js:332) computes to weight 900; v56 draws it at 600 (`.bl-gh span b { font: inherit }`, timeline-v56-craft.html:3597). Fix in timeline.css.

**The Chief of Staff's reading, under L-0070 (no change):** L-0094's "never 'Nothing new' while any project is uncounted" is met by the qualified forms as built ("Nothing new in the projects counted. Not counted yet: …", with the uncounted projects named in the same line), and a counted project's own ProjectLine may read "nothing new" since it speaks for that project only.

**Where, identity, runs.** As round 2, in /tmp/claude-0/s/370755368728/scratchpad/wt-bell on build/builder/S-020-bell, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13c`, `Spec: S-020`, every commit (merges too) with its trailer paragraph. Locked runs with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones`, base 46fa7c9a (or the item/P-005 head you merge). Desk tests for 1 and 2. Return the six-part contract.

## Added: the Reviewer's round 2 findings (sent during round 3)

The Reviewer failed round 2 on four points. Fix all four in this round.
- **B1** is item 2 above (the portfolio's words).
- **B2, nothing lost (L-0095):** Mark as seen pressed over a list kept from an earlier visit writes the tap's moment, so events after that list's time and before the tap are never new once the list is read again. The Chief of Staff's reading under L-0070, keeping L-0095's "so none of its events are lost": for a project counted from a kept list, Mark as seen writes that list's own as-of time (never later than the tap); for a project counted from a list read in this opening, the tap's moment, as now. Add a desk test with the Reviewer's probe (kept list 9 Dec 08:00, look 9 Dec 09:00, event 10 Dec 12:00, Mark as seen 10 Dec 18:00, then a full read: the event is still new).
- **B3, a dead button:** with no project counted (a fresh device that has opened no page), Mark as seen writes nothing and the sheet promises it will start the count. When no project is counted, do not offer Mark as seen; say plainly that the count starts from a project's page once it is opened (no promise the button cannot keep). Same in the not-first branch (tl-bell.js:328).
- **B4, the words "Nothing new" (L-0094 read strictly, which replaces the reading given above):** while any project is uncounted, the words "Nothing new" appear nowhere on the bell (label, sheet heading), qualified or not. Name the projects counted instead, for example "Nothing since you looked in Service-Desk, Model-Lab. The portfolio isn't counted: …". And never say nothing happened in a project that was not compared (a counted project with no look yet is "nothing to compare yet", in the label too). Fix the test at s020-bell.test.mjs:142 so it no longer strips the phrase.
- Non-blocking, fix if small: N1 (the label gives a kept list's age for a quiet project counted from it), N2 (the quiet sheet's "You looked at" uses each project's own look, as `sinceWords` does), N3 (the comment sharing a line at :345).
